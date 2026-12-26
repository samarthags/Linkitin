export default function handler(req, res) {
  res.status(410).json({ error: "Use the profile editor to save changes." });
}
