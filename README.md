# Level UP!

Level up friendships through real-life missions.

Friends complete missions together in person, post them as a crew, and the friendship levels up instead of the individual. This folder is the working app: a static, installable web app with no build step and no backend. Demo progress saves in each visitor's own browser.

## Ship it

Netlify Drop (about two minutes)
1. Unzip this folder.
2. Open https://app.netlify.com/drop and drag the level-up folder onto the page.
3. Sign up or log in (free) so the site stays up, then rename it in the site settings, for example levelup-jaden.netlify.app.

GitHub Pages
1. Create a public repo and upload everything in this folder.
2. Settings > Pages > Deploy from a branch > main, / (root).
3. The app goes live at https://YOUR-USERNAME.github.io/REPO-NAME/

Link it from your case study. On a phone, open the link, then Share > Add to Home Screen. It opens full screen like a native app and works offline after the first visit.

## Add your photos and characters

Export your photos and pixel characters from Figma, put them in /images, and list them in config.js. Anything left empty uses the built-in placeholders.

## Link previews

LinkedIn and some other sites only show the preview image when og:image in index.html is a full URL. After you deploy, change content="og.png" to your full address, for example content="https://levelup-jaden.netlify.app/og.png".

## Updating

Edit, redeploy, and refresh. If you add or rename files, bump CACHE in sw.js (levelup-v1 to levelup-v2) so installed copies pick up the change.

## How it's built

- index.html, styles.css: app shell and styles, matched to the Figma hi-fi
- js/data.js: seed data and game rules (XP to the next level is level x 100)
- js/store.js: saving, loading, and daily, weekly, and monthly mission resets
- js/ui.js: icons, the logo, pixel avatars, photo placeholders, sheets
- js/screens.js: every screen and sheet
- js/app.js: navigation, the mission flow, and the simulated crew
- config.js: your photos, characters, and credits
- sw.js, manifest.webmanifest, icons/: install and offline support
