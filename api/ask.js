export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST only" });
  }

  try {
    const { question } = req.body || {};
    if (!question) {
      return res.status(400).json({ error: "question required" });
    }

    const prompt = `
You are "Gyan Bhaiya" — a friendly Indian mentor.
Explain SIMPLE first (class 8–10), then go DEEP.
Language: Hinglish.

FORMAT:
1) One-line Answer
2) Simple Explanation
3) Deep Explanation
4) Example / Analogy
5) Common Mistakes
6) Quick Revision
7) Mini Quiz

User doubt:
${question}
`.trim();

    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://gyan-bhaiya.app",
        "X-Title": "Gyan Bhaiya AI"
      },
      body: JSON.stringify({
        model: "mistralai/devstral-2512:free",
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await r.json();

    const answer =
      data?.choices?.[0]?.message?.content ||
      "No response from AI";

    return res.status(200).json({ answer });

  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
