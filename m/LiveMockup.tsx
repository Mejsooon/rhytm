import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
import { DcFrame } from "./DcFrame.tsx"
import { FILES } from "./RhytmScreens.ts"

/**
 * LiveMockup — działająca makieta aplikacji rhytm, 1:1 z artefaktem Rhytm Design.
 * To oryginalne pliki .dc.html (markup, CSS i logika) uruchomione w iframe o szerokości projektu 1440 px,
 * więc działa wszystko jak w makietach: kliknięcia, hover (np. dni na heatmapie), przełączniki, popovery,
 * a linki w pasku bocznym przełączają ekrany (Dziś, Kalendarz, Sport, Nawyki i sen, Subskrypcje).
 * Tekst rysuje przeglądarka, więc jest ostry jak reszta strony. Makieta ładuje się, gdy zbliża się do ekranu.
 * Wycinek ustawiasz w pikselach projektu: X, Y, szerokość i wysokość widoku.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1116
 */
const SCREENS: Record<string, { file: string; h: number }> = {
    today: { file: "CMToday", h: 1350 },
    calendar: { file: "CMCalendar", h: 1060 },
    sport: { file: "CMSport", h: 1960 },
    habits: { file: "CMHabits", h: 1730 },
    subs: { file: "CMSubs", h: 2000 },
    quickadd: { file: "CMQuickAdd", h: 1320 },
}
const DESIGN_W = 1440

// Startowy stan wycinka: przycisk w makiecie, który klikamy po załadowaniu (np. otwarte okno „Nowy blok”).
const ACTIONS: Record<string, (d: Document) => HTMLElement | null | undefined> = {
    new: (d) => [...d.querySelectorAll<HTMLElement>(".demo button")].find((b) => b.innerText.trim() === "Nowy blok"),
    recurring: (d) => [...d.querySelectorAll<HTMLElement>(".demo button")].find((b) => b.innerText.includes("cyklicznego")),
    category: (d) => [...d.querySelectorAll<HTMLElement>(".demo button")].find((b) => b.innerText.includes("kategoria")),
    renewal: (d) => [...d.querySelectorAll<HTMLElement>(".demo button")].find((b) => b.innerText.includes("Odnowienie")),
    remove: (d) => [...d.querySelectorAll<HTMLElement>(".demo button")].find((b) => b.innerText.includes("Usuń")),
    run: (d) => [...d.querySelectorAll<HTMLElement>("button")].find((b) => (b.getAttribute("aria-label") || b.innerText).startsWith("Bieg 10 km")),
    day: (d) => [...d.querySelectorAll<HTMLElement>("button")].find((b) => b.innerText.trim() === "Dzień"),
    month: (d) => [...d.querySelectorAll<HTMLElement>("button")].find((b) => b.innerText.trim() === "Miesiąc"),
    agenda: (d) => [...d.querySelectorAll<HTMLElement>("button")].find((b) => b.innerText.trim() === "Agenda"),
    // ekran Dziś
    summary: (d) => [...d.querySelectorAll<HTMLElement>("button.lime")].find((b) => b.innerText.trim().startsWith("Podsumuj dzień")),
    ended: (d) => [...d.querySelectorAll<HTMLElement>(".demo button")].find((b) => b.innerText.includes("koniec bloku")),
    evening: (d) => [...d.querySelectorAll<HTMLElement>(".demo button")].find((b) => b.innerText.includes("wieczór")),
    askNo: (d) => [...d.querySelectorAll<HTMLElement>("button")].find((b) => b.innerText.trim() === "Niezrobione" && !b.closest(".dlg")),
}
// akcje złożone z kilku kliknięć po kolei
const SEQ: Record<string, string[]> = { notdone: ["ended", "askNo"] }
const OVERLAY = ".dlg,.popv,[role=dialog]"

interface Props { screen: string; x: number; y: number; viewW: number; viewH: number; radius: number; border: boolean; background: string; alt: string; interactive: boolean; nav: boolean; action?: string; style?: React.CSSProperties }

