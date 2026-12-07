// DcFrame — uruchamia makiety rhytm (*.dc.html z artefaktu Rhytm Design) 1:1 w osobnym iframe:
// ten sam markup, klasy CSS, style inline i logika komponentów (klasy Component extends DCLogic),
// więc działają kliknięcia, hover, formularze, popovery i przełączanie widoków jak w makietach.
// Iframe ma szerokość projektu (1440 px), dzięki czemu media queries, 100vh, position:fixed,
// document i window w kodzie makiety zachowują się dokładnie jak w artefakcie.
import * as React from "react"
import { createPortal } from "react-dom"

type TNode = { t: "text"; v: string } | { t: "el"; tag: string; attrs: [string, string][]; kids: TNode[] }
type Parsed = { tpl: TNode[]; css: string; code: string; defaults: Record<string, any> }

const parsedCache: Record<string, Parsed> = {}

const EVENTS: Record<string, string> = {}
"Click DoubleClick Change Input MouseDown MouseMove MouseUp MouseEnter MouseLeave MouseOver MouseOut KeyDown KeyUp KeyPress Blur Focus Drop DragStart DragOver DragEnd DragEnter DragLeave Submit ContextMenu PointerDown PointerMove PointerUp PointerEnter PointerLeave Scroll Wheel TouchStart TouchMove TouchEnd"
    .split(" ")
    .forEach((e) => (EVENTS["on" + e.toLowerCase()] = "on" + e))
EVENTS["ondblclick"] = "onDoubleClick"

const ATTRS: Record<string, string> = { class: "className", for: "htmlFor", tabindex: "tabIndex", readonly: "readOnly", maxlength: "maxLength", autocomplete: "autoComplete", autofocus: "autoFocus", colspan: "colSpan", rowspan: "rowSpan", spellcheck: "spellCheck", contenteditable: "contentEditable", viewbox: "viewBox", preserveaspectratio: "preserveAspectRatio", enterkeyhint: "enterKeyHint", inputmode: "inputMode", srcset: "srcSet", crossorigin: "crossOrigin", minlength: "minLength", novalidate: "noValidate", formnovalidate: "formNoValidate", accesskey: "accessKey", datetime: "dateTime", "accept-charset": "acceptCharset", "http-equiv": "httpEquiv" }

const camel = (s: string) => s.replace(/-([a-z])/g, (_: string, c: string) => c.toUpperCase())

function toTree(el: any): TNode[] {
    const out: TNode[] = []
    el.childNodes.forEach((n: any) => {
        if (n.nodeType === 3) out.push({ t: "text", v: n.nodeValue })
        else if (n.nodeType === 1) {
            const tag = n.tagName.toLowerCase()
            const attrs: [string, string][] = []
            for (const a of Array.from(n.attributes) as any[]) attrs.push([a.name, a.value])
            const kind = tag === "template" ? n.getAttribute("data-dc") : null
            out.push({
                t: "el",
                tag: kind || (n.namespaceURI === "http://www.w3.org/2000/svg" ? n.tagName : tag),
                attrs: attrs.filter((a) => a[0] !== "data-dc"),
                kids: toTree(tag === "template" && n.content ? n.content : n),
            })
        }
    })
    return out
}

function parse(name: string, html: string): Parsed {
    if (parsedCache[name]) return parsedCache[name]
    const helmet = (html.match(/<helmet>([\s\S]*?)<\/helmet>/) || ["", ""])[1]
    let css = ""
    helmet.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/g, (_m: string, c: string) => ((css += c + "\n"), ""))
    const body = (html.match(/<x-dc>([\s\S]*)<\/x-dc>/) || ["", ""])[1].replace(/<helmet>[\s\S]*?<\/helmet>/, "")
    const prepared = body.replace(/<(\/?)(sc-for|sc-if|dc-import)\b/g, (_m: string, slash: string, k: string) => (slash ? "</template" : '<template data-dc="' + k + '"'))
    const doc = new DOMParser().parseFromString("<body>" + prepared + "</body>", "text/html")
    const sm = html.match(/<script type="text\/x-dc"[^>]*data-props='([^']*)'[^>]*>([\s\S]*?)<\/script>/)
    const defaults: Record<string, any> = {}
    if (sm) {
        try {
            const p = JSON.parse(sm[1])
            for (const k of Object.keys(p)) if (p[k] && p[k].default !== undefined) defaults[k] = p[k].default
        } catch (e) {}
    }
    const code = sm ? sm[2] : "class Component extends DCLogic { renderVals() { return {} } }"
    parsedCache[name] = { tpl: toTree(doc.body), css, code, defaults }
    return parsedCache[name]
}

