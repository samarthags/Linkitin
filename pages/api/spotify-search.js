// pages/api/spotify-search.js
// GET /api/spotify-search?q=blinding+lights
// Searches Spotify for tracks and returns results.
// Uses Client Credentials flow — no user login needed.

let _token = null;
let _tokenExpiry = 0;

async function getToken() {
  // Return cached token if still valid
  if (_token && Date.now() < _tokenExpiry) return _token;

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Spotify credentials not configured");
  }

  const creds = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${creds}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) throw new Error(`Spotify auth failed: ${res.status}`);

  const data = await res.json();
  _token = data.access_token;
  // Expire 60 seconds early to be safe
  _tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return _token;
}

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();

  const { q } = req.query;
  const kind = req.query.type === "artist" ? "artist" : "track";
  if (typeof q !== "string" || q.length > 180 || q.trim().length < 2) {
    return res.status(200).json({ tracks: [] });
  }

  try {
    const term = q.trim().replace(/\s+/g, " ");
    const norm = (v) =>
      String(v || "")
        .normalize("NFKD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .trim();
    const needle = norm(term);
    function ranked(list) {
      const seen = new Set();
      const weight = (x) =>
        norm(x.name) === needle ? 0 : norm(x.name).startsWith(needle) ? 1 : 2;
      return (list || [])
        .filter((x) => {
          if (!x?.name || !x.id || seen.has(x.id)) return false;
          seen.add(x.id);
          return true;
        })
        .sort((a, b) => weight(a) - weight(b));
    }
    const token = await getToken();

    const searchRes = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(term)}&type=${kind}&limit=8&market=IN`,
      { headers: { Authorization: `Bearer ${token}` } },
    );

    if (!searchRes.ok)
      throw new Error(`Spotify search failed: ${searchRes.status}`);

    const data = await searchRes.json();

    if (kind === "artist")
      return res.json({
        artists: ranked(data.artists?.items).map((a) => ({
          id: a.id,
          name: a.name,
          genres: a.genres?.slice(0, 2) || [],
          image: a.images?.[1]?.url || a.images?.[0]?.url || "",
        })),
      });
    const tracks = ranked(data.tracks?.items).map((track) => ({
      id: track.id,
      name: track.name,
      artist: (track.artists || []).map((a) => a.name).join(", "),
      album: track.album?.name,
      year: track.album?.release_date?.slice(0, 4),
      image:
        track.album?.images?.[1]?.url || track.album?.images?.[0]?.url || null,
      url: track.external_urls?.spotify,
    }));

    return res.status(200).json({ tracks });
  } catch (err) {
    console.error("[/api/spotify-search]", err);
    return res.status(500).json({ tracks: [], error: err.message });
  }
}
