# Recipe Calculator

Paste an ingredient list in English or Chinese, change one amount, and the rest follow.
An ingredient list can also be read from a photo, on the device.
Recipes are saved in the browser and shared as links. There is no server.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm test
npm run typecheck
npm run build      # static site in out/
```

Use Node 22 or 24. When adding a package, npm 11.1 may crash with
`Cannot read properties of null (reading 'edgesOut')`; add `--legacy-peer-deps` to that command.

## Reading photos

Text recognition is Tesseract.js, running in the browser. `npm run dev` and `npm run build` first
copy its engine and the English and Chinese data into `public/ocr/` (not committed), so nothing
is fetched from another site. A first read downloads roughly 6 to 9 MB, depending on compression.

It suits printed text. Expect mistakes with handwriting, and check fractions: `½` is often misread.

## Deploy

`npm run build` writes a static site to `out/`. Not deployed yet.

- **Vercel:** `npx vercel login`, then `npx vercel --prod`.
- **Netlify:** build, then drag the `out` folder onto <https://app.netlify.com/drop>.
- **Other hosts:** the site must sit at the root of its domain, and `/edit` and `/recipe`
  must serve `edit.html` and `recipe.html`. A GitHub Pages project site (`name.github.io/repo/`)
  would need path changes first.

After deploying, check on a real phone: Share, the copied link opening on another device,
and switching language.

Share links contain the site's address, so changing domain later breaks links already sent.
Saved recipes also belong to one address and do not move with it.

## Where things are

| Folder | Contents |
| --- | --- |
| `src/lib/recipe` | Ingredient parser, scaling, rounding, row editing |
| `src/lib/share` | Share link encoding |
| `src/lib/storage` | Saved recipes in local storage |
| `src/lib/ocr` | Reading text from a photo |
| `scripts` | Copies the recognition files before dev and build |
| `src/lib/i18n` | English and Chinese interface text |
| `src/components`, `src/app` | Screens |
