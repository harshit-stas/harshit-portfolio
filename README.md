# Harshit Raman — Data Analyst Portfolio

Personal portfolio of **Harshit Raman**, Senior Data Analyst at EdCreate Foundation (Cisco Networking Academy partner).
It's a static site with no build step, plus one serverless function for the contact form. It's built for free hosting on Vercel.

## What's inside
- **Home** (`index.html`): Impact ↔ Business view toggle, case studies, live demo teaser, code samples, skills, experience, contact form
- **Case studies** (`case-studies/`): monthly funnel report (116 colleges), Power BI dashboard (80+ colleges), Zoho CRM pipeline, CSR programme tracker
- **Live dashboard** (`dashboard.html` + `js/dashboard.js`): interactive funnel on `data/funnel.json`
- **Résumé**: `assets/Harshit_Raman_Resume.pdf`
- **Contact form**: `api/contact.js` (Vercel function, sends email through Resend)

All figures in charts and the dashboard are **synthetic**. They mirror the structure of real reports but contain no partner institution data.

## Deploy on Vercel
1. Push this repository to GitHub (upload everything in one commit).
2. vercel.com/new → import the repo → Framework preset **Other** → Deploy.
3. The site's canonical address is currently `harshit-portfolio-swart-seven.vercel.app`. When you connect a custom domain (e.g. harshitraman.com), find-and-replace that address in `index.html`, `dashboard.html`, `404.html`, `case-studies/*.html`, `sitemap.xml` and `robots.txt`.

## Make the contact form deliver email
See `.env.example`: create a free Resend account with hraman48@gmail.com, add the three environment variables in Vercel, and redeploy.
Until then, the form offers one-tap "Send by email" / "Send on WhatsApp" buttons so no message is lost.

## Editing
- Text and experience: `index.html`
- Case studies: edit the HTML files in `case-studies/`
- Code samples: the `CODE` object in `js/main.js`
- Colours and fonts: the `:root` block at the top of `css/style.css`
- After changing CSS or JS, bump the `?v=3` version tag in every HTML file so browsers load the new version.
