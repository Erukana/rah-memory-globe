# A World of Memories

An interactive farewell keepsake for Aleeyah Oliphant-Jean, Assistant Director of Rowan After Hours & Special Events. The globe arranges one photo per event into a sphere. There are 36 Fall 2023 events with photo placeholders, and six further semesters ready for their event lists.

## Run locally

Install Node.js 24 and pnpm 11, then run these commands from the repository:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local address printed by Vite and choose **Explore Your World** on the welcome screen. The globe displays one semester at a time. Drag to turn it, scroll or pinch to zoom, and select a tile to see the photo with its event title and semester. With a keyboard, Tab to **Open first memory**, then use **Previous** and **Next** in the event panel. If 3D is unavailable, a 2D fallback opens automatically. Use **Pause motion** to stop ambient motion.

## Edit the memories

| To change | Edit |
| --- | --- |
| Event photos, titles, semesters, and the optional tribute video | `src/data/memories.json` |
| Welcome text and semester names | `src/data/config.json` |
| Local photos, audio, and video | `public/memories/`, `public/audio/`, and `public/videos/` |
| Videos and captions kept on USB | `public/usb-only/` |

1. Copy an approved photo to `public/memories/<semester>/`. Use WebP, JPEG, PNG, or AVIF. Choose a crop that keeps important faces away from the edges. The Pages build creates compressed WebP copies at up to 1,200 pixels on the long edge. The USB editions keep your original image files.
2. Add one entry per event in `memories.json`. Give it a unique `id`, the event `title`, and a `semester` from `config.json`. An optional `date` in `YYYY-MM-DD` format preserves the exact date in the source.
3. Use `placeholders/photo-pending.svg` until the photo is ready. Then set `image` to a path such as `memories/fall-2023/approved-photo.webp` and describe the photo in `imageAlt`. Paths start inside `public` and use forward slashes.
4. **Take a Journey** follows the events in the current semester in file order. To tour only selected events in a semester, set `featured` to `true` on those entries.
5. Keep one record with `"tribute": true` for **One Last Memory**. The tribute tile is available in each semester that has events. Only this tile accepts optional `audio`, `video`, `captions`, and `transcript`. For an approved web clip, provide its actual `videoDurationSeconds` (up to 30 seconds). Keep longer videos and their captions in `public/usb-only/`, which Git ignores, and build the USB edition locally.

At 36 events per semester, seven semesters would have 252 event photos. Only the selected semester's tiles load into the globe, so adding other semesters does not crowd the current view.

## Verify a change

```sh
pnpm check
pnpm test
pnpm build
pnpm test:pages
pnpm build:offline
pnpm test:offline
pnpm build:keepsake
```

Vitest covers sphere geometry, filters, the gallery fallback, memory selection, tour controls, and the reduced-motion tribute. The offline server checks the built app’s paths and response types. `scripts/smoke-browser.mjs` exercises the production and offline builds in Chrome. To run it, make Playwright available to Node and set `RAH_PLAYWRIGHT_MODULE` to its installed folder if it is installed outside this repository.

Before giving someone the keepsake, try the actual media, tab and Escape navigation, a physical phone’s drag and pinch gestures, browser playback, and the hosted URL if you are publishing. Authorize real names, photographs, and messages for the distribution method you choose.

## GitHub Pages

The workflow checks and builds the web edition on pull requests, pushes to `main`, and manual runs. It packages only the web assets referenced by the keepsake. Build the USB edition on your computer, where the original videos live. Production deployment is gated by the repository Actions variable `PAGES_DEPLOY_ENABLED`. Leave that variable unset while developing.

Once the owner has approved the site audience:

1. In the private repository, go to **Settings → Pages** and select **GitHub Actions** as the source. Check the site audience and plan before publishing.
2. Set the repository Actions variable `PAGES_DEPLOY_ENABLED` to `true`. Deploy by merging approved work into `main` or by running **Build and deploy GitHub Pages** on `main` from the **Actions** tab.
3. Use the URL reported by the deployment job. A standard project site is served from `https://<owner>.github.io/rah-memory-globe/`. The Vite production base path is `/rah-memory-globe/`.

The repository’s visibility and the site’s visibility are separate settings. GitHub Free supports Pages for public repositories. Private Pages access control requires an eligible GitHub Enterprise Cloud organization and project site. For private distribution, use the offline package or an institution-approved static host with access control. A QR code only points to the URL. [Publishing-source setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Private Pages access](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites)

For an offline-only gift, keep the personalized assets local and build the ZIP on your computer.

If the deployment is skipped, check the variable and branch. If the upload or deployment fails, check the Pages source, workflow permissions, and `github-pages` environment rules. If the page opens with missing assets, compare the deployment subdirectory with the Vite base path and check that content paths are relative and match filename case.

### QR code

After an approved deployment, substitute the verified production URL. These commands encode the URL locally. Use the SVG for printing and test a proof from the expected scanning distance.

```sh
RAH_URL='https://<owner>.github.io/rah-memory-globe/'
pnpm dlx qrcode -e M -m 4 -w 1200 -t png -o rah-memory-globe-qr.png "$RAH_URL"
pnpm dlx qrcode -e M -m 4 -t svg -o rah-memory-globe-qr.svg "$RAH_URL"
```

## Offline USB copy

Run `pnpm build:keepsake` after updating content. Copy `dist-keepsake/A World of Memories.html` to a USB drive and open the HTML in a browser. This version embeds the app and every referenced media asset. It can open from disk without an internet connection or Node.js. Large videos increase the size of this single file and use more browser memory.

For a loopback alternative, run `pnpm build:offline` and `pnpm test:offline`. Distribute `dist-offline/`, `scripts/serve-offline.mjs`, and `scripts/OFFLINE-README.txt` together, with the launcher and readme in the same folder as `dist-offline`. The demo ZIP contains both editions. On a computer with Node.js 22 or newer, extract it and run:

```sh
node serve-offline.mjs
```

Open `http://127.0.0.1:4173/`. The launcher binds to loopback and serves the bundled script, styles, images, captions, and media. Viewing requires no npm install or internet connection. Use the browser on the same computer. Press Ctrl+C when finished.

## Architecture

React manages the welcome, semester selection, panels, and tour. Three.js, React Three Fiber, and Drei handle camera orbit, photo planes, and star effects. A Fibonacci distribution places the selected semester's tiles across the sphere, and the 2D fallback reads the same local JSON. The web build loads the 3D code on demand and emits only referenced media. The file edition embeds the 3D code and media so it can launch from a USB drive.
