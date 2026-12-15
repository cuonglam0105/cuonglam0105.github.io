# RAGUNA PHOTOGRAPHY

A responsive one-page photography portfolio built with plain HTML, CSS and JavaScript.

## Publish with GitHub Pages
1. Upload all files and folders in this project to the root of your repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main**, folder **/(root)**, then click **Save**.
5. Wait a few minutes and visit `https://cuonglam0105.github.io`.

## Replace the sample portfolio panels with your photographs
The four portfolio panels are currently designed placeholders. Once your photos are ready, place image files in `assets/images/` and replace each `<div class="photo-placeholder ...">...</div>` in `index.html` with an image element, for example:

```html
<img class="portfolio-photo" src="assets/images/photo-01.jpg" alt="Cosplay portrait">
```

Then add this CSS rule to `styles.css`:

```css
.portfolio-photo { width:100%; height:530px; object-fit:cover; display:block; }
```

Update the contact email and social links before publishing.
