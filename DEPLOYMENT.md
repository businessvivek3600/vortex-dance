# Deployment Guide — Vortex Dance Academy (Frontend on Vercel + Backend on Render/Railway)

Because this application uses a **Node.js + Express + SQLite** backend (`data/academy.db`) and file uploads (`public/uploads`), **the backend should run on a persistent Node host (Render or Railway)** while **the React frontend is deployed on Vercel**.

---

## Step 1: Push Your Project to GitHub
```bash
git init
git add .
git commit -m "Initial Vortex Dance Academy full-stack app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vortex-dance-academy.git
git push -u origin main
```
*(Make sure `node_modules/` and `data/` are not committed—add a `.gitignore` if needed.)*

---

## Step 2: Deploy the Backend (Render.com — Free / Starter)
1. Go to **[render.com](https://render.com)** → **New +** → **Web Service**.
2. Connect your GitHub repository.
3. Configure the service:
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm run server:prod` *(or `npx tsx server/index.ts`)*
4. Add **Environment Variables** (from `.env.example`):
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = *(any long random string)*
   - `ADMIN_EMAIL` = `admin@vortexdance.in`
   - `ADMIN_PASSWORD` = *(your chosen strong password)*
5. *(Recommended for persistent SQLite data across restarts)*: Add a **Persistent Disk** mounted at `/opt/render/project/src/data` (or use **Railway** with a Volume mounted at `/app/data`).
6. Deploy and copy your live backend URL, e.g.:
   `https://vortex-dance-api.onrender.com`

---

## Step 3: Connect & Deploy Frontend on Vercel
1. Open `vercel.json` in the project root and replace `https://REPLACE_WITH_YOUR_BACKEND_URL.onrender.com` with your actual Render/Railway backend URL:
   ```json
   {
     "rewrites": [
       { "source": "/api/:path*", "destination": "https://vortex-dance-api.onrender.com/api/:path*" },
       { "source": "/uploads/:path*", "destination": "https://vortex-dance-api.onrender.com/uploads/:path*" },
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
2. Commit & push `vercel.json` to GitHub.
3. Go to **[vercel.com](https://vercel.com)** → **Add New Project** → Import your GitHub repository.
4. Framework Preset: **Vite** | Build Command: `npm run build` | Output Directory: `dist`.
5. Click **Deploy**!

---

## Step 4: Verify Live URLs
- **Main Website**: `https://your-site.vercel.app/`
- **Hidden Admin Panel**: `https://your-site.vercel.app/admin/login`
  *(Log in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` — any changes you publish in Admin will immediately update the live Vercel site!)*
