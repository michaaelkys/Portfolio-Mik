# Michael Concepcion: Personal Website

A one-page cybersecurity portfolio (dark mode, maroon red-team theme) built with plain HTML, CSS, and JavaScript, hosted on GitHub Pages. Layout inspired by brittanychiang.com and jakesinclair.ca.

## Files
- `index.html`: page content (edit text, projects, and notes here)
- `style.css`: colors and layout (change the theme in the `:root` block at the top)
- `script.js`: typing effect, mobile menu, email link
- `certs/`: certificate PDFs linked from the Certifications section
- `assets/`: profile photo and CTF scoreboard image

## Publish on GitHub Pages
1. Sign in to GitHub and click **New repository**.
2. Name it exactly `michaaelkys.github.io`, set it to **Public**, and click **Create repository**.
3. On the new repo page, click **uploading an existing file**.
4. Drag in `index.html`, `style.css`, `script.js`, `README.md`, and the whole `certs` and `assets` folders.
5. Click **Commit changes**.
6. Go to **Settings > Pages**. Under "Build and deployment", set Source to **Deploy from a branch**, Branch to **main**, folder **/ (root)**, then **Save**.
7. Wait 1–2 minutes, then open https://michaaelkys.github.io

## Updating later
Edit a file on GitHub (pencil icon), commit, and the site updates in about a minute.
- New note: copy one `<li>` in the Notes section of `index.html`.
- New post: copy `posts/hello-world.html`, rename it, edit the text, and add a matching `<li>` in the Notes section of `index.html`.
- New project or cert: copy one `<li class="row">` block in that section.
- Colors: change `--maroon` and `--accent` at the top of `style.css`.
