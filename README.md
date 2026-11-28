# Payless Moving & Deliveries

A responsive static website for Payless Moving & Deliveries, serving the Greater Toronto Area.

## Run locally

From the project directory, start the local static server:

```sh
npm run start
```

Then visit `http://localhost:8080`. Stop the server with `Ctrl+C`.

## Deploy with Netlify

This project is ready for Netlify's static hosting:

1. Push the project to the connected GitHub repository.
2. In Netlify, choose **Add new site** → **Import an existing project** and select that repository.
3. Use `.` as the publish directory. No build command is required.
4. Deploy. Future pushes to the production branch will publish updates automatically.

The quote form uses Netlify Forms. In the Netlify site dashboard, open **Forms**, enable form detection, and redeploy. Then set up a form notification to receive new quote requests by email. Submissions are sent with JavaScript and show an inline confirmation; without JavaScript, visitors are redirected to `/thank-you.html`.

## Checks

GitHub Actions (`.github/workflows/ci.yml`) runs on every push and pull request to `main`:

- `html-validate` for markup (config in `.htmlvalidate.json`)
- `lychee` for broken internal links and anchors
- Lighthouse CI for performance, accessibility, best practices, and SEO (config in `lighthouserc.json`; reports only, does not fail the build)

Run them locally:

```sh
npx html-validate "*.html"
npx @lhci/cli autorun --upload.target=filesystem
```

## Before launch

- Confirm the service list, coverage, and business phone number.
- Enable Netlify form detection, configure form notifications, and submit a test request.
- Review the privacy policy (`privacy.html`) with the business owner.
- Connect `paylessmoving.ca` in Netlify, then update the canonical URL, Open Graph tags, JSON-LD, `robots.txt`, and `sitemap.xml` to use it.
- Replace the stock photos in `assets/images/` with licensed business photos when available.
- Add the business's logo and any verified testimonials or review links.
