import express from "express";
import cors from "cors";

const app = express();
app.use(express.json({ limit: "1mb" }));

const allowedOrigins = (process.env.ALLOWED_ORIGIN || "*").split(",").map(s => s.trim());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error("Origin not allowed"));
  }
}));

app.get("/", (_req, res) => res.json({ service: "WAN AI backend", status: "ok" }));
app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.post("/chat", async (req, res) => {
  try {
    const key = process.env.OPENROUTER_API_KEY;
    if (!key) return res.status(503).json({ error: "AI connection not configured" });

    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-12) : [];
    if (!message) return res.status(400).json({ error: "Message is required" });

    const messages = [
      { role: "system", content: "You are WAN, a helpful personal AI assistant. Reply in the same language as the user. If the user writes Moroccan Darija, answer naturally in Moroccan Darija. Be friendly, clear, and concise. Use conversation context when provided. Do not pretend to have capabilities you do not have." },
      ...history.filter(m => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string").map(m => ({ role: m.role, content: m.content })),
      { role: "user", content: message }
    ];

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.SITE_URL || "https://netlify.app",
        "X-Title": "WAN AI"
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "openrouter/free",
        messages,
        temperature: 0.7
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("OpenRouter error:", data);
      return res.status(502).json({ error: "AI provider request failed", details: data?.error?.message || "Unknown provider error" });
    }
    const answer = data?.choices?.[0]?.message?.content;
    if (!answer) return res.status(502).json({ error: "Empty AI response" });
    return res.json({ reply: answer });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

const port = process.env.PORT || 10000;
app.listen(port, "0.0.0.0", () => console.log(`WAN backend listening on ${port}`));
