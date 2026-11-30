# MUSEVERSE (lite): a light website for slow PCs and slow internet

The same MUSEVERSE content and museum look as the full site, built to stay fast:

- No 3D, no scroll-driven animation and no blur effects. Only the two entrance doors animate, once, when the page opens.
- No web fonts or outside requests. It uses the device's own system font.
- The whole site is about 110 KB. The paintings are small SVG files that load only when they come into view.
- JavaScript is under 2 KB and optional. Without it the page still works; you just lose the arrow buttons and the Listen buttons.

The hall is a gallery wall you swipe or scroll sideways along. Each room has a Listen button that reads it aloud using the browser's own voice.

## Deploy on GitHub Pages

1. Create a new repository on GitHub, for example `museverse`.
2. Upload everything in this folder to the root of the repository.
3. Open **Settings > Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. The site goes live at `https://<your-username>.github.io/museverse/`.

```bash
git init && git add . && git commit -m "MUSEVERSE lite website"
git branch -M main
git remote add origin https://github.com/<your-username>/museverse.git
git push -u origin main
```

To try it locally, open `index.html` in any browser.

## Files

```
index.html            all content
css/style.css         styles (light gallery theme)
js/main.js            optional: wall arrows, room lighting, Listen buttons
js/memory.js          Memory Revival: story + photos become a full-screen scene (runs on the device)
assets/               favicon and the eight hall paintings
.nojekyll             tells GitHub Pages to serve the files as they are
```
