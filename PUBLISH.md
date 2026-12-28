# Publishing @grades/lume-reviews to JSR

Nothing has been published yet. `deno publish --dry-run` runs in CI on every push.

## One time (owner, browser)

1. Sign in at https://jsr.io with GitHub.
2. Create the scope: https://jsr.io/new > scope `grades` (free; `@grades` was unclaimed on 2026-12-28).
   If `grades` is taken by then, use `grades-com` and change `name` in `deno.json` and the README.
3. Create the package in that scope: name `lume-reviews`.
4. Package > Settings > GitHub repository: link `smart-sites/lume-grades-reviews`. This lets the
   `Publish to JSR` workflow publish with GitHub's OIDC token; no secret is stored.
5. Package > Settings > Description:
   `Grades.com review widgets for Lume: rating badge, carousel, grid and list of Google reviews and more, written at build time.`

## Release

The tag `v0.1.0` already exists (it also serves the GitHub and jsDelivr installs). After steps 1 to 4:

```sh
gh workflow run publish.yml -R smart-sites/lume-grades-reviews --ref v0.1.0
```

(or Actions > Publish to JSR > Run workflow > Use workflow from: Tags: v0.1.0). The workflow checks the tag
matches `deno.json` and runs `deno publish`. Later versions: bump `version` in `deno.json` and `package.json`,
`npm run build`, commit, tag `vX.Y.Z`, push, run the workflow on that tag.

After it is live, add to the README install section:
- Lume 3: `import gradesReviews from "jsr:@grades/lume-reviews@0.1";`
- Lume 4: `npx jsr add @grades/lume-reviews`

## Directory

The lume.land external plugins list links the GitHub repo (precedent: Plandalf, PR lumeland/lume.land#279),
so its PR does not wait for JSR.
