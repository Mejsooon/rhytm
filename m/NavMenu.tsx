import * as React from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget, useLocaleInfo } from "framer"

/**
 * NavMenu — linki nagłówka z rozwijanym menu „Funkcje” w stylu Ferndesk.
 * Panel otwiera się po najechaniu (albo kliknięciu), wjeżdża z góry z lekkim zanikiem
 * i jest renderowany w portalu, więc nie przycina go nagłówek.
 *
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */

const CSS = `
.nm{display:flex;align-items:center;gap:2px;font-family:Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.nm-t{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:5px;height:34px;padding:0 12px;border-radius:8px;font:500 14px/1 Inter,ui-sans-serif,system-ui,sans-serif;letter-spacing:-.005em;color:#3F3F46;text-decoration:none;font-feature-settings:"cv11","cv03","cv04";transition:background .2s,color .2s}
.nm-t:hover,.nm-t[aria-expanded="true"],.nm-t.cur{color:#18181B}
.nm-t:hover,.nm-t[aria-expanded="true"]{background:rgba(24,24,27,.05)}
.nm-t:focus-visible{outline:2px solid #3F7350;outline-offset:2px}
.nm-t svg{transition:transform .25s cubic-bezier(.16,1,.3,1);color:#78716C}
.nm-t[aria-expanded="true"] svg{transform:rotate(180deg)}

.nm-p{position:fixed;z-index:1000;transform:translate(-50%,-6px);opacity:0;pointer-events:none;transition:opacity .2s cubic-bezier(.16,1,.3,1),transform .2s cubic-bezier(.16,1,.3,1);font-family:Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased;font-feature-settings:"cv11","cv03","cv04"}
.nm-p.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.nm-p.off{transition-duration:.14s}
.nm-p::before{content:"";position:absolute;left:0;right:0;top:-14px;height:14px}
.nm-box{width:max-content;max-width:calc(100vw - 32px);background:#fff;border:1px solid #E7E5DF;border-radius:14px;box-shadow:0 1px 2px rgba(24,24,27,.04),0 16px 40px -12px rgba(24,24,27,.18);overflow:hidden}
.nm-cols{display:grid;grid-template-columns:repeat(3,minmax(0,auto));gap:8px;padding:14px 14px 10px}
.nm-col{opacity:0;transform:translateY(6px);filter:blur(2px);transition:opacity .3s cubic-bezier(.16,1,.3,1),transform .4s cubic-bezier(.16,1,.3,1),filter .3s}
.nm-p.on .nm-col{opacity:1;transform:none;filter:none}
.nm-p.off .nm-col{transition-duration:.12s;transition-delay:0s!important}
.nm-h{padding:4px 10px 8px;font:500 12px/1 Inter,sans-serif;color:#78716C}
.nm-i{position:relative;display:flex;align-items:flex-start;gap:11px;padding:8px 10px;border-radius:9px;text-decoration:none;color:#18181B;min-width:214px;transition:background .16s}
a.nm-i:hover,a.nm-i:focus-visible{background:#F6F5F1;outline:none}
.nm-i .ic{flex:none;width:18px;height:18px;margin-top:1px;color:#52525B;transition:color .16s}
a.nm-i:hover .ic{color:#3F7350}
.nm-i b{display:flex;align-items:center;gap:7px;font:500 14px/1.25 Inter,sans-serif;letter-spacing:-.005em}
.nm-i span.d{display:block;margin-top:3px;font:400 13px/1.3 Inter,sans-serif;color:#71717A}
.nm-i em{font-style:normal;font:500 10.5px/1 Inter,sans-serif;letter-spacing:.01em;padding:3px 6px;border-radius:999px;color:#2F5239;background:#E9F2EB}
.nm-i.dim{cursor:default}
.nm-i.dim em.soon{opacity:0;transform:translateX(-3px);transition:opacity .16s,transform .16s;color:#78716C;background:#F1F0EC}
.nm-i.dim:hover em.soon{opacity:1;transform:none}
.nm-i.cur{background:#F6F5F1}
.nm-f{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 24px;border-top:1px solid #EFEDE8;background:#FBFAF8;font:400 13px/1.3 Inter,sans-serif;color:#71717A}
.nm-f a{color:#18181B;font-weight:500;text-decoration:none;white-space:nowrap}
.nm-f a:hover{color:#3F7350}
.nm-f a span{display:inline-block;transition:transform .2s}
.nm-f a:hover span{transform:translateX(3px)}
@media (prefers-reduced-motion: reduce){.nm-p,.nm-t svg,.nm-col{transition:none!important;transform:none!important;filter:none!important}}
`

