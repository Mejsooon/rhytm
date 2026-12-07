import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
import { DcFrame } from "./DcFrame.tsx"
import { FILES } from "./RhytmScreens.ts"

/**
 * AppWindow — interaktywne okno aplikacji rhytm do hero (w stylu Ferndesk):
 * zakładki przypięte do okna, w środku działające makiety 1:1 z artefaktu Rhytm Design
 * (klikanie, hover, przełączanie ekranów z paska bocznego makiety synchronizuje zakładki),
 * a pod oknem pięć kroków z paskiem postępu, które same przełączają się co kilka sekund,
 * dopóki ktoś nie zacznie klikać.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1136
 */
const TABS = [
    { file: "CMToday", icon: "sun", h: 1320 },
    { file: "CMCalendar", icon: "calendar", h: 1060 },
    { file: "CMSport", icon: "activity", h: 1960 },
    { file: "CMHabits", icon: "moon", h: 1700 },
    { file: "CMSubs", icon: "grid", h: 2000 },
]
const DESIGN_W = 1440
const VIEW_H = 900

const ICONS: Record<string, React.ReactNode> = {
    sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></>),
    calendar: (<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>),
    activity: (<path d="M22 12h-4l-3 9L9 3l-3 9H2" />),
    moon: (<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />),
    grid: (<><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>),
}
const Icon = ({ name }: { name: string }) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
        {ICONS[name]}
    </svg>
)

const CSS = `
.rw{--ink:#18181B;--muted:#71717A;--line:#E4E4E7;--sage:#3F7350;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased}
.rw-win{position:relative;border:1px solid #DEDCD6;border-radius:12px;background:#fff;overflow:hidden;box-shadow:0 1px 2px rgba(24,24,27,.04),0 24px 60px -24px rgba(29,53,39,.28),0 60px 120px -40px rgba(24,24,27,.18)}
.rw-tabs{display:flex;align-items:stretch;background:#F6F5F1;border-bottom:1px solid #E7E5DF;overflow-x:auto;scrollbar-width:none}
.rw-tabs::-webkit-scrollbar{display:none}
.rw-tab{position:relative;display:flex;align-items:center;gap:8px;padding:0 20px;height:46px;border:0;border-right:1px solid #E7E5DF;background:transparent;color:#57534E;font:500 14px/1 Inter,ui-sans-serif,system-ui,sans-serif;cursor:pointer;white-space:nowrap;transition:background .2s,color .2s}
.rw-tab:hover{background:#EFEDE8;color:var(--ink)}
.rw-tab[aria-selected="true"]{background:#fff;color:var(--ink);margin-bottom:-1px}
.rw-tab[aria-selected="true"]::before{content:"";position:absolute;left:-1px;right:0;top:-1px;height:2px;background:var(--sage)}
.rw-tab[aria-selected="true"] svg{color:var(--sage)}
.rw-tab:focus-visible{outline:2px solid var(--sage);outline-offset:-2px}
.rw-view{position:relative;width:100%;overflow:hidden;background:#FAFAFA}
.rw-steps{display:grid;grid-template-columns:repeat(5,1fr);gap:20px;margin-top:28px}
.rw-step{all:unset;cursor:pointer;display:block;padding-top:14px;position:relative}
.rw-step::before{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:#E4E2DC;border-radius:2px}
.rw-bar{position:absolute;left:0;top:0;height:2px;background:var(--sage);border-radius:2px;width:0}
.rw-step h3{margin:0;font:600 15px/1.3 Inter,ui-sans-serif,system-ui,sans-serif;color:#A8A29E;transition:color .25s;display:flex;gap:8px}
.rw-step h3 span{font:500 12px/1.6 "Geist Mono",ui-monospace,monospace;color:#A8A29E}
.rw-step p{margin:6px 0 0;font:400 14px/1.45 Inter,ui-sans-serif,system-ui,sans-serif;color:#A8A29E;transition:color .25s}
.rw-step[aria-current="true"] h3{color:var(--ink)}
.rw-step[aria-current="true"] h3 span{color:var(--sage)}
.rw-step[aria-current="true"] p{color:var(--muted)}
.rw-step:hover h3{color:var(--ink)}
.rw-step:focus-visible{outline:2px solid var(--sage);outline-offset:4px;border-radius:4px}
@container rw (max-width: 760px){.rw-steps{grid-template-columns:1fr;gap:0}.rw-step{display:none}.rw-step[aria-current="true"]{display:block}.rw-tab{padding:0 14px;font-size:13px;height:42px}}
@media (prefers-reduced-motion: reduce){.rw-bar{transition:none!important}}
`

