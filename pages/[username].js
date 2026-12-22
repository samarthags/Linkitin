import Head from "next/head";
import { useEffect, useState } from "react";
import clientPromise from "../lib/mongodb";
import ItinScoreBadge from "../components/ItinScoreBadge";

// key: [icon, color, url prefix, label]
const PLAT = {
  email: ["fas fa-envelope", "#EA4335", "mailto:", "Email"],
  whatsapp: ["fab fa-whatsapp", "#1FAF54", "https://wa.me/", "WhatsApp"],
  instagram: ["fab fa-instagram", "#E4405F", "https://instagram.com/", "Instagram"],
  facebook: ["fab fa-facebook-f", "#1877F2", "https://facebook.com/", "Facebook"],
  github: ["fab fa-github", "#181717", "https://github.com/", "GitHub"],
  snapchat: ["fab fa-snapchat", "#B89B00", "https://snapchat.com/add/", "Snapchat"],
  youtube: ["fab fa-youtube", "#FF0000", "https://youtube.com/", "YouTube"],
  twitter: ["fab fa-x-twitter", "#111111", "https://twitter.com/", "Twitter"],
  linkedin: ["fab fa-linkedin-in", "#0A66C2", "https://linkedin.com/in/", "LinkedIn"],
  tiktok: ["fab fa-tiktok", "#111111", "https://tiktok.com/@", "TikTok"],
  discord: ["fab fa-discord", "#5865F2", "https://discord.com/users/", "Discord"],
  telegram: ["fab fa-telegram", "#1E96C8", "https://t.me/", "Telegram"],
  twitch: ["fab fa-twitch", "#9146FF", "https://twitch.tv/", "Twitch"],
  spotify: ["fab fa-spotify", "#169C46", "https://open.spotify.com/user/", "Spotify"],
  pinterest: ["fab fa-pinterest", "#E60023", "https://pinterest.com/", "Pinterest"],
  reddit: ["fab fa-reddit-alien", "#FF4500", "https://reddit.com/user/", "Reddit"],
  medium: ["fab fa-medium", "#111111", "https://medium.com/@", "Medium"],
  codepen: ["fab fa-codepen", "#111111", "https://codepen.io/", "CodePen"],
  behance: ["fab fa-behance", "#1769FF", "https://behance.net/", "Behance"],
  dribbble: ["fab fa-dribbble", "#ea4c89", "https://dribbble.com/", "Dribbble"],
  stackoverflow: ["fab fa-stack-overflow", "#F58025", "https://stackoverflow.com/users/", "Stack Overflow"],
};

const socialUrl = (key, v) => {
  const value = key === "whatsapp" ? v.replace(/\D/g, "") : v.trim().replace(/^@|^u\//, "");
  return PLAT[key][2] + value;
};
const safeUrl = (u = "") => (/^(https?:|mailto:|tel:)/i.test(u) ? u : "#");

function calcAge(dob) {
  if (!dob) return null;
  const t = new Date(), b = new Date(dob);
  let a = t.getFullYear() - b.getFullYear();
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--;
  return a > 0 ? a : null;
}

const track = (username, event) =>
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, event }),
  }).catch(() => {});

