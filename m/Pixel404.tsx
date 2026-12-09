import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// „404” ułożone z kratek kalendarza; jedna kratka (dzień) wypadła i miga na koralowo.

const EMPTY = "#F1F0EC", FOREST = "#1D3527", SAGE = "#3F7350", MINT = "#86CFA0", SOFT = "#DCE7DF", CORAL = "#F3A06F"

const DIG: Record<string, string[]> = {
    "4": ["101", "101", "111", "001", "001"],
    "0": ["111", "101", "101", "101", "111"],
}

const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Pixel404({ cell = 28, gap = 6, style }: { cell: number; gap: number; style?: React.CSSProperties }) {
    const isStatic = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail
    const [t, setT] = React.useState(isStatic ? 10 : 0)
    React.useEffect(() => {
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (isStatic || reduce) { setT(10); return }
        let raf = 0, start = 0
        const loop = (now: number) => {
            if (!start) start = now
            setT((now - start) / 1000)
            raf = requestAnimationFrame(loop)
        }
        raf = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(raf)
    }, [isStatic])

    // siatka: 3 cyfry po 3 kolumny + 1 kolumna odstępu, z ramką 1 kratki
    const glyphs = ["4", "0", "4"]
    const cols = 1 + 3 * 3 + 2 + 1, rows = 7
    const missing = { c: 6, r: 3 } // środek zera — „dzień, który wypadł”
    const cells: React.ReactNode[] = []
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            let on = false
            const gr = r - 1
            if (gr >= 0 && gr < 5) {
                const x = c - 1
                const gi = Math.floor(x / 4), gx = x % 4
                if (x >= 0 && gi < 3 && gx < 3) on = DIG[glyphs[gi]][gr][gx] === "1"
            }
            const idx = r * cols + c
            const delay = 0.15 + (c / cols) * 0.7 + rnd(idx) * 0.15
            const p = Math.max(0, Math.min(1, (t - delay) / 0.25))
            const isMiss = c === missing.c && r === missing.r
            let bg = EMPTY, op = 1, sc = 1
            if (on) {
                bg = rnd(idx * 3) > 0.88 ? SAGE : FOREST
                op = 0.25 + 0.75 * p
                sc = 0.6 + 0.4 * p
            } else if (isMiss) {
                const blink = 0.5 + 0.5 * Math.sin(t * 3.2)
                bg = CORAL
                op = t > 1.2 ? 0.35 + 0.65 * blink : 0
            } else if ((r === 0 || r === rows - 1 || c === 0 || c === cols - 1) && rnd(idx * 7) > 0.7) {
                bg = rnd(idx) > 0.35 ? SOFT : MINT
                op = (0.5 + 0.3 * rnd(idx * 11)) * p
            }
            cells.push(<i key={idx} style={{ width: cell, height: cell, borderRadius: Math.max(2, cell * 0.14), background: bg, opacity: op, transform: `scale(${sc})`, outline: isMiss ? `1px dashed ${CORAL}` : "none", outlineOffset: 2 }} />)
        }
    }
    return (
        <div style={{ display: "flex", justifyContent: "center", width: "100%", ...style }}>
            <div role="img" aria-label="404" style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gap, padding: gap * 2, border: "1px solid #ECEAE4", borderRadius: 4, background: "#FCFCFB", backgroundImage: "radial-gradient(#ECEAE4 1px, transparent 1px)", backgroundSize: "12px 12px" }}>
                {cells}
            </div>
        </div>
    )
}

Pixel404.displayName = "Pixel 404"
addPropertyControls(Pixel404, {
    cell: { type: ControlType.Number, title: "Kratka", min: 10, max: 48, defaultValue: 28 },
    gap: { type: ControlType.Number, title: "Odstęp", min: 2, max: 12, defaultValue: 6 },
})
