# Scalion (举一反餐)

A bilingual recipe scaling calculator. Paste an ingredient list in English or Chinese, change one
amount, and every other ingredient follows in the same ratio.

Scalion is a static web app that runs entirely in the browser, with no backend and no accounts.

## Features

- **Ratio scaling:** change any amount and the whole recipe updates. Scaling is always calculated
  from the original amounts, so rounding errors do not accumulate.
- **Quick multipliers:** ½×, 2× and 3× buttons, a slider and a custom factor.
- **Flexible input:** reads English, Chinese or mixed lines, including fractions, ranges, Chinese
  numerals and group headings. A line with no readable amount is kept as written.
- **Photo import:** reads ingredient lists from photos on the device. The image is never uploaded.
- **Local storage:** recipes are saved in the browser and can be searched by title.
- **Link sharing:** a share link contains the whole recipe, with its original amounts.
- **Two languages:** the interface is available in English and Chinese.

### Example input

```
300g flour
2 eggs
1 1/2 tbsp soy sauce
鸡蛋两个
salt to taste
```

## Tech stack

- [Next.js](https://nextjs.org) (static export) and [React](https://react.dev)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Tesseract.js](https://github.com/naptha/tesseract.js) for text recognition
- [Vitest](https://vitest.dev) for testing

## Getting started

### Prerequisites

- Node.js 22 or 24
- npm

### Installation

```
npm ci --legacy-peer-deps
npm run dev
```

The app is then available at <http://localhost:3000>.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run the test suite |
| `npm run typecheck` | Check types |
| `npm run build` | Build the static site into `out/` |

> **Note:** when adding a package, npm 11.1 may fail with
> `Cannot read properties of null (reading 'edgesOut')`. Add `--legacy-peer-deps` to the command.

## Project structure

| Path | Contents |
| --- | --- |
| `src/app` | Pages and routing |
| `src/components` | Screens and UI components |
| `src/lib/recipe` | Ingredient parser, scaling, rounding and row editing |
| `src/lib/share` | Share link encoding |
| `src/lib/storage` | Saved recipes in local storage |
| `src/lib/ocr` | Text recognition from photos |
| `src/lib/i18n` | English and Chinese interface text |
| `scripts` | Build helpers |
| `deploy` | Reverse proxy configuration |

## Photo recognition

Text recognition runs in the browser with Tesseract.js. Before `npm run dev` and `npm run build`,
the engine and the English and Chinese language data are copied into `public/ocr/` (not committed),
so nothing is fetched from a third-party site. The first photo read downloads roughly 6 to 9 MB,
depending on compression.

Recognition works best with printed text. Expect mistakes with handwriting, and check fractions:
`½` is often misread.

## Deployment

The project has not been deployed yet. `npm run build` produces a static site in `out/`.

### Static hosting

- **Vercel:** run `npx vercel login`, then `npx vercel --prod`.
- **Netlify:** build, then drag the `out` folder onto <https://app.netlify.com/drop>.
- **Other hosts:** serve the site from the root of its domain, with `/recipes`, `/edit` and `/recipe`
  mapped to `recipes.html`, `edit.html` and `recipe.html`. A GitHub Pages project site
  (`name.github.io/repo/`) would need path changes first.

### Docker

The image builds the site with Node 22 and serves it with nginx. Building requires network access
for base images, packages and fonts.

To run it locally:

```
docker build --load -t scalion .
docker run --rm -p 8080:80 scalion
```

The app is then available at <http://localhost:8080>.

#### Shared ARM server

This setup runs Scalion on an ARM (Graviton) EC2 instance, on its own subdomain, behind an nginx
container that also serves other apps.

1. Point the subdomain's DNS record at the server.
2. Build the ARM image and push it to your registry. The image name is set in `compose.yaml` and can
   be overridden with the `IMAGE` variable.

   ```
   docker compose build
   docker compose push
   ```

3. Copy `compose.yaml` to the server. Find the network your nginx container is on:

   ```
   docker inspect <nginx container> -f '{{json .NetworkSettings.Networks}}'
   ```

   Then start the app on that network:

   ```
   PROXY_NETWORK=<network> docker compose up -d
   ```

   The network must be one you created, not Docker's default `bridge`, or nginx cannot find the app
   by name. If there is none, create it and connect nginx:

   ```
   docker network create proxy
   docker network connect proxy <nginx container>
   ```

4. Add `deploy/proxy-scalion.conf` to that nginx with your subdomain, then check and reload it:

   ```
   docker exec <nginx container> nginx -t
   docker exec <nginx container> nginx -s reload
   ```

To update, build and push again, then run `docker compose pull` and `docker compose up -d` on the
server with the same settings. To keep `PROXY_NETWORK` between runs, put it in a `.env` file beside
`compose.yaml`. A private registry requires `docker login` on the server first.

### Before going live

- **Use HTTPS.** Over plain HTTP, browsers block clipboard access, so Share cannot copy the link.
- **Choose the domain carefully.** Share links contain the site's address, and saved recipes belong
  to it. Changing domain later breaks links already sent and leaves saved recipes behind.
- **Test on a real phone.** Check Share, opening the copied link on another device, and switching
  language.
