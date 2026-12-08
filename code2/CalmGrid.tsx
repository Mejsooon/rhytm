import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

/**
 * CalmGrid — spokojne tło z siatki kwadratów (jak komórki kalendarza i heatmapy),
 * rysowane tylko po lewej i prawej stronie warstwy-kotwicy (np. makiety) i na jej wysokości.
 * Kwadraty pod kursorem delikatnie się zapalają i powoli gasną, a bez ruchu co jakiś czas
 * zapala się kilka losowych pól, jak dni w heatmapie.
 * Komponent kładziesz absolutnie na całej sekcji; kotwicę wskazujesz nazwą warstwy.
 * Bez kotwicy siatka wypełnia całą sekcję.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 800
 */

interface Props {
    cell: number
    gap: number
    radius: number
    lineColor: string
    color: string
    accent: string
    reach: number
    idle: boolean
    anchor: string
    fade: number
    pulse: boolean
    pulseEvery: number
    density: number
    style?: React.CSSProperties
}

function toRgb(c: string): [number, number, number] {
    const m = /^#?([0-9a-f]{6})$/i.exec(c.trim())
    if (m) {
        const n = parseInt(m[1], 16)
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    }
    const r = /rgba?\(([^)]+)\)/i.exec(c)
    if (r) {
        const p = r[1].split(",").map((v) => parseFloat(v))
        return [p[0] || 0, p[1] || 0, p[2] || 0]
    }
    return [134, 207, 160]
}