function lookup(path: string, scope: any[]) {
    if (path === "true") return true
    if (path === "false") return false
    if (path === "null") return null
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path)
    const parts = path.split(".")
    for (const s of scope) {
        if (s && typeof s === "object" && parts[0] in s) {
            let v = s[parts[0]]
            for (let i = 1; i < parts.length; i++) v = v == null ? undefined : v[parts[i]]
            return v
        }
    }
    return undefined
}
function val(raw: string, scope: any[]) {
    const whole = raw.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/)
    if (whole) return lookup(whole[1], scope)
    if (raw.indexOf("{{") < 0) return raw
    return raw.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_m: string, p: string) => {
        const v = lookup(p, scope)
        return v == null || v === false ? "" : String(v)
    })
}
function styleObj(s: string) {
    const o: Record<string, string> = {}
    let depth = 0
    let cur = ""
    const parts: string[] = []
    for (const ch of s) {
        if (ch === "(") depth++
        if (ch === ")") depth--
        if (ch === ";" && depth === 0) {
            parts.push(cur)
            cur = ""
        } else cur += ch
    }
    parts.push(cur)
    for (const p of parts) {
        const i = p.indexOf(":")
        if (i < 0) continue
        const k = p.slice(0, i).trim()
        const v = p.slice(i + 1).trim()
        if (!k) continue
        if (k.startsWith("--")) o[k] = v
        else if (/^-(webkit|moz)-/.test(k)) {
            const c = camel(k.slice(1))
            o[c[0].toUpperCase() + c.slice(1)] = v
        } else if (k.startsWith("-ms-")) o[camel(k.slice(1))] = v
        else o[camel(k)] = v
    }
    return o
}

const VOID = /^(input|img|br|hr|meta|link|source|col|area|wbr)$/

