import { test } from "node:test";
import assert from "node:assert/strict";
import gradesReviews, { addLoader, floatingAttributes, LOADER_URL, renderWidget } from "./mod.ts";

test("saved widget id", () => {
  assert.equal(renderWidget({ widget: "w_123" }), '<div class="grades-widget" data-grades-widget="saved" data-widget-id="w_123"></div>');
});

test("publishable key, layout and settings", () => {
  assert.equal(
    renderWidget({ key: "gk_pub_abc", type: "grid", theme: "dark", showRatingWord: true, hidden: false, options: { max_reviews: 6 } }),
    '<div class="grades-widget" data-grades-widget="grid" data-key="gk_pub_abc" data-theme="dark" data-show-rating-word="true" data-max-reviews="6"></div>',
  );
});

test("a gk_ value given as widget is a key; pill is inline", () => {
  assert.equal(renderWidget({ widget: "gk_pub_x", type: "pill" }), '<span class="grades-widget" data-grades-widget="pill" data-key="gk_pub_x"></span>');
});

test("settings are escaped and reserved names are ignored", () => {
  const html = renderWidget({ widget: "w1", title: '"><script>x</script>', class: "evil", src: "x", "bad name": "y" });
  assert.ok(html.includes('data-title="&quot;&gt;&lt;script&gt;x&lt;/script&gt;"'));
  assert.ok(!html.includes("evil") && !html.includes('data-src') && !html.includes("bad"));
});

test("invalid input is refused", () => {
  assert.throws(() => renderWidget({}), /widget id/);
  assert.throws(() => renderWidget({ widget: 'a"b' }), /characters/);
  assert.throws(() => renderWidget({ widget: "w", type: "Grid!" }), /not a widget type/);
});

test("floating widget attributes", () => {
  assert.deepEqual(floatingAttributes({ type: "badge", key: "gk_pub_k", position: "bottom-left" }), {
    "data-widget": "badge",
    "data-key": "gk_pub_k",
    "data-position": "bottom-left",
  });
  assert.throws(() => floatingAttributes({ type: "carousel" as "badge", key: "k" }), /badge, popup, tab/);
});

class FakeEl {
  attrs: Record<string, string> = {};
  tag: string;
  constructor(tag: string) { this.tag = tag; }
  setAttribute(n: string, v: string) { this.attrs[n] = v; }
  getAttribute(n: string) { return this.attrs[n] ?? null; }
}

function fakeDoc(html: string) {
  const appended: FakeEl[] = [];
  return {
    appended,
    querySelector(selector: string) {
      if (selector === "[data-grades-widget]") return html.includes("data-grades-widget") ? new FakeEl("div") : null;
      if (selector.startsWith("script[src=")) return html.includes(LOADER_URL) || appended.length ? new FakeEl("script") : null;
      if (selector === "[data-grades-error]") {
        const m = html.match(/data-grades-error="([^"]*)"/);
        if (!m) return null;
        const el = new FakeEl("span");
        el.attrs["data-grades-error"] = m[1];
        return el;
      }
      return null;
    },
    createElement: (tag: string) => new FakeEl(tag),
    body: { appendChild(node: unknown) { appended.push(node as FakeEl); return node; } },
  };
}

test("loader is added once, only where needed", () => {
  const withWidget = fakeDoc(renderWidget({ widget: "w1" }));
  assert.equal(addLoader(withWidget), true);
  assert.equal(addLoader(withWidget), false);
  assert.deepEqual(withWidget.appended[0].attrs, { src: LOADER_URL, defer: "" });

  assert.equal(addLoader(fakeDoc("<p>none</p>")), false);
  assert.equal(addLoader(fakeDoc(`<div data-grades-widget="x"></div><script src="${LOADER_URL}"></script>`)), false);
});

function fakeSite() {
  const site: any = { components: {}, filters: {}, processors: [] };
  site.component = (ctx: string, c: any) => { site.components[ctx + "." + c.name] = c.render; };
  site.filter = (name: string, fn: any) => { site.filters[name] = fn; };
  site.process = (exts: string[], fn: any) => { site.processors.push(fn); };
  return site;
}

test("plugin: component, filter and processor", () => {
  const site = fakeSite();
  gradesReviews({ floating: { type: "badge", widget: "w9" } })(site);
  assert.equal(site.components["grades.reviews"]({ widget: "w1" }), renderWidget({ widget: "w1" }));
  assert.equal(site.filters.gradesReviews("w1"), renderWidget({ widget: "w1" }));

  const page = { sourcePath: "/index.md", document: fakeDoc("<p>no widget</p>") };
  site.processors[0]([page]);
  assert.deepEqual(page.document.appended[0].attrs, { src: LOADER_URL, defer: "", "data-widget": "badge", "data-widget-id": "w9" });
});

test("plugin: a bad widget stops the build with the page path", () => {
  const site = fakeSite();
  gradesReviews({ name: "reviews", filter: "" })(site);
  assert.equal(site.filters.gradesReviews, undefined);
  const html = site.components["reviews.reviews"]({ type: "grid" });
  assert.throws(() => site.processors[0]([{ sourcePath: "/about.vto", document: fakeDoc(html) }]), /\/about\.vto: Grades\.com reviews: give a widget id/);
});

test("plugin: a wrong floating setting fails at setup", () => {
  assert.throws(() => gradesReviews({ floating: { type: "badge" } }), /widget id/);
});
