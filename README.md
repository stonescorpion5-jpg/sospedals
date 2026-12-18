# SOS Pedals static site

This is a static HTML conversion of the public content from `sospedals.com`.

## Preview locally

From this directory, run:

```sh
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Structure

- `index.html` — homepage
- `pedals-2/` — catalog and product detail pages
- `about/` — builder story and contact link
- `thank-you/` — retained order confirmation page
- `lab/` — imported pedal builds, circuit studies, guides, and archive content
- `assets/` — shared CSS, JavaScript, logo, favicon, and product photography

## Deployment

The GitHub Actions workflow at `.github/workflows/deploy.yml` deploys the site
to `/www.sospedals.com/` over FTP whenever the `main` branch is pushed. It can
also be started manually from the Actions tab.

Configure these repository secrets in GitHub under **Settings → Secrets and
variables → Actions**:

- `FTP_SERVER`
- `FTP_USERNAME`
- `FTP_PASSWORD`

The workflow follows the deployment used by the Chancy Bernson Band site and
does not upload Git metadata, workflow files, development scripts, or other
local-only files.

The old WordPress cart was shortcode-driven and is intentionally not included because it cannot function on a static site. Product availability is shown as “Sold out,” matching the public source pages at conversion time.