function render(nodes: TNode[], scope: any[], ctx: any, keyPrefix = "", parent = ""): any[] {
    const tableish = /^(table|thead|tbody|tfoot|tr|colgroup)$/.test(parent)
    const out: any[] = []
    nodes.forEach((n, i) => {
        const key = keyPrefix + i
        if (n.t === "text") {
            if (n.v.indexOf("{{") < 0) {
                if (!(tableish && !n.v.trim())) out.push(n.v.replace(/\s+/g, " "))
            } else out.push(String(val(n.v, scope) ?? ""))
            return
        }
        const a: Record<string, string> = {}
        n.attrs.forEach(([k, v]) => (a[k] = v))
        if (n.tag === "sc-for") {
            const list = val(a.list || "", scope) || []
            const as = a.as || "item"
            ;(list as any[]).forEach((item, j) => out.push(...render(n.kids, [{ [as]: item }, ...scope], ctx, key + "-" + j + "-", parent)))
            return
        }
        if (n.tag === "sc-if") {
            if (val(a.value || "", scope)) out.push(...render(n.kids, scope, ctx, key + "-", parent))
            return
        }
        if (n.tag === "dc-import") {
            const props: Record<string, any> = {}
            for (const [k, v] of n.attrs) if (k !== "name" && !k.startsWith("hint-")) props[camel(k)] = val(v, scope)
            out.push(React.createElement(ctx.Screen, { key, name: a.name, props, ctx }))
            return
        }
        const p: Record<string, any> = { key }
        let hasChange = false
        for (const [k] of n.attrs) if (k === "onchange" || k === "oninput") hasChange = true
        for (const [k, raw] of n.attrs) {
            if (k.startsWith("hint-")) continue
            const v = val(raw, scope)
            if (EVENTS[k]) {
                if (typeof v === "function") p[EVENTS[k]] = v
                continue
            }
            if (k === "style") {
                p.style = styleObj(String(v ?? ""))
                continue
            }
            if (k === "ref") {
                if (typeof v === "function") p.ref = v
                continue
            }
            if (k === "checked") {
                p[hasChange ? "checked" : "defaultChecked"] = v === true || v === "true" || v === "" || v === "checked"
                continue
            }
            if (k === "value" && (n.tag === "input" || n.tag === "textarea" || n.tag === "select")) {
                p[hasChange ? "value" : "defaultValue"] = v ?? ""
                continue
            }
            if (k === "disabled" || k === "hidden" || k === "open" || k === "multiple" || k === "required" || k === "selected" || k === "inert") {
                p[k] = !(v === false || v === "false" || v == null)
                continue
            }
            const name = ATTRS[k] || (k.startsWith("aria-") || k.startsWith("data-") ? k : k.indexOf("-") > 0 || k.indexOf(":") > 0 ? camel(k.replace(":", "-")) : k)
            if (v === false || v == null) continue
            p[name] = typeof v === "function" ? v : v === true ? "true" : v
        }
        if (n.tag === "a" && typeof p.href === "string") {
            const own = p.onClick
            const target = /\.dc\.html/.test(p.href) ? p.href.replace(/^\.\//, "").replace(/\.dc\.html.*$/, "") : null
            p.onClick = (e: any) => {
                e.preventDefault()
                if (own) own(e)
                if (target) ctx.go(target)
            }
            p.href = "#"
        }
        if (n.tag === "form") {
            const own = p.onSubmit
            p.onSubmit = (e: any) => {
                e.preventDefault()
                if (own) own(e)
            }
        }
        const kids = n.tag === "textarea" ? [] : render(n.kids, scope, ctx, key + "-", n.tag)
        if (n.tag === "textarea" && p.defaultValue === undefined && p.value === undefined) p.defaultValue = n.kids.map((k: any) => (k.t === "text" ? val(k.v, scope) : "")).join("")
        out.push(VOID.test(n.tag) ? React.createElement(n.tag, p) : React.createElement(n.tag, p, ...kids))
    })
    return out
}

// Środowisko jednej ramki: DCLogic i komponenty makiet widzą document/window tej ramki
export function makeKit(files: Record<string, string>, win: any) {
    class DCLogic extends React.Component<any, any> {
        constructor(props: any) {
            super(props)
            this.state = this.state || {}
        }
        renderVals(): any {
            return {}
        }
        render() {
            const vals = this.renderVals() || {}
            const self: any = this
            return React.createElement(React.Fragment, null, ...render(self.__tpl, [vals, this.props], self.__ctx))
        }
    }
    const comps: Record<string, any> = {}
    const compFor = (name: string, parsed: Parsed) => {
        if (!comps[name]) {
            const C = new Function("DCLogic", "React", "document", "window", "self", "globalThis", "matchMedia", "innerWidth", "innerHeight", parsed.code + "\n;return Component;")(
                DCLogic, React, win.document, win, win, win, win.matchMedia.bind(win), win.innerWidth, win.innerHeight
            )
            class Bound extends C {}
            ;(Bound.prototype as any).__tpl = parsed.tpl
            comps[name] = Bound
        }
        return comps[name]
    }
    function Screen({ name, props, ctx }: any) {
        const html = files[name]
        if (!html) return null
        const parsed = parse(name, html)
        const P = compFor(name, parsed)
        ;(P.prototype as any).__ctx = ctx
        return React.createElement(React.Fragment, null, parsed.css ? React.createElement("style", null, parsed.css) : null, React.createElement(P, { ...parsed.defaults, ...props }))
    }
    return { Screen }
}

const FRAME_DOC =
    '<!doctype html><html lang="pl"><head><meta charset="utf-8">' +
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap" rel="stylesheet">' +
    "<style>html,body{margin:0;overflow:hidden}</style></head><body><div id=\"dc-root\"></div></body></html>"

type FrameProps = { files: Record<string, string>; screen: string; width: number; height: number; onScreen?: (name: string) => void; allowNav?: boolean }

// Iframe w rozmiarze projektu z działającą makietą. Skalowanie robi rodzic (transform).
export function DcFrame({ files, screen, width, height, onScreen, allowNav = true }: FrameProps) {
    const ref = React.useRef<HTMLIFrameElement>(null)
    const [mount, setMount] = React.useState<{ el: HTMLElement; kit: any } | null>(null)
    const [cur, setCur] = React.useState(screen)
    React.useEffect(() => setCur(screen), [screen])

    React.useEffect(() => {
        const f = ref.current
        if (!f) return
        let done = false
        const ready = () => {
            if (done) return
            const w: any = f.contentWindow
            const el = w && w.document && w.document.getElementById("dc-root")
            if (!el) return
            done = true
            setMount({ el, kit: makeKit(files, w) })
        }
        f.addEventListener("load", ready)
        f.srcdoc = FRAME_DOC
        return () => f.removeEventListener("load", ready)
    }, [files])

    const ctx = React.useMemo(
        () => ({
            Screen: mount ? mount.kit.Screen : () => null,
            go: (name: string) => {
                if (!allowNav || !files[name]) return
                setCur(name)
                onScreen && onScreen(name)
            },
        }),
        [mount, allowNav, files]
    )
    return (
        <>
            <iframe
                ref={ref}
                title="Makieta aplikacji rhytm"
                scrolling="no"
                style={{ width, height, border: 0, display: "block", background: "#fafafa", colorScheme: "light" }}
            />
            {mount && createPortal(<ctx.Screen key={cur} name={cur} props={{}} ctx={ctx} />, mount.el)}
        </>
    )
}
