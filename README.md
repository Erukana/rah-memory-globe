# A World of Memories

An interactive farewell keepsake for Aleeyah Oliphant-Jean, Assistant Director of Rowan After Hours & Special Events. The globe arranges individual photo tiles into a sphere. The included data covers Fall 2023 through Fall 2026 and gives you seven editable semester chapters.

## Run locally

Install Node.js 24 and pnpm 11, then run these commands from the repository:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local address printed by Vite and choose **Explore Your World** on the welcome screen. Drag the photo globe to turn it and scroll or pinch to zoom. With a keyboard, Tab to **Open first memory**, then use **Previous** and **Next** in the memory panel. Notes from the RAH team appear inside the photos they belong to. If 3D is unavailable, a 2D fallback opens automatically. Use **Pause motion** to stop ambient motion. The welcome and tribute honor the browser’s reduced-motion setting.

## Edit the memories

| To change | Edit |
| --- | --- |
| Photos, titles, descriptions, contributors, and the final video | `src/data/memories.json` |
| Staff notes attached to photos | `src/data/messages.json` |
| Welcome text, semester names, categories, and dates | `src/data/config.json` |
| Local photos, audio, and video | `public/memories/`, `public/audio/`, and `public/videos/` |
| Videos and captions kept on USB | `public/usb-only/` |

1. Copy an approved photo to `public/memories/<semester>/`. Use WebP, JPEG, PNG, or AVIF. Choose a crop that keeps important faces away from the edges. The Pages build creates compressed WebP copies at up to 1,200 pixels on the long edge. The USB editions keep your original image files.
2. Duplicate an entry in `memories.json`. Give it a unique `id` and adjust its `title`, `semester`, `date`, `category`, `description`, `contributor`, and `appreciation`. Use a matching semester and category from `config.json`.
3. Set `image` to a path such as `memories/fall-2023/approved-photo.webp`. Paths start inside `public` and use forward slashes. Describe the photo in `imageAlt`.
4. Set `featured` to `true` to include the memory in the guided journey. The tour follows the order of the featured entries in the file. Remove an entry to remove its tile. Check for other entries that use the same asset before deleting the file.
5. Add `audio` or `video` for local player controls. Add `transcript` for audio and a WebVTT path in `captions` for video. Use an MP4 with H.264 video for broad playback compatibility. For a short clip approved for the web, provide its actual `videoDurationSeconds` (up to 30 seconds). Keep longer videos and their captions in `public/usb-only/`, which Git ignores. Put the path in the memory record, then build the USB edition locally. A video with no duration set stays out of the Pages build.
6. Keep one record with `"tribute": true`. Its optional `video`, `captions`, and `transcript` appear in **One Last Memory**.

To add a staff note, create a record in `messages.json` with a unique `id`, the `memoryId` of the photo it belongs to, the approved `contributor`, their `role`, and the approved `message`. Several notes can share the same `memoryId`. The same media rules apply. Provide `imageAlt` if you include an image.

The demo uses fictional sample photography, generic copy, and a synthetic chime and title-card video. The 43 memory records reuse a small set of optimized images so the demo can exercise a fuller globe. The image set was made with built-in ImageGen and exported as `public/placeholders/photo-*.webp`. The generation prompt described a 4-by-3 contact sheet of fictional campus-night snapshots with generic settings, legible thumbnail subjects, and no institutional marks, real events, or identifiable real people. The scenes show a theater, student volunteers, backstage equipment, dancing, silhouettes, board games, a letter, a courtyard, a camera, crafts, a concert audience, and an outdoor gathering.

<details>
<summary>ImageGen source prompt</summary>

Use case: photorealistic-natural. One landscape, edge-to-edge 4-column by 3-row contact sheet of exactly 12 fictional campus-night snapshots for a demo memory globe. Straight equal panel boundaries at exact multiples of 25% width and 33.333% height. Each cell is an independent rectangular picture that can be cropped mechanically. Zero gutters, margins, borders, typography, labels, watermark, institutional marks, or identifiable real people. Everyday editorial photography with subtle film grain, legible subjects and distinct palettes. Row 1 from left: empty theater lit amber, group of fictional adult student volunteers in a warm lobby, hands untangling backstage cables, magenta disco-ball dance floor. Row 2: silhouettes beneath a golden spotlight, laughing friends at a board-game table, sealed gold envelope on a desk, dawn over a campus courtyard. Row 3: instant camera and prints on a table, overhead craft night with bright materials, blue stage crowd from behind, string-lit outdoor gathering with navy blue sky. Make each frame fill its entire cell and keep all salient subjects well away from the cell seams. Each photograph should read clearly at thumbnail scale. Generic campus only, and no real events depicted.

</details>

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

React manages the welcome, filters, panels, and tour. Three.js, React Three Fiber, and Drei handle camera orbit, photo planes, and star effects. A Fibonacci distribution determines tile positions across the sphere. The filters change tile emphasis without changing the positions, and the 2D fallback uses the same local JSON. The web build loads the 3D code on demand and emits only the media it uses. The file edition bundles the 3D code and media into one HTML file so it can launch from a USB drive.
