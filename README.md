# Grades.com reviews for Lume

Show your Google reviews and reviews from other sites on a [Lume](https://lume.land) site with [Grades.com](https://www.grades.com) review widgets: a rating badge, a review button, a carousel, a grid, a list with replies, or a floating badge on every page.

The plugin writes the widget markup into your pages at build time and adds the Grades.com loader script once, only to pages that have a widget. The reviews stay live: new reviews appear without a rebuild.

Works with Lume 4 (Node) and Lume 3 (Deno). No dependencies.

## Install

**Lume 4 (Node):**

```sh
npm install github:smart-sites/lume-grades-reviews#v0.1.0
```

```ts
// _config.ts
import lume from "@lumeland/lume";
import gradesReviews from "lume-grades-reviews";

const site = lume();
site.use(gradesReviews());

export default site;
```

**Lume 3 (Deno):**

```ts
// _config.ts
import lume from "lume/mod.ts";
import gradesReviews from "https://cdn.jsdelivr.net/gh/smart-sites/lume-grades-reviews@v0.1.0/mod.ts";

const site = lume();
site.use(gradesReviews());

export default site;
```

A JSR package (`@grades/lume-reviews`) is prepared and will follow.

## Get your widget

1. In Grades.com, open [my.grades.com > Review Widgets](https://my.grades.com/review-widgets). Review Widgets are part of every plan, from Starter up, and new accounts get a 14-day free trial.
2. Choose a design, adjust it and save it.
3. Copy the widget id from the embed code (`data-widget-id="..."`), or the publishable key (`data-key="gk_pub_..."`). Both are public values, safe in your site's source.

## Put reviews on a page

As a component (Vento, JSX, Nunjucks and other engines with components):

```vento
{{ comp.grades.reviews({ widget: "YOUR_WIDGET_ID" }) }}

{{ comp.grades.reviews({ key: "gk_pub_...", type: "grid", theme: "dark" }) }}
```

As a filter:

```vento
Rated {{ { key: "gk_pub_...", type: "pill" } |> gradesReviews }} by our customers.

{{ "YOUR_WIDGET_ID" |> gradesReviews }}
```

Any other setting from the embed code can be given without the `data-` prefix, in camelCase or kebab-case (`showRatingWord: true` becomes `data-show-rating-word="true"`). See the layouts at [grades.com/widgets](https://www.grades.com/widgets).

## A floating badge on every page

```ts
site.use(gradesReviews({
  floating: { type: "badge", key: "gk_pub_...", position: "bottom-left" },
}));
```

`type` is `badge`, `popup` or `tab`.

## Options

| Option | Default | What it does |
| --- | --- | --- |
| `floating` | none | A floating widget on every page |
| `name` | `"grades"` | Component context: `comp.<name>.reviews(...)` |
| `filter` | `"gradesReviews"` | Filter name; `""` for no filter |

A widget with a missing or malformed id stops the build with the page path, so a typo never ships as an empty box.

## Development

```sh
npm install
npm test            # unit tests
npm run test:site   # builds fixture/ with the real Lume 4
deno run -A test-site-deno.ts   # builds fixture/ with Lume 3
```

No test calls Grades.com; the loader script is only referenced by its URL.

## License

MIT
