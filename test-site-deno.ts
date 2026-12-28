// Builds fixture/ with Lume 3 on Deno and checks the output HTML (run in CI: deno run -A test-site-deno.ts).
import lume from "https://deno.land/x/lume@v3.2.5/mod.ts";
import gradesReviews, { LOADER_URL } from "./mod.ts";

function check(ok: boolean, message: string) {
  if (!ok) throw new Error(message);
}

const site = lume({ src: "./fixture", dest: "_site-deno", quiet: true });
site.use(gradesReviews({ floating: { type: "badge", key: "gk_pub_demo" } }));
await site.build();

const home = await Deno.readTextFile("_site-deno/index.html");
const about = await Deno.readTextFile("_site-deno/about/index.html");
check(home.includes('data-widget-id="w_home"') && home.includes('data-grades-widget="pill"'), "widgets rendered");
check(home.split(LOADER_URL).length - 1 === 1, "loader once on the home page");
check(about.split(LOADER_URL).length - 1 === 1 && about.includes('data-widget="badge"'), "floating badge on every page");
await Deno.remove("_site-deno", { recursive: true });
console.log("Lume 3 (Deno) site build: ok");