const P = (d: string) => <path d={d} />
const ICONS: Record<string, React.ReactNode> = {
    calendar: <>{P("M8 2v4")}{P("M16 2v4")}<rect x="3" y="4" width="18" height="18" rx="2" />{P("M3 10h18")}{P("M8 14h3")}{P("M8 18h3")}</>,
    sun: <><circle cx="12" cy="12" r="4" />{P("M12 2v2")}{P("M12 20v2")}{P("m4.93 4.93 1.41 1.41")}{P("m17.66 17.66 1.41 1.41")}{P("M2 12h2")}{P("M20 12h2")}{P("m6.34 17.66-1.41 1.41")}{P("m19.07 4.93-1.41 1.41")}</>,
    zap: <>{P("M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z")}</>,
    activity: <>{P("M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2")}</>,
    moon: <>{P("M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z")}</>,
    repeat: <>{P("m17 2 4 4-4 4")}{P("M3 11v-1a4 4 0 0 1 4-4h14")}{P("m7 22-4-4 4-4")}{P("M21 13v1a4 4 0 0 1-4 4H3")}</>,
    wallet: <>{P("M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1")}{P("M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4")}</>,
    folder: <>{P("M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z")}{P("M8 10v4")}{P("M12 10v2")}{P("M16 10v6")}</>,
    plane: <>{P("M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z")}</>,
}
const Icon = ({ n }: { n: string }) => (
    <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[n]}</svg>
)

type Item = { icon: string; t: [string, string]; d: [string, string]; href?: string }
const COLS: { h: [string, string]; items: Item[] }[] = [
    {
        h: ["Planowanie", "Planning"],
        items: [
            { icon: "calendar", t: ["Kalendarz", "Calendar"], d: ["Tydzień w blokach czasu", "Your week in time blocks"], href: "/kalendarz" },
            { icon: "sun", t: ["Dziś", "Today"], d: ["To, co trwa, i to, co dalej", "What’s on now and what’s next"] },
            { icon: "zap", t: ["Szybkie dodawanie", "Quick add"], d: ["Ctrl ⇧ K z każdego miejsca", "Ctrl ⇧ K from anywhere"] },
        ],
    },
    {
        h: ["Zdrowie i rutyna", "Health and routine"],
        items: [
            { icon: "activity", t: ["Sport", "Sport"], d: ["Biegi, siłownia i statystyki", "Runs, gym and stats"] },
            { icon: "moon", t: ["Nawyki i sen", "Habits and sleep"], d: ["Serie, heatmapa i dziennik snu", "Streaks, heatmap and sleep log"] },
        ],
    },
    {
        h: ["Moduły", "Modules"],
        items: [
            { icon: "repeat", t: ["Subskrypcje", "Subscriptions"], d: ["Odnowienia pod kontrolą", "Renewals under control"] },
            { icon: "wallet", t: ["Budżet", "Budget"], d: ["Wydatki w jednym miejscu", "Spending in one place"] },
            { icon: "folder", t: ["Projekty", "Projects"], d: ["Zadania i postępy", "Tasks and progress"] },
            { icon: "plane", t: ["Podróże", "Travel"], d: ["Rezerwacje i pakowanie", "Bookings and packing"] },
        ],
    },
]

const LINKS: { t: [string, string]; href: string }[] = [
    { t: ["Dla kogo", "Who it’s for"], href: "/#dla-kogo" },
    { t: ["Cennik", "Pricing"], href: "/cennik" },
    { t: ["FAQ", "FAQ"], href: "/#faq" },
]

