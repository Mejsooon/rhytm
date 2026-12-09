import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// Siatka funkcji z szybkimi, zapętlonymi animacjami w stylu aplikacji rhytm.

interface Props {
    speed: number
    cellHeight: number
    style?: React.CSSProperties
}

const INK = "#18181B", MUTED = "#71717A", LINE = "#ECEAE4", SOFT = "#F6F5F1"
const FOREST = "#1D3527", SAGE = "#3F7350", MINT = "#86CFA0", MINT_SOFT = "#CFEBD8", CORAL = "#F3A06F", BUTTER = "#F0CF72", BLUE = "#8FB3E8"
const MONO = "'Geist Mono', ui-monospace, monospace"
const SANS = "'DM Sans', 'Inter', sans-serif"
const UI = "'Inter', system-ui, sans-serif"

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3)
const spring = (x: number) => (x <= 0 ? 0 : x >= 1.4 ? 1 : 1 - Math.exp(-7 * x) * Math.cos(11 * x))
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

function QuickAdd({ t }: { t: number }) {
    const T = t % 3.4
    const full = "bieg 10 km jutro 7:00"
    const n = Math.floor(clamp((T - 0.15) / 1.05) * full.length)
    const chips = [["Bieg", CORAL], ["śr 18.11", BLUE], ["07:00", MINT], ["10 km", BUTTER]]
    const press = T > 2.2 && T < 2.38
    const toast = easeOut((T - 2.4) / 0.25) * (1 - easeOut((T - 3.1) / 0.25))
    return (
        <div style={{ width: "86%", display: "flex", flexDirection: "column", gap: 10, position: "relative" }}>
            <div style={{ background: "#fff", border: `1px solid ${LINE}`, borderRadius: 12, padding: "11px 12px", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 8px 24px -14px rgba(29,53,39,.35)", fontFamily: UI, fontSize: 14, color: INK }}>
                <span style={{ color: MUTED }}>+</span>
                <span>{full.slice(0, n)}</span>
                <span style={{ width: 1.5, height: 16, background: INK, opacity: Math.floor(t * 3) % 2 ? 0 : 1, marginLeft: -6 }} />
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, minHeight: 28 }}>
                {chips.map(([c, col], i) => {
                    const p = spring((T - 1.3 - i * 0.1) * 2.2)
                    return (
                        <span key={c} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 9px", borderRadius: 999, background: "#fff", border: `1px solid ${LINE}`, fontFamily: UI, fontSize: 12, color: INK, transform: `scale(${p})`, opacity: clamp(p * 2) }}>
                            <i style={{ width: 7, height: 7, borderRadius: 2, background: col }} />{c}
                        </span>
                    )
                })}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <span style={{ fontFamily: UI, fontSize: 12.5, fontWeight: 600, color: "#fff", background: press ? "#000" : INK, borderRadius: 8, padding: "7px 12px", transform: `scale(${press ? 0.94 : 1})`, transition: "transform 80ms" }}>Dodaj: bieg ↵</span>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: -44, display: "flex", justifyContent: "center", opacity: toast, transform: `translateY(${(1 - toast) * 12}px)` }}>
                <span style={{ fontFamily: UI, fontSize: 12.5, color: "#fff", background: FOREST, borderRadius: 999, padding: "7px 13px" }}>✓ W kalendarzu i w Sporcie</span>
            </div>
        </div>
    )
}