const CSS = `
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
body{background:#fff;color:#14151a;font-family:'Sora',sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;cursor:pointer}
:focus-visible{outline:2px solid #14151a;outline-offset:3px}
main{max-width:480px;margin:0 auto;padding:12px 16px 48px;text-align:center}
.photo{position:relative;height:52vh;min-height:300px;max-height:460px;border-radius:28px;overflow:hidden;background:#f1f2f4;display:grid;place-items:center;font-size:72px;font-weight:700}
.photo img{width:100%;height:100%;object-fit:cover;object-position:center top;animation:zoom 1.2s cubic-bezier(.2,.8,.2,1) both}
.share{position:absolute;top:14px;right:14px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 4px 14px rgba(0,0,0,.14);font-size:16px}
h1{font-size:34px;letter-spacing:-.03em;margin:20px 0 10px}
.pills{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
.pill{border:1px solid #e6e7eb;background:#fff;border-radius:99px;padding:6px 14px;font-size:12px;font-weight:600}
.bio{color:#5b5e69;font-size:15px;line-height:1.7;margin-top:16px}
.score{margin-top:20px;padding:16px;border:1px solid #e6e7eb;border-radius:20px;box-shadow:0 10px 30px -18px rgba(20,21,26,.3);display:flex;justify-content:center}
.socials{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:20px}
.soc{width:48px;height:48px;border-radius:50%;background:#f4f5f7;display:grid;place-items:center;font-size:19px}
.links{display:grid;gap:10px;margin-top:22px}
.link{display:flex;align-items:center;gap:14px;padding:10px 16px 10px 10px;border:1px solid #e6e7eb;border-radius:18px;background:#fff;text-align:left;font-size:14px;font-weight:600;width:100%}
.ic{width:48px;height:48px;border-radius:12px;background:#f4f5f7;display:grid;place-items:center;overflow:hidden;font-size:20px;flex-shrink:0}
.ic img{width:100%;height:100%;object-fit:cover}
.grow{flex:1;min-width:0}
.grow small{display:block;color:#7a7d88;font-weight:400;margin-top:2px}
.song{margin-top:10px}
iframe{border:0;border-radius:12px;margin-top:10px}
.open{display:inline-block;font-size:12px;margin-top:6px;text-decoration:underline}
.foot{display:inline-block;margin-top:36px;font-size:12px;color:#7a7d88;font-weight:600}
.soc,.link,.share,.pill{transition:transform .2s cubic-bezier(.34,1.56,.64,1),box-shadow .2s}
.soc:active,.link:active,.share:active,.pill:active{transform:scale(.95)}
@media(hover:hover){.soc:hover,.link:hover{transform:translateY(-3px);box-shadow:0 10px 24px -12px rgba(20,21,26,.3)}}
.up{animation:up .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes up{from{opacity:0;transform:translateY(16px)}}
@keyframes zoom{from{opacity:0;transform:scale(1.12)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const delay = (n) => ({ animationDelay: `${n * 70}ms` });

export default function ProfilePage({ user, pageUrl }) {
  const [playing, setPlaying] = useState(false);
  const [birthday, setBirthday] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user?.username) track(user.username, "view");
  }, [user?.username]);

  const name = user?.name || "Profile not found";
  const title = user ? `${user.name} (@${user.username}) | Linkitin` : "Not Found | Linkitin";
  const bio = user?.aboutme || user?.bio || "";
  const desc = bio.slice(0, 150) || `${name} on Linkitin`;
  const age = calcAge(user?.dob);
  const role = user?.interests?.role?.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  const socials = Object.entries(user?.socialProfiles || {}).filter(([k, v]) => PLAT[k] && v?.trim());

  const share = async () => {
    track(user.username, "share");
    try {
      if (navigator.share) return await navigator.share({ title, url: pageUrl });
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {}
  };

  const jsonLd = user && {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,
    mainEntity: {
      "@type": "Person",
      name: user.name,
      description: bio,
      image: user.avatar || undefined,
      jobTitle: role,
      sameAs: socials.filter(([k]) => k !== "email").map(([k, v]) => socialUrl(k, v)),
    },
  };

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <meta name="theme-color" content="#ffffff" />
        <meta name="robots" content={user ? "index, follow" : "noindex"} />
        <link rel="canonical" href={pageUrl} />
        <link rel="icon" href="/icon.png" />
        <meta property="og:type" content="profile" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={pageUrl} />
        {user?.avatar && <meta property="og:image" content={user.avatar} />}
        <meta name="twitter:card" content="summary_large_image" />
        {jsonLd && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        )}
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&display=swap" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      {!user ? (
        <main>
          <h1>Profile not found</h1>
          <p className="bio">This username doesn't exist yet.</p>
          <a className="foot" href="/create">Create your profile</a>
        </main>
      ) : (
        <main>
          <div className="photo">
            {user.avatar ? <img src={user.avatar} alt={name} /> : name.charAt(0)}
            <button className="share" onClick={share} aria-label="Share">
              <i className={copied ? "fas fa-check" : "fas fa-share-nodes"} />
            </button>
          </div>

          <h1 className="up" style={delay(1)}>{name}</h1>
          <div className="pills up" style={delay(2)}>
            {age && (
              <button className="pill" onClick={() => setBirthday(!birthday)}>
                {birthday
                  ? new Date(user.dob + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                  : `${age} y/o`}
              </button>
            )}
            {role && <span className="pill">{role}</span>}
          </div>
          {bio && <p className="bio up" style={delay(3)}>{bio}</p>}

          <div className="score up" style={delay(4)}>
            <ItinScoreBadge username={user.username} />
          </div>

          <div className="socials up" style={delay(5)}>
            {socials.map(([k, v]) => (
              <a key={k} className="soc" href={socialUrl(k, v)} target="_blank" rel="noopener noreferrer" aria-label={PLAT[k][3]} style={{ color: PLAT[k][1] }}>
                <i className={PLAT[k][0]} />
              </a>
            ))}
          </div>

          <div className="links">
            {(user.links || []).map((l, i) => (
              <a key={l.id || i} className="link up" style={delay(6 + i)} href={safeUrl(l.url)} target="_blank" rel="noopener noreferrer" onClick={() => track(user.username, "link_click")}>
                <span className="ic">
                  {/^(https:|data:)/.test(l.icon || "") ? <img src={l.icon} alt="" /> : <i className={/^fa[sb] /.test(l.icon || "") ? l.icon : "fas fa-link"} />}
                </span>
                <span className="grow">{l.title}</span>
                <i className="fas fa-arrow-up-right-from-square" />
              </a>
            ))}
          </div>

          {user.favSongTrackId && (
            <div className="song">
              <button
                className="link"
                aria-expanded={playing}
                onClick={() => {
                  if (!playing) track(user.username, "spotify_play");
                  setPlaying(!playing);
                }}
              >
                <span className="ic"><i className="fas fa-music" /></span>
                <span className="grow">
                  {user.favSong || "My favourite song"}
                  <small>{user.favArtist}</small>
                </span>
                <i className={playing ? "fas fa-chevron-up" : "fas fa-play"} />
              </button>
              {playing && (
                <div className="up">
                  <iframe
                    src={`https://open.spotify.com/embed/track/${user.favSongTrackId}`}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    title={user.favSong || "Favourite song"}
                  />
                  <a className="open" href={`https://open.spotify.com/track/${user.favSongTrackId}`} target="_blank" rel="noopener noreferrer">Open in Spotify</a>
                </div>
              )}
            </div>
          )}

          <a href="/" className="foot">Create your own profile, it's free</a>
        </main>
      )}
    </>
  );
}

