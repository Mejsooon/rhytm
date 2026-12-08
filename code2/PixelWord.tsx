import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

/**
 * PixelWord — pas siatki z kwadracików (jak Calm Grid), przez który powoli przepływa
 * od lewej do prawej napis złożony z kwadracików. Kursor zapala pola wokół siebie,
 * ale napis zostaje. Przy ograniczeniu animacji napis stoi w miejscu.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1200
 */

interface Props {
    text: string
    cell: number
    gap: number
    radius: number
    padRows: number
    speed: number
    letterColor: string
    letterAccent: string
    lineColor: string
    color: string
    reach: number
    style?: React.CSSProperties
}

// litery 5 kolumn × 9 rzędów (2 ostatnie rzędy to miejsce na ogonki, np. „y”)
const FONT: Record<string, string[]> = {
    r: [".....", ".....", "#.##.", "##..#", "#....", "#....", "#....", ".....", "....."],
    h: ["#....", "#....", "#.##.", "##..#", "#...#", "#...#", "#...#", ".....", "....."],
    y: [".....", ".....", "#...#", "#...#", "#...#", "#..##", ".##.#", "....#", ".###."],
    t: [".#...", ".#...", "####.", ".#...", ".#...", ".#..#", "..##.", ".....", "....."],
    m: [".....", ".....", "##.#.", "#.#.#", "#.#.#", "#.#.#", "#.#.#", ".....", "....."],
    " ": [".....", ".....", ".....", ".....", ".....", ".....", ".....", ".....", "....."],
}
const GLYPH_H = 9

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
    return [63, 115, 80]
}

// napis jako lista kolumn (każda kolumna to tablica 0/1 w pionie), z przerwą na końcu
function buildColumns(text: string): number[][] {
    const cols: number[][] = []
    const chars = (text || "rhytm").toLowerCase().split("")
    for (const ch of chars) {
        const g = FONT[ch] || FONT[" "]
        for (let x = 0; x < 5; x++) cols.push(g.map((row) => (row[x] === "#" ? 1 : 0)))
        cols.push(new Array(GLYPH_H).fill(0))
    }
    for (let i = 0; i < 9; i++) cols.push(new Array(GLYPH_H).fill(0))
    return cols
}

