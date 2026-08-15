# 5-Schritte-Fahrplan Tool

Ein Web-Tool, das Networkern zu den 5 Schritten aus dem Webinar Fragen stellt und ihre Antworten mit echter KI analysiert. Am Ende bekommt jede Person einen individuellen Fahrplan plus konkrete nächste Schritte und einen Hinweis auf Network Secrets.

Der API-Key liegt serverseitig (Vercel Environment Variable) und ist im Browser nie sichtbar.

## Was du brauchst

- Ein GitHub-Konto
- Ein Vercel-Konto (kostenlos, mit GitHub verbunden)
- Einen Anthropic API-Key von https://console.anthropic.com

## So bringst du es online

**1. Auf GitHub laden**

Diesen Ordner (`fahrplan-tool`) als neues Repository zu GitHub pushen. Wenn du das über die GitHub-Webseite machst: neues Repo anlegen, dann alle Dateien hochladen.

**2. In Vercel importieren**

- Auf vercel.com einloggen
- "Add New" → "Project"
- Dein GitHub-Repo `fahrplan-tool` auswählen
- Vercel erkennt Next.js automatisch, nichts umstellen

**3. API-Key eintragen (wichtig)**

Bevor du auf Deploy klickst:

- Bei "Environment Variables" eintragen:
  - Name: `ANTHROPIC_API_KEY`
  - Value: dein Key (beginnt mit `sk-ant-...`)
- Dann auf "Deploy"

Fertig. Nach ein bis zwei Minuten bekommst du eine Live-URL.

## Später den Key ändern

Vercel → dein Projekt → Settings → Environment Variables → bearbeiten → danach einmal neu deployen (Deployments → letztes Deployment → Redeploy).

## Kosten

Das Tool nutzt `claude-opus-5`. Jeder erstellte Fahrplan kostet ein paar Cent an API-Nutzung.

Wenn du günstiger fahren willst (bei vielen Nutzern), in `app/api/fahrplan/route.ts` das Modell auf `claude-sonnet-5` umstellen. Das ist deutlich billiger und für diese Aufgabe immer noch stark.

## Lokal testen (optional)

```bash
npm install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local
npm run dev
```

Dann http://localhost:3000 öffnen.

## Dateien

- `app/page.tsx` — das Formular und die Ergebnisseite (dein pinkes Design)
- `app/api/fahrplan/route.ts` — die Serverless-Funktion, die die KI aufruft. Hier steht auch der Text, wie die KI antwortet (in deinem Stil).
- `app/globals.css` — das Design