// Move an old base64 image to Cloudinary. On failure, keep the original.
async function migrate(value, folder) {
  if (!value?.startsWith("data:image/")) return value || "";
  try {
    const { createHash } = await import("crypto");
    const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
    const timestamp = String(Math.floor(Date.now() / 1000));
    const form = new FormData();
    form.append("file", value);
    form.append("folder", folder);
    form.append("timestamp", timestamp);
    form.append("api_key", key);
    form.append("signature", createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex"));
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
    const json = await res.json();
    return json.secure_url || value;
  } catch (e) {
    console.error("[cloudinary]", e.message);
    return value;
  }
}

export async function getServerSideProps({ params, req }) {
  const username = params.username.toLowerCase();
  const host = req.headers.host || "linkitin.site";
  const pageUrl = `${host.startsWith("localhost") ? "http" : "https"}://${host}/${username}`;
  try {
    const db = (await clientPromise).db(process.env.DB_NAME);
    const raw = await db.collection("users").findOne({ username }, { projection: { _id: 0 } });
    if (!raw) return { props: { user: null, pageUrl } };

    const avatar = await migrate(raw.avatar, "linkitin/avatars");
    const links = await Promise.all(
      (raw.links || []).map(async (l) =>
        l.icon?.startsWith("data:image/") ? { ...l, icon: await migrate(l.icon, "linkitin/link-icons") } : l
      )
    );
    const changed = avatar !== (raw.avatar || "") || links.some((l, i) => l.icon !== raw.links[i].icon);
    if (changed) await db.collection("users").updateOne({ username }, { $set: { avatar, links, updatedAt: new Date() } });

    const fields = ["username", "name", "dob", "bio", "aboutme", "socialProfiles", "interests", "favSong", "favArtist", "favSongTrackId"];
    const user = { avatar, links };
    fields.forEach((f) => { if (raw[f] !== undefined) user[f] = raw[f]; });
    return { props: { pageUrl, user: JSON.parse(JSON.stringify(user)) } };
  } catch (e) {
    console.error("[username page]", e);
    return { props: { user: null, pageUrl } };
  }
}