function NowBlock({ t }: { t: number }) {
    const T = t % 4.2
    const blocks = [["Bieg 10 km", "16:00–17:00 · Sport", CORAL, ["Rozgrzewka 10 min", "8 km w tempie 5:30", "Rozciąganie"]], ["Nauka do kolokwium", "18:30–20:00 · Studia", BLUE, ["Rozdział 4", "Zadania 1–6", "Powtórka fiszek"]]] as const
    const k = Math.floor(t / 4.2) % 2
    const b = blocks[k]
    const slide = easeOut((T - 3.55) / 0.4)
    const enter = easeOut(T / 0.35)
    return (
        <div style={{ width: "86%", background: "#fff", border: `1px solid ${LINE}`, borderRadius: 14, padding: 14, boxShadow: "0 8px 24px -14px rgba(29,53,39,.35)", transform: `translateX(${(1 - enter) * 30 - slide * 40}px)`, opacity: enter * (1 - slide) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: UI, fontSize: 11, fontWeight: 600, color: SAGE }}>
                <i style={{ width: 7, height: 7, borderRadius: 9, background: SAGE, boxShadow: `0 0 0 ${3 + 2 * Math.sin(t * 8)}px rgba(63,115,80,.18)` }} />TRWA · zostało {Math.max(1, 40 - Math.floor(T * 9))} min
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 17, letterSpacing: "-0.02em", color: INK, marginTop: 6 }}>{b[0]}</div>
            <div style={{ fontFamily: UI, fontSize: 11.5, color: MUTED }}>{b[1]}</div>
            <div style={{ height: 4, borderRadius: 4, background: SOFT, marginTop: 10, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${clamp(T / 3.4) * 100}%`, background: b[2] }} />
            </div>
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                {b[3].map((s, i) => {
                    const done = T > 0.7 + i * 0.8
                    const pop = spring((T - 0.7 - i * 0.8) * 3)
                    return (
                        <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: UI, fontSize: 12, color: done ? "#A1A1AA" : INK, textDecoration: done ? "line-through" : "none" }}>
                            <span style={{ width: 14, height: 14, borderRadius: 4, border: `1.5px solid ${done ? SAGE : "#D4D4D8"}`, background: done ? SAGE : "#fff", display: "grid", placeItems: "center", color: "#fff", fontSize: 10, transform: `scale(${done ? 0.7 + 0.3 * pop : 1})` }}>{done ? "✓" : ""}</span>{s}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

const FEED = [
    ["Bieg 10 km", "Sport", CORAL, "+10 km"],
    ["Woda 2 l", "Nawyk", MINT, "seria 13"],
    ["rhytm — kod", "Blok", SAGE, "+2,5 h"],
    ["Sen 23:40–6:50", "Sen", BLUE, "7:10 h"],
    ["Netflix", "Subskrypcja", BUTTER, "43 zł"],
    ["Siłownia — nogi", "Sport", CORAL, "+5 240 kg"],
    ["Czytanie 20 min", "Nawyk", MINT, "seria 9"],
    ["Nauka C#", "Blok", SAGE, "+2 h"],
]
function LiveFeed({ t }: { t: number }) {
    const STEP = 0.6
    const k = Math.floor(t / STEP)
    const f = easeOut((t % STEP) / 0.3)
    const rowH = 40
    return (
        <div style={{ width: "88%", height: 196, position: "relative", overflow: "hidden", WebkitMaskImage: "linear-gradient(#000 70%, transparent)", maskImage: "linear-gradient(#000 70%, transparent)" }}>
            {[0, 1, 2, 3, 4, 5].map((j) => {
                const e = FEED[(k - j + FEED.length * 100) % FEED.length]
                const y = (j - 1 + f) * rowH
                const fresh = j === 0
                const min = 20 + ((k - j) % 40 + 40) % 40
                return (
                    <div key={k - j} style={{ position: "absolute", left: 0, right: 0, top: y, height: rowH - 6, display: "grid", gridTemplateColumns: "44px 1fr auto", alignItems: "center", gap: 8, padding: "0 10px", borderRadius: 10, background: fresh ? "#fff" : "transparent", border: `1px solid ${fresh ? LINE : "transparent"}`, boxShadow: fresh ? "0 6px 18px -12px rgba(29,53,39,.4)" : "none", opacity: fresh ? f : 1 }}>
                        <span style={{ fontFamily: MONO, fontSize: 11, color: "#A1A1AA" }}>16:{String(min).padStart(2, "0")}</span>
                        <span style={{ display: "flex", alignItems: "center", gap: 7, fontFamily: UI, fontSize: 12.5, color: INK, whiteSpace: "nowrap", overflow: "hidden" }}><i style={{ width: 7, height: 7, borderRadius: 2, background: e[2], flex: "none" }} />{e[0]}<span style={{ color: "#A1A1AA", fontSize: 11 }}>→ {e[1]}</span></span>
                        <span style={{ fontFamily: MONO, fontSize: 11, color: SAGE, background: "#ECF5EE", borderRadius: 6, padding: "2px 6px" }}>{e[3]}</span>
                    </div>
                )
            })}
        </div>
    )
}

function Habits({ t }: { t: number }) {
    const C = 14, R = 5, N = C * R
    const T = t % 3.6
    const level = Math.floor(clamp(T / 2.6) * N)
    const loops = Math.floor(t / 3.6)
    const streak = 11 + (loops % 3) + (T > 2.6 ? 1 : 0)
    return (
        <div style={{ width: "88%", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", fontFamily: UI }}>
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: "-0.03em", color: INK }}>{streak}<span style={{ fontSize: 13, color: MUTED, fontWeight: 500, marginLeft: 6 }}>dni serii</span></span>
                <span style={{ fontFamily: MONO, fontSize: 11, color: "#A1A1AA" }}>{Math.round(60 + clamp(T / 2.6) * 26)}%</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${C}, 1fr)`, gap: 4 }}>
                {Array.from({ length: N }).map((_, i) => {
                    const c = Math.floor(i / R), r = i % R
                    const idx = c * R + r
                    const on = idx < level
                    const v = rnd(i + loops * 7)
                    const col = v > 0.75 ? FOREST : v > 0.45 ? SAGE : v > 0.2 ? MINT : MINT_SOFT
                    const fresh = on && idx > level - 4
                    return <i key={i} style={{ gridColumn: c + 1, gridRow: r + 1, aspectRatio: "1", borderRadius: 3, background: on ? (idx === level - 1 ? CORAL : col) : "#F1F0EC", transform: `scale(${fresh ? 1.18 : 1})`, transition: "transform 140ms, background 140ms" }} />
                })}
            </div>
        </div>
    )
}

