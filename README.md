# Valentine’s Protocol 💌 (Escape “No” Button)

A cute Valentine’s page with:
- A premium, pastel aesthetic (soft gradients, cards, floating hearts)
- A mischievous **“No”** button that dodges your cursor
- A sweet **“Yes”** reveal + optional **.ics** calendar invite download

## Open in VS Code + run locally

1) **Unzip** and open the folder in VS Code  
2) Install dependencies:
```bash
npm install
```
3) Start dev server:
```bash
npm run dev
```
Vite will print a local URL (usually `http://localhost:5173`).

## Build for production
```bash
npm run build
npm run preview
```

## Push to GitHub
From the project root:
```bash
git init
git add .
git commit -m "Initial commit"
```

Create a repo on GitHub, then:
```bash
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Deploy to Vercel (GitHub import)
- Go to Vercel → **Add New Project** → Import your GitHub repo
- Framework: **Vite** (auto-detected)
- Build command: `npm run build`
- Output directory: `dist`

Every push to `main` will redeploy automatically.

---
Made with 💗 and a tiny bit of chaos.
