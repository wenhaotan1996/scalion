# Development and deployment

How to run, build and deploy Scalion. For what the app does, see the [README](../README.md).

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
2. Put your image name in a `.env` file beside `compose.yaml`. Git ignores this file.

   ```
   IMAGE=<registry user>/<repository>:<tag>
   ```

   Then build the ARM image and push it to your registry:

   ```
   docker compose build
   docker compose push
   ```

3. Copy `compose.yaml` and `.env` to the server. Find the network your nginx container is on:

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
server with the same settings. To keep `PROXY_NETWORK` between runs, add it to the same `.env` file.
A private registry requires `docker login` on the server first.

### Before going live

- **Use HTTPS.** Over plain HTTP, browsers block clipboard access, so Share cannot copy the link.
- **Choose the domain carefully.** Share links contain the site's address, and saved recipes belong
  to it. Changing domain later breaks links already sent and leaves saved recipes behind.
- **Test on a real phone.** Check Share, opening the copied link on another device, and switching
  language.
