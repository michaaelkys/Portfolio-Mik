# Michael Concepcion: Personal Website

A one-page cybersecurity portfolio (dark mode, maroon red-team theme) built with plain HTML, CSS, and JavaScript, hosted for free on Vercel.

## Files
- `index.html`: page content (edit text, projects, certs, and notes here)
- `style.css`: colors, fonts, and layout (theme colors are in the `:root` block at the top)
- `script.js`: typing effect, cover layout, menu, Spotify switcher, sounds, haptics, ambient music
- `posts/`: blog posts (one HTML file per post)
- `certs/`: certificate PDFs linked from the Certifications section
- `assets/`: cover photo, CTF scoreboard image, and fonts
- `assets/fonts/`: BBH Bogle heading font + its license (`OFL.txt`, keep this file with the font)
- `vercel.json`: security headers (Content-Security-Policy, HSTS, no framing, nosniff, etc.)
- `favicon.svg`: browser tab icon

## Publish on Vercel (free)
1. On GitHub, create a new **Public** repository (e.g. `portfolio`) without a README.
2. Click **uploading an existing file** and drag in everything *inside* this folder (so `index.html` is at the top level). Click **Commit changes**.
3. Go to vercel.com > **Sign Up** > **Hobby** > **Continue with GitHub**.
4. **Add New... > Project**, find your repo, click **Import**.
5. Framework Preset: **Other**. Leave the rest blank. Click **Deploy**.
6. Optional: **Settings > Domains** to rename the link (e.g. `michaaelkys.vercel.app`).

## Updating later
Edit or upload files on GitHub and commit. Vercel redeploys automatically in under a minute.
- New note: copy one `<li>` in the Notes section of `index.html`.
- New post: copy `posts/hello-world.html`, rename it, edit the text, and add a matching `<li>` in Notes.
- New project or cert: copy one `<li class="row">` block in that section.
- Change a Spotify song: paste the song link into a `data-track` line in `index.html`.
- Colors: change `--maroon` and `--accent` at the top of `style.css`.

## Security notes
- `vercel.json` sets a strict Content-Security-Policy: scripts only from this site, styles/fonts only from this site and Google Fonts, frames only from Spotify. If you add a new outside service (analytics, another embed), add its domain to the matching CSP rule or the browser will block it.
- No inline scripts or inline styles, so keep new JavaScript in `.js` files and new styles in `style.css`.
- The email address is assembled in JavaScript so simple scrapers don't pick it up.
