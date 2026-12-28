// Builds fixture/ with the real Lume 4 and checks the output HTML. No network: the widget loader is
// only referenced by URL, never fetched.
import assert from "node:assert/strict";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import lume from "@lumeland/lume";
import gradesReviews, { LOADER_URL } from "lume-grades-reviews"; // the built dist/mod.js, as users get it

let run = 0;
async function build(options) {
  // Lume reads dest relative to the working folder.
  const dest = `_site-test-${++run}`;
  const site = lume({ src: "./fixture", dest, quiet: true });
  site.use(gradesReviews(options));
  await site.build();
  const read = (file) => readFileSync(join(dest, file), "utf8");
  return { home: read("index.html"), about: read("about/index.html"), done: () => rmSync(dest, { recursive: true, force: true }) };
}

const count = (html, text) => html.split(text).length - 1;

const plain = await build();
assert.ok(plain.home.includes('<div class="grades-widget" data-grades-widget="saved" data-widget-id="w_home" data-theme="dark"></div>'), plain.home);
assert.ok(plain.home.includes('<span class="grades-widget" data-grades-widget="pill" data-key="gk_pub_demo"></span>'));
assert.equal(count(plain.home, LOADER_URL), 1, "loader once on a page with widgets");
assert.equal(count(plain.about, LOADER_URL), 0, "no loader on a page without widgets");
plain.done();

const floating = await build({ floating: { type: "badge", key: "gk_pub_demo", position: "bottom-left" } });
assert.equal(count(floating.about, LOADER_URL), 1, "floating widget loads on every page");
assert.ok(/data-widget="badge"/.test(floating.about) && /data-position="bottom-left"/.test(floating.about));
floating.done();

console.log("Lume 4 site build: ok");
