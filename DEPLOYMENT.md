# OnceUpon Public Website — Hosting and Domain Setup

This repository contains the static public website for **OnceUpon**, created by Vikram Thukral. It is intentionally separate from the [OnceUpon app and admin portal](https://github.com/vikram-0201/onceupon-app).

## URLs and separation

| Address | Purpose |
|---|---|
| **https://onceupon.co.in/** | Public marketing website (this repository) |
| **https://admin.onceupon.co.in/** | Existing protected admin portal (the onceupon-app repository) |
| **https://www.onceupon.co.in/** | Redirect to the apex website when DNS is configured |
| **http://onceupon.co.in/** | Redirect to HTTPS when GitHub Pages issues an SSL certificate and Enforce HTTPS is enabled |

**Do not assign admin.onceupon.co.in as this repository's custom domain.** The existing admin portal must keep that hostname and its current DNS.

## 1. Enable publishing

1. Open https://github.com/vikram-0201/onceupon-website/settings/pages
2. Select **Build and deployment → Source → GitHub Actions**.
3. Open https://github.com/vikram-0201/onceupon-website/actions/workflows/deploy.yml.
4. Run or re-run **Deploy OnceUpon Main Website**. The workflow validates the site first, then publishes when GitHub Pages has been enabled.

The GitHub integration cannot edit GitHub Pages custom-domain settings directly. A CNAME file in this Actions-based deployment does not set the custom domain.

## 2. Configure the custom domain *in this repository's settings*

In **Settings → Pages → Custom domain**, enter **onceupon.co.in**, then Save. Do this **before** redirecting the DNS records to avoid a domain-takeover window.

## 3. Configure DNS at your registrar

Set these apex **A** records (host `@`) to GitHub Pages:

```text
@    A    185.199.108.153
@    A    185.199.109.153
@    A    185.199.110.153
@    A    185.199.111.153
www  CNAME  vikram-0201.github.io
```

Keep **admin** DNS records, as well as email MX, SPF, DKIM and DMARC records, intact. If you have pre-existing conflicting apex A records, review their current services before replacement.

Configure `www` as a CNAME to `vikram-0201.github.io`, **not** `onceupon.co.in`.

## 4. Enforce HTTPS after certificate issuance

Wait for the Pages custom-domain DNS check and certificate to succeed. Then select **Enforce HTTPS** in **Settings → Pages**. GitHub Pages handles the HTTP-to-HTTPS redirect.

Verify:

- http://onceupon.co.in redirects to https://onceupon.co.in
- https://onceupon.co.in shows the public site
- http://www.onceupon.co.in and https://www.onceupon.co.in lead to the primary HTTPS site
- https://admin.onceupon.co.in still opens the admin portal (not this website)
- /download/?store=android and /download/?store=ios display only placeholder download pages

For GitHub's current documentation, see https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site .

## 5. Launch readiness

The QR codes intentionally lead to our own platform information pages until verified app listings are available. Update `store-links.mjs` with verified, official App Store and Google Play URLs when both applications are released. Never substitute unofficial APKs.

Public pages currently include `noindex` in their HTML while the product and final legal pages are pre-launch; remove this only after verifying production domain, privacy policy, store releases and consumer terms.

This repo contains **no mobile app backend keys, payments secrets, admin access controls or child private data**.
