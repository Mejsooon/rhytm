import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

/**
 * PixelBands — tło hero w stylu Ferndesk: delikatna siatka linii i pikselowe (ditherowane)
 * pasy w kolorach kategorii z aplikacji rhytm: Sport → Dom → Projekty → Sage.
 * Przejścia między kolorami to dithering macierzą Bayera 4×4, piksel po pikselu.
 * Pod kursorem piksele lekko „falują” (wyłączone przy ograniczeniu animacji).
 * Wstaw absolutnie, przypięte do wszystkich krawędzi sekcji, pod treścią.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 1200
 */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

interface Props {
    bandsTop: number
    pixel: number
    fade: number
    solid: number
    c1: string; c2: string; c3: string; c4: string; c5: string
    grid: boolean
    gridSize: number
    gridColor: string
    gridBottom: number
    interactive: boolean
    style?: React.CSSProperties
}

export default function PixelBands(props: Props) {
    const { bandsTop, pixel, fade, solid, c1, c2, c3, c4, c5, grid, gridSize, gridColor, gridBottom, interactive, style } = props
    const wrap = React.useRef<HTMLDivElement>(null)
    const cv = React.useRef<HTMLCanvasElement>(null)

    React.useEffect(() => {
        const canvas = cv.current
        const box = wrap.current
        if (!canvas || !box) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const reduced = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const live = interactive && !reduced && RenderTarget.current() !== RenderTarget.canvas
        const colors = [c1, c2, c3, c4, c5].filter(Boolean)
        let W = 0, H = 0, raf = 0
        let mouse: { x: number; y: number } | null = null
        let wave = 0 // 0..1, wygasa po zatrzymaniu kursora

        const draw = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            W = box.clientWidth
            H = box.clientHeight
            if (!W || !H) return
            if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
                canvas.width = Math.round(W * dpr)
                canvas.height = Math.round(H * dpr)
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, W, H)
            // siatka
            if (grid && gridSize > 4) {
                ctx.strokeStyle = gridColor
                ctx.lineWidth = 1
                ctx.beginPath()
                const off = (W / 2) % gridSize
                const gb = Math.min(H, gridBottom > 0 ? gridBottom : H)
                for (let x = off; x <= W; x += gridSize) {
                    ctx.moveTo(Math.round(x) + 0.5, 0)
                    ctx.lineTo(Math.round(x) + 0.5, gb)
                }
                for (let y = gridSize; y <= gb; y += gridSize) {
                    ctx.moveTo(0, Math.round(y) + 0.5)
                    ctx.lineTo(W, Math.round(y) + 0.5)
                }
                ctx.stroke()
            }
            // pasy: przejście (fade) do koloru, potem pełny kolor (solid), i tak dalej
            const p = Math.max(2, pixel)
            const cols = Math.ceil(W / p)
            const segH = fade + solid
            const top = Math.round(bandsTop / p) * p
            const rows = Math.ceil((H - top) / p)
            for (let r = 0; r < rows; r++) {
                const y = top + r * p
                const local = y - top
                let seg = Math.floor(local / segH)
                const within = local - seg * segH
                let from = seg - 1, to = seg, f = within < fade ? within / fade : 1
                if (seg >= colors.length) { from = to = colors.length - 1; f = 1 }
                for (let c = 0; c < cols; c++) {
                    const x = c * p
                    let ff = f
                    if (mouse && wave > 0.01 && f < 1) {
                        const dx = x - mouse.x, dy = y - mouse.y
                        const d = Math.sqrt(dx * dx + dy * dy)
                        if (d < 180) ff = f + (1 - d / 180) * 0.45 * wave * Math.sin(d / 18 - performance.now() / 160)
                    }
                    const th = BAYER[(r % 4) * 4 + (c % 4)]
                    const idx = ff > th ? to : from
                    if (idx < 0) continue
                    ctx.fillStyle = colors[Math.min(idx, colors.length - 1)]
                    ctx.fillRect(x, y, p, p)
                }
            }
        }
        const loop = () => {
            wave *= 0.96
            draw()
            if (wave > 0.01) raf = requestAnimationFrame(loop)
            else raf = 0
        }
        const onMove = (e: PointerEvent) => {
            const r = box.getBoundingClientRect()
            mouse = { x: e.clientX - r.left, y: e.clientY - r.top }
            if (mouse.y < bandsTop - 120) return
            wave = 1
            if (!raf) raf = requestAnimationFrame(loop)
        }
        draw()
        const ro = new ResizeObserver(() => draw())
        ro.observe(box)
        const stage = (box.closest("section") as HTMLElement | null) || box.parentElement
        if (live) stage?.addEventListener("pointermove", onMove)
        return () => {
            ro.disconnect()
            cancelAnimationFrame(raf)
            if (live) stage?.removeEventListener("pointermove", onMove)
        }
    }, [bandsTop, pixel, fade, solid, c1, c2, c3, c4, c5, grid, gridSize, gridColor, gridBottom, interactive])

    return (
        <div ref={wrap} style={{ ...style, position: "relative", width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none" }} aria-hidden="true">
            <canvas ref={cv} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", imageRendering: "pixelated" }} />
        </div>
    )
}

PixelBands.displayName = "Pixel Bands"
PixelBands.defaultProps = {
    bandsTop: 640, pixel: 6, fade: 96, solid: 36,
    c1: "#F3A06F", c2: "#F0CF72", c3: "#86CFA0", c4: "#3F7350", c5: "#1D3527",
    grid: true, gridSize: 80, gridColor: "rgba(24,24,27,0.055)", gridBottom: 0, interactive: true,
}

addPropertyControls(PixelBands, {
    bandsTop: { type: ControlType.Number, title: "Start pasów", min: 0, max: 3000, step: 8, unit: "px" },
    pixel: { type: ControlType.Number, title: "Piksel", min: 2, max: 24, step: 1, unit: "px" },
    fade: { type: ControlType.Number, title: "Przejście", min: 8, max: 400, step: 8, unit: "px" },
    solid: { type: ControlType.Number, title: "Pełny kolor", min: 0, max: 400, step: 8, unit: "px" },
    c1: { type: ControlType.Color, title: "Kolor 1" },
    c2: { type: ControlType.Color, title: "Kolor 2" },
    c3: { type: ControlType.Color, title: "Kolor 3" },
    c4: { type: ControlType.Color, title: "Kolor 4" },
    c5: { type: ControlType.Color, title: "Kolor 5" },
    grid: { type: ControlType.Boolean, title: "Siatka" },
    gridSize: { type: ControlType.Number, title: "Oczko siatki", min: 16, max: 200, step: 4, unit: "px", hidden: (p: any) => !p.grid },
    gridColor: { type: ControlType.Color, title: "Kolor siatki", hidden: (p: any) => !p.grid },
    gridBottom: { type: ControlType.Number, title: "Siatka do (0 = całość)", min: 0, max: 3000, step: 8, unit: "px", hidden: (p: any) => !p.grid },
    interactive: { type: ControlType.Boolean, title: "Reaguje na kursor" },
})
