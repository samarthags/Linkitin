import { scrypt, randomBytes, timingSafeEqual, createHmac } from "node:crypto";
import { promisify } from "node:util";
import { isIP } from "node:net";
import { hashToken } from "./ownership";
const derive = promisify(scrypt);
export function ip(req) {
  const raw =
    process.env.VERCEL === "1"
      ? req.headers["x-real-ip"]
      : req.socket?.remoteAddress;
  if (typeof raw !== "string" || !isIP(raw)) throw Error("No trusted address");
  return raw.replace(/^::ffff:(?=\d+\.)/, "");
}
export function address(req, hash) {
  return createHmac("sha256", hash).update(ip(req)).digest("hex");
}
export const valid = (p) =>
  typeof p === "string" && p.trim().length >= 12 && p.length <= 128;
async function digest(p, salt) {
  return (
    await derive(p, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 67108864 })
  ).toString("hex");
}
export async function credentials(req, p) {
  const salt = randomBytes(16).toString("hex"),
    passwordHash = await digest(p, salt);
  return { salt, passwordHash, loginIP: address(req, passwordHash) };
}
export async function verify(p, owner) {
  const hash = await digest(p, owner?.salt || "missing");
  return (
    !!owner?.passwordHash &&
    timingSafeEqual(Buffer.from(hash), Buffer.from(owner.passwordHash))
  );
}
export async function limited(db, req, scope, max) {
  const c = db.collection("accessLimits"),
    t = Date.now();
  await c.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  const row = await c.findOneAndUpdate(
    { _id: hashToken(scope + ":" + ip(req) + ":" + Math.floor(t / 600000)) },
    { $inc: { n: 1 }, $setOnInsert: { expiresAt: new Date(t + 1200000) } },
    { upsert: true, returnDocument: "after", includeResultMetadata: false },
  );
  return row.n > max;
}
