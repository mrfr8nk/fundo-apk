# Make the Fundo AI app work (backend setup)

Why you saw **503** on login/signup: the address the app calls is not running your Fundo AI backend (the Flask server in `Tela-WhatsApp/web`).
The login code itself is fine. It was tested and returns 200 with no keys at all. Chat is the part that needs the AI keys.

## 1. Run the backend somewhere public (https)
Easiest: Render. Push `Tela-WhatsApp` to GitHub, then New > Blueprint (it reads `render.yaml`). The service must answer `https://YOUR-URL/healthz` with `{"ok":true}`.
Add a persistent disk at `/data` (already in `render.yaml`), or use MongoDB so data survives redeploys.

## 2. Set these environment variables (template: `fundo.env`)
| Variable | What it is | Where to get it |
|---|---|---|
| `WEB_SECRET` | signs login tokens | already generated for you in `fundo.env`; keep it secret and never change it later or everyone is logged out |
| `AGNES_API_KEYS` | AI for chat, notes, projects | your Agnes dashboard. Several keys: `key1,key2` |
| `GEMINI_API_KEYS` | images, voice, photo reading | aistudio.google.com > Get API key |
| `MONGODB_URI` | the "Mongo URI": saves users/plans | MongoDB Atlas > Connect > Drivers: `mongodb+srv://user:password@cluster.../`. Atlas > Network Access must allow your host (0.0.0.0/0 for a start) |
| `MONGODB_DB` | database name | `fundo` |
| `SITE_URL` | your public site address | e.g. `https://www.fundoai.cv` |
WhatsApp variables are only for the WhatsApp bot, not for the app.

## 3. Point the app at it
Open the app > Log in screen > tap **Server** > paste your backend URL > **Save and test**. Or set `servers` in `src/site.ts` before building.
If the test says online, login and signup work. Chat starts working once `AGNES_API_KEYS` is set.

## Security
Keys belong only on the server. They must never be placed inside the app, because an APK can be unpacked.
