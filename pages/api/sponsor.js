import client from "../../lib/mongodb";
import { publicUser } from "../../lib/publicUser";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(405).end();
  const { username, amount } = req.body || {};
  if (typeof username !== "string" || !/^[a-z0-9_-]{3,24}$/.test(username))
    return res.status(400).end();
  try {
    const db = (await client).db(process.env.DB_NAME);
    const profile = await db
      .collection("users")
      .findOne(publicUser(username), {
        projection: { name: 1, sponsorAmount: 1 },
      });
    if (!profile?.sponsorAmount || profile.sponsorAmount !== amount)
      return res.status(409).end();
    const owner = await db
      .collection("profileOwners")
      .findOne({ _id: profile._id }, { projection: { sponsor: 1 } });
    const pay = owner?.sponsor;
    if (
      !pay?.id ||
      pay.amount !== amount ||
      !Number.isInteger(amount) ||
      amount < 10 ||
      amount > 1000
    )
      return res.status(404).end();
    const query = new URLSearchParams({
      pa: pay.id,
      pn: profile.name,
      am: amount.toFixed(2),
      cu: "INR",
      tn: "Creator support",
    });
    res.json({ url: "upi://pay?" + query.toString().replace(/\+/g, "%20") });
  } catch {
    return res.status(503).end();
  }
}
