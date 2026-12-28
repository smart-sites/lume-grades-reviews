/**
 * Grades.com reviews for Lume.
 *
 * Writes Grades.com review widgets (rating badge, carousel, grid, list, review button) into your
 * pages at build time and adds the Grades.com loader script once to each page that has a widget.
 * Reviews themselves stay live: new reviews appear without a rebuild.
 *
 * ```ts
 * import lume from "lume/mod.ts";
 * import gradesReviews from "jsr:@grades/lume-reviews";
 *
 * const site = lume();
 * site.use(gradesReviews());
 * export default site;
 * ```
 *
 * Then in a page: `{{ comp.grades.reviews({ widget: "YOUR_WIDGET_ID" }) }}`.
 *
 * @module
 */

/** The Grades.com widget loader. */
export const LOADER_URL = "https://app.grades.com/embed/widget.js";

/** The layouts the loader can show as a floating widget on every page. */
export const FLOATING_TYPES = ["badge", "popup", "tab"] as const;

/** Settings of one widget. Any other key becomes a `data-` attribute, such as `theme: "dark"`. */
export interface WidgetProps {
  /** A saved widget id from my.grades.com > Review Widgets (shown with its saved settings). */
  widget?: string;
  /** A publishable website key (gk_pub_...), for a widget described by `type` and settings. */
  key?: string;
  /** The layout, such as "carousel", "grid", "list", "pill" or "button". Default "saved" with a widget id, "carousel" with a key. */
  type?: string;
  /** More widget settings, written as data attributes. */
  options?: Record<string, string | number | boolean>;
  [setting: string]: unknown;
}

/** A widget the loader shows on every page, such as a floating rating badge. */
export interface FloatingWidget {
  /** "badge", "popup" or "tab". */
  type: (typeof FLOATING_TYPES)[number];
  widget?: string;
  key?: string;
  /** Such as "bottom-left". */
  position?: string;
  options?: Record<string, string | number | boolean>;
  [setting: string]: unknown;
}

/** Plugin options. */
export interface Options {
  /** A floating widget on every page. */
  floating?: FloatingWidget;
  /** The component context: `comp.<name>.reviews(...)`. Default "grades". */
  name?: string;
  /** The filter name for Nunjucks, Vento and other engines. Default "gradesReviews". Set "" for none. */
  filter?: string;
}

const NAME = /^[a-z][a-z0-9-]{0,40}$/;
const TYPE = /^[a-z]{1,30}$/;
const REF = /^[A-Za-z0-9_-]{1,120}$/;
const RESERVED = new Set(["grades-widget", "widget", "widget-id", "key", "type", "src", "defer", "async", "options", "class"]);

function escape(value: unknown): string {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** camelCase or snake_case to a data attribute name: showRatingWord -> show-rating-word. */
function attributeName(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/_/g, "-").toLowerCase();
}

function reference(widget: unknown, key: unknown): { widget?: string; key?: string } {
  let w = widget === undefined || widget === null || widget === "" ? undefined : String(widget);
  let k = key === undefined || key === null || key === "" ? undefined : String(key);
  // A value starting with gk_ is a publishable key rather than a saved widget id.
  if (w && /^gk_/.test(w) && !k) {
    k = w;
    w = undefined;
  }
  if (!w && !k) {
    throw new Error('Grades.com reviews: give a widget id (widget: "...") or a publishable key (key: "gk_pub_...").');
  }
  for (const [label, value] of [["widget", w], ["key", k]] as const) {
    if (value !== undefined && !REF.test(value)) {
      throw new Error(`Grades.com reviews: the ${label} "${value}" has characters a widget id or key never has.`);
    }
  }
  return { widget: w, key: k };
}

function extraAttributes(settings: Record<string, unknown>, taken: Set<string>): [string, string][] {
  const out: [string, string][] = [];
  for (const [rawName, value] of Object.entries(settings)) {
    if (value === undefined || value === null || value === false || typeof value === "object" || typeof value === "function") {
      continue;
    }
    const name = attributeName(rawName);
    const text = value === true ? "true" : String(value);
    if (!NAME.test(name) || RESERVED.has(name) || taken.has(name) || text.length > 500) continue;
    taken.add(name);
    out.push([name, text]);
  }
  return out;
}

/**
 * The widget element for a page: one empty element with data attributes, which the loader fills.
 * Throws on an invalid widget id, key or type.
 */
