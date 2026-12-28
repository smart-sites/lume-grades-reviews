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
export declare const LOADER_URL = "https://app.grades.com/embed/widget.js";
/** The layouts the loader can show as a floating widget on every page. */
export declare const FLOATING_TYPES: readonly ["badge", "popup", "tab"];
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
/**
 * The widget element for a page: one empty element with data attributes, which the loader fills.
 * Throws on an invalid widget id, key or type.
 */
export declare function renderWidget(props?: WidgetProps): string;
/** The loader script's data attributes for a floating widget. */
export declare function floatingAttributes(floating: FloatingWidget): Record<string, string>;
/** The few parts of Lume's Site and DOM this plugin uses (Lume 3 on Deno and Lume 4 on Node). */
export interface El {
    setAttribute(name: string, value: string): void;
    getAttribute(name: string): string | null;
}
export interface Doc {
    querySelector(selector: string): El | null;
    createElement(tag: string): El;
    body: {
        appendChild(node: unknown): unknown;
    } | null;
}
export interface Page {
    sourcePath?: string;
    outputPath?: string;
    document?: Doc;
}
export interface Site {
    component(context: string, component: {
        name: string;
        render: (props: WidgetProps) => string;
    }): unknown;
    filter(name: string, fn: (value: unknown, ...args: unknown[]) => string): unknown;
    process(exts: string[], fn: (pages: Page[]) => void | Promise<void>): unknown;
}
/** Adds the loader (with the floating widget's settings) once to a page that needs it. */
export declare function addLoader(document: Doc, floating?: Record<string, string>): boolean;
/** The Lume plugin. */
export default function gradesReviews(options?: Options): (site: Site) => void;
