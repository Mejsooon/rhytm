import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget, useLocaleInfo } from "framer"

/**
 * CalScene — małe, zapętlone animacje funkcji Kalendarza rhytm (styl kart Ferndesk).
 * Sceny: create (klik w puste pole → blok), drag (przeciąganie + pytanie o zakres + Cofnij),
 * tasks (zadania w bloku), overlay (treningi i odnowienia na kalendarzu), views (4 widoki),
 * remind (przypomnienie 5 min przed blokiem). Gra, gdy jest widoczna; przy ograniczeniu ruchu
 * pokazuje stan końcowy.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 * @framerIntrinsicWidth 520
 * @framerIntrinsicHeight 300
 */

const CSS = `
.cs{position:relative;width:100%;height:100%;overflow:hidden;border-radius:12px;background:#F6F5F1;border:1px solid #ECEAE4;box-sizing:border-box;font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#18181B;-webkit-font-smoothing:antialiased;font-feature-settings:"cv11","cv03","cv04";container-type:inline-size}
.cs *{box-sizing:border-box}
.cs-sc{position:absolute;inset:0;transition:opacity .35s ease}
.cs.rs .cs-sc *{transition:none!important}
.cs-win{position:absolute;inset:18px 18px 0 18px;background:#fff;border:1px solid #E7E5DF;border-bottom:0;border-radius:10px 10px 0 0;box-shadow:0 1px 2px rgba(24,24,27,.04),0 14px 30px -18px rgba(24,24,27,.25);overflow:hidden}
.cs-g{position:absolute;left:0;right:0;top:30px;bottom:0;display:grid;grid-template-columns:34px repeat(5,1fr)}
.cs-hd{position:absolute;left:34px;right:0;top:0;height:30px;display:grid;grid-template-columns:repeat(5,1fr);border-bottom:1px solid #EFEDE8;font:500 10.5px/1 Inter,sans-serif;color:#71717A}
.cs-hd>div{display:flex;align-items:center;justify-content:center;gap:4px}
.cs-hd b{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 3px;border-radius:5px;font-weight:600;color:#18181B}
.cs-hd b.now{background:#18181B;color:#fff}
.cs-hd>div.now{color:#18181B;font-weight:600}
.cs-col{border-left:1px solid #F1F0EC;position:relative}
.cs-hr{position:absolute;left:0;right:0;height:1px;background:#F4F3F0}
.cs-tm{position:relative;font:500 9px/1 Inter,sans-serif;color:#A1A1AA;text-align:right;padding-right:6px}
.cs-tm span{position:absolute;right:6px;transform:translateY(-50%)}
.cs-b{position:absolute;left:4px;right:4px;border-radius:6px;padding:5px 6px;font:600 10px/1.2 Inter,sans-serif;overflow:hidden;white-space:nowrap;transition:top .55s cubic-bezier(.2,.8,.2,1),left .55s cubic-bezier(.2,.8,.2,1),height .45s cubic-bezier(.2,.8,.2,1),opacity .3s,transform .3s,box-shadow .2s}
.cs-b i{display:block;font:500 9px/1.3 Inter,sans-serif;font-style:normal;opacity:.8;margin-top:2px}
.c-blue{background:#EEF2FD;border:1px solid #C9D5F6;color:#2B3F8C}
.c-green{background:#EAF4EC;border:1px solid #BFDCC6;color:#2F5239}
.c-yel{background:#FDF5DD;border:1px solid #EBD9A0;color:#7A5B12}
.c-sport{background:#FFF7F5;border:1px dashed #D9493B;color:#B42318}
.c-ren{background:#F1ECFE;border:1px solid #DCCFFB;color:#6D3FD6}
.cs-cur{position:absolute;width:16px;height:16px;z-index:5;transition:left .7s cubic-bezier(.3,.7,.2,1),top .7s cubic-bezier(.3,.7,.2,1),transform .15s;pointer-events:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}
.cs-cur.dn{transform:scale(.85)}
.cs-ghost{position:absolute;left:4px;right:4px;border-radius:6px;border:1.5px dashed #A1A1AA;background:rgba(24,24,27,.03);transition:opacity .3s}
.cs-caret{display:inline-block;width:1px;height:10px;background:currentColor;vertical-align:-1px;margin-left:1px;animation:csBlink 1s steps(1) infinite}
@keyframes csBlink{50%{opacity:0}}
.cs-card{position:absolute;background:#fff;border:1px solid #E7E5DF;border-radius:10px;box-shadow:0 1px 2px rgba(24,24,27,.05),0 16px 32px -14px rgba(24,24,27,.28);transition:opacity .35s,transform .45s cubic-bezier(.2,.9,.2,1.1)}
.cs-card.hid{opacity:0;transform:translateY(8px) scale(.97);pointer-events:none}
.cs-ttl{font:600 11.5px/1.25 Inter,sans-serif}
.cs-sub{font:400 10px/1.3 Inter,sans-serif;color:#71717A}
.cs-opt{display:flex;align-items:center;gap:7px;padding:6px 8px;border:1px solid #ECEAE4;border-radius:7px;font:500 10px/1.2 Inter,sans-serif;margin-top:5px;transition:border-color .25s,background .25s,box-shadow .25s}
.cs-opt u{flex:none;width:10px;height:10px;border-radius:9px;border:1.5px solid #C4C4CC;transition:border .25s}
.cs-opt.on{border-color:#3F7350;background:#F4F9F5;box-shadow:0 0 0 2px rgba(63,115,80,.12)}
.cs-opt.on u{border:3.5px solid #3F7350}
.cs-toast{position:absolute;left:50%;bottom:12px;transform:translate(-50%,160%);display:flex;align-items:center;gap:10px;padding:7px 10px 7px 12px;border-radius:9px;background:#18181B;color:#fff;font:500 10.5px/1 Inter,sans-serif;white-space:nowrap;transition:transform .5s cubic-bezier(.2,.9,.2,1.15);z-index:6}
.cs-toast.on{transform:translate(-50%,0)}
.cs-toast b{color:#B7E4C3;font-weight:600}
.cs-task{display:flex;align-items:center;gap:7px;padding:4px 0;font:500 10.5px/1.2 Inter,sans-serif;color:#3F3F46}
.cs-cb{flex:none;width:12px;height:12px;border-radius:3px;border:1.5px solid #C4C4CC;display:grid;place-items:center;transition:background .25s,border-color .25s}
.cs-cb svg{opacity:0;transition:opacity .2s}
.cs-task.done .cs-cb{background:#3F7350;border-color:#3F7350}
.cs-task.done .cs-cb svg{opacity:1}
.cs-task span{transition:color .25s}
.cs-task.done span{color:#A1A1AA;text-decoration:line-through}
.cs-bar{height:4px;border-radius:9px;background:#EFEDE8;overflow:hidden;margin-top:8px}
.cs-bar i{display:block;height:100%;background:#3F7350;border-radius:9px;transition:width .5s cubic-bezier(.2,.8,.2,1)}
.cs-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 8px 4px 9px;border:1px solid #E7E5DF;border-radius:8px;background:#fff;font:500 10px/1 Inter,sans-serif}
.cs-pill .dot{width:6px;height:6px;border-radius:9px}
.cs-sw{width:22px;height:13px;border-radius:9px;background:#D4D4D8;position:relative;transition:background .3s}
.cs-sw::after{content:"";position:absolute;top:2px;left:2px;width:9px;height:9px;border-radius:9px;background:#fff;transition:transform .3s cubic-bezier(.2,.9,.2,1.2)}
.cs-sw.on{background:#3F7350}
.cs-sw.on::after{transform:translateX(9px)}
.cs-seg{display:inline-flex;gap:2px;padding:3px;border-radius:8px;background:#F1F0EC;position:relative}
.cs-seg span{position:relative;z-index:1;padding:5px 9px;font:500 10px/1 Inter,sans-serif;color:#71717A;transition:color .25s}
.cs-seg span.on{color:#18181B}
.cs-seg i{position:absolute;top:3px;bottom:3px;border-radius:6px;background:#fff;box-shadow:0 1px 2px rgba(24,24,27,.1);transition:left .4s cubic-bezier(.2,.8,.2,1),width .4s cubic-bezier(.2,.8,.2,1)}
.cs-fade{transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1)}
.cs-fade.hid{opacity:0;transform:translateY(6px)}
.cs-ag{display:flex;align-items:center;gap:9px;padding:6px 10px;border-bottom:1px solid #F4F3F0;font:500 10px/1.2 Inter,sans-serif}
.cs-ag .tm{width:62px;color:#71717A;font-variant-numeric:tabular-nums}
.cs-ag .st{margin-left:auto;font:500 9px/1 Inter,sans-serif;padding:3px 6px;border-radius:99px}
.cs-mo{display:grid;grid-template-columns:repeat(7,1fr);gap:0;height:100%}
.cs-mo div{border-left:1px solid #F1F0EC;border-top:1px solid #F1F0EC;padding:3px;font:500 8.5px/1 Inter,sans-serif;color:#A1A1AA}
.cs-mo div p{margin:3px 0 0;height:5px;border-radius:2px}
.cs-phone{position:absolute;left:50%;top:22px;width:230px;margin-left:-115px;height:340px;border-radius:30px;background:#1C1B19;box-shadow:0 20px 40px -16px rgba(0,0,0,.4)}
.cs-phone::after{content:"";position:absolute;inset:7px;border-radius:24px;background:linear-gradient(180deg,#3F7350,#1D3527)}
.cs-notif{position:absolute;left:14px;right:14px;top:44px;z-index:2;display:flex;gap:9px;padding:10px;border-radius:14px;background:rgba(255,255,255,.92);backdrop-filter:blur(6px);box-shadow:0 8px 18px -8px rgba(0,0,0,.35);transition:transform .6s cubic-bezier(.2,.9,.2,1.15),opacity .4s}
.cs-notif.hid{transform:translateY(-24px) scale(.96);opacity:0}
.cs-notif .ap{flex:none;width:26px;height:26px;border-radius:7px;background:#fff;display:grid;place-items:center;border:1px solid #ECEAE4}
.cs-clock{position:absolute;left:0;right:0;top:120px;z-index:1;text-align:center;color:rgba(255,255,255,.95);font:600 40px/1 Archivo,Inter,sans-serif;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.cs-clock span{display:block;font:500 10px/1 Inter,sans-serif;letter-spacing:.02em;margin-top:8px;opacity:.8}
@container (max-width:420px){.cs-win{inset:12px 12px 0 12px}.cs-b{font-size:9px;padding:4px 5px}.cs-b i{font-size:8px}}
@media (prefers-reduced-motion: reduce){.cs *{transition:none!important;animation:none!important}}
`

