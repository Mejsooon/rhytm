import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Sekcja „Dla kogo”: cztery profile w siatce z liniami włosowymi + pas zasad.

const INK = "#18181B", MUTED = "#71717A", LINE = "#ECEAE4", EMPTY = "#F1F0EC"
const FOREST = "#1D3527", SAGE = "#3F7350", MINT = "#86CFA0", CORAL = "#F3A06F", BUTTER = "#F0CF72", BLUE = "#8FB3E8"
const MONO = "'Geist Mono', ui-monospace, monospace"
const SANS = "'DM Sans', 'Inter', sans-serif"
const UI = "'Inter', system-ui, sans-serif"

const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

type Persona = {
    tag: string; title: string; desc: string; stat: string; statLabel: string; color: string
    kind: "week" | "bars" | "rise" | "heat"
    points: string[]
}

const PERSONAS: Persona[] = [
    { tag: "A · STUDIA", title: "Studenci", desc: "Zajęcia, kolokwia i nauka w jednym tygodniu. Terminy same wskakują w bloki.", stat: "14 h", statLabel: "nauki w tygodniu", color: SAGE, kind: "week", points: ["Plan zajęć jako bloki", "Terminy i kolokwia", "Nauka bez przegapionych dni"] },
    { tag: "B · SPORT", title: "Biegacze i siłownia", desc: "Treningi w kalendarzu, a kilometry, tempo i serie liczą się same.", stat: "32 km", statLabel: "w tym tygodniu", color: CORAL, kind: "bars", points: ["Biegi i siłownia w planie", "Statystyki bez arkuszy", "Widać postęp tydzień do tygodnia"] },
    { tag: "C · PROJEKTY", title: "Projekty po godzinach", desc: "Side project, który nie ginie między pracą, nauką i resztą życia.", stat: "+5 h", statLabel: "na projekt tygodniowo", color: BLUE, kind: "rise", points: ["Stały blok na projekt", "Zadania przy bloku", "Postęp w liczbach"] },
    { tag: "D · RUTYNA", title: "Rutyna i sen", desc: "Nawyki z serią i dziennik snu. Spokojnie, bez presji i czerwonych alarmów.", stat: "21 dni", statLabel: "serii nawyku", color: BUTTER, kind: "heat", points: ["Nawyki z heatmapą", "Dziennik snu", "Rutyna, która się trzyma"] },
]

const RULES = [
    ["01", "Jedno miejsce zamiast pięciu"],
    ["02", "„Teraz” zamiast listy wszystkiego"],
    ["03", "Rutyna bez presji"],
    ["04", "Postęp, który widać"],
    ["05", "Klawiatura zamiast klikania"],
    ["06", "Spokojny interfejs"],
]

