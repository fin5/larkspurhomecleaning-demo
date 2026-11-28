# Larkspur Home Cleaning — demo landing page

Single static page. Tailwind CLI builds one minified stylesheet. Vanilla JS only.

## Run locally

```bash
npm install
npm run build
```

`npm run watch` rebuilds on change. Open `index.html` in a browser, or serve the folder with any static server.

## Deploy to Netlify

1. Push this folder to a Git repository.
2. In Netlify, choose **Add new site → Import an existing project**.
3. Build command: `npm run build`. Publish directory: `.` (the site root, since `index.html` is there).
4. Set the site URL to your real domain, then update `canonical`, Open Graph URLs, JSON-LD, `robots.txt` and `sitemap.xml` from `https://larkspurhomecleaning.example/` to that domain.
5. Forms are detected automatically because the form has `data-netlify="true"`, a `name`, and the hidden `form-name` field. Submissions appear in **Forms**. Add notifications there if you want an email.

## Shared hosting instead of Netlify

Use `send.php`: change the form `action` from `/` to `/send.php`, then replace the fictional `$to` and `$from` addresses in that file. The same JavaScript posts to it and shows the inline response.

## Images

Put these five WebP files in `assets/img/`. The filenames and dimensions are listed in the handoff notes; until they exist the page shows broken images. Keep the aspect ratios so the width/height attributes prevent layout shift.

## Notes

- Fonts: Fraunces 400/500/600 and Figtree 400/500/600, loaded with `display=swap` and preconnects.
- Motion is CSS transitions plus one IntersectionObserver; all of it is disabled under `prefers-reduced-motion`.
- All business details, addresses, phone numbers and testimonials are fictional.
