import client from "../../lib/mongodb";
import { randomBytes } from "node:crypto";
import {
  hashToken,
  saveOwnerCookie,
  owned,
  cookieName,
} from "../../lib/ownership";
import { valid, verify, credentials, address, limited } from "../../lib/login";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(405).end();
  const { action, key, password, confirm } = req.body || {},
    name = String(req.body?.username || "")
      .trim()
      .toLowerCase();
  const error = (status, error) => res.status(status).json({ error });
  const deny = () =>
    error(
      403,
      "Check your login details and use your original network, or choose recovery.",
    );
  try {
    const db = (await client).db(process.env.DB_NAME),
      owners = db.collection("profileOwners");
    if (action === "clear") {
      const names = Object.keys(req.cookies).filter((k) =>
        /^linkitin_owner_[a-z0-9_-]{3,24}$/.test(k),
      );
      if (names.length) {
        await owners.updateMany(
          { tokenHash: { $in: names.map((k) => hashToken(req.cookies[k])) } },
          { $unset: { tokenHash: "" } },
        );
        res.setHeader(
          "Set-Cookie",
          names.map(
            (k) =>
              k +
              "=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0" +
              (process.env.NODE_ENV === "production" ? "; Secure" : ""),
          ),
        );
      }
      return res.json({ success: true });
    }
    if (!/^[a-z0-9_-]{3,24}$/.test(name)) return deny();
    const signin = action === "login" || action === "restore";
    if (signin && (await limited(db, req, "login", 20)))
      return error(429, "Too many attempts. Try again in ten minutes.");
    const user = signin
      ? await db.collection("users").findOne({ username: name })
      : await owned(db, req, name);
    if (!user && !signin) return deny();
    const owner = user && (await owners.findOne({ _id: user._id }));
    let recoveryKey;
    if (action === "issue") {
      recoveryKey = randomBytes(24).toString("hex");
      const r = await owners.updateOne(
        { _id: user._id, tokenHash: hashToken(req.cookies[cookieName(name)]) },
        { $set: { recoveryHash: hashToken(recoveryKey) } },
      );
      return r.matchedCount ? res.json({ key: recoveryKey }) : deny();
    }
    if (signin || action === "setup") {
      if (!valid(password))
        return error(400, "Use a password of 12–128 characters.");
      const setup = action !== "login";
      if (setup && password !== confirm)
        return error(400, "Passwords don’t match.");
      const filter = { _id: user?._id };
      const update = {};
      if (action === "login") {
        if (
          !(await verify(password, owner)) ||
          owner.loginIP !== address(req, owner.passwordHash)
        )
          return deny();
        filter.passwordHash = owner.passwordHash;
      } else {
        if (!owner) return deny();
        if (action === "restore") {
          if (
            typeof key !== "string" ||
            !/^[a-f0-9]{48}$/.test(key) ||
            owner.recoveryHash !== hashToken(key)
          )
            return deny();
          filter.recoveryHash = hashToken(key);
        } else {
          if (owner.passwordHash) return deny();
          filter.tokenHash = hashToken(req.cookies[cookieName(name)]);
          filter.passwordHash = { $exists: false };
        }
        Object.assign(update, await credentials(req, password));
        recoveryKey = randomBytes(24).toString("hex");
        update.recoveryHash = hashToken(recoveryKey);
      }
      const token = randomBytes(32).toString("hex");
      update.tokenHash = hashToken(token);
      if (!(await owners.updateOne(filter, { $set: update })).matchedCount)
        return deny();
      saveOwnerCookie(res, name, token);
    } else if (action !== "resume") return deny();
    const fields =
      "username name dob location avatar interests mood greeting links bio aboutme socialProfiles favSongImage favSong favSongUrl favSongTrackId favArtist favouriteArtist".split(
        " ",
      );
    res.json({
      needsPassword: action === "resume" && !owner?.passwordHash,
      recoveryKey,
      profile: Object.fromEntries(fields.map((k) => [k, user[k]])),
    });
  } catch (e) {
    console.error("Access", e.name, e.code);
    error(503, "Login is temporarily unavailable. Try again.");
  }
}
