// Save as pages/api/bio.js and set GROQ_API_KEY (no NEXT_PUBLIC_ prefix)
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const clean = (v) => String(v || "").slice(0, 160);
  const { name, role, about } = req.body || {};
  if (!about) return res.status(400).json({ error: "Missing text" });
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        max_tokens: 100,
        messages: [
          { role: "system", content: "Write a natural first-person bio of at most 2 sentences. Output only the bio. Use only the facts given. No emojis or hashtags." },
          { role: "user", content: `Name: ${clean(name)}. Role: ${clean(role)}. About: ${clean(about)}` },
        ],
      }),
    });
    if (!r.ok) throw new Error(String(r.status));
    const data = await r.json();
    res.status(200).json({ bio: data.choices?.[0]?.message?.content?.trim() || "" });
  } catch (_) {
    res.status(502).json({ error: "Bio service unavailable" });
  }
}
