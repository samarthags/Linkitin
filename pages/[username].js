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
body{background:#fff;color:#111;font-family:'Sora',sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;cursor:pointer}
main{padding-bottom:56px;text-align:center}
main>*:not(.photo){max-width:520px;margin-left:auto;margin-right:auto;padding-left:16px;padding-right:16px}
.photo{position:relative;height:58vh;min-height:300px;max-height:500px;overflow:hidden;background:#f2f2f2;display:grid;place-items:center;font-size:56px;font-weight:700}
.photo img{width:100%;height:100%;object-fit:cover;object-position:center top;animation:fade .7s both}
.photo::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(transparent 62%,rgba(255,255,255,.55) 80%,rgba(255,255,255,.92) 92%,#fff)}
.share{position:fixed;top:16px;right:16px;z-index:5;width:46px;height:46px;border-radius:13px;border:1px solid #e5e5e5;background:#fff;font-size:17px;box-shadow:0 4px 14px rgba(0,0,0,.1)}
h1{position:relative;margin-top:-44px;font-size:clamp(32px,9vw,52px);letter-spacing:-.02em;line-height:1.05;margin-bottom:10px}
.pills{position:relative;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px}
.pill{display:inline-flex;align-items:center;gap:6px;border:1px solid #e3e3e3;background:#fff;border-radius:99px;padding:5px 12px;font-size:12px;font-weight:600;color:#555}
.role{position:relative;overflow:hidden;border:1.5px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(110deg,#7c3aed,#ec4899,#f59e0b,#7c3aed) border-box;background-size:100% 100%,300% 100%;color:#111;font-weight:700;animation:flow 5s linear infinite}
.role i{background:linear-gradient(135deg,#7c3aed,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent}
.role::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(124,58,237,.14),transparent);animation:sweep 3.5s ease-in-out infinite}
@keyframes flow{to{background-position:0 0,300% 0}}
@keyframes sweep{60%,100%{left:130%}}
.bio{color:#555;font-size:15px;line-height:1.7;margin-top:18px}
.bio::after{content:"";display:block;width:40px;height:2px;background:#111;margin:14px auto 0;opacity:.5}
.socials{display:flex;justify-content:center;flex-wrap:wrap;gap:9px;margin-top:20px}
.soc{width:46px;height:46px;border-radius:13px;border:1px solid #e8e8e8;display:grid;place-items:center;font-size:17px}
.links{display:grid;gap:10px;margin-top:20px}
.link{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border:1px solid #e8e8e8;border-radius:16px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.05);text-align:left;font-size:14px;font-weight:600}
.ic{width:50px;height:50px;border-radius:10px;border:1px solid #e8e8e8;background:#f6f6f6;display:grid;place-items:center;overflow:hidden;font-size:22px;flex-shrink:0}
.ic img{width:100%;height:100%;object-fit:cover}
.grow{flex:1;min-width:0}
.grow small{display:block;color:#888;font-weight:400;font-size:11.5px}
.grow em{display:block;font-style:normal;font-size:9px;letter-spacing:.1em;color:#999}
.play{width:34px;height:34px;border-radius:50%;background:#f0f0f0;display:grid;place-items:center;font-size:12px}
.song{margin-top:20px}
iframe{border:0;border-radius:12px;margin-top:10px}
.open{display:inline-block;font-size:12px;text-decoration:underline}
.foot{display:block;margin-top:28px;font-size:12px;color:#999;font-weight:600}
.back{position:fixed;inset:0;z-index:20;background:rgba(0,0,0,.4);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center;animation:fade .25s both}
.sheet{width:100%;max-width:520px;background:#fff;border-radius:24px 24px 0 0;padding:12px 12px calc(36px + env(safe-area-inset-bottom));animation:slide .35s cubic-bezier(.32,1.25,.6,1) both}
@keyframes slide{from{transform:translateY(100%)}}
.handle{width:40px;height:4px;border-radius:2px;background:#ddd;margin:2px auto 14px}
.head{display:flex;align-items:center;text-align:left;padding:0 8px 14px;border-bottom:1px solid #eee}
.head small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x{width:34px;height:34px;border-radius:50%;border:1px solid #e5e5e5;background:#f6f6f6;font-size:18px}
.grid{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:14px}
.grid>*{width:72px;display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:none;font-size:10.5px;font-weight:600;color:#666;transition:transform .15s}
.grid>*:active{transform:scale(.92)}
.grid i{width:52px;height:52px;border-radius:14px;background:#f5f5f7;display:grid;place-items:center;font-size:22px}
.soc,.link,.pill,.share{transition:transform .35s cubic-bezier(.34,1.56,.64,1),box-shadow .3s,border-color .3s}
.share:active{transform:scale(.92)}
.link .fa-arrow-up-right-from-square{color:#999;transition:transform .3s}
:focus-visible{outline:2px solid #7c3aed;outline-offset:3px}
@media(hover:hover){
.soc:hover{transform:translateY(-4px);box-shadow:0 12px 24px -12px rgba(0,0,0,.3)}
.link:hover{transform:translateY(-2px);border-color:#ccc;box-shadow:0 14px 28px -16px rgba(0,0,0,.3)}
.link:hover .fa-arrow-up-right-from-square{transform:translate(2px,-2px)}
.share:hover{transform:scale(1.08)}
.grid>*:hover{transform:translateY(-3px)}
}
@media(max-width:360px){main>*:not(.photo){padding-left:12px;padding-right:12px}.pills{gap:6px}.soc{width:42px;height:42px}}
@media(min-width:700px){
body{background:#f4f4f6}
main{max-width:600px;margin:32px auto;background:#fff;border-radius:32px;overflow:hidden;box-shadow:0 30px 80px -40px rgba(0,0,0,.3)}
.photo{height:460px}
.share{position:absolute}
.back{align-items:center;padding:24px}
.sheet{border-radius:24px;padding-bottom:20px;animation-name:up}
.handle{visibility:hidden}
}
@media(orientation:landscape) and (max-height:500px){.photo{height:80vh;min-height:220px}.sheet{max-height:92vh;overflow:auto}}
.ld{position:fixed;inset:0;z-index:30;background:#fff;display:flex;align-items:center;justify-content:center;gap:8px;animation:out .3s .7s forwards}
.ld i{width:7px;height:7px;border-radius:50%;background:#111;animation:dot 1s infinite}
.ld i:nth-child(2){animation-delay:.15s}.ld i:nth-child(3){animation-delay:.3s}
.soc,.link,.pill{transition:transform .2s}
.soc:active,.link:active,.pill:active{transform:scale(.95)}
.up{animation:up .6s cubic-bezier(.16,1,.3,1) backwards}
@keyframes up{from{opacity:0;transform:translateY(24px)}}
@keyframes fade{from{opacity:0}}
@keyframes out{to{opacity:0;visibility:hidden}}
@keyframes dot{40%{opacity:.2;transform:translateY(-6px)}}
@media(prefers-reduced-motion:reduce){*,*::after{animation:none!important;transition:none!important}.ld{display:none!important}}
`;

const delay = (n) => ({ animationDelay: `${n * 70}ms` });

export default function ProfilePage({ user, pageUrl }) {
  const [playing, setPlaying] = useState(false);
  const [birthday, setBirthday] = useState(false);
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState(false);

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

  const copy = () =>
    navigator.clipboard?.writeText(pageUrl).then(() => setCopied(true)).catch(() => {});
  const u = encodeURIComponent(pageUrl || "");
  const shares = [
    ["WhatsApp", "fab fa-whatsapp", `https://wa.me/?text=${u}`, "#25D366"],
    ["Instagram", "fab fa-instagram", `https://www.instagram.com/?url=${u}`, "#E4405F"],
    ["Snapchat", "fab fa-snapchat", `https://www.snapchat.com/scan?attachmentUrl=${u}`, "#B89B00"],
    ["Telegram", "fab fa-telegram", `https://t.me/share/url?url=${u}`, "#26A5E4"],
    ["Twitter", "fab fa-x-twitter", `https://twitter.com/intent/tweet?url=${u}`, "#111"],
    ["Facebook", "fab fa-facebook-f", `https://facebook.com/sharer/sharer.php?u=${u}`, "#1877F2"],
    ["LinkedIn", "fab fa-linkedin-in", `https://linkedin.com/sharing/share-offsite/?url=${u}`, "#0A66C2"],
    ["Reddit", "fab fa-reddit-alien", `https://reddit.com/submit?url=${u}`, "#FF4500"],
    ["Email", "fas fa-envelope", `mailto:?body=${u}`, "#EA4335"],
    ["SMS", "fas fa-comment-sms", `sms:?body=${u}`, "#1DB954"],
  ];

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
          <div className="ld"><i /><i /><i /></div>
          <div className="photo">
            {user.avatar ? <img src={user.avatar} alt={name} /> : name.charAt(0)}
            <button className="share" onClick={() => { setShare(true); track(user.username, "share"); }} aria-label="Share">
              <i className="fas fa-share-nodes" />
            </button>
          </div>

          <h1 className="up" style={delay(1)}>{name}</h1>
          <div className="pills">
            {age && (
              <button className="pill" onClick={() => setBirthday(!birthday)}>
                {birthday
                  ? new Date(user.dob + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                  : <><i className="fas fa-user" /> {age} y/o</>}
              </button>
            )}
            {role && (
              <span className="pill role">
                <i className={/coder|developer|engineer/i.test(role) ? "fas fa-bolt-lightning" : "fas fa-star"} />
                <span>{role}</span>
              </span>
            )}
            <ItinScoreBadge username={user.username} />
          </div>
          {bio && <p className="bio up" style={delay(3)}>{bio}</p>}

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
                  <em>FAVOURITE ONE</em>
                  {user.favSong || "My favourite song"}
                  <small>{user.favArtist}</small>
                </span>
                <span className="play"><i className={playing ? "fas fa-chevron-up" : "fas fa-play"} /></span>
              </button>
              {playing && (
                <div className="up">
                  <iframe
                    src={`https://open.spotify.com/embed/track/${user.favSongTrackId}?utm_source=generator&autoplay=1`}
                    width="100%"
                    height="380"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    title={user.favSong || "Favourite song"}
                  />
                  <a className="open" href={`https://open.spotify.com/track/${user.favSongTrackId}`} target="_blank" rel="noopener noreferrer">Open in Spotify</a>
                </div>
              )}
            </div>
          )}

          <a href="/" className="foot">Create your own profile — it's free</a>

          {share && (
            <div className="back" onClick={() => setShare(false)}>
              <div className="sheet" role="dialog" aria-modal="true" aria-label="Share" onClick={(e) => e.stopPropagation()}>
                <div className="handle" />
                <div className="head">
                  <div className="grow"><b>Share</b><small>{pageUrl}</small></div>
                  <button className="x" onClick={() => setShare(false)} aria-label="Close">×</button>
                </div>
                <div className="grid">
                  <button onClick={copy}>
                    <i className={copied ? "fas fa-check" : "fas fa-copy"} style={{ color: "#7c5ce0" }} />
                    {copied ? "Copied!" : "Copy Link"}
                  </button>
                  {shares.map(([label, icon, href, color]) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                      <i className={icon} style={{ color }} />{label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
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
