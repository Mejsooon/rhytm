import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Wykres z kwadracików znaku rhytm. Pola zapalają się po kolei, gdy wykres wjeżdża na ekran.

interface Props {
    mode: "grid" | "rise" | "bars"
    cols: number
    rows: number
    filled: number
    values: string
    gap: number
    style?: React.CSSProperties
}

const EMPTY = "#F1F0EC"
const SHADES = ["#CFEBD8", "#86CFA0", "#3F7350", "#1D3527"]
const TODAY = "#F3A06F"

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function CellViz(props: Props) {
    const { mode = "grid", cols = 7, rows = 4, filled = 12, values = "2,3,3,5,4,6,7", gap = 0.22, style } = props
    const ref = React.useRef<HTMLDivElement>(null)
    const isStatic = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail
    const [shown, setShown] = React.useState(isStatic)
    const [size, setSize] = React.useState({ w: 320, h: 200 })

    React.useEffect(() => {
        const el = ref.current
        if (!el) return
        const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(); setSize({ w: Math.max(40, r.width), h: Math.max(40, r.height) }) })
        ro.observe(el)
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (reduce) setShown(true)
        const io = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) { setShown(true); io.disconnect() } }, { threshold: 0.35 })
        io.observe(el)
        return () => { ro.disconnect(); io.disconnect() }
    }, [])

    // komórki: [kolumna, wiersz od dołu, kolor, kolejność]
    const cells: [number, number, string, number][] = []
    const vals = values.split(",").map((v) => parseFloat(v.trim())).filter((v) => !isNaN(v))
    let C = cols, R = rows
    if (mode === "grid") {
        let k = 0
        for (let r = 0; r < rows; r++)
            for (let c = 0; c < cols; c++) {
                const i = r * cols + c
                const on = i < filled
                const isLast = i === filled - 1
                const shade = SHADES[Math.min(3, Math.floor((i / Math.max(1, filled)) * 4))]
                cells.push([c, rows - 1 - r, on ? (isLast ? TODAY : shade) : EMPTY, on ? k++ : 999])
            }
    } else {
        const list = vals.length ? vals : [1, 2, 3]
        C = list.length
        R = Math.max(rows, Math.ceil(Math.max(...list)))
        let k = 0
        list.forEach((v, c) => {
            const h = Math.round(v)
            for (let r = 0; r < R; r++) {
                const on = r < h
                const isTop = c === list.length - 1 && r === h - 1
                const shade = mode === "rise" ? SHADES[Math.min(3, Math.floor((c / list.length) * 4))] : SHADES[Math.min(3, 1 + Math.floor((r / R) * 3))]
                if (on || mode === "bars") cells.push([c, r, on ? (isTop ? TODAY : shade) : EMPTY, on ? k++ : 999])
            }
        })
    }
    const step = Math.min(size.w / C, size.h / R)
    const cs = step * (1 - gap)
    const ox = (size.w - step * C) / 2 + (step - cs) / 2
    const oy = (size.h - step * R) / 2 + (step - cs) / 2

    return (
        <div ref={ref} aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", ...style }}>
            {cells.map(([c, r, col, k], i) => {
                const lit = col !== EMPTY
                const on = shown || !lit
                return (
                    <div key={i} style={{
                        position: "absolute",
                        left: ox + c * step,
                        top: oy + (R - 1 - r) * step,
                        width: cs, height: cs, borderRadius: cs * 0.28,
                        background: lit && !on ? EMPTY : col,
                        transform: lit && !on ? "scale(0.6)" : "scale(1)",
                        transition: lit ? `background 380ms ease ${k * 28}ms, transform 520ms cubic-bezier(.34,1.56,.64,1) ${k * 28}ms` : undefined,
                    }} />
                )
            })}
        </div>
    )
}

addPropertyControls(CellViz, {
    mode: { type: ControlType.Enum, title: "Tryb", options: ["grid", "rise", "bars"], optionTitles: ["Siatka", "Schody", "Słupki"], defaultValue: "grid" },
    cols: { type: ControlType.Number, title: "Kolumny", min: 1, max: 40, defaultValue: 7, hidden: (p: Props) => p.mode !== "grid" },
    rows: { type: ControlType.Number, title: "Wiersze", min: 1, max: 20, defaultValue: 4 },
    filled: { type: ControlType.Number, title: "Wypełnione", min: 0, max: 400, defaultValue: 12, hidden: (p: Props) => p.mode !== "grid" },
    values: { type: ControlType.String, title: "Wartości", defaultValue: "2,3,3,5,4,6,7", hidden: (p: Props) => p.mode === "grid" },
    gap: { type: ControlType.Number, title: "Odstęp", min: 0, max: 0.6, step: 0.02, defaultValue: 0.22 },
})
