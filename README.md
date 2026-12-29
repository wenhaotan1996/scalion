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

## Docker

The image builds the site with Node 22 and serves it with nginx. Building needs network access for
the base images, packages and fonts.

To try it on your own machine:

```
docker build --load -t recipe-calculator .
docker run --rm -p 8080:80 recipe-calculator    # http://localhost:8080
```

### On the EC2 server

It runs as one app among several: on an ARM (Graviton) instance, on its own subdomain, behind the
nginx container that serves the others.

1. Point the subdomain's DNS record at the server.
2. Build for ARM and push to your registry (`--load` keeps a copy on your machine, which some
   Docker builders otherwise do not):

   ```
   docker build --platform linux/arm64 --load -t your-name/scalion:latest .
   docker push your-name/scalion:latest
   ```

3. Copy `compose.yaml` to the server. Find the network your nginx container is on with
   `docker inspect <nginx container> -f '{{json .NetworkSettings.Networks}}'`, then:

   ```
   PROXY_NETWORK=<network> docker compose up -d
   ```

   It has to be a network you created, not Docker's default `bridge`, or nginx cannot find the app by
   name. If there is none: `docker network create proxy`, then `docker network connect proxy <nginx container>`.
4. Add `deploy/proxy-recipe-calculator.conf` to that nginx with your subdomain, and reload it
   (`docker exec <nginx container> nginx -t`, then `nginx -s reload` the same way).

To update later, build and push again, then on the server run `docker compose pull` and
`docker compose up -d` (with the same settings).

Use HTTPS: over plain HTTP browsers block clipboard access, so Share cannot copy the link.
To keep the setting, put `PROXY_NETWORK=` in a `.env` file beside `compose.yaml`. A private
registry needs `docker login` on the server first.

## Deploy

`npm run build` writes a static site to `out/`. Not deployed yet.

- **Vercel:** `npx vercel login`, then `npx vercel --prod`.
- **Netlify:** build, then drag the `out` folder onto <https://app.netlify.com/drop>.
- **Other hosts:** the site must sit at the root of its domain, and `/recipes`, `/edit` and `/recipe`
  must serve `recipes.html`, `edit.html` and `recipe.html`. A GitHub Pages project site (`name.github.io/repo/`)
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