function Viz({ p, k, seed }: { p: Persona; k: number; seed: number }) {
    // k: 0..1 postęp wypełniania
    const box: React.CSSProperties = { width: "100%", height: 132, display: "grid", gap: 4 }
    if (p.kind === "week") {
        const cols = 7, rows = 6
        return (
            <div style={{ ...box, gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
                {Array.from({ length: cols * rows }, (_, i) => {
                    const c = i % cols, r = Math.floor(i / cols)
                    const on = c < 5 ? rnd(seed + i) > 0.38 : rnd(seed + i) > 0.8
                    const shown = on && (c * rows + r) / (cols * rows) <= k
                    const accent = on && rnd(seed + i * 3) > 0.82
                    return <i key={i} style={{ borderRadius: 2, background: shown ? (accent ? FOREST : p.color) : EMPTY, opacity: shown ? (accent ? 1 : 0.55 + 0.45 * rnd(seed + i * 7)) : 1, transition: "background 200ms, opacity 200ms" }} />
                })}
            </div>
        )
    }
    if (p.kind === "bars") {
        const vals = [0.35, 0, 0.6, 0.25, 0, 0.9, 0.45]
        return (
            <div style={{ ...box, gridTemplateColumns: "repeat(7, 1fr)", alignItems: "end" }}>
                {vals.map((v, i) => {
                    const cells = 8, filled = Math.round(v * cells * Math.min(1, k * 1.2))
                    return (
                        <div key={i} style={{ height: "100%", display: "grid", gridTemplateRows: `repeat(${cells}, 1fr)`, gap: 3 }}>
                            {Array.from({ length: cells }, (_, j) => {
                                const on = cells - j <= filled
                                return <i key={j} style={{ borderRadius: 2, background: on ? (i === 5 ? FOREST : p.color) : EMPTY, transition: "background 200ms" }} />
                            })}
                        </div>
                    )
                })}
            </div>
        )
    }
    if (p.kind === "rise") {
        const cols = 12, rows = 6
        return (
            <div style={{ ...box, gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
                {Array.from({ length: cols * rows }, (_, i) => {
                    const c = i % cols, r = rows - 1 - Math.floor(i / cols)
                    const h = Math.round(1 + (c / (cols - 1)) * (rows - 1) * (0.8 + 0.2 * rnd(seed + c)))
                    const on = r < h && c / cols <= k
                    return <i key={i} style={{ borderRadius: 2, background: on ? (r === h - 1 ? FOREST : p.color) : EMPTY, opacity: on && r !== h - 1 ? 0.7 : 1, transition: "background 200ms" }} />
                })}
            </div>
        )
    }
    const cols = 12, rows = 5
    return (
        <div style={{ ...box, gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
            {Array.from({ length: cols * rows }, (_, i) => {
                const idx = i
                const on = rnd(seed + idx) > 0.22 && idx / (cols * rows) <= k
                const lvl = rnd(seed + idx * 5)
                return <i key={i} style={{ borderRadius: 2, background: on ? (idx === Math.floor(k * cols * rows) - 1 ? CORAL : lvl > 0.75 ? "#C9A43A" : p.color) : EMPTY, opacity: on ? 0.5 + 0.5 * lvl : 1, transition: "background 200ms" }} />
            })}
        </div>
    )
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function AudienceGrid({ style }: { style?: React.CSSProperties }) {
    const isStatic = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail
    const ref = React.useRef<HTMLDivElement>(null)
    const [w, setW] = React.useState(1088)
    const [k, setK] = React.useState(isStatic ? 1 : 0)
    React.useEffect(() => {
        const el = ref.current
        if (!el) return
        const ro = new ResizeObserver(() => setW(el.getBoundingClientRect().width || 1088))
        ro.observe(el)
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (isStatic || reduce) { setK(1); return () => ro.disconnect() }
        let raf = 0, start = 0
        const run = (now: number) => {
            if (!start) start = now
            const x = Math.min(1, (now - start) / 1400)
            setK(1 - Math.pow(1 - x, 3))
            if (x < 1) raf = requestAnimationFrame(run)
        }
        const io = new IntersectionObserver((e) => {
            if (e[0]?.isIntersecting) { raf = requestAnimationFrame(run); io.disconnect() }
        }, { threshold: 0.25 })
        io.observe(el)
        return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
    }, [isStatic])
    const cols = w >= 960 ? 4 : w >= 560 ? 2 : 1
    const rcols = w >= 960 ? 6 : w >= 560 ? 3 : 2
    return (
        <div ref={ref} style={{ width: "100%", display: "flex", flexDirection: "column", ...style }}>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, borderTop: `1px solid ${LINE}`, borderLeft: `1px solid ${LINE}` }}>
                {PERSONAS.map((p, i) => (
                    <div key={p.tag} style={{ borderRight: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, background: "#fff", padding: "22px 22px 24px", display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.08em", color: "#A8A29E" }}>{p.tag}</span>
                            <i style={{ width: 8, height: 8, borderRadius: 2, background: p.color }} />
                        </div>
                        <div style={{ padding: 12, border: `1px solid ${LINE}`, borderRadius: 4, background: "#FCFCFB", backgroundImage: `radial-gradient(${LINE} 1px, transparent 1px)`, backgroundSize: "12px 12px" }}>
                            <Viz p={p} k={Math.max(0, Math.min(1, k * 1.25 - i * 0.08))} seed={i * 97 + 13} />
                        </div>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                            <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "-0.035em", color: INK, fontVariantNumeric: "tabular-nums" }}>{p.stat}</span>
                            <span style={{ fontFamily: MONO, fontSize: 11, color: MUTED }}>{p.statLabel}</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 18, letterSpacing: "-0.02em", color: INK }}>{p.title}</span>
                            <span style={{ fontFamily: UI, fontSize: 14, lineHeight: 1.5, color: MUTED }}>{p.desc}</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", borderTop: `1px dashed ${LINE}`, marginTop: "auto" }}>
                            {p.points.map((t) => (
                                <span key={t} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: `1px dashed ${LINE}`, fontFamily: UI, fontSize: 13, color: INK }}>
                                    <span style={{ fontFamily: MONO, fontSize: 11, color: SAGE }}>+</span>{t}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${rcols}, minmax(0, 1fr))`, borderLeft: `1px solid ${LINE}` }}>
                {RULES.map(([n, t]) => (
                    <div key={n} style={{ borderRight: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 8, background: "#fff" }}>
                        <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: "0.08em", color: "#A8A29E" }}>ZASADA {n}</span>
                        <span style={{ fontFamily: UI, fontSize: 13.5, fontWeight: 500, lineHeight: 1.35, color: INK }}>{t}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

AudienceGrid.displayName = "Audience Grid"
addPropertyControls(AudienceGrid, {})
