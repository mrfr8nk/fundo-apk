# Fundo AI app
Capacitor 7 + React + Tailwind. Talks to the Fundo AI Flask backend (`/web` in Tela-WhatsApp): `/api/auth/login`, `/api/auth/signup`, `/api/me`, `/api/chat`, `/api/config`.
Backend URL: `src/site.ts` (`defaultApi`), or More → Server inside the app. Requests go through CapacitorHttp, so no CORS setup is needed.
Build the APK: push to GitHub and run the "Android APK" workflow (artifact `Fundo-AI-apk`), or `npm i && npm run build && npx cap sync android && cd android && ./gradlew assembleDebug`.