const Check = () => (
    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
)
const Cursor = ({ x, y, down }: { x: string; y: string; down?: boolean }) => (
    <svg className={"cs-cur" + (down ? " dn" : "")} style={{ left: x, top: y }} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 3l14 8-6.5 1.5L9 19z" fill="#18181B" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
)

const TXT = {
    pl: { days: ["pon.", "wt.", "śr.", "czw.", "pt."], nauka: "Nauka C#", bieg: "Bieg 10 km", kod: "rhytm — kod", mat: "Matematyka", sil: "Siłownia — nogi", czyt: "Czytanie", q: "Zapisać zmianę w bloku cyklicznym?", o1: "Tylko to wystąpienie", o2: "To i następne", o3: "Wszystkie wystąpienia", moved: "Przeniesiono na czwartek", undo: "Cofnij", t1: "Rozgrzewka 10 min", t2: "8 km w tempie 5:30", t3: "Rozciąganie po biegu", trwa: "Trwa · zostało 40 min", tr: "Treningi", od: "Odnowienia", nf: "Netflix · 43 zł", sp: "Spotify · 23,99 zł", views: ["Dzień", "Tydzień", "Miesiąc", "Agenda"], st: ["Zrobione", "Trwa", "Zaplanowane", "Trening"], n1: "Za 5 min: Bieg 10 km", n2: "16:00–17:00 · Sport", now: "teraz", date: "wtorek, 17 listopada" },
    en: { days: ["Mon", "Tue", "Wed", "Thu", "Fri"], nauka: "Learn C#", bieg: "10 km run", kod: "rhytm — code", mat: "Math", sil: "Gym — legs", czyt: "Reading", q: "Save change to a recurring block?", o1: "Only this occurrence", o2: "This and following", o3: "All occurrences", moved: "Moved to Thursday", undo: "Undo", t1: "10 min warm-up", t2: "8 km at 5:30 pace", t3: "Stretch after the run", trwa: "Now · 40 min left", tr: "Workouts", od: "Renewals", nf: "Netflix · $9.99", sp: "Spotify · $5.99", views: ["Day", "Week", "Month", "Agenda"], st: ["Done", "Now", "Planned", "Workout"], n1: "In 5 min: 10 km run", n2: "4:00–5:00 PM · Sport", now: "now", date: "Tuesday, November 17" },
}