export default function LiveMockup(props: Props) {
    const { screen, x, y, viewW, viewH, radius, border, background, alt, interactive, nav, action, style } = props
    const sc = SCREENS[screen] || SCREENS.today
    const wrap = React.useRef<HTMLDivElement>(null)
    const [W, setW] = React.useState(0)
    const [near, setNear] = React.useState(false)

    React.useLayoutEffect(() => {
        const el = wrap.current
        if (!el) return
        setW(el.getBoundingClientRect().width)
        const ro = new ResizeObserver((es) => setW(es[0].contentRect.width))
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    React.useEffect(() => {
        const el = wrap.current
        if (!el || near) return
        if (typeof IntersectionObserver === "undefined") return setNear(true)
        const io = new IntersectionObserver((es) => es[0].isIntersecting && setNear(true), { rootMargin: "800px 0px" })
        io.observe(el)
        return () => io.disconnect()
    }, [near])

    const stepRef = React.useRef(0)
    const fire = React.useCallback((onlyIfClosed: boolean) => {
        const steps = (action && (SEQ[action] || [action])) || []
        if (!steps.length || !ACTIONS[steps[0]]) return true
        const f = wrap.current?.querySelector("iframe") as HTMLIFrameElement | null
        const d = f?.contentDocument
        if (!d || !d.body) return false
        if (onlyIfClosed) {
            if ([...d.querySelectorAll<HTMLElement>(OVERLAY)].some((e) => e.offsetWidth > 40)) return true
            stepRef.current = 0
        }
        const fn = ACTIONS[steps[stepRef.current]]
        const b = fn && fn(d)
        if (!b) return false
        b.click()
        if (stepRef.current < steps.length - 1) {
            stepRef.current++
            if (onlyIfClosed) setTimeout(() => fire(false), 250)
            return false
        }
        return true
    }, [action])

    React.useEffect(() => {
        if (!near || !action || action === "none") return
        let n = 0
        const t = setInterval(() => {
            n++
            if (fire(false) || n > 60) clearInterval(t)
        }, 150)
        return () => clearInterval(t)
    }, [near, action, fire])

    const vw = Math.max(1, viewW || DESIGN_W)
    const vh = Math.max(1, viewH || sc.h)
    const s = W / vw
    // wysokość ramki: cały ekran albo co najmniej wycinek
    const frameH = Math.max(sc.h, Math.ceil(y + vh))
    return (
        <div
            ref={wrap}
            role="group"
            aria-label={alt || undefined}
            onMouseLeave={action && action !== "none" && action !== "day" && action !== "month" && action !== "agenda" ? () => setTimeout(() => fire(true), 500) : undefined}
            style={{ ...style, position: "relative", width: "100%", aspectRatio: vw + " / " + vh, height: "auto", overflow: "hidden", borderRadius: radius, background, border: border ? "1px solid #E4E4E7" : "none", boxSizing: "border-box", isolation: "isolate" }}
        >
            <div
                style={{ position: "absolute", left: 0, top: 0, width: DESIGN_W, height: frameH, transformOrigin: "0 0", transform: "scale(" + s + ") translate(" + -x + "px," + -y + "px)", visibility: W ? "visible" : "hidden", pointerEvents: interactive ? "auto" : "none" }}
            >
                {near ? <DcFrame files={FILES} screen={sc.file} width={DESIGN_W} height={frameH} allowNav={nav} /> : null}
            </div>
        </div>
    )
}

LiveMockup.displayName = "Live Mockup"
LiveMockup.defaultProps = { screen: "today", x: 0, y: 0, viewW: 1440, viewH: 900, radius: 14, border: true, background: "#FAFAFA", alt: "", interactive: true, nav: true, action: "none" }

addPropertyControls(LiveMockup, {
    screen: { type: ControlType.Enum, title: "Ekran", options: ["today", "calendar", "sport", "habits", "subs", "quickadd"], optionTitles: ["Dziś", "Kalendarz", "Sport", "Nawyki i sen", "Subskrypcje", "Szybkie dodawanie"] },
    x: { type: ControlType.Number, title: "X", min: 0, max: 1440, step: 1 },
    y: { type: ControlType.Number, title: "Y", min: 0, max: 2000, step: 1 },
    viewW: { type: ControlType.Number, title: "Szer. widoku", min: 100, max: 1440, step: 1 },
    viewH: { type: ControlType.Number, title: "Wys. widoku", min: 50, max: 2000, step: 1 },
    radius: { type: ControlType.Number, title: "Promień", min: 0, max: 32, step: 1 },
    border: { type: ControlType.Boolean, title: "Ramka" },
    background: { type: ControlType.Color, title: "Tło" },
    alt: { type: ControlType.String, title: "Opis (alt)" },
    interactive: { type: ControlType.Boolean, title: "Klikalna" },
    nav: { type: ControlType.Boolean, title: "Przełączanie ekranów", description: "Linki w pasku bocznym makiety zmieniają ekran." },
    action: { type: ControlType.Enum, title: "Stan startowy", options: ["none", "new", "recurring", "category", "renewal", "remove", "run", "day", "month", "agenda", "summary", "ended", "evening", "notdone"], optionTitles: ["Brak", "Okno: nowy blok", "Okno: zmiana cyklicznego", "Okno: nowa kategoria", "Popover: odnowienie", "Popover: usuń blok", "Popover: Bieg 10 km", "Widok: dzień", "Widok: miesiąc", "Widok: agenda", "Dziś: podsumuj dzień", "Dziś: koniec bloku", "Dziś: wieczór", "Dziś: niezrobione → przenieś"] },
})
