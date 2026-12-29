# SL Animation portfolio

An expressive, responsive portfolio built with React, TypeScript, Vite, React Router, and custom CSS. The live archive includes the artwork and animation files in `public/`.

## Run locally

Install a current Node.js LTS release, then from this folder run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To verify a production build:

```sh
npm run build
npm run preview
```

### Start on Windows without keeping VS Code open

Double-click `start-website.bat` in the project folder. It starts Vite in the
background on port 5173, opens the site in the default browser, and continues
running after VS Code is closed. Double-click it again to reopen the site; it
reuses the existing server instead of starting another one. After restarting
Windows, run the launcher again.

When testing from another device on the same Wi-Fi network, use the computer's local
IP address, for example `http://192.168.1.20:5173/`. Windows may request firewall
permission the first time; allow access on private networks.

The app uses client-side routes, so deploy it to a static host configured to serve `index.html` for unknown routes.

## Deploy to Vercel

The root `vercel.json` selects Vite, builds with `npm run build`, publishes `dist/`, and rewrites deep links to the SPA entry point so routes such as `/shop` and `/art-gallery` work when opened or refreshed directly.

1. Push the project files, including `package.json`, `package-lock.json`, and `vercel.json`, to the Git branch connected to Vercel.
2. In Vercel Project Settings → Build and Deployment, set **Root Directory** to the folder containing `package.json` and `vercel.json` (the repository root for this project).
3. Use **Vite** as the Framework Preset. The build command and output directory are configured in `vercel.json` as `npm run build` and `dist`.
4. Redeploy the latest commit. Check the deployment log for a successful Vite production build, then test both `/` and a direct route such as `/art-gallery`.

## Add or update portfolio content

### Artwork

1. Copy image files (PNG, JPG, JPEG, WEBP, or GIF) to `public/assets/artwork/`.
2. Add an entry to the `artworks` array in `src/data/portfolio.ts`:

   ```ts
   { src: "/assets/artwork/my-artwork.png", title: "My artwork", category: "Illustrations" }
   ```

3. Use a unique `src` and keep the path and filename exact. Optional `description` and `date` fields appear in the artwork detail view. Only categories used by artwork entries are shown as gallery filters.

`public/assets/artwork/Kyru.png` is the current profile/brand image. Replace the file to use another image, or change `logoImage` and `profileImage` in `src/config/siteConfig.ts`.

### Animations and video

The local MP4 clips are registered in the `animations` array in `src/data/portfolio.ts`. To add another:

1. Put it in `public/animations/`.
2. Add an item to the `animations` array in `src/data/portfolio.ts`:

   ```ts
   {
     src: "/animations/my-loop.mp4",
     title: "My loop",
     description: "A short description.",
     category: "Animation",
     type: "video",
     thumbnail: "/animations/my-loop-poster.jpg",
     duration: "00:12"
   }
   ```

For a GIF, use `type: "gif"`; `src` is both the displayed animation and its preview unless a separate `thumbnail` is supplied. The selected clip previews muted in the carousel; visitors can open it for playback controls.

### Shop products

Add, edit, or remove entries in the `products` array in `src/data/portfolio.ts`. Each product needs a title, short description, Ko-fi listing URL, cover label, and cover color. A `price` is optional: leave it out when pricing is not known and the site will direct visitors to check Ko-fi. Purchases always open the configured external listing; this site does not process payments.

The Ko-fi profile URL and product listing URLs are separate: update `kofiProfileUrl` in `src/config/siteConfig.ts` for the profile and `kofiUrl` on each product for its listing.

### Site details and external links

Edit `src/config/siteConfig.ts` to update:

- The site name, logo, and profile image.
- Logo image.
- Artist bio, interests, skills, and software (leave arrays empty until you want to publish them).
- YouTube channel and optional featured YouTube video ID.
- Ko-fi profile and Google Forms commission application URLs.
- Commission availability (`commissionsOpen`).
- Contact email and contact/social links.
- Default theme.
- Sound default (sound is only unlocked after the visitor interacts with the page).

The current commission form and Ko-fi/social links are configured in the project. Commission requests are marked closed by default. Change `commissionsOpen` only when applications are actually open. `contactEmail` is empty by default; artwork/animation inquiries use the configured contact URL as the fallback. Add an email address to enable title-prefilled `mailto:` inquiries.

## Features

- Seven React Router destinations: Home, Shop, About, Commissions, Art Gallery, Animation Gallery, and Behind the Scenes.
- A responsive, touch-friendly menu; persistent dark/light themes; and optional interface sound saved in local storage.
- The sound toggle starts on, but synthesized, subtle Web Audio tones are only unlocked after the visitor interacts with the page. Turning sound off prevents further UI tones.
- The homepage carousel shuffles its order for each visit, advances every five seconds, pauses on hover/focus, supports manual arrows and artwork preview, and disables autoplay for reduced-motion preferences.
- Category filters and an accessible artwork detail dialog with previous/next navigation and inquiry links.
- Animation player dialogs for registered MP4, WEBM, or GIF files, plus the YouTube playlist embed.
- Ko-fi product links open in a new tab with safe `noopener noreferrer` settings.
- Reduced-motion styling, keyboard focus indicators, responsive layouts, and original abstract motion graphics.

## Project map

```text
src/
  App.tsx                 Shared UI and route pages
  config/siteConfig.ts    Artist, contact, and external-service settings
  data/portfolio.ts       Artwork, animation, and shop entries
  main.tsx                React entry point
  styles.css              Themes, responsive layout, and motion
public/
  assets/artwork/         Existing artwork and profile image
  animations/             Add animation/video files here
  sounds/                 Reserved for replaceable sound assets
```
