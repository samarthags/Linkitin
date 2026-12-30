// pages/api/check-username.js
// GET /api/check-username?username=xxx
// Returns { available: true/false }
// Called live as user types username in the form.

import clientPromise from "../../lib/mongodb";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();

  res.setHeader("Cache-Control", "no-store");
  const { username } = req.query;
  if (
    typeof username !== "string" ||
    !/^[a-zA-Z0-9_-]{1,24}$/.test(username) ||
    [
      "api",
      "create",
      "admin",
      "_next",
      "dashboard",
      "settings",
      "login",
      "signup",
      "privacy",
      "terms",
    ].includes(username.toLowerCase())
  ) {
    return res.status(200).json({ available: false });
  }

  const uname = username.toLowerCase().replace(/[^a-z0-9_-]/g, "");
  if (!uname) return res.status(200).json({ available: false });

  try {
    const client = await clientPromise;
    const db = client.db(process.env.DB_NAME);

    const existing = await db.collection("users").findOne(
      { username: uname },
      { projection: { _id: 1 } }, // only fetch _id — fastest possible query
    );

    return res.status(200).json({ available: !existing });
  } catch (err) {
    console.error("[/api/check-username]", err);
    return res.status(503).json({ error: "Check unavailable" });
  }
}
