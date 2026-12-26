import { createHash } from "node:crypto";
export const hashToken = (token) =>
  createHash("sha256").update(token).digest("hex");
export const cookieName = (name) => "linkitin_owner_" + name;
export function saveOwnerCookie(res, name, token) {
  res.setHeader(
    "Set-Cookie",
    cookieName(name) +
      "=" +
      token +
      "; HttpOnly; Path=/; SameSite=Strict; Max-Age=" +
      (token ? 31536000 : 0) +
      (process.env.NODE_ENV === "production" ? "; Secure" : ""),
  );
}
export async function owned(db, req, name, options = {}) {
  const token = req.cookies?.[cookieName(name)];
  if (!/^[a-f0-9]{64}$/.test(token || "")) return null;
  const user = await db
    .collection("users")
    .findOne({ username: name }, options);
  if (!user) return null;
  const owner = await db
    .collection("profileOwners")
    .findOne({ _id: user._id, tokenHash: hashToken(token) }, options);
  return owner ? user : null;
}