// harmonogram: [czas trwania kroku w ms]
const PLANS: Record<string, number[]> = {
    create: [700, 800, 350, 700, 1300, 2200],
    drag: [700, 500, 900, 500, 1100, 800, 2200],
    tasks: [900, 900, 900, 900, 2400],
    overlay: [900, 900, 1000, 2400],
    views: [1600, 1600, 1600, 2000],
    remind: [900, 700, 2600, 600],
}

export default function CalScene({ scene, style }: { scene: keyof typeof PLANS; style?: React.CSSProperties }) {
    const info: any = useLocaleInfo ? useLocaleInfo() : null
    const T = /^en/i.test(String(info?.activeLocale?.code || "")) ? TXT.en : TXT.pl
    const plan = PLANS[scene] || PLANS.create
    const last = plan.length - 1
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const still = isCanvas || reduce
    const [k, setK] = React.useState(still ? last : 0)
    const [vis, setVis] = React.useState(false)
    const [fade, setFade] = React.useState(0) // 0 widoczna, 1 wygasa, 2 reset bez przejść
    const [chars, setChars] = React.useState(still ? 99 : 0)
    const el = React.useRef<HTMLDivElement>(null)

    React.useEffect(() => {
        if (still || !el.current || typeof IntersectionObserver === "undefined") return
        const io = new IntersectionObserver((es) => setVis(es[0].intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] })
        io.observe(el.current)
        return () => io.disconnect()
    }, [still])

    React.useEffect(() => {
        if (still || !vis) return
        if (k >= last) {
            // koniec pętli: łagodnie wygaś scenę, wróć do kroku 0 bez animacji, pokaż ją znowu
            const t1 = setTimeout(() => setFade(1), plan[k])
            const t2 = setTimeout(() => setFade(2), plan[k] + 380)
            const t3 = setTimeout(() => { setK(0); requestAnimationFrame(() => requestAnimationFrame(() => setFade(0))) }, plan[k] + 420)
            return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
        }
        const t = setTimeout(() => setK((s) => s + 1), plan[k])
        return () => clearTimeout(t)
    }, [k, vis, still, last, plan])

    // pisanie tytułu w scenie create
    React.useEffect(() => {
        if (still) return
        if (scene !== "create") return
        if (k < 3) return setChars(0)
        if (k === 3) {
            let n = 0
            const t = setInterval(() => setChars(++n), 70)
            return () => clearInterval(t)
        }
    }, [k, scene, still])

    const at = (n: number) => k >= n
    const H = (h: number) => (h * 100) / 5.4 + "%" // 5,4 godziny widoczne w siatce (8:00–13:24)

    const grid = ({ children, now = 1, top }: { children?: React.ReactNode; now?: number; top?: number }) => (
        <div className="cs-win" style={top ? { top } : undefined}>
            <div className="cs-hd">
                {T.days.map((d, i) => (
                    <div key={i} className={i === now ? "now" : ""}>
                        {d} <b className={i === now ? "now" : ""}>{16 + i}</b>
                    </div>
                ))}
            </div>
            <div className="cs-g">
                <div className="cs-tm">
                    {[9, 10, 11, 12, 13].map((h) => (
                        <span key={h} style={{ top: H(h - 8) }}>{h}:00</span>
                    ))}
                </div>
                {[0, 1, 2, 3, 4].map((c) => (
                    <div key={c} className="cs-col">
                        {[1, 2, 3, 4, 5].map((h) => (
                            <div key={h} className="cs-hr" style={{ top: H(h) }} />
                        ))}
                    </div>
                ))}
                <div style={{ position: "absolute", left: 34, right: 0, top: 0, bottom: 0 }}>{children}</div>
            </div>
        </div>
    )
    const col = (c: number) => ({ left: `calc(${c * 20}% + 4px)`, width: `calc(20% - 8px)`, right: "auto" as const })

    let body: React.ReactNode = null

    if (scene === "create") {
        const typed = T.nauka.slice(0, chars)
        body = grid({ children: (
            <>
                <div className="cs-b c-green" style={{ ...col(0), top: H(0.2), height: H(1.6) }}>{T.kod}<i>08:10–09:50</i></div>
                <div className="cs-b c-blue" style={{ ...col(1), top: H(2), height: H(2) }}>{T.mat}<i>10:00–12:00</i></div>
                <div className="cs-b c-yel" style={{ ...col(4), top: H(0.5), height: H(1) }}>{T.czyt}<i>08:30–09:30</i></div>
                <div className="cs-b c-green" style={{ ...col(3), top: H(3), height: H(1.5) }}>{T.kod}<i>11:00–12:30</i></div>
                {/* nowy blok */}
                <div
                    className={"cs-b " + (at(4) ? "c-blue" : "")}
                    style={{ ...col(2), top: H(1), height: at(2) ? H(2) : H(0.5), opacity: at(1) ? 1 : 0, border: at(4) ? undefined : "1.5px solid #3F7350", background: at(4) ? undefined : "rgba(63,115,80,.08)", color: "#2B3F8C", boxShadow: at(1) && !at(4) ? "0 0 0 3px rgba(63,115,80,.12)" : "none" }}
                >
                    {at(3) ? (
                        <>
                            {typed}
                            {k === 3 ? <span className="cs-caret" /> : null}
                            <i>09:00–11:00</i>
                        </>
                    ) : at(1) ? (
                        <i style={{ color: "#2F5239" }}>{at(2) ? "09:00–11:00" : "09:00–09:30"}</i>
                    ) : null}
                </div>
                {!still ? <Cursor x={at(1) ? "50%" : "72%"} y={at(2) ? H(2.9) : at(1) ? H(1.2) : "86%"} down={k === 1 || k === 2} /> : null}
            </>
        ) })
    }

    if (scene === "drag") {
        const moved = at(2)
        body = (
            <>
                {grid({ children: (<>
                    <div className="cs-b c-blue" style={{ ...col(0), top: H(0.3), height: H(1.7) }}>{T.mat}<i>08:15–10:00</i></div>
                    <div className="cs-b c-yel" style={{ ...col(2), top: H(3.2), height: H(1) }}>{T.czyt}<i>11:15–12:15</i></div>
                    <div className="cs-b c-blue" style={{ ...col(4), top: H(1.4), height: H(2) }}>{T.mat}<i>09:30–11:30</i></div>
                    {at(1) && !at(5) ? <div className="cs-ghost" style={{ ...col(1), top: H(1), height: H(2.5) }} /> : null}
                    <div
                        className="cs-b c-green"
                        style={{ ...col(moved ? 3 : 1), top: moved ? H(2) : H(1), height: H(2.5), transform: at(1) && !at(3) ? "rotate(-1.5deg) scale(1.03)" : "none", boxShadow: at(1) && !at(3) ? "0 12px 22px -10px rgba(24,24,27,.35)" : "none", zIndex: 3 }}
                    >
                        {T.kod}
                        <i>{moved ? "10:00–12:30" : "09:00–11:30"} · ↻</i>
                    </div>
                    {!still ? <Cursor x={moved ? "70%" : "30%"} y={moved ? H(2.8) : H(1.8)} down={at(1) && !at(3)} /> : null}
                </>) })}
                <div className={"cs-card" + (at(3) && !at(5) ? "" : " hid")} style={{ left: "50%", top: "50%", width: 230, marginLeft: -115, marginTop: -78, padding: 12, zIndex: 4 }}>
                    <div className="cs-ttl">{T.q}</div>
                    <div className={"cs-opt" + (at(4) ? " on" : "")}><u />{T.o1}</div>
                    <div className="cs-opt"><u />{T.o2}</div>
                    <div className="cs-opt"><u />{T.o3}</div>
                </div>
                <div className={"cs-toast" + (at(5) ? " on" : "")}>{T.moved}<b>{T.undo}</b></div>
            </>
        )
    }

    if (scene === "tasks") {
        const done = Math.max(0, Math.min(3, k))
        body = (
            <>
                {grid({ children: (<>
                    <div className="cs-b c-green" style={{ ...col(0), top: H(0.2), height: H(1.6) }}>{T.kod}<i>08:10–09:50</i></div>
                    <div className="cs-b c-sport" style={{ ...col(1), top: H(2.2), height: H(1), borderStyle: "solid", borderWidth: 1.5, boxShadow: "0 0 0 3px rgba(217,73,59,.12)" }}>{T.bieg}<i>10:10–11:10</i></div>
                    <div className="cs-b c-blue" style={{ ...col(3), top: H(0.6), height: H(2) }}>{T.mat}<i>08:35–10:35</i></div>
                </>) })}
                <div className="cs-card" style={{ left: "45%", top: 56, width: 210, padding: 12, zIndex: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, font: "600 9px/1 'Geist Mono',ui-monospace,monospace", letterSpacing: ".05em", textTransform: "uppercase", color: "#3F7350" }}>
                        <span style={{ width: 6, height: 6, borderRadius: 9, background: "#3F7350" }} />{T.trwa}
                    </div>
                    <div className="cs-ttl" style={{ marginTop: 7 }}>{T.bieg}</div>
                    <div style={{ marginTop: 6 }}>
                        {[T.t1, T.t2, T.t3].map((t, i) => (
                            <div key={i} className={"cs-task" + (done > i ? " done" : "")}>
                                <span className="cs-cb"><Check /></span>
                                <span>{t}</span>
                            </div>
                        ))}
                    </div>
                    <div className="cs-bar"><i style={{ width: (done / 3) * 100 + "%" }} /></div>
                </div>
            </>
        )
    }

    if (scene === "overlay") {
        body = (
            <>
                {grid({ top: 54, children: (<>
                    <div className="cs-b c-green" style={{ ...col(0), top: H(0.2), height: H(1.6) }}>{T.kod}<i>08:10–09:50</i></div>
                    <div className="cs-b c-blue" style={{ ...col(2), top: H(2.2), height: H(2) }}>{T.mat}<i>10:10–12:10</i></div>
                    <div className="cs-b c-yel" style={{ ...col(4), top: H(0.4), height: H(1) }}>{T.czyt}<i>08:25–09:25</i></div>
                    <div className={"cs-b c-sport cs-fade" + (at(1) ? "" : " hid")} style={{ ...col(1), top: H(2.6), height: H(1.4) }}>{T.bieg}<i>10:35–12:00</i></div>
                    <div className={"cs-b c-sport cs-fade" + (at(1) ? "" : " hid")} style={{ ...col(3), top: H(0.6), height: H(1.6), transitionDelay: ".12s" }}>{T.sil}<i>08:35–10:10</i></div>
                    <div className={"cs-b c-ren cs-fade" + (at(2) ? "" : " hid")} style={{ ...col(2), top: 4, height: 20, padding: "3px 6px" }}>{T.nf}</div>
                    <div className={"cs-b c-ren cs-fade" + (at(2) ? "" : " hid")} style={{ ...col(4), top: H(4.2), height: 20, padding: "3px 6px", transitionDelay: ".12s" }}>{T.sp}</div>
                </>) })}
                <div style={{ position: "absolute", left: 0, right: 0, top: 16, display: "flex", justifyContent: "center", gap: 6, zIndex: 4 }}>
                    <span className="cs-pill"><span className="dot" style={{ background: "#D9493B" }} />{T.tr}<span className={"cs-sw" + (at(1) ? " on" : "")} /></span>
                    <span className="cs-pill"><span className="dot" style={{ background: "#7C4DFF" }} />{T.od}<span className={"cs-sw" + (at(2) ? " on" : "")} /></span>
                </div>
            </>
        )
    }

    if (scene === "views") {
        const v = still ? 1 : [0, 1, 2, 3][k]
        const W = [44, 56, 58, 54]
        const L = [3, 49, 107, 167]
        body = (
            <>
                <div className="cs-win" style={{ top: 54 }}>
                    <div className={"cs-fade" + (v === 0 ? "" : " hid")} style={{ position: "absolute", inset: 0, padding: "10px 12px" }}>
                        {[[T.kod, "c-green", 0, 1.3], [T.mat, "c-blue", 1.6, 1.4], [T.bieg, "c-sport", 3.3, 1]].map(([t, c, top, h]: any, i) => (
                            <div key={i} className={"cs-b " + c} style={{ left: 44, right: 12, top: `calc(${top * 17}% + 10px)`, height: h * 17 + "%" }}>{t}</div>
                        ))}
                        {[8, 9, 10, 11, 12].map((h, i) => <div key={h} style={{ position: "absolute", left: 10, top: `calc(${i * 17}% + 6px)`, font: "500 9px/1 Inter", color: "#A1A1AA" }}>{h}:00</div>)}
                    </div>
                    <div className={"cs-fade" + (v === 1 ? "" : " hid")} style={{ position: "absolute", inset: 0 }}>
                        <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 5, padding: 8 }}>
                            {[0, 1, 2, 3, 4].map((c) => (
                                <div key={c} style={{ position: "relative" }}>
                                    {[["c-green", 0, 26], ["c-blue", 34, 30], ["c-yel", 72, 16]].map(([cl, t, h]: any, i) => ((c + i) % 3 !== 2 ? <div key={i} className={"cs-b " + cl} style={{ left: 0, right: 0, top: t + "%", height: h + "%", padding: 0 }} /> : null))}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className={"cs-fade" + (v === 2 ? "" : " hid")} style={{ position: "absolute", inset: 0 }}>
                        <div className="cs-mo">
                            {Array.from({ length: 28 }, (_, i) => (
                                <div key={i}>
                                    {i + 1}
                                    {i % 3 !== 2 ? <p style={{ background: ["#C9D5F6", "#BFDCC6", "#EBD9A0", "#F3B9B1"][i % 4] }} /> : null}
                                    {i % 2 ? <p style={{ background: "#BFDCC6" }} /> : null}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className={"cs-fade" + (v === 3 ? "" : " hid")} style={{ position: "absolute", inset: 0, paddingTop: 4 }}>
                        {[["08:00–10:00", T.kod, 0, "#E9F2EB", "#2F5239"], ["10:00–12:00", T.mat, 0, "#E9F2EB", "#2F5239"], ["16:00–17:00", T.bieg, 1, "#FDEBDD", "#C2410C"], ["18:30–20:00", T.sil, 3, "#FDECEA", "#B42318"], ["20:00–21:00", T.czyt, 2, "#F1F0EC", "#52525B"]].map(([tm, t, s, bg, fg]: any, i) => (
                            <div key={i} className="cs-ag"><span className="tm">{tm}</span>{t}<span className="st" style={{ background: bg, color: fg }}>{T.st[s]}</span></div>
                        ))}
                    </div>
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 16, display: "flex", justifyContent: "center" }}>
                    <div className="cs-seg">
                        <i style={{ left: L[v], width: W[v] }} />
                        {T.views.map((x, i) => <span key={i} className={i === v ? "on" : ""} style={{ width: W[i], textAlign: "center", padding: "5px 0" }}>{x}</span>)}
                    </div>
                </div>
            </>
        )
    }

    if (scene === "remind") {
        body = (
            <div className="cs-phone">
                <div className="cs-clock">15:55<span>{T.date}</span></div>
                <div className={"cs-notif" + ((at(1) && !at(3)) || still ? "" : " hid")}>
                    <span className="ap">
                        <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">
                            {[[0, 0, "#F3A06F"], [4, 0, "#86CFA0"], [8, 0, "#1D3527"], [0, 4, "#F0CF72"], [4, 4, "#3F7350"], [8, 4, "#86CFA0"], [0, 8, "#1D3527"], [4, 8, "#F3A06F"], [8, 8, "#3F7350"]].map(([x, y, c]: any, i) => <rect key={i} x={x} y={y} width="3.4" height="3.4" rx=".8" fill={c} />)}
                        </svg>
                    </span>
                    <span style={{ minWidth: 0 }}>
                        <span style={{ display: "flex", justifyContent: "space-between", font: "600 10px/1.2 Inter,sans-serif" }}>rhytm<span style={{ fontWeight: 400, color: "#71717A" }}>{T.now}</span></span>
                        <span style={{ display: "block", font: "600 11px/1.25 Inter,sans-serif", marginTop: 2 }}>{T.n1}</span>
                        <span style={{ display: "block", font: "400 10px/1.25 Inter,sans-serif", color: "#52525B" }}>{T.n2}</span>
                    </span>
                </div>
            </div>
        )
    }

    return (
        <div ref={el} className={"cs" + (fade === 2 ? " rs" : "")} style={style} aria-hidden="true">
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div className="cs-sc" style={{ opacity: fade ? 0 : 1 }}>{body}</div>
        </div>
    )
}

CalScene.displayName = "Calendar Scene"
CalScene.defaultProps = { scene: "create" }
addPropertyControls(CalScene, {
    scene: { type: ControlType.Enum, title: "Scena", options: ["create", "drag", "tasks", "overlay", "views", "remind"], optionTitles: ["Nowy blok", "Przeciąganie", "Zadania w bloku", "Treningi i odnowienia", "Widoki", "Przypomnienie"] },
})
