exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { topic, payload } = JSON.parse(event.body || "{}");
    const safeTopic = (typeof topic === "string" && topic.trim()) ? topic.trim() : "love-note";

    if (!payload || typeof payload.text !== "string" || !payload.text.trim()) {
      return { statusCode: 400, body: "Missing note text" };
    }

    const response = await fetch(`https://ntfy.sh/${encodeURIComponent(safeTopic)}`, {
      method: "POST",
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        statusCode: response.status,
        body: errorText || "Failed to publish to ntfy.sh"
      };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: true })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: error.message || "Internal Server Error"
    };
  }
};
