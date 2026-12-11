exports.handler = async function () {
  const token = process.env.IG_ACCESS_TOKEN;
  const userId = process.env.IG_USER_ID;

  if (!token || !userId) {
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stories: [], configured: false })
    };
  }

  try {
    const url = `https://graph.instagram.com/v21.0/${userId}/stories?fields=id,media_type,media_url,thumbnail_url,timestamp,permalink&access_token=${token}`;
    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok || !Array.isArray(data.data)) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stories: [], error: data.error?.message || "Failed to fetch stories" })
      };
    }

    const stories = data.data.map((item, idx) => ({
      code: `STORY ${idx + 1}`,
      handle: "payless_moving",
      badge: formatTimeAgo(item.timestamp),
      mediaType: item.media_type,
      mediaUrl: item.media_url || item.thumbnail_url,
      permalink: item.permalink || "https://www.instagram.com/payless_moving/",
      cta: "View on IG"
    }));

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300"
      },
      body: JSON.stringify({ stories, configured: true })
    };
  } catch (err) {
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stories: [], error: err.message })
    };
  }
};

function formatTimeAgo(iso) {
  if (!iso) return "Live";
  const hrs = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 3600000));
  return hrs < 24 ? `${hrs}h ago` : `${Math.floor(hrs / 24)}d ago`;
}
