import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

// Linie konstrukcyjne (przerywane szyny z krzyżykami na rogach) albo papier w kratkę pod makietą.

interface Props {
    mode: "rails" | "paper"
    inset: number
    top: boolean
    bottom: boolean
    color: string
    tick: string
    cell: number
    fadePaper: boolean
    style?: React.CSSProperties
}

function Cross({ x, y, color, right }: { x: number; y: number | string; color: string; right?: boolean }) {
    const pos: React.CSSProperties = right ? { right: x - 5 } : { left: x - 5 }
    return (
        <div style={{ position: "absolute", top: typeof y === "number" ? y - 5 : y, ...pos, width: 11, height: 11, pointerEvents: "none" }}>
            <div style={{ position: "absolute", left: 5, top: 0, width: 1, height: 11, background: color }} />
            <div style={{ position: "absolute", left: 0, top: 5, width: 11, height: 1, background: color }} />
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function Rails(props: Props) {
    const { mode = "rails", inset = 32, top = true, bottom = false, color = "#E4E4E7", tick = "#A1A1AA", cell = 24, fadePaper = true, style } = props
    if (mode === "paper") {
        const mask = fadePaper ? "radial-gradient(ellipse 75% 70% at 50% 45%, #000 40%, transparent 100%)" : undefined
        return (
            <div
                aria-hidden="true"
                style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none",
                    backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
                    backgroundSize: `${cell}px ${cell}px`,
                    backgroundPosition: "center center",
                    WebkitMaskImage: mask,
                    maskImage: mask,
                    ...style,
                }}
            />
        )
    }
    const dash = `repeating-linear-gradient(to bottom, ${color} 0 4px, transparent 4px 8px)`
    const dashH = `repeating-linear-gradient(to right, ${color} 0 4px, transparent 4px 8px)`
    return (
        <div aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", pointerEvents: "none", ...style }}>
            <div style={{ position: "absolute", left: inset, top: 0, bottom: 0, width: 1, backgroundImage: dash }} />
            <div style={{ position: "absolute", right: inset, top: 0, bottom: 0, width: 1, backgroundImage: dash }} />
            {top && <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1, backgroundImage: dashH }} />}
            {bottom && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 1, backgroundImage: dashH }} />}
            {top && <Cross x={inset} y={0} color={tick} />}
            {top && <Cross x={inset} y={0} color={tick} right />}
            {bottom && <Cross x={inset} y="calc(100% - 5px)" color={tick} />}
            {bottom && <Cross x={inset} y="calc(100% - 5px)" color={tick} right />}
        </div>
    )
}

addPropertyControls(Rails, {
    mode: { type: ControlType.Enum, title: "Tryb", options: ["rails", "paper"], optionTitles: ["Szyny", "Kratka"], defaultValue: "rails" },
    inset: { type: ControlType.Number, title: "Odsunięcie", min: 0, max: 200, defaultValue: 32, hidden: (p: Props) => p.mode === "paper" },
    top: { type: ControlType.Boolean, title: "Góra", defaultValue: true, hidden: (p: Props) => p.mode === "paper" },
    bottom: { type: ControlType.Boolean, title: "Dół", defaultValue: false, hidden: (p: Props) => p.mode === "paper" },
    cell: { type: ControlType.Number, title: "Kratka", min: 8, max: 80, defaultValue: 24, hidden: (p: Props) => p.mode !== "paper" },
    fadePaper: { type: ControlType.Boolean, title: "Wygaś brzegi", defaultValue: true, hidden: (p: Props) => p.mode !== "paper" },
    color: { type: ControlType.Color, title: "Linia", defaultValue: "#E4E4E7" },
    tick: { type: ControlType.Color, title: "Krzyżyk", defaultValue: "#A1A1AA", hidden: (p: Props) => p.mode === "paper" },
})
