# am:// — Aniket Mehendale

Personal site of Aniket Mehendale — full-circle software engineer.
Static single-page site: React + TypeScript + Vite, GSAP (ScrollTrigger, SplitText), Lenis smooth scroll, Matter.js physics. No backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build → dist/
npm run preview    # serve dist/ locally
```

Needs Node 22.12+.

## Edit the content

Every word on the site lives in **`src/content/resume.ts`** — profile, the Full Circle stages, stats, skills (with the "where I used it" notes), experience, projects and education. Change it there and the sections, command menu and nav update themselves.

After editing it, regenerate the derived files:

```bash
npm run assets
```

That rebuilds, using your installed Chrome:

| File | What |
|---|---|
| `public/Aniket-Mehendale-Resume.pdf` | One-page résumé for the download buttons (no phone number) |
| `public/og.png` | 1200×630 preview card LinkedIn/Slack/X show when the link is shared |
| `public/apple-touch-icon.png` | Home-screen icon |

To use your own PDF instead, drop it in `public/` with the same file name.

## Where things are

```
src/
  content/resume.ts        all text
  styles/tokens.css        colours (dark + light), fonts, sizes — the whole look
  styles/global.css        base styles, buttons, tags, background
  lib/                     gsap setup, smooth scroll, theme, hooks, icons
  components/              cursor, boot intro, nav, HUD, ⌘K menu, marquee, section header…
  sections/                Hero, About (Full Circle), StackLab, Experience, Projects, Contact
scripts/
  build-assets.mjs         résumé PDF + OG image + touch icon
  shot.mjs                 screenshot helper for visual checks
```

## Easter eggs & controls

- **⌘K / Ctrl K** — command menu: jump to sections, switch theme, copy email, download résumé, start throw mode.
- **Theme toggle** — follows the system theme on first visit; your choice is remembered.
- **Stack Lab → Throw mode** — grab the skill chips and fling them around.
- Everything respects *Reduce motion* in OS settings.

---

## Deploy — GitHub Pages (free)

Your site will live at **https://aniket204.github.io/**.

### 1. Create the repo and push

The repo **must** be named `Aniket204.github.io` for the root URL.

```bash
cd ~/aniket-portfolio
git init -b main
git add .
git commit -m "Launch am:// portfolio"

# with the GitHub CLI (already installed):
gh repo create Aniket204.github.io --public --source=. --remote=origin
```

(Or create an empty public repo named `Aniket204.github.io` on github.com, then `git remote add origin https://github.com/Aniket204/Aniket204.github.io.git`.)

### 2. Turn on Pages with GitHub Actions

On github.com: **repo → Settings → Pages → Build and deployment → Source: GitHub Actions**.

Or from the terminal:

```bash
gh api -X POST repos/Aniket204/Aniket204.github.io/pages -f build_type=workflow
```

### 3. Push

```bash
git push -u origin main
```

The workflow in `.github/workflows/deploy.yml` builds and publishes automatically. Watch it under the repo's **Actions** tab (~1–2 min). Every later `git push` redeploys.

> Already have a repo called `Aniket204.github.io`? Use another name (e.g. `portfolio`). The site then lives at `https://aniket204.github.io/portfolio/`. It works as is, because asset paths are relative. Update the URLs listed in step 4 below to match.

### 4. Optional: custom domain (~$10–15/yr)

1. Buy a domain, e.g. `mehendale.dev` or `aniketmehendale.dev` (Cloudflare Registrar, Porkbun or Namecheap).
2. At your DNS provider, add:
   - `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www` → `aniket204.github.io`
3. GitHub → **Settings → Pages → Custom domain** → enter the domain → Save. Tick **Enforce HTTPS** once the certificate is ready.
4. Recommended: verify the domain under your GitHub **profile → Settings → Pages**, to stop anyone else claiming it.
5. Replace `https://aniket204.github.io/` with the new URL in these places, then run `npm run assets` and push:
   - `index.html` (canonical, `og:url`, `og:image`, `twitter:image`, JSON-LD)
   - `src/content/resume.ts` (`site`)
   - `public/robots.txt`
   - `public/sitemap.xml`

### Alternatives

Vercel, Netlify and Cloudflare Pages are also free. Import the GitHub repo, set build command `npm run build` and output folder `dist`.

## After it's live

- **LinkedIn:** Profile → *Edit intro* → *Website*, and/or *Featured → Add a link*. Use [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) to refresh the preview card if it shows an old version.
- **Résumé:** add the URL next to your LinkedIn/GitHub links.