export default function NavMenu({ appUrl, style }: { appUrl: string; style?: React.CSSProperties }) {
    const info: any = useLocaleInfo ? useLocaleInfo() : null
    const loc = info?.activeLocale
    const en = !!loc && /^en/i.test(String(loc.code || loc.id || ""))
    const L = en ? 1 : 0
    const pre = loc?.slug ? "/" + loc.slug : ""
    const href = (h: string) => (h.startsWith("/") ? pre + (h === "/" ? "" : h) || "/" : h)

    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [open, setOpen] = React.useState(false)
    const [mounted, setMounted] = React.useState(false)
    const [pos, setPos] = React.useState({ x: 0, y: 72 })
    const [path, setPath] = React.useState("")
    const root = React.useRef<HTMLDivElement>(null)
    const trig = React.useRef<HTMLButtonElement>(null)
    const panel = React.useRef<HTMLDivElement>(null)
    const timer = React.useRef<any>(0)
    const id = React.useId ? React.useId().replace(/:/g, "") : "nm"

    React.useEffect(() => {
        setMounted(true)
        setPath(typeof location !== "undefined" ? location.pathname.replace(/\/$/, "") : "")
    }, [])

    const place = React.useCallback(() => {
        const el = root.current
        if (!el) return
        const r = el.getBoundingClientRect()
        const bar = (el.closest("nav") as HTMLElement) || el
        const b = bar.getBoundingClientRect()
        const w = panel.current?.firstElementChild ? (panel.current.firstElementChild as HTMLElement).offsetWidth : 760
        const half = Math.min(w, window.innerWidth - 32) / 2
        const x = Math.max(16 + half, Math.min(window.innerWidth - 16 - half, r.left + r.width / 2))
        setPos({ x, y: Math.max(r.bottom, b.bottom) + 8 })
    }, [])

    const show = () => {
        clearTimeout(timer.current)
        place()
        setOpen(true)
    }
    const hide = (ms = 140) => {
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setOpen(false), ms)
    }

    React.useEffect(() => {
        if (!open) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false)
                trig.current?.focus()
            }
        }
        const onDown = (e: PointerEvent) => {
            const t = e.target as Node
            if (!root.current?.contains(t) && !panel.current?.contains(t)) setOpen(false)
        }
        const onMove = () => place()
        window.addEventListener("keydown", onKey)
        window.addEventListener("pointerdown", onDown)
        window.addEventListener("resize", onMove)
        window.addEventListener("scroll", onMove, { passive: true })
        requestAnimationFrame(place)
        return () => {
            window.removeEventListener("keydown", onKey)
            window.removeEventListener("pointerdown", onDown)
            window.removeEventListener("resize", onMove)
            window.removeEventListener("scroll", onMove)
        }
    }, [open, place])

    const onCal = /\/kalendarz$/.test(path)

    const panelEl = (
        <div
            ref={panel}
            id={id}
            className={"nm-p " + (open ? "on" : "off")}
            style={{ left: pos.x, top: pos.y }}
            onMouseEnter={() => clearTimeout(timer.current)}
            onMouseLeave={() => hide()}
            aria-hidden={!open}
        >
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <div className="nm-box" role="menu" aria-label={en ? "Features" : "Funkcje"}>
                <div className="nm-cols">
                    {COLS.map((c, ci) => (
                        <div key={ci} className="nm-col" style={{ transitionDelay: open ? 40 + ci * 70 + "ms" : "0ms" }}>
                            <div className="nm-h">{c.h[L]}</div>
                            {c.items.map((it, ii) =>
                                it.href ? (
                                    <a key={ii} role="menuitem" tabIndex={open ? 0 : -1} className={"nm-i" + (onCal && it.href === "/kalendarz" ? " cur" : "")} href={href(it.href)} onClick={() => setOpen(false)}>
                                        <Icon n={it.icon} />
                                        <span>
                                            <b>{it.t[L]}</b>
                                            <span className="d">{it.d[L]}</span>
                                        </span>
                                    </a>
                                ) : (
                                    <div key={ii} className="nm-i dim" role="presentation">
                                        <Icon n={it.icon} />
                                        <span>
                                            <b>
                                                {it.t[L]} <em className="soon">{en ? "page soon" : "opis wkrótce"}</em>
                                            </b>
                                            <span className="d">{it.d[L]}</span>
                                        </span>
                                    </div>
                                )
                            )}
                        </div>
                    ))}
                </div>
                <div className="nm-f nm-col" style={{ transitionDelay: open ? 40 + COLS.length * 70 + "ms" : "0ms" }}>
                    <span>{en ? "Everything in one app, free to start." : "Wszystko w jednej aplikacji, za darmo na start."}</span>
                    <a href={appUrl} tabIndex={open ? 0 : -1}>
                        {en ? "Start free " : "Zacznij za darmo "}
                        <span>→</span>
                    </a>
                </div>
            </div>
        </div>
    )

    return (
        <div ref={root} className="nm" style={style}>
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <button
                ref={trig}
                type="button"
                className={"nm-t" + (onCal ? " cur" : "")}
                aria-expanded={open}
                aria-controls={id}
                aria-haspopup="true"
                onMouseEnter={(e) => !isCanvas && show()}
                onMouseLeave={() => hide()}
                onClick={() => (open ? setOpen(false) : show())}
                onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                        e.preventDefault()
                        show()
                        setTimeout(() => (panel.current?.querySelector("a") as HTMLElement)?.focus(), 30)
                    }
                }}
            >
                {en ? "Features" : "Funkcje"}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </button>
            {LINKS.map((l) => (
                <a key={l.href} className={"nm-t" + (path && l.href === "/cennik" && /\/cennik$/.test(path) ? " cur" : "")} href={href(l.href)}>
                    {l.t[L]}
                </a>
            ))}
            {mounted && !isCanvas && typeof document !== "undefined" ? createPortal(panelEl, document.body) : null}
        </div>
    )
}

NavMenu.displayName = "Nav Menu"
NavMenu.defaultProps = { appUrl: "https://rhytm-delta.vercel.app/" }
addPropertyControls(NavMenu, {
    appUrl: { type: ControlType.String, title: "Link do aplikacji" },
})