export default function CalmGrid(props: Props) {
    const { cell, gap, radius, lineColor, color, accent, reach, idle, anchor, fade, pulse, pulseEvery, density, style } = props
    const wrap = React.useRef<HTMLDivElement>(null)
    const cv = React.useRef<HTMLCanvasElement>(null)

    React.useEffect(() => {
        const el = wrap.current
        const canvas = cv.current
        if (!el || !canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        const c1 = toRgb(color)
        const c2 = toRgb(accent)
        const step = Math.max(4, cell + gap)
        let W = 0, H = 0
        // komórki: lewy górny róg x/y i mnożnik wygaszenia na końcach pasa
        let cx = new Float32Array(0), cy = new Float32Array(0), fa = new Float32Array(0)
        let hot = new Float32Array(0), soft = new Float32Array(0)
        let mx = -9999, my = -9999, moved = false
        let raf = 0, running = false, lastIdle = 0
        let anchorEl: HTMLElement | null = null
        let pulseStart = 0
        const PULSE_MS = 2200
        let rowSeed = new Float32Array(0)

        const findAnchor = () => {
            if (!anchor) return null
            const scope = (el.closest("section") as HTMLElement | null) || (el.parentElement && el.parentElement.parentElement) || document.body
            return scope.querySelector('[data-framer-name="' + anchor + '"]') as HTMLElement | null
        }

        const layout = () => {
            const r = el.getBoundingClientRect()
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            W = Math.max(1, r.width)
            H = Math.max(1, r.height)
            canvas.width = Math.round(W * dpr)
            canvas.height = Math.round(H * dpr)
            canvas.style.width = W + "px"
            canvas.style.height = H + "px"
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            anchorEl = findAnchor()
            const xs: number[] = [], ys: number[] = [], fs: number[] = []
            let top = 0, bottom = H, left = W / 2, right = W / 2
            if (anchorEl) {
                const a = anchorEl.getBoundingClientRect()
                top = Math.max(0, a.top - r.top)
                bottom = Math.min(H, a.bottom - r.top)
                left = a.left - r.left
                right = a.right - r.left
            }
            const bandH = Math.max(0, bottom - top)
            const fd = Math.max(1, Math.min(fade, bandH / 2))
            const rows = Math.max(0, Math.floor((bandH + gap) / step))
            const y0 = top + (bandH - (rows * step - gap)) / 2
            const pushRow = (y: number, f: number) => {
                if (anchorEl) {
                    // lewa strona: od makiety w lewo
                    for (let x = left - gap - cell; x > -cell; x -= step) { xs.push(x); ys.push(y); fs.push(f) }
                    // prawa strona: od makiety w prawo
                    for (let x = right + gap; x < W; x += step) { xs.push(x); ys.push(y); fs.push(f) }
                } else {
                    const cols = Math.max(1, Math.floor((W + gap) / step))
                    const x0 = (W - (cols * step - gap)) / 2
                    for (let i = 0; i < cols; i++) { xs.push(x0 + i * step); ys.push(y); fs.push(f) }
                }
            }
            for (let j = 0; j < rows; j++) {
                const y = y0 + j * step
                const mid = y + cell / 2
                const d = Math.min(mid - top, bottom - mid)
                const f = Math.max(0, Math.min(1, d / fd))
                if (f > 0.02) pushRow(y, f * f * (3 - 2 * f))
            }
            cx = Float32Array.from(xs); cy = Float32Array.from(ys); fa = Float32Array.from(fs)
            hot = new Float32Array(cx.length); soft = new Float32Array(cx.length)
            // stała „losowość” na rząd, żeby fala nie była idealnie prosta
            rowSeed = Float32Array.from(ys, (y) => Math.abs((Math.sin(y * 12.9898) * 43758.5453) % 1))
            draw()
        }

        const rr = (x: number, y: number, s: number, rad: number) => {
            const q = Math.min(rad, s / 2)
            ctx.beginPath()
            ctx.moveTo(x + q, y)
            ctx.arcTo(x + s, y, x + s, y + s, q)
            ctx.arcTo(x + s, y + s, x, y + s, q)
            ctx.arcTo(x, y + s, x, y, q)
            ctx.arcTo(x, y, x + s, y, q)
            ctx.closePath()
        }

        const draw = () => {
            ctx.clearRect(0, 0, W, H)
            ctx.lineWidth = 1
            ctx.strokeStyle = lineColor
            let active = false
            for (let k = 0; k < cx.length; k++) {
                const x = Math.round(cx[k]) + 0.5, y = Math.round(cy[k]) + 0.5
                const e = Math.max(hot[k], soft[k])
                rr(x, y, cell, radius)
                ctx.globalAlpha = fa[k]
                if (e > 0.02) {
                    active = true
                    const t = Math.min(1, e)
                    const c = t > 0.78 ? c2 : c1
                    const a = t > 0.78 ? 0.55 * t : 0.6 * t
                    ctx.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a.toFixed(3) + ")"
                    ctx.fill()
                } else {
                    ctx.stroke()
                }
            }
            ctx.globalAlpha = 1
            return active
        }

        const tick = (now: number) => {
            if (moved) {
                moved = false
                const r = el.getBoundingClientRect()
                const px = mx - r.left, py = my - r.top
                for (let k = 0; k < cx.length; k++) {
                    const dx = cx[k] + cell / 2 - px, dy = cy[k] + cell / 2 - py
                    if (dx > reach || dx < -reach || dy > reach || dy < -reach) continue
                    const d = Math.hypot(dx, dy)
                    if (d >= reach) continue
                    const v = Math.pow(1 - d / reach, 2)
                    if (v > hot[k]) hot[k] = v
                }
            }
            // losowe pola: im większa gęstość, tym częściej i więcej
            const idleGap = 1100 / Math.max(0.2, density)
            if (idle && cx.length && now - lastIdle > idleGap) {
                lastIdle = now
                const n = 1 + ((Math.random() * (2 + density * 2)) | 0)
                for (let q = 0; q < n; q++) soft[(Math.random() * cx.length) | 0] = 0.45 + Math.random() * 0.5
            }
            // puls rytmu: fala przechodzi od lewej do prawej przez całą szerokość
            if (pulse && cx.length) {
                if (!pulseStart || now - pulseStart > pulseEvery * 1000) pulseStart = now
                const p = (now - pulseStart) / PULSE_MS
                if (p <= 1) {
                    const front = -80 + p * (W + 160)
                    for (let k = 0; k < cx.length; k++) {
                        const d = Math.abs(cx[k] + cell / 2 - front)
                        if (d > 46) continue
                        const v = (1 - d / 46) * (0.55 + 0.35 * rowSeed[k])
                        if (v > soft[k]) soft[k] = v
                    }
                }
            }
            for (let k = 0; k < hot.length; k++) {
                hot[k] *= 0.95
                soft[k] *= 0.985
            }
            const active = draw()
            if (active || idle || pulse) raf = requestAnimationFrame(tick)
            else running = false
        }

        const start = () => {
            if (running || reduce) return
            running = true
            raf = requestAnimationFrame(tick)
        }
        const onMove = (e: PointerEvent) => {
            mx = e.clientX
            my = e.clientY
            moved = true
            start()
        }

        layout()
        const ro = new ResizeObserver(layout)
        ro.observe(el)
        if (anchorEl) ro.observe(anchorEl)
        // makieta może urosnąć po doładowaniu, więc mierzymy jeszcze raz chwilę później
        const t1 = setTimeout(layout, 800)
        const t2 = setTimeout(layout, 2500)
        let io: IntersectionObserver | null = null
        if (!reduce) {
            window.addEventListener("pointermove", onMove, { passive: true })
            if (typeof IntersectionObserver !== "undefined") {
                io = new IntersectionObserver((es) => {
                    if (es[0].isIntersecting) start()
                    else {
                        cancelAnimationFrame(raf)
                        running = false
                    }
                })
                io.observe(el)
            } else start()
        }
        return () => {
            cancelAnimationFrame(raf)
            clearTimeout(t1)
            clearTimeout(t2)
            ro.disconnect()
            io && io.disconnect()
            window.removeEventListener("pointermove", onMove)
        }
    }, [cell, gap, radius, lineColor, color, accent, reach, idle, anchor, fade, pulse, pulseEvery, density])

    return (
        <div ref={wrap} aria-hidden="true" style={{ ...style, position: "relative", width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none" }}>
            <canvas ref={cv} style={{ position: "absolute", left: 0, top: 0, display: "block" }} />
        </div>
    )
}

CalmGrid.displayName = "Calm Grid"
CalmGrid.defaultProps = { cell: 22, gap: 6, radius: 5, lineColor: "rgba(24,24,27,0.06)", color: "#86CFA0", accent: "#3F7350", reach: 150, idle: true, anchor: "Window", fade: 120, pulse: true, pulseEvery: 2.8, density: 2.5 }

addPropertyControls(CalmGrid, {
    anchor: { type: ControlType.String, title: "Obok warstwy", placeholder: "np. Window", description: "Siatka po bokach tej warstwy i na jej wysokości. Puste = cała sekcja." },
    cell: { type: ControlType.Number, title: "Kwadrat", min: 6, max: 64, step: 1, unit: "px" },
    gap: { type: ControlType.Number, title: "Odstęp", min: 0, max: 24, step: 1, unit: "px" },
    radius: { type: ControlType.Number, title: "Zaokrąglenie", min: 0, max: 16, step: 1 },
    lineColor: { type: ControlType.Color, title: "Obrys" },
    color: { type: ControlType.Color, title: "Kolor" },
    accent: { type: ControlType.Color, title: "Akcent" },
    reach: { type: ControlType.Number, title: "Zasięg kursora", min: 40, max: 400, step: 10, unit: "px" },
    idle: { type: ControlType.Boolean, title: "Losowe pola" },
    density: { type: ControlType.Number, title: "Gęstość pól", min: 0.2, max: 6, step: 0.1, hidden: (p: any) => !p.idle },
    pulse: { type: ControlType.Boolean, title: "Puls rytmu" },
    pulseEvery: { type: ControlType.Number, title: "Puls co", min: 1, max: 10, step: 0.1, unit: "s", hidden: (p: any) => !p.pulse },
    fade: { type: ControlType.Number, title: "Wygaszenie końców", min: 0, max: 400, step: 10, unit: "px" },
})
