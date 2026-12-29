# Level UP!

Level up friendships through real-life missions.

Friends complete missions together in person, post them as a crew, and the friendship levels up instead of the individual. This folder is the working app: a static, installable web app with no build step and no backend. Demo progress saves in each visitor's own browser.

## Deploying

Live at https://levelup.jadenduong.design, served by Cloudflare Pages from this
repo. Push to `main` and it redeploys on its own. There is no build step: the
project is configured with no build command and the site root as its output.

Link it from your case study. On a phone, open the link, then Share > Add to Home Screen. It opens full screen like a native app and works offline after the first visit.

## Add your photos and characters

Export your photos and pixel characters from Figma, put them in /images, and list them in config.js. Anything left empty uses the built-in placeholders.

## Link previews

og:image in index.html is an absolute URL, so LinkedIn and other sites show the
preview card. If the domain ever changes, update og:image and og:url to match.

## Updating

Edit, push to `main`, and refresh. If you add or rename files, bump CACHE in
sw.js (levelup-v2 to levelup-v3) so installed copies pick up the change.

## How it's built

- index.html, styles.css: app shell and styles, matched to the Figma hi-fi
- js/data.js: seed data and game rules (XP to the next level is level x 100)
- js/store.js: saving, loading, and daily, weekly, and monthly mission resets
- js/ui.js: icons, the logo, pixel avatars, photo placeholders, sheets
- js/screens.js: every screen and sheet
- js/app.js: navigation, the mission flow, and the simulated crew
- config.js: your photos, characters, and credits
- sw.js, manifest.webmanifest, icons/: install and offline support
