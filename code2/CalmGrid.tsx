import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

/**
 * CalmGrid — spokojne tło z siatki kwadratów (jak komórki kalendarza i heatmapy).
 * Kwadraty pod kursorem delikatnie się zapalają i powoli gasną, a bez ruchu co jakiś czas
 * zapala się kilka losowych pól, jak dni w heatmapie. Kursor śledzimy na całej stronie,
 * więc tło reaguje nawet wtedy, gdy leży pod tekstem i przyciskami.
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
    fadeTop: number
    fadeBottom: number
    maxW: number
    sidePad: number
    style?: React.CSSProperties
}

function hexToRgb(c: string): [number, number, number] {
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
    const { cell, gap, radius, lineColor, color, accent, reach, idle, fadeTop, fadeBottom, maxW, sidePad, style } = props
    const wrap = React.useRef<HTMLDivElement>(null)
    const cv = React.useRef<HTMLCanvasElement>(null)

    React.useEffect(() => {
        const el = wrap.current
        const canvas = cv.current
        if (!el || !canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const c1 = hexToRgb(color)
        const c2 = hexToRgb(accent)
        const step = Math.max(4, cell + gap)
        let W = 0, H = 0, cols = 0, rows = 0, ox = 0, oy = 0
        let hot = new Float32Array(0)
        let soft = new Float32Array(0)
        let mx = -9999, my = -9999, moved = false
        let raf = 0, running = false, lastIdle = 0

        const size = () => {
            const r = el.getBoundingClientRect()
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            W = Math.max(1, r.width)
            H = Math.max(1, r.height)
            canvas.width = Math.round(W * dpr)
            canvas.height = Math.round(H * dpr)
            canvas.style.width = W + "px"
            canvas.style.height = H + "px"
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            rows = Math.ceil(H / step) + 1
            cols = Math.max(1, Math.floor((W + gap) / step))
            ox = ((W - (cols * step - gap)) / 2) | 0
            oy = 0
            hot = new Float32Array(cols * rows)
            soft = new Float32Array(cols * rows)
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
            for (let j = 0; j < rows; j++) {
                for (let i = 0; i < cols; i++) {
                    const k = j * cols + i
                    const x = ox + i * step + 0.5
                    const y = oy + j * step + 0.5
                    const e = Math.max(hot[k], soft[k])
                    rr(x, y, cell, radius)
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
            }
            return active
        }

        const tick = (now: number) => {
            if (moved) {
                moved = false
                const r = el.getBoundingClientRect()
                const px = mx - r.left, py = my - r.top
                if (px > -reach && py > -reach && px < W + reach && py < H + reach) {
                    const i0 = Math.max(0, Math.floor((px - reach - ox) / step)), i1 = Math.min(cols - 1, Math.ceil((px + reach - ox) / step))
                    const j0 = Math.max(0, Math.floor((py - reach - oy) / step)), j1 = Math.min(rows - 1, Math.ceil((py + reach - oy) / step))
                    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
                        const cx = ox + i * step + cell / 2, cy = oy + j * step + cell / 2
                        const d = Math.hypot(cx - px, cy - py)
                        if (d >= reach) continue
                        const v = Math.pow(1 - d / reach, 2)
                        const k = j * cols + i
                        if (v > hot[k]) hot[k] = v
                    }
                }
            }
            if (idle && now - lastIdle > 1100) {
                lastIdle = now
                const n = 2 + ((Math.random() * 3) | 0)
                for (let q = 0; q < n; q++) {
                    const k = (Math.random() * cols * rows) | 0
                    soft[k] = 0.35 + Math.random() * 0.5
                }
            }
            for (let k = 0; k < hot.length; k++) {
                hot[k] *= 0.95
                soft[k] *= 0.985
            }
            const active = draw()
            if (active || idle || moved) raf = requestAnimationFrame(tick)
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

        size()
        const ro = new ResizeObserver(size)
        ro.observe(el)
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
            ro.disconnect()
            io && io.disconnect()
            window.removeEventListener("pointermove", onMove)
        }
    }, [cell, gap, radius, lineColor, color, accent, reach, idle])

    const mask = "linear-gradient(to bottom, transparent 0%, #000 " + fadeTop + "%, #000 " + (100 - fadeBottom) + "%, transparent 100%)"
    return (
        <div aria-hidden="true" style={{ ...style, position: "relative", width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none" }}>
            <div ref={wrap} style={{ position: "absolute", top: 0, bottom: 0, left: "50%", transform: "translateX(-50%)", width: maxW > 0 ? "min(" + maxW + "px, calc(100% - " + 2 * sidePad + "px))" : "calc(100% - " + 2 * sidePad + "px)", overflow: "hidden", WebkitMaskImage: mask, maskImage: mask }}>
                <canvas ref={cv} style={{ position: "absolute", left: 0, top: 0, display: "block" }} />
            </div>
        </div>
    )
}

CalmGrid.displayName = "Calm Grid"
CalmGrid.defaultProps = { cell: 22, gap: 6, radius: 5, lineColor: "rgba(24,24,27,0.05)", color: "#86CFA0", accent: "#3F7350", reach: 150, idle: true, fadeTop: 18, fadeBottom: 30, maxW: 1136, sidePad: 32 }

addPropertyControls(CalmGrid, {
    cell: { type: ControlType.Number, title: "Kwadrat", min: 6, max: 64, step: 1, unit: "px" },
    gap: { type: ControlType.Number, title: "Odstęp", min: 0, max: 24, step: 1, unit: "px" },
    radius: { type: ControlType.Number, title: "Zaokrąglenie", min: 0, max: 16, step: 1 },
    lineColor: { type: ControlType.Color, title: "Obrys" },
    color: { type: ControlType.Color, title: "Kolor" },
    accent: { type: ControlType.Color, title: "Akcent" },
    reach: { type: ControlType.Number, title: "Zasięg kursora", min: 40, max: 400, step: 10, unit: "px" },
    idle: { type: ControlType.Boolean, title: "Losowe pola" },
    fadeTop: { type: ControlType.Number, title: "Wygaszenie góra", min: 0, max: 50, step: 1, unit: "%" },
    fadeBottom: { type: ControlType.Number, title: "Wygaszenie dół", min: 0, max: 50, step: 1, unit: "%" },
    maxW: { type: ControlType.Number, title: "Maks. szerokość", min: 0, max: 2000, step: 1, unit: "px", description: "Szerokość makiety; 0 = cała szerokość." },
    sidePad: { type: ControlType.Number, title: "Margines boczny", min: 0, max: 120, step: 1, unit: "px" },
})
