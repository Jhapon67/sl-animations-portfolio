# SL Animations website — start here

This folder contains the whole website. In VS Code, use the **Explorer** (the files icon on the left) to see these files at the top level of `SL Website`. The original Java starter files in `src` are not used by this website.

## What to open or edit

| File | What it controls | When you want to... |
| --- | --- | --- |
| `index.html` | Homepage content and sections | Change text or navigation |
| `art-gallery.html` | Separate page showing all artwork | Change the gallery page structure |
| `artworks.js` | Shared list of artwork paths and titles | Add, remove, or rename gallery artwork |
| `theme.js` | Shared light/dark theme behavior | Change how the theme is saved or applied |
| `styles.css` | Colors, layout, responsive design, motion | Change the look, spacing, colors, or effects |
| `script.js` | Social/shop links, commission status, sound effects, homepage shuffle | Update links, commissions, or slideshow behavior |
| `gallery.js` | Builds the gallery page from `artworks.js` | Change how gallery images are displayed |
| `.vscode/extensions.json` | Suggested VS Code extensions | See the editor tools recommended for this project |

### Common updates

- **Add artwork:** Copy the image into `assets/artwork/`, then add its exact path and display title to the list in `artworks.js`. It will appear on the Art Gallery page and in the homepage shuffle.
- **Update a link:** In `script.js`, edit the matching value in `siteConfig`.
- **Edit the shop:** In `index.html`, find `id="shop"`. Each product card has its title and a Buy link to its Ko-fi listing. These Buy links open in the current tab.
- **Change the YouTube video:** In `index.html`, find the `youtube-section` and replace the video ID in the iframe URL with the ID from your YouTube video link.
- **Open commissions:** Set `commissionsOpen: true` in `script.js`. The request button then opens the Google Form.
- **Theme:** Use the Light mode / Dark mode button in either page's header. The choice is remembered and shared between both pages in this browser.
- **Homepage artwork preview:** It shuffles automatically every 9 seconds. Use the arrows over the image to move backward or forward; automatic shuffle continues. The separate Art Gallery page shows all listed artwork.
- **Sounds:** Hover and click tones become available after the visitor's first pointer or keyboard interaction. The first tone waits for the browser to unlock audio; there is no sound on/off button.
- **Adjust the color palette:** The main colors are the variables at the top of `styles.css`. Light mode uses the palette's lavender and violet shades; dark mode uses its deep-violet shades.

## Design direction

The homepage uses the supplied `Kyru.png` as the artist icon and introduces SL Animations as a solo artist. Its saturated, exaggerated menu and header navigation use offset color shapes on hover, without distorting the text. The homepage artwork preview shuffles every nine seconds with directional slides, while the separate Art Gallery page displays every image in `artworks.js`. Light/dark mode stays consistent between both pages.

## Add your own artwork

1. Copy each image into `assets/artwork/`, then note its exact filename. `Kyru.png` powers the profile icon.
2. Add an entry to the list in `artworks.js`, using the relative path and the title you want used for its alternative text:

   ```js
   { src: "assets/artwork/my-artwork.png", title: "My artwork" }
   ```

3. To show a character cut out over a colored background, remove its background in an image editor and export as a **PNG with transparency** (or transparent WebP). JPEG does not keep transparency, and CSS cannot reliably remove an image background.
4. Save the files and preview with Live Server. The gallery displays one image at a time and keeps the original aspect ratio.

You can remove backgrounds locally with a graphics editor such as GIMP or Photoshop, then export a transparent PNG. For unreleased artwork, avoid uploading it to an online background-removal service unless you are comfortable with that service handling the image. Or attach the artwork here and I can help place it and tune the crop, layout, and colors.

## Preview it on your computer

1. In VS Code, select **File → Open Folder...** and open this `SL Website` folder.
2. In the Explorer, right-click `index.html` and select **Open with Live Server**. Your browser opens the local preview and refreshes when you save.
3. If you don't see that menu item, open the Extensions view and make sure **Live Server** is installed and enabled. You can also double-click `index.html` in File Explorer to open a basic preview.

Live Server and Prettier are installed for this VS Code setup. Prettier can format HTML, CSS, and JavaScript: right-click an open file and choose **Format Document**.

## Shop and external services

Ko-fi handles payments; this website does not collect card details. The shop section displays the supplied products in the website's design, then sends a Buy click to the corresponding Ko-fi listing in the current tab. The complete Ko-fi page cannot reliably be embedded here because Ko-fi restricts framing.

## Publish online

Push this folder to a GitHub repository, then import that repository into Vercel. This is a static website: no build command is required. Leave the output directory at the project root (or enter `.` if Vercel requires a value).
