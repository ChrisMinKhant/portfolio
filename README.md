# Minimalist Journal & Portfolio

A clean, zero-dependency personal blog and portfolio template designed for **GitHub Pages**.

## Color Palette (60 / 20 / 20)
- **60% `#FFFFFF`** — Clean white canvas for effortless long-form reading
- **20% `#0B0909`** — High-contrast ink typography, primary buttons, and footer
- **20% `#66BB6A`** — Calm green accents for dates, active states, highlights, and reading progress

## Quick Start

1. **Customize your profile, projects, skills, contributions, and journal posts** in `data/site.js`.
2. **Publish a daily journal entry** by adding a new object to the `posts` array in `data/site.js` (supports Markdown).
3. **Preview locally** by opening `index.html` in your browser, or run any static server:
   ```bash
   python3 -m http.server 8000
   ```
4. **Deploy to GitHub Pages**:
   - Push this repository to GitHub.
   - Go to **Settings → Pages → Build and deployment**.
   - Select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
