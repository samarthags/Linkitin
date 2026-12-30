import clientPromise from "../../lib/mongodb";
import { owned, saveOwnerCookie } from "../../lib/ownership";
export default async function handler(req, res) {
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(405).end();
  const name = String(req.body?.username || "").toLowerCase();
  if (!/^[a-z0-9_-]{1,24}$/.test(name)) return res.status(400).end();
  try {
    const client = await clientPromise;
    const db = client.db(process.env.DB_NAME);
    const removed = await client.withSession((session) =>
      session.withTransaction(async () => {
        const user = await owned(db, req, name, { session });
        if (!user) return false;
        await db
          .collection("duos")
          .deleteMany({ $or: [{ userA: name }, { userB: name }] }, { session });
        await db
          .collection("profileOwners")
          .deleteOne({ _id: user._id }, { session });
        await db.collection("personaImages").deleteMany(
          {_id:{$in:[String(user._id),"draft:"+String(user._id)]}},{session});
        await db.collection("personaImages").deleteMany({target:user._id},{session});
        await db.collection("users").deleteOne({ _id: user._id }, { session });
        return true;
      }),
    );
    if (!removed)
      return res.status(403).json({ error: "Owner access required." });
    saveOwnerCookie(res, name, "");
    res.json({ success: true });
  } catch {
    res.status(503).json({ error: "Could not delete profile." });
  }
}
