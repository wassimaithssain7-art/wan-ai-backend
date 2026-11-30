# WAN AI Backend

A small Express server that keeps your OpenRouter key on the server and exposes `POST /chat`.

## Deploy to Render (phone-friendly, but requires a GitHub account)

1. Create a GitHub repository and upload these files (`package.json`, `server.js`).
2. In Render, create **New → Web Service** and connect that GitHub repo.
3. Set Runtime to Node; Render will run `npm install` and start with `npm start`.
4. In Render service **Environment**, add:
   - `OPENROUTER_API_KEY` = your private OpenRouter key
   - Optional `OPENROUTER_MODEL` = `openrouter/free`
   - Optional `SITE_URL` = your Netlify site URL
   - Optional `ALLOWED_ORIGIN` = your Netlify site URL (or `*` temporarily)
5. Deploy. Your service URL should be like `https://wan-ai-backend.onrender.com`.

## Test
Open `https://YOUR-SERVICE.onrender.com/health` and expect `{"status":"ok"}`.

## Chat API
POST `https://YOUR-SERVICE.onrender.com/chat`
JSON body:
```json
{
  "message": "سلام",
  "history": [{"role":"user","content":"سلام"},{"role":"assistant","content":"أهلا"}]
}
```
Response: `{ "reply": "..." }`

Never put `OPENROUTER_API_KEY` in browser code or public GitHub files. Add it only in Render's Environment settings.
