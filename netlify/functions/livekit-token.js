// netlify/functions/livekit-token.js
// Donne a un participant le droit d'entrer dans la "salle" audio LiveKit.
// Les cles restent secretes : elles vivent ici, jamais dans le navigateur.

const { AccessToken } = require("livekit-server-sdk");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Methode non autorisee" };
  }

  try {
    const { room, identity, name } = JSON.parse(event.body || "{}");

    if (!room || !identity) {
      return json(400, { error: "Il manque 'room' ou 'identity'." });
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const url = process.env.LIVEKIT_URL;

    if (!apiKey || !apiSecret || !url) {
      return json(500, { error: "Variables LiveKit manquantes sur Netlify." });
    }

    // On fabrique un "billet d'entree" valable pour cette salle.
    const at = new AccessToken(apiKey, apiSecret, { identity, name: name || identity });
    at.addGrant({
      roomJoin: true,
      room,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    const token = await at.toJwt();
    return json(200, { token, url });
  } catch (e) {
    return json(500, { error: String(e.message || e) });
  }
};

function json(statusCode, obj) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(obj),
  };
}
