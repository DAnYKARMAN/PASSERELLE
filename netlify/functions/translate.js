// netlify/functions/translate.js
// Recoit un extrait audio, le transcrit (Whisper) puis le traduit (GPT).
// Renvoie le texte original + le texte traduit. Pas de voix : seulement du texte.

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Methode non autorisee" });
  }

  try {
    const { audioBase64, mimeType, sourceLang, targetLang } = JSON.parse(event.body || "{}");
    if (!audioBase64) return json(400, { error: "Audio manquant." });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return json(500, { error: "OPENAI_API_KEY manquante." });

    // 1) Transcription de la voix en texte (Whisper)
    const audioBuffer = Buffer.from(audioBase64, "base64");
    const ext = (mimeType && mimeType.includes("ogg")) ? "ogg" : "webm";

    const form = new FormData();
    form.append(
      "file",
      new Blob([audioBuffer], { type: mimeType || "audio/webm" }),
      "audio." + ext
    );
    form.append("model", "whisper-1");
    if (sourceLang) form.append("language", sourceLang);

    const trResp = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    });

    if (!trResp.ok) {
      const t = await trResp.text();
      return json(502, { error: "Transcription echouee", detail: t });
    }
    const trData = await trResp.json();
    const originalText = (trData.text || "").trim();
    if (!originalText) return json(200, { originalText: "", translatedText: "" });

    // 2) Traduction du texte (GPT)
    const langName = friendlyLang(targetLang);
    const chatResp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              `Traduis le message de l'utilisateur en ${langName}. ` +
              `Reponds UNIQUEMENT avec la traduction, sans guillemets ni commentaire.`,
          },
          { role: "user", content: originalText },
        ],
      }),
    });

    if (!chatResp.ok) {
      const t = await chatResp.text();
      return json(502, { error: "Traduction echouee", detail: t });
    }
    const chatData = await chatResp.json();
    const translatedText = chatData.choices?.[0]?.message?.content?.trim() || "";

    return json(200, { originalText, translatedText });
  } catch (e) {
    return json(500, { error: String(e.message || e) });
  }
};

function friendlyLang(code) {
  const map = { fr: "francais", ru: "russe", en: "anglais" };
  return map[code] || code;
}

function json(statusCode, obj) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(obj),
  };
}