const SETS = [[6, 7.5, 5.5, 5, 5, 4, 1.5], [3, 6, 8, 6.5, 4, 7, 3], [7, 4, 6, 8, 5.5, 2.5, 5]]
function WeekBars({ t }: { t: number }) {
    const STEP = 1.5
    const k = Math.floor(t / STEP)
    const p = easeOut((t % STEP) / 0.55)
    const a = SETS[(k + SETS.length - 1) % SETS.length], b = SETS[k % SETS.length]
    const today = (k * 2 + 1) % 7
    const days = ["pn", "wt", "śr", "czw", "pt", "sob", "nd"]
    return (
        <div style={{ width: "86%", height: 190, display: "flex", alignItems: "flex-end", gap: 10 }}>
            {b.map((_, i) => {
                const h = a[i] + (b[i] - a[i]) * p
                const isT = i === today
                return (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                        <span style={{ fontFamily: MONO, fontSize: 10.5, color: isT ? INK : "#A1A1AA" }}>{h.toFixed(1).replace(".", ",")}</span>
                        <div style={{ width: "100%", height: h * 16, borderRadius: 7, overflow: "hidden", display: "flex", flexDirection: "column", outline: isT ? `2px solid ${INK}` : "none", outlineOffset: 2 }}>
                            <div style={{ flex: 2, background: isT ? CORAL : BLUE }} />
                            <div style={{ flex: 3, background: isT ? "#F7B990" : MINT }} />
                            <div style={{ flex: 1.4, background: isT ? "#FAD3BB" : BUTTER }} />
                        </div>
                        <span style={{ fontFamily: UI, fontSize: 11, fontWeight: isT ? 700 : 500, color: isT ? INK : MUTED }}>{days[i]}</span>
                    </div>
                )
            })}
        </div>
    )
}

const SUBS = [["N", "Netflix", "jutro", "43,00 zł"], ["YP", "YouTube Premium", "za 7 dni", "29,99 zł"], ["S", "Spotify", "2 gru", "23,99 zł"], ["CP", "Claude Pro", "5 gru", "99,00 zł"]]
function Subs({ t }: { t: number }) {
    const T = t % 4
    const total = 517.79 * easeOut(T / 1.1)
    return (
        <div style={{ width: "86%", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: "-0.03em", color: INK }}>{total.toFixed(2).replace(".", ",")} zł</span>
                <span style={{ fontFamily: UI, fontSize: 12, color: MUTED }}>/ mies.</span>
            </div>
            {SUBS.map((s, i) => {
                const p = spring((T - 0.35 - i * 0.18) * 2.4)
                const out = easeOut((T - 3.6) / 0.35)
                const pulse = i === 0 ? 0.5 + 0.5 * Math.sin(t * 7) : 0
                return (
                    <div key={s[1]} style={{ display: "grid", gridTemplateColumns: "26px 1fr auto auto", alignItems: "center", gap: 10, padding: "7px 10px", borderRadius: 10, background: "#fff", border: `1px solid ${LINE}`, transform: `translateX(${(1 - clamp(p)) * 40}px)`, opacity: clamp(p * 1.5) * (1 - out) }}>
                        <span style={{ width: 24, height: 24, borderRadius: 6, background: SOFT, display: "grid", placeItems: "center", fontFamily: UI, fontSize: 10, fontWeight: 700, color: INK }}>{s[0]}</span>
                        <span style={{ fontFamily: UI, fontSize: 12.5, color: INK }}>{s[1]}</span>
                        <span style={{ fontFamily: UI, fontSize: 11, fontWeight: 600, color: i === 0 ? "#8A5A00" : MUTED, background: i === 0 ? `rgba(240,207,114,${0.35 + pulse * 0.35})` : "transparent", borderRadius: 999, padding: "2px 7px" }}>{s[2]}</span>
                        <span style={{ fontFamily: MONO, fontSize: 11.5, color: INK }}>{s[3]}</span>
                    </div>
                )
            })}
        </div>
    )
}