export function renderWidget(props: WidgetProps = {}): string {
  const { widget, key, type, options = {}, ...rest } = props;
  const ref = reference(widget, key);
  const layout = type === undefined || type === "" ? (ref.widget ? "saved" : "carousel") : String(type);
  if (!TYPE.test(layout)) {
    throw new Error(`Grades.com reviews: "${layout}" is not a widget type such as "carousel".`);
  }
  const attributes: [string, string][] = [["grades-widget", layout]];
  if (ref.key) attributes.push(["key", ref.key]);
  if (ref.widget) attributes.push(["widget-id", ref.widget]);
  attributes.push(...extraAttributes({ ...rest, ...options }, new Set()));

  // The rating pill sits inside a line of text.
  const tag = layout === "pill" ? "span" : "div";
  const data = attributes.map(([name, value]) => ` data-${name}="${escape(value)}"`).join("");
  return `<${tag} class="grades-widget"${data}></${tag}>`;
}

/** The loader script's data attributes for a floating widget. */
export function floatingAttributes(floating: FloatingWidget): Record<string, string> {
  if (!floating || typeof floating !== "object") {
    throw new Error('Grades.com reviews: `floating` must be an object such as { type: "badge", widget: "..." }.');
  }
  const { type, widget, key, options = {}, ...rest } = floating;
  if (!(FLOATING_TYPES as readonly string[]).includes(type)) {
    throw new Error(`Grades.com reviews: the floating widget type must be one of ${FLOATING_TYPES.join(", ")} (got "${type}").`);
  }
  const ref = reference(widget, key);
  const attrs: Record<string, string> = { "data-widget": type };
  if (ref.key) attrs["data-key"] = ref.key;
  if (ref.widget) attrs["data-widget-id"] = ref.widget;
  for (const [name, value] of extraAttributes({ ...rest, ...options }, new Set(["widget"]))) {
    attrs[`data-${name}`] = value;
  }
  return attrs;
}

/** The few parts of Lume's Site and DOM this plugin uses (Lume 3 on Deno and Lume 4 on Node). */
export interface El {
  setAttribute(name: string, value: string): void;
  getAttribute(name: string): string | null;
}
export interface Doc {
  querySelector(selector: string): El | null;
  createElement(tag: string): El;
  body: { appendChild(node: unknown): unknown } | null;
}
export interface Page {
  sourcePath?: string;
  outputPath?: string;
  document?: Doc;
}
export interface Site {
  component(context: string, component: { name: string; render: (props: WidgetProps) => string }): unknown;
  filter(name: string, fn: (value: unknown, ...args: unknown[]) => string): unknown;
  process(exts: string[], fn: (pages: Page[]) => void | Promise<void>): unknown;
}

const ERROR_ATTR = "data-grades-error";

function safeRender(props: WidgetProps): string {
  try {
    return renderWidget(props);
  } catch (error) {
    // Lume gives the page path only at processing time, so the build stops there with it.
    return `<span ${ERROR_ATTR}="${escape(error instanceof Error ? error.message : String(error))}"></span>`;
  }
}

/** Adds the loader (with the floating widget's settings) once to a page that needs it. */
export function addLoader(document: Doc, floating?: Record<string, string>): boolean {
  if (!floating && !document.querySelector("[data-grades-widget]")) return false;
  if (document.querySelector(`script[src="${LOADER_URL}"]`)) return false;
  if (!document.body) return false;
  const script = document.createElement("script");
  script.setAttribute("src", LOADER_URL);
  script.setAttribute("defer", "");
  for (const [name, value] of Object.entries(floating ?? {})) script.setAttribute(name, value);
  document.body.appendChild(script);
  return true;
}

/** The Lume plugin. */
export default function gradesReviews(options: Options = {}): (site: Site) => void {
  // Checked here, so a wrong setting stops the build with a clear message.
  const floating = options.floating ? floatingAttributes(options.floating) : undefined;
  const context = options.name ?? "grades";
  const filterName = options.filter ?? "gradesReviews";

  return (site: Site) => {
    site.component(context, { name: "reviews", render: (props = {}) => safeRender(props) });

    if (filterName) {
      // {{ "YOUR_WIDGET_ID" |> gradesReviews }} or {{ { key: "gk_pub_...", type: "grid" } |> gradesReviews }}
      site.filter(filterName, (value: unknown) =>
        safeRender(typeof value === "string" ? { widget: value } : ((value ?? {}) as WidgetProps)));
    }

    site.process([".html"], (pages) => {
      for (const page of pages) {
        const document = page.document;
        if (!document) continue;
        const bad = document.querySelector(`[${ERROR_ATTR}]`);
        if (bad) {
          throw new Error(`${page.sourcePath ?? page.outputPath ?? "A page"}: ${bad.getAttribute(ERROR_ATTR)}`);
        }
        addLoader(document, floating);
      }
    });
  };
}
