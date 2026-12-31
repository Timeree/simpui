# Static validation

From the project root, run with Node.js 20 or later:

```sh
node scripts/validate.mjs
```

`npm run validate` runs the same check in the Pages workflow. No installation, build, server, or network access is needed. The script prints validated counts on success and exits with status `1` on failure, listing the affected files and fields.

Current atlas: **31 styles, 310 style samples, 49 general techniques, and 9 app views**. Each style has five pattern samples, one token inspector, and four foundation samples.

## Checks

- **Files and loading:** Required site files exist and are nonempty. JavaScript syntax is checked, including classic inline scripts in `index.html`. The required scripts load without `async`, in dependency order. Static asset URLs in `index.html`, site stylesheets, and manifest icons must be relative and resolve to nonempty files. Embedded data URLs and fragment references are allowed.
- **Core catalog:** `catalog.js` registers 49 entries across seven categories. The validator checks bilingual metadata, search terms, difficulty, and demo fields.
- **Style atlas:** All three packs append to their shared VM array. Each pack has at least eight styles with unique IDs, bilingual metadata, traits, supported pattern variants, and source links for platform and system styles. Each style defines all 17 scoped `--sl-*` tokens, with basic checks for malformed color values.
- **App views and foundations:** Each supplement is checked if either file is present or linked. Its JS and CSS must both load, with views before `app.js` and foundations before `style-lab.js`. The views catalog has at least eight `view-` entries. The foundation catalog is nonempty, with unique keys distinct from atlas families. Both require bilingual metadata and mount functions.
- **Atlas output:** `style-lab.js` exposes the styles, groups, and the expected number of samples for each style. Core, view, and generated sample IDs must be unique across the combined index.

The VM evaluates trusted project scripts without mounting demos. Check interactions, responsive layout, color contrast, and accessibility separately in a browser.
