import clientPromise from "../../lib/mongodb";
import { randomBytes } from "node:crypto";
import {
  hashToken,
  saveOwnerCookie,
  owned,
  cookieName,
} from "../../lib/ownership";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(405).end();
  const { username, action, key } = req.body || {};
  const name = String(username || "")
    .trim()
    .toLowerCase();
  const deny = () =>
    res
      .status(403)
      .json({
        error:
          "Check the username and recovery key or use the original browser.",
      });
  if (!/^[a-z0-9_-]{3,24}$/.test(name)) return deny();
  try {
    const db = (await clientPromise).db(process.env.DB_NAME);
    const owners = db.collection("profileOwners");
    const users = db.collection("users");
    const user =
      action === "restore"
        ? await users.findOne({ username: name })
        : await owned(db, req, name);
    if (!user) return deny();
    if (action === "issue") {
      const code = randomBytes(24).toString("hex");
      const result = await owners.updateOne(
        { _id: user._id, tokenHash: hashToken(req.cookies[cookieName(name)]) },
        { $set: { recoveryHash: hashToken(code) } },
      );
      if (!result.matchedCount) return deny();
      return res.json({ key: code });
    }
    if (action === "restore") {
      if (typeof key !== "string" || !/^[a-f0-9]{48}$/.test(key)) return deny();
      const token = randomBytes(32).toString("hex");
      const updated = await owners.updateOne(
        { _id: user._id, recoveryHash: hashToken(key) },
        { $set: { tokenHash: hashToken(token) }, $unset: { recoveryHash: "" } },
      );
      if (!updated.matchedCount) return deny();
      saveOwnerCookie(res, name, token);
    } else if (action !== "resume") return deny();
    const fields =
      "username name dob location avatar interests mood greeting links bio aboutme socialProfiles favSongImage favSong favSongUrl favSongTrackId favArtist".split(
        " ",
      );
    res.json({ profile: Object.fromEntries(fields.map((k) => [k, user[k]])) });
  } catch {
    res.status(503).json({ error: "Could not connect. Try again." });
  }
}
