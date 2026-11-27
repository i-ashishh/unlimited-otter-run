# GitHub Setup & Publishing Guide

## Suggested Repository Metadata
- **Repository Name**: `unlimited-otter-run`
- **Description**: Mobile-first retro jungle 3-lane endless runner with 4 biomes, power-ups, Otter Den cosmetics, and offline daily challenges.
- **Topics**: `html5-canvas`, `endless-runner`, `javascript`, `mobile-first`, `retro-game`, `github-pages`, `vanilla-js`

## Publishing to GitHub Pages
1. Create a new GitHub repository named `unlimited-otter-run`.
2. Push the contents of this project folder to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial release: Unlimited Otter Run v2.0.0"
   git branch -M main
   git remote add origin https://github.com/<your-username>/unlimited-otter-run.git
   git push -u origin main
   ```
3. In GitHub, go to **Settings → Pages → Build and deployment**.
4. Select **GitHub Actions** (uses `.github/workflows/pages.yml`) or **Deploy from a branch (`main` / `/root`)**.
5. Once deployed, your game will be live at `https://<your-username>.github.io/unlimited-otter-run/`.
