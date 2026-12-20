# Vercel Deployment Guide — Abdushekur Aman Portfolio

This guide explains how to deploy the portfolio from GitHub (`amanshakile-star/myportfolio-clean`) to **Vercel**.

---

## Vercel Project Settings

1. **Import Git Repository**:
   - Go to [Vercel Dashboard](https://vercel.com/dashboard) → **Add New...** → **Project**.
   - Select `amanshakile-star/myportfolio-clean`.

2. **Root Directory & Build Configuration**:
   - **Root Directory**: Leave as `./` (Repository Root). Do **not** switch Root Directory to `client`, because the root [vercel.json](vercel.json) already coordinates the `client` install, build, output, and SPA rewrites.
   - **Install Command**: `npm --prefix client ci` (defined in `vercel.json`)
   - **Build Command**: `npm --prefix client run build` (defined in `vercel.json`)
   - **Output Directory**: `client/dist` (defined in `vercel.json`)

3. **Environment Variables (Firebase)**:
   Add these 5 variables in **Vercel → Project Settings → Environment Variables** before deploying:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN` (`abdushekur-portfolio.firebaseapp.com`)
   - `VITE_FIREBASE_PROJECT_ID` (`abdushekur-portfolio`)
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`

4. **Deploy**:
   - Click **Deploy**. Automatic deployments will trigger on every push to `main`.

---

## SPA Routing & 404 Prevention

React Router handles client-side navigation (`/about`, `/skills`, `/projects`, `/projects/:slug`, `/resume`, `/contact`, `/admin`, `/admin/login`). Root [vercel.json](vercel.json) routes all paths to `/index.html`:

```json
{
  "installCommand": "npm --prefix client ci",
  "buildCommand": "npm --prefix client run build",
  "outputDirectory": "client/dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```