export default function PixelWord(props: Props) {
    const { text, cell, gap, radius, padRows, speed, letterColor, letterAccent, lineColor, color, reach, style } = props
    const step = Math.max(4, cell + gap)
    const rows = GLYPH_H + 2 * padRows
    const height = rows * step - gap
    const wrap = React.useRef<HTMLDivElement>(null)
    const cv = React.useRef<HTMLCanvasElement>(null)

    React.useEffect(() => {
        const el = wrap.current
        const canvas = cv.current
        if (!el || !canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        const word = buildColumns(text)
        const L = toRgb(letterColor), A = toRgb(letterAccent), C = toRgb(color)
        let W = 0, cols = 0, x0 = 0
        let hot = new Float32Array(0)
        let mx = -9999, my = -9999, moved = false
        let raf = 0, running = false, visible = true
        const t0 = performance.now()

        const size = () => {
            const r = el.getBoundingClientRect()
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            W = Math.max(1, r.width)
            canvas.width = Math.round(W * dpr)
            canvas.height = Math.round(height * dpr)
            canvas.style.width = W + "px"
            canvas.style.height = height + "px"
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            cols = Math.max(1, Math.floor((W + gap) / step))
            x0 = (W - (cols * step - gap)) / 2
            hot = new Float32Array(cols * rows)
            draw(performance.now())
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

        const draw = (now: number) => {
            ctx.clearRect(0, 0, W, height)
            ctx.lineWidth = 1
            // przesunięcie napisu w kolumnach: napis wjeżdża z lewej i płynie w prawo
            const shift = reduce ? 0 : Math.floor(((now - t0) / 1000) * speed)
            const n = word.length
            let active = false
            for (let j = 0; j < rows; j++) {
                for (let i = 0; i < cols; i++) {
                    const x = Math.round(x0 + i * step) + 0.5
                    const y = Math.round(j * step) + 0.5
                    const gy = j - padRows
                    let on = 0
                    if (gy >= 0 && gy < GLYPH_H) {
                        const wi = (((i - shift) % n) + n) % n
                        on = word[wi][gy]
                    }
                    const k = j * cols + i
                    const e = hot[k]
                    rr(x, y, cell, radius)
                    if (on) {
                        // lekka zmienność tonu, żeby litery wyglądały jak dni w heatmapie
                        const v = (Math.sin(i * 7.13 + j * 3.71) + 1) / 2
                        const c = v > 0.72 ? A : L
                        ctx.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (0.82 + 0.18 * v).toFixed(3) + ")"
                        ctx.fill()
                    } else if (e > 0.02) {
                        active = true
                        ctx.fillStyle = "rgba(" + C[0] + "," + C[1] + "," + C[2] + "," + (0.6 * Math.min(1, e)).toFixed(3) + ")"
                        ctx.fill()
                    } else {
                        ctx.strokeStyle = lineColor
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
                if (px > -reach && py > -reach && px < W + reach && py < height + reach) {
                    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
                        const d = Math.hypot(x0 + i * step + cell / 2 - px, j * step + cell / 2 - py)
                        if (d >= reach) continue
                        const v = Math.pow(1 - d / reach, 2)
                        const k = j * cols + i
                        if (v > hot[k]) hot[k] = v
                    }
                }
            }
            for (let k = 0; k < hot.length; k++) hot[k] *= 0.95
            draw(now)
            if (visible) raf = requestAnimationFrame(tick)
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
        }

        size()
        const ro = new ResizeObserver(size)
        ro.observe(el)
        let io: IntersectionObserver | null = null
        if (!reduce) {
            window.addEventListener("pointermove", onMove, { passive: true })
            if (typeof IntersectionObserver !== "undefined") {
                io = new IntersectionObserver((es) => {
                    visible = es[0].isIntersecting
                    if (visible) start()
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
    }, [text, cell, gap, radius, padRows, speed, letterColor, letterAccent, lineColor, color, reach, step, rows, height])

    return (
        <div ref={wrap} role="img" aria-label={text || "rhytm"} style={{ ...style, position: "relative", width: "100%", height, overflow: "hidden" }}>
            <canvas ref={cv} style={{ position: "absolute", left: 0, top: 0, display: "block" }} />
        </div>
    )
}

PixelWord.displayName = "Pixel Word"
PixelWord.defaultProps = { text: "rhytm", cell: 18, gap: 5, radius: 4, padRows: 2, speed: 4, letterColor: "#3F7350", letterAccent: "#1D3527", lineColor: "rgba(24,24,27,0.06)", color: "#86CFA0", reach: 140 }

addPropertyControls(PixelWord, {
    text: { type: ControlType.String, title: "Napis", description: "Litery: r, h, y, t, m i spacja." },
    speed: { type: ControlType.Number, title: "Prędkość", min: 0, max: 20, step: 0.5, unit: "kol./s" },
    cell: { type: ControlType.Number, title: "Kwadrat", min: 6, max: 48, step: 1, unit: "px" },
    gap: { type: ControlType.Number, title: "Odstęp", min: 0, max: 16, step: 1, unit: "px" },
    radius: { type: ControlType.Number, title: "Zaokrąglenie", min: 0, max: 12, step: 1 },
    padRows: { type: ControlType.Number, title: "Rzędy nad i pod", min: 0, max: 8, step: 1 },
    letterColor: { type: ControlType.Color, title: "Litery" },
    letterAccent: { type: ControlType.Color, title: "Litery (akcent)" },
    lineColor: { type: ControlType.Color, title: "Obrys" },
    color: { type: ControlType.Color, title: "Kursor" },
    reach: { type: ControlType.Number, title: "Zasięg kursora", min: 40, max: 400, step: 10, unit: "px" },
})
