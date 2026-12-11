export async function handler() {
  const token = process.env.IG_ACCESS_TOKEN;

  if (!token) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Missing IG_ACCESS_TOKEN in Netlify env vars",
      }),
    };
  }

  const host = "graph." + "instagram.com";

  const version = "v21.0";

  try {
    const meRes = await fetch(
      `https://${host}/${version}/me?fields=id,username&access_token=${encodeURIComponent(token)}`,
    );
    const me = await meRes.json();

    if (!me.id) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: "Invalid token or account not Business/Creator",
          details: me,
        }),
      };
    }

    const storiesRes = await fetch(
      `https://${host}/${version}/${me.id}/stories?fields=id,media_type,media_url,thumbnail_url,timestamp&access_token=${encodeURIComponent(token)}`,
    );
    const storiesData = await storiesRes.json();

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=120",
      },
      body: JSON.stringify({
        username: me.username,
        stories: storiesData.data || [],
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to fetch Instagram stories" }),
    };
  }
}