const CELLS = [
    ["01", "Szybkie dodawanie", "Piszesz jak człowiek: „bieg 10 km jutro 7:00”. Reszta wskakuje na miejsce.", QuickAdd],
    ["02", "Teraz, nie wszystko naraz", "Blok, który trwa, i jego lista. Odhaczasz, a dzień przesuwa się dalej.", NowBlock],
    ["03", "Wszystko się liczy", "Każdy wpis od razu trafia do sportu, nawyków i statystyk.", LiveFeed],
    ["04", "Nawyki z serią", "Heatmapa i seria liczą się same, bez ręcznego klikania.", Habits],
    ["05", "Tydzień w słupkach", "Godziny w blokach dzień po dniu, dziś na koralowo.", WeekBars],
    ["06", "Subskrypcje pod kontrolą", "Stałe koszty, odnowienia i przypomnienia w jednym miejscu.", Subs],
] as const

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 */
export default function FeatureLoops(props: Props) {
    const { speed = 1, cellHeight = 380, style } = props
    const isStatic = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail
    const ref = React.useRef<HTMLDivElement>(null)
    const [t, setT] = React.useState(1.9)
    const [w, setW] = React.useState(1088)
    React.useEffect(() => {
        const el = ref.current
        if (!el) return
        const ro = new ResizeObserver(() => setW(el.getBoundingClientRect().width || 1088))
        ro.observe(el)
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (isStatic || reduce) return () => ro.disconnect()
        let raf = 0, visible = false, last = performance.now(), acc = 1.9
        const loop = (now: number) => {
            acc += ((now - last) / 1000) * speed
            last = now
            setT(acc)
            raf = requestAnimationFrame(loop)
        }
        const io = new IntersectionObserver((e) => {
            const v = e[0]?.isIntersecting ?? false
            if (v && !visible) { last = performance.now(); raf = requestAnimationFrame(loop) }
            if (!v) cancelAnimationFrame(raf)
            visible = v
        })
        io.observe(el)
        return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
    }, [speed, isStatic])
    const cols = w >= 900 ? 3 : w >= 560 ? 2 : 1
    return (
        <div ref={ref} style={{ width: "100%", height: "100%", display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: cellHeight, borderTop: `1px solid ${LINE}`, borderLeft: `1px solid ${LINE}`, ...style }}>
            {CELLS.map(([n, title, desc, Viz], i) => (
                <div key={n} style={{ borderRight: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
                    <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", background: i % 2 ? "#FFFFFF" : "#FCFCFB", backgroundImage: `radial-gradient(${LINE} 1px, transparent 1px)`, backgroundSize: "16px 16px", position: "relative" }}>
                        <Viz t={isStatic ? [2.9, 2.6, 0.5, 2.9, 0.8, 2.5][i] : t + i * 0.37} />
                    </div>
                    <div style={{ padding: "18px 22px 22px", display: "flex", flexDirection: "column", gap: 6, background: "#fff", borderTop: `1px solid ${LINE}` }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.08em", color: "#A8A29E" }}>{n}</span>
                            <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 17, letterSpacing: "-0.02em", color: INK }}>{title}</span>
                        </div>
                        <span style={{ fontFamily: UI, fontSize: 14, lineHeight: 1.5, color: MUTED }}>{desc}</span>
                    </div>
                </div>
            ))}
        </div>
    )
}

addPropertyControls(FeatureLoops, {
    speed: { type: ControlType.Number, title: "Tempo", min: 0.5, max: 2, step: 0.1, defaultValue: 1 },
    cellHeight: { type: ControlType.Number, title: "Wys. pola", min: 280, max: 520, defaultValue: 380 },
})