interface Props {
    l1: string; l2: string; l3: string; l4: string; l5: string
    t1: string; t2: string; t3: string; t4: string; t5: string
    d1: string; d2: string; d3: string; d4: string; d5: string
    autoplay: boolean; interval: number; steps: boolean; style?: React.CSSProperties
}

export default function AppWindow(props: Props) {
    const { autoplay, interval, steps, style } = props
    const labels = [props.l1, props.l2, props.l3, props.l4, props.l5]
    const titles = [props.t1, props.t2, props.t3, props.t4, props.t5]
    const texts = [props.d1, props.d2, props.d3, props.d4, props.d5]
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const root = React.useRef<HTMLDivElement>(null)
    const view = React.useRef<HTMLDivElement>(null)
    const bar = React.useRef<HTMLDivElement | null>(null)
    const [active, setActive] = React.useState(0)
    const [W, setW] = React.useState(0)
    const [near, setNear] = React.useState(false)
    const [playing, setPlaying] = React.useState(autoplay && !isCanvas)
    const [inView, setInView] = React.useState(false)
    const [hover, setHover] = React.useState(false)
    const id = React.useId ? React.useId() : "rw"

    React.useLayoutEffect(() => {
        const el = view.current
        if (!el) return
        setW(el.getBoundingClientRect().width)
        const ro = new ResizeObserver((es) => setW(es[0].contentRect.width))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    React.useEffect(() => {
        const el = root.current
        if (!el || typeof IntersectionObserver === "undefined") {
            setNear(true)
            return
        }
        const io1 = new IntersectionObserver((es) => es[0].isIntersecting && setNear(true), { rootMargin: "600px 0px" })
        const io2 = new IntersectionObserver((es) => setInView(es[0].isIntersecting), { threshold: 0.35 })
        io1.observe(el)
        io2.observe(el)
        return () => { io1.disconnect(); io2.disconnect() }
    }, [])

    React.useEffect(() => {
        if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false)
    }, [])

    // autoplay: pasek postępu pod aktywnym krokiem, potem następna zakładka
    React.useEffect(() => {
        const b = bar.current
        if (!b) return
        if (!playing || !inView || hover) {
            b.style.transition = "none"
            b.style.width = playing ? "0%" : "100%"
            return
        }
        b.style.transition = "none"
        b.style.width = "0%"
        void b.offsetWidth
        b.style.transition = `width ${interval}s linear`
        b.style.width = "100%"
        const t = setTimeout(() => setActive((a) => (a + 1) % TABS.length), interval * 1000)
        return () => clearTimeout(t)
    }, [active, playing, inView, hover, interval])

    const choose = (i: number) => {
        setPlaying(false)
        setActive(i)
    }
    const onScreen = (file: string) => {
        const i = TABS.findIndex((t) => t.file === file)
        setPlaying(false)
        if (i >= 0) setActive(i)
    }
    const onKey = (e: React.KeyboardEvent) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
        e.preventDefault()
        const n = (active + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length
        choose(n)
        const el = root.current?.querySelector<HTMLButtonElement>(`#${CSS_ID(id)}-tab-${n}`)
        el?.focus()
    }
    const s = W / DESIGN_W

    return (
        <div ref={root} className="rw" style={{ ...style, width: "100%", containerType: "inline-size", containerName: "rw" } as any}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div className="rw-win" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onPointerDown={() => setPlaying(false)}>
                <div className="rw-tabs" role="tablist" aria-label="Widoki aplikacji" onKeyDown={onKey}>
                    {TABS.map((t, i) => (
                        <button
                            key={t.file}
                            id={`${CSS_ID(id)}-tab-${i}`}
                            type="button"
                            role="tab"
                            className="rw-tab"
                            aria-selected={active === i}
                            aria-controls={`${CSS_ID(id)}-panel`}
                            tabIndex={active === i ? 0 : -1}
                            onClick={() => choose(i)}
                        >
                            <Icon name={t.icon} />
                            {labels[i]}
                        </button>
                    ))}
                </div>
                <div id={`${CSS_ID(id)}-panel`} role="tabpanel" aria-labelledby={`${CSS_ID(id)}-tab-${active}`} ref={view} className="rw-view" style={{ aspectRatio: DESIGN_W + " / " + VIEW_H }}>
                    <div style={{ position: "absolute", left: 0, top: 0, width: DESIGN_W, height: TABS[active].h, transformOrigin: "0 0", transform: `scale(${s})`, visibility: W ? "visible" : "hidden" }}>
                        {near ? <DcFrame files={FILES} screen={TABS[active].file} width={DESIGN_W} height={TABS[active].h} onScreen={onScreen} allowNav /> : null}
                    </div>
                </div>
            </div>
            {steps ? (
                <div className="rw-steps">
                    {TABS.map((t, i) => (
                        <button key={t.file} type="button" className="rw-step" aria-current={active === i} onClick={() => choose(i)}>
                            {active === i ? <div ref={bar} className="rw-bar" /> : null}
                            <h3>
                                <span>0{i + 1}</span>
                                {titles[i]}
                            </h3>
                            <p>{texts[i]}</p>
                        </button>
                    ))}
                </div>
            ) : null}
        </div>
    )
}

const CSS_ID = (s: string) => "rw" + String(s).replace(/[^a-zA-Z0-9_-]/g, "")

AppWindow.displayName = "App Window"
AppWindow.defaultProps = {
    l1: "Dziś", l2: "Kalendarz", l3: "Sport", l4: "Nawyki i sen", l5: "Moduły",
    t1: "Wiesz, co teraz", t2: "Kalendarz z bloków", t3: "Sport liczy się sam", t4: "Nawyki bez presji", t5: "Moduły na żądanie",
    d1: "Blok, który trwa, to, co dalej, i nawyki na dziś.", d2: "Bloki z zadaniami, a obok treningi i odnowienia.", d3: "Biegi i siłownia zamieniają się w statystyki.", d4: "Elastyczny plan, seria i sen jednym wpisem.", d5: "Subskrypcje, budżet, hasła, książki i więcej.",
    autoplay: true, interval: 7, steps: true,
}

addPropertyControls(AppWindow, {
    l1: { type: ControlType.String, title: "Zakładka 1" },
    l2: { type: ControlType.String, title: "Zakładka 2" },
    l3: { type: ControlType.String, title: "Zakładka 3" },
    l4: { type: ControlType.String, title: "Zakładka 4" },
    l5: { type: ControlType.String, title: "Zakładka 5" },
    t1: { type: ControlType.String, title: "Krok 1" },
    d1: { type: ControlType.String, title: "Opis 1", displayTextArea: true },
    t2: { type: ControlType.String, title: "Krok 2" },
    d2: { type: ControlType.String, title: "Opis 2", displayTextArea: true },
    t3: { type: ControlType.String, title: "Krok 3" },
    d3: { type: ControlType.String, title: "Opis 3", displayTextArea: true },
    t4: { type: ControlType.String, title: "Krok 4" },
    d4: { type: ControlType.String, title: "Opis 4", displayTextArea: true },
    t5: { type: ControlType.String, title: "Krok 5" },
    d5: { type: ControlType.String, title: "Opis 5", displayTextArea: true },
    autoplay: { type: ControlType.Boolean, title: "Autoodtwarzanie" },
    interval: { type: ControlType.Number, title: "Co ile (s)", min: 3, max: 20, step: 1 },
    steps: { type: ControlType.Boolean, title: "Kroki pod oknem" },
})
