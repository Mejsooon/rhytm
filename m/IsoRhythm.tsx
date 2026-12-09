import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Izometryczna siatka rhytm: podłoga z kafli (dni) i bloki danych, które z niej wyrastają.
// Tryby: "hero" (pełna scena z blokami i opisami), "floor" (sama podłoga jako tło), "wave" (rząd płytek w rytmie fali).

type Mode = "hero" | "floor" | "wave"

interface Props {
    mode: Mode
    tile: number
    animate: boolean
    fade: number
    style?: React.CSSProperties
}

const COL = {
    forest: "#1D3527",
    sage: "#3F7350",
    mint: "#86CFA0",
    mintSoft: "#CFEBD8",
    mist: "#ECF5EE",
    coral: "#F3A06F",
    coralSoft: "#FBE2D2",
    butter: "#FBF3D0",
    sky: "#DCE8F5",
    lav: "#E7E2F4",
    tile: "#F1F0EC",
    canvas: "#FAFAF8",
}

type Face = { kind: "left" | "right" | "top"; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void }
type Block = { x0: number; y0: number; x1: number; y1: number; h: number; color: string; delay: number; faces?: Face[]; breathe?: number }

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3)

function shade(hex: string, f: number) {
    const n = parseInt(hex.slice(1), 16)
    const r = Math.round(((n >> 16) & 255) * f)
    const g = Math.round(((n >> 8) & 255) * f)
    const b = Math.round((n & 255) * f)
    return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`
}

function mix(a: string, b: string, t: number) {
    const na = parseInt(a.slice(1), 16)
    const nb = parseInt(b.slice(1), 16)
    const r = Math.round(((na >> 16) & 255) * (1 - t) + ((nb >> 16) & 255) * t)
    const g = Math.round(((na >> 8) & 255) * (1 - t) + ((nb >> 8) & 255) * t)
    const bl = Math.round((na & 255) * (1 - t) + (nb & 255) * t)
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)
}

function rand(i: number) {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
    return s - Math.floor(s)
}

const MONO = "'Geist Mono', ui-monospace, monospace"
const SANS = "'DM Sans', 'Inter', sans-serif"

function mono(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string) {
    ctx.font = `500 ${size}px ${MONO}`
    ctx.fillStyle = color
    ctx.fillText(text, x, y)
}

function big(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string) {
    ctx.font = `600 ${size}px ${SANS}`
    ctx.fillStyle = color
    ctx.fillText(text, x, y)
}

function heroBlocks(): Block[] {
    const blocks: Block[] = []
    // Dziś: duży blok z liczbą bloków
    blocks.push({
        x0: 6.4, y0: 3, x1: 9.6, y1: 5.8, h: 176, color: COL.forest, delay: 0.35,
        faces: [
            {
                kind: "left",
                draw: (ctx, w, h) => {
                    mono(ctx, ":: DZIŚ", 14, 24, 11, COL.mint)
                    big(ctx, "2 z 6", 14, 72, 40, "#FAFAF8")
                    mono(ctx, "BLOKÓW ZA TOBĄ", 14, 94, 10, "#BFD3C5")
                    ctx.fillStyle = "rgba(250,250,248,0.14)"
                    for (let i = 0; i < 6; i++) {
                        ctx.fillStyle = i < 2 ? COL.mint : i === 2 ? COL.coral : "rgba(250,250,248,0.16)"
                        ctx.fillRect(14 + i * 22, 112, 18, 5)
                    }
                    mono(ctx, "NAST. 18:30 NAUKA", 14, h - 16, 10, "#BFD3C5")
                },
            },
            {
                kind: "right",
                draw: (ctx, w, h) => {
                    mono(ctx, "TERAZ", 14, 24, 10, COL.mint)
                    big(ctx, "Bieg 10 km", 14, 52, 17, "#FAFAF8")
                    ctx.fillStyle = "rgba(250,250,248,0.16)"
                    ctx.fillRect(14, 66, w - 28, 4)
                    ctx.fillStyle = COL.mint
                    ctx.fillRect(14, 66, (w - 28) * 0.62, 4)
                    mono(ctx, "ZOSTAŁO 40 MIN", 14, 90, 10, "#BFD3C5")
                },
            },
            {
                kind: "top",
                draw: (ctx, w, h) => {
                    // znak rhytm na górnej ścianie
                    const s = Math.min(w, h) * 0.42
                    const cell = s * (13 / 48)
                    const gap = s * (4.5 / 48)
                    const roles = [["e", "e", "t"], ["e", "l", "a"], ["l", "a", "b"]]
                    const pal: Record<string, string> = { e: "#33503F", l: "#FAFAF8", a: COL.mint, b: "#BFE6CB", t: COL.coral }
                    const ox = (w - s) / 2
                    const oy = (h - s) / 2
                    for (let r = 0; r < 3; r++)
                        for (let c = 0; c < 3; c++) {
                            ctx.fillStyle = pal[roles[r][c]]
                            ctx.beginPath()
                            ;(ctx as any).roundRect(ox + c * (cell + gap), oy + r * (cell + gap), cell, cell, cell * 0.28)
                            ctx.fill()
                        }
                },
            },
        ],
    })
    // Sport: kilometry z wykresem
    blocks.push({
        x0: 10.6, y0: 4.4, x1: 13.8, y1: 5.8, h: 96, color: COL.mint, delay: 0.55,
        faces: [
            {
                kind: "left",
                draw: (ctx, w, h) => {
                    mono(ctx, ":: SPORT", 12, 22, 10, COL.forest)
                    big(ctx, "42,4 km", 12, 54, 22, COL.forest)
                    ctx.strokeStyle = COL.forest
                    ctx.lineWidth = 2
                    ctx.beginPath()
                    const pts = [0.2, 0.35, 0.3, 0.55, 0.5, 0.7, 0.62, 0.85]
                    pts.forEach((p, i) => {
                        const x = 12 + i * 12
                        const y = h - 10 - p * 18
                        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
                    })
                    ctx.stroke()
                },
            },
            {
                kind: "right",
                draw: (ctx) => {
                    mono(ctx, "CEL 30 KM", 10, 22, 10, COL.forest)
                    big(ctx, "141%", 10, 50, 18, COL.forest)
                },
            },
        ],
    })
    // Sen
    blocks.push({
        x0: 12.4, y0: 7.4, x1: 13.8, y1: 9.8, h: 64, color: COL.sky, delay: 0.7,
        faces: [
            {
                kind: "left",
                draw: (ctx) => {
                    mono(ctx, ":: SEN", 10, 20, 10, "#3B5A86")
                    big(ctx, "7:10 h", 10, 48, 18, "#22344F")
                },
            },
            {
                kind: "right",
                draw: (ctx) => {
                    mono(ctx, "23:40 → 06:50", 10, 22, 10, "#3B5A86")
                    ctx.fillStyle = "#A9C3E6"
                    for (let i = 0; i < 9; i++) ctx.fillRect(10 + i * 12, 54 - [8, 14, 18, 12, 20, 16, 22, 18, 14][i], 7, [8, 14, 18, 12, 20, 16, 22, 18, 14][i])
                },
            },
        ],
    })
    // Nawyki
    blocks.push({
        x0: 14.6, y0: 3.4, x1: 15.8, y1: 4.6, h: 54, color: COL.butter, delay: 0.85,
        faces: [
            { kind: "left", draw: (ctx) => { mono(ctx, "NAWYKI", 9, 18, 9, "#7A5B12"); big(ctx, "3/5", 9, 42, 18, "#3D2E05") } },
        ],
    })
    // Tydzień: słupki godzin, dziś na koralowo
    const hours = [62, 88, 120, 104, 74, 52, 70]
    hours.forEach((hh, i) => {
        blocks.push({
            x0: 3.2 + i * 1.0, y0: 8.2, x1: 3.2 + i * 1.0 + 0.62, y1: 8.82, h: hh,
            color: i === 3 ? COL.coral : i < 3 ? COL.forest : COL.sage, delay: 0.9 + i * 0.07, breathe: i,
        })
    })
    return blocks
}

function floorColor(gx: number, gy: number, mode: Mode) {
    // plama heatmapy nawyków w trybie hero
    if (mode === "hero" && gx >= 14 && gx <= 18 && gy >= 0 && gy <= 2) {
        const v = rand(gx * 31 + gy * 7)
        return v > 0.8 ? COL.sage : v > 0.55 ? COL.mint : v > 0.25 ? COL.mintSoft : COL.mist
    }
    const r = rand(gx * 13.7 + gy * 91.3)
    const pastel = [COL.mintSoft, COL.butter, COL.sky, COL.coralSoft, COL.lav, COL.mist]
    if (r < (mode === "floor" ? 0.16 : 0.12)) return pastel[Math.floor(rand(gx * 5.1 + gy * 3.3) * pastel.length)]
    return COL.tile
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function IsoRhythm(props: Props) {
    const { mode = "hero", tile = 76, animate = true, fade = 0.85, style } = props
    const wrap = React.useRef<HTMLDivElement>(null)
    const cv = React.useRef<HTMLCanvasElement>(null)
    const mouse = React.useRef<{ x: number; y: number } | null>(null)
    const isStatic = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail

    React.useEffect(() => {
        const el = wrap.current
        const canvas = cv.current
        if (!el || !canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const still = isStatic || reduce || !animate
        let W = 0, H = 0, raf = 0
        const t0 = performance.now()
        const blocks = mode === "hero" ? heroBlocks() : []

        const resize = () => {
            const r = el.getBoundingClientRect()
            W = Math.max(200, r.width)
            H = Math.max(160, r.height)
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            canvas.width = Math.round(W * dpr)
            canvas.height = Math.round(H * dpr)
            canvas.style.width = W + "px"
            canvas.style.height = H + "px"
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            if (still) draw(99)
        }

        const draw = (t: number) => {
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, W, H)
            const scale = mode === "wave" ? 1 : Math.min(1.25, Math.max(0.55, W / 1180))
            const a = (tile * scale) / 2
            const b = a * 0.5
            const L = Math.hypot(a, b)
            const cols = mode === "hero" ? 19 : 16
            const rows = mode === "hero" ? 12 : 12
            const cxg = mode === "hero" ? 9.5 : cols / 2
            const cyg = mode === "hero" ? 5.5 : rows / 2
            const ox = W / 2 - (cxg - cyg) * a
            const oy = H * (mode === "hero" ? 0.5 : 0.5) - (cxg + cyg) * b
            const P = (x: number, y: number, z: number) => [ox + (x - y) * a, oy + (x + y) * b - z * scale] as const

            // kafel pod kursorem
            let hx = -99, hy = -99
            if (mouse.current && !still) {
                const mx = mouse.current.x - ox
                const my = mouse.current.y - oy
                const gx = (mx / a + my / b) / 2
                const gy = (my / b - mx / a) / 2
                hx = Math.floor(gx)
                hy = Math.floor(gy)
            }

            if (mode === "wave") {
                drawWave(ctx, t, W, H, scale)
                return
            }

            // podłoga
            const pulseT = (t % 4.2) / 4.2
            const front = -6 + pulseT * (cols + rows + 12)
            const g = 0.05
            for (let gy = -3; gy < rows + 3; gy++)
                for (let gx = -3; gx < cols + 3; gx++) {
                    const [sx, sy] = P(gx + 0.5, gy + 0.5, 0)
                    const dx = (sx - W / 2) / (W * 0.62)
                    const dy = (sy - H / 2) / (H * 0.62)
                    const edge = mode === "floor" ? 0.35 + 0.65 * clamp(Math.hypot(dx, dy) * 1.4 - fade * 0.4) : clamp((1.12 - Math.hypot(dx, dy)) / (1.12 * (1 - fade) + 0.0001 + 0.35))
                    if (edge <= 0.01) continue
                    const appear = still ? 1 : easeOut((t - Math.hypot(dx, dy) * 0.6) / 0.6)
                    let c = floorColor(gx, gy, mode)
                    const d = Math.abs(gx + gy - front)
                    if (d < 2.2) c = mix(c, COL.mint, (1 - d / 2.2) * 0.55)
                    if (gx === hx && gy === hy) c = mix(c, COL.coral, 0.55)
                    ctx.globalAlpha = edge * appear
                    ctx.fillStyle = c
                    ctx.beginPath()
                    const p1 = P(gx + g, gy + g, 0), p2 = P(gx + 1 - g, gy + g, 0), p3 = P(gx + 1 - g, gy + 1 - g, 0), p4 = P(gx + g, gy + 1 - g, 0)
                    ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.closePath()
                    ctx.fill()
                }
            ctx.globalAlpha = 1

            // bloki, od najdalszego
            const sorted = [...blocks].sort((p, q) => p.x1 + p.y1 - (q.x1 + q.y1))
            for (const bl of sorted) {
                const grow = still ? 1 : easeOut((t - bl.delay) / 1.1)
                if (grow <= 0.001) continue
                const breathe = bl.breathe !== undefined && !still ? 1 + 0.06 * Math.sin(t * 1.7 + bl.breathe * 0.9) : 1
                const h = bl.h * grow * breathe
                const { x0, y0, x1, y1 } = bl
                const poly = (pts: (readonly [number, number])[], fill: string) => {
                    ctx.fillStyle = fill
                    ctx.beginPath()
                    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])))
                    ctx.closePath()
                    ctx.fill()
                }
                // cień
                ctx.globalAlpha = 0.1 * grow
                poly([P(x0 + 0.3, y1, 0), P(x1 + 0.3, y1, 0), P(x1 + 0.6, y1 + 0.4, 0), P(x0 + 0.6, y1 + 0.4, 0)], COL.forest)
                ctx.globalAlpha = 1
                poly([P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, h), P(x0, y1, h)], shade(bl.color, 0.9))
                poly([P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, h), P(x1, y0, h)], shade(bl.color, 0.78))
                poly([P(x0, y0, h), P(x1, y0, h), P(x1, y1, h), P(x0, y1, h)], bl.color)
                if (bl.faces && grow > 0.85) {
                    ctx.globalAlpha = clamp((grow - 0.85) / 0.15)
                    for (const f of bl.faces) {
                        ctx.save()
                        if (f.kind === "left") {
                            const o = P(x0, y1, h)
                            const fw = (x1 - x0) * L, fh = h * scale
                            ctx.beginPath(); const q = [P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, h), P(x0, y1, h)]; q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip()
                            ctx.transform(a / L, b / L, 0, 1, o[0], o[1])
                            ctx.scale(scale, scale)
                            f.draw(ctx, fw / scale, fh / scale)
                        } else if (f.kind === "right") {
                            const o = P(x1, y1, h)
                            const fw = (y1 - y0) * L, fh = h * scale
                            ctx.beginPath(); const q = [P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, h), P(x1, y0, h)]; q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip()
                            ctx.transform(a / L, -b / L, 0, 1, o[0], o[1])
                            ctx.scale(scale, scale)
                            f.draw(ctx, fw / scale, fh / scale)
                        } else {
                            const o = P(x0, y0, h)
                            ctx.transform(a / L, b / L, -a / L, b / L, o[0], o[1])
                            f.draw(ctx, (x1 - x0) * L, (y1 - y0) * L)
                        }
                        ctx.restore()
                    }
                    ctx.globalAlpha = 1
                }
            }
        }

        const drawWave = (c: CanvasRenderingContext2D, t: number, W: number, H: number, scale: number) => {
            const n = 26
            const a = Math.min(26, W / 52)
            const b = a * 0.5
            const total = n * 0.75
            const ox = W / 2 - (total / 2 - 1.5) * a
            const oy = H * 0.55 - (total / 2 + 1.5) * b
            const P = (x: number, y: number, z: number) => [ox + (x - y) * a, oy + (x + y) * b - z] as const
            for (let i = 0; i < n; i++) {
                const x0 = i * 0.75, x1 = x0 + 0.32, y0 = 0, y1 = 3
                const phase = still ? 0.6 : t * 1.4
                const h = H * (0.12 + 0.3 * (0.5 + 0.5 * Math.sin(i * 0.36 - phase)))
                const k = i / (n - 1)
                const col = i === n - 1 ? COL.coral : k < 0.5 ? mix(COL.mist, COL.mint, k * 2) : mix(COL.mint, COL.forest, (k - 0.5) * 2)
                c.globalAlpha = clamp(0.25 + k * 1.2)
                const poly = (pts: (readonly [number, number])[], fill: string) => { c.fillStyle = fill; c.beginPath(); pts.forEach((p, j) => (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill() }
                poly([P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, h), P(x0, y1, h)], shade(col, 0.92))
                poly([P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, h), P(x1, y0, h)], shade(col, 0.8))
                poly([P(x0, y0, h), P(x1, y0, h), P(x1, y1, h), P(x0, y1, h)], col)
            }
            c.globalAlpha = 1
        }

        const loop = () => {
            draw((performance.now() - t0) / 1000)
            raf = requestAnimationFrame(loop)
        }
        const ro = new ResizeObserver(resize)
        ro.observe(el)
        resize()
        let visible = true
        const io = new IntersectionObserver((e) => {
            visible = e[0]?.isIntersecting ?? true
            if (!still) {
                cancelAnimationFrame(raf)
                if (visible) raf = requestAnimationFrame(loop)
            }
        })
        io.observe(el)
        const onMove = (e: PointerEvent) => {
            const r = el.getBoundingClientRect()
            mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top }
        }
        const onLeave = () => (mouse.current = null)
        el.addEventListener("pointermove", onMove)
        el.addEventListener("pointerleave", onLeave)
        if (!still) raf = requestAnimationFrame(loop)
        // przerysuj po wczytaniu fontów
        ;(document as any).fonts?.ready?.then(() => still && draw(99))
        return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
            io.disconnect()
            el.removeEventListener("pointermove", onMove)
            el.removeEventListener("pointerleave", onLeave)
        }
    }, [mode, tile, animate, fade, isStatic])

    return (
        <div ref={wrap} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", ...style }} aria-hidden="true">
            <canvas ref={cv} style={{ position: "absolute", left: 0, top: 0, display: "block" }} />
        </div>
    )
}


addPropertyControls(IsoRhythm, {
    mode: { type: ControlType.Enum, title: "Tryb", options: ["hero", "floor", "wave"], optionTitles: ["Scena", "Podłoga", "Fala"], defaultValue: "hero" },
    tile: { type: ControlType.Number, title: "Kafel", min: 30, max: 140, step: 2, defaultValue: 76, hidden: (p: Props) => p.mode === "wave" },
    fade: { type: ControlType.Number, title: "Wygaszenie", min: 0, max: 1, step: 0.05, defaultValue: 0.85, hidden: (p: Props) => p.mode === "wave" },
    animate: { type: ControlType.Boolean, title: "Animacja", defaultValue: true },
})
