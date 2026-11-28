---
name: landing-page
description: Build a fast, single-file landing page for a coaching program, service or lead magnet, in the user's brand and voice, ready to deploy to any static host. Use when the user asks for a landing page, sales page, sign-up page or a web page for an offer.
---

# Landing page

Produces one self-contained `index.html` (no build step, no framework) that can be deployed to Netlify, Vercel, GitHub Pages or Cloudflare Pages.

## Workflow

1. **Gather the offer.** Ask only what you can't find in `brand.md` (see `brand-voice`):
   - Who it's for and the main result they want
   - What's included and how it works (3 steps)
   - The call to action and its link (form, booking page, checkout or WhatsApp)
   - Real objections clients raise (they become the FAQ)

2. **Copy the template** from `template/index.html` in this skill to the user's project folder.

3. **Write the copy into it.** Replace every placeholder text, the `<title>`, the meta description and the colour tokens in `:root` with the brand's values.
   - Headline: the outcome, in the client's words, max about 10 words.
   - No invented testimonials, numbers, guarantees or before/after claims. Only use proof the user gives you.
   - Health and fitness claims stay realistic and non-medical.

4. **Check it.** Open the page in the browser at desktop and phone width (375 px). Fix anything that overflows or is hard to read.

5. **Deploy (optional).** Explain the simplest option, e.g. drag the folder onto https://app.netlify.com/drop. Don't publish anything without the user's go-ahead.
