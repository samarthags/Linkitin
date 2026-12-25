import Head from "next/head";
import { useEffect, useState } from "react";

const SITE = "https://linkitin.site";
const TITLE = "Linkitin | A personal website and link in bio page";
const DESC = "One link for your photo, bio, badge, social links and favourite song. See your views and clicks. Free, with no sign-up form.";

const SOCIALS = [
  ["fab fa-instagram", "#E4405F", "Instagram"],
  ["fab fa-whatsapp", "#1FAF54", "WhatsApp"],
  ["fab fa-github", "#181717", "GitHub"],
  ["fab fa-youtube", "#FF0000", "YouTube"],
  ["fab fa-linkedin-in", "#0A66C2", "LinkedIn"],
  ["fab fa-spotify", "#169C46", "Spotify"],
];
const CARDS = [
  ["#claim", "fas fa-at", "Claim your username"],
  ["#claim", "fas fa-image", "Add your photo, bio and links"],
  ["#claim", "fas fa-chart-simple", "See views, clicks and shares"],
];
const FAQS = [
  ["Is Linkitin free?", "Yes, it is free."],
  ["Do I need an account?", "No. Editing access is saved in the browser you used to create your page, so clearing browser data removes it."],
  ["Who can edit my page or see its analytics?", "Editing and analytics are for the owner, on the device that holds the editing access. Visitors see your public page."],
  ["Who built Linkitin?", "Linkitin is an independent project by Samartha GS."],
];

const CSS = `
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
html{scroll-behavior:smooth}
body{background:#fff;color:#111;font-family:'Sora',sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}
button,input{font:inherit;color:inherit}
button{cursor:pointer}
main{padding-bottom:56px;text-align:center}
main>*:not(.photo){max-width:520px;margin-left:auto;margin-right:auto;padding-left:16px;padding-right:16px}
.photo{position:relative;height:42vh;min-height:280px;max-height:400px;background:#f2f2f2;display:grid;place-items:center;font-size:96px;font-weight:700}
.photo::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(transparent 62%,rgba(255,255,255,.55) 80%,#fff)}
.share,.mine{position:absolute;top:16px;z-index:5;height:46px;border-radius:13px;border:1px solid #e5e5e5;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.1)}
.share{right:16px;width:46px;font-size:17px}
.mine{left:16px;padding:0 16px;font-size:13px;font-weight:600}
h1{position:relative;margin-top:-44px;font-size:clamp(30px,8vw,46px);letter-spacing:-.02em;line-height:1.1;margin-bottom:12px}
h2{font-size:18px;margin:36px 0 4px}
.pills{display:flex;justify-content:center;flex-wrap:wrap;gap:8px}
.pill{display:inline-flex;align-items:center;gap:6px;border:1px solid #e3e3e3;background:#fff;border-radius:99px;padding:5px 12px;font-size:12px;font-weight:600;color:#555}
.role{border:1.5px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(110deg,#7c3aed,#ec4899,#f59e0b,#7c3aed) border-box;background-size:100% 100%,300% 100%;color:#111;font-weight:700;animation:flow 5s linear infinite}
@keyframes flow{to{background-position:0 0,300% 0}}
.bio{color:#555;font-size:15px;line-height:1.7;margin-top:18px}
.claim{margin-top:20px;scroll-margin-top:16px}
.field{display:flex;align-items:center;border:1px solid #e8e8e8;border-radius:16px;padding:0 14px;box-shadow:0 2px 8px rgba(0,0,0,.05);font-size:14px}
.field:focus-within{border-color:#7c3aed}
.field input{flex:1;min-width:0;height:54px;border:0;outline:0;background:none;font-weight:600;font-size:16px}
.primary{width:100%;height:50px;margin-top:10px;border:0;border-radius:16px;background:#111;color:#fff;font-weight:600}
.primary:disabled{opacity:.4;cursor:not-allowed}
.note{font-size:12px;color:#777;margin-top:8px}
.socials{display:flex;justify-content:center;flex-wrap:wrap;gap:9px;margin-top:20px}
.soc{width:46px;height:46px;border-radius:13px;border:1px solid #e8e8e8;display:grid;place-items:center;font-size:17px}
.links{display:grid;gap:10px;margin-top:20px}
.link{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border:1px solid #e8e8e8;border-radius:16px;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.05);text-align:left;font-size:14px;font-weight:600;transition:transform .2s,box-shadow .3s}
.link:hover{transform:translateY(-2px);box-shadow:0 14px 28px -16px rgba(0,0,0,.3)}
.link:active{transform:scale(.97)}
.ic{width:50px;height:50px;border-radius:10px;border:1px solid #e8e8e8;background:#f6f6f6;display:grid;place-items:center;font-size:20px;flex-shrink:0}
.grow{flex:1;min-width:0}
.grow small{display:block;color:#888;font-weight:400;font-size:11.5px;overflow-wrap:anywhere}
details{border-bottom:1px solid #eee;text-align:left;font-size:14px}
summary{cursor:pointer;padding:16px 0;font-weight:600}
details p{color:#555;line-height:1.7;padding-bottom:16px}
.foot{display:block;margin-top:28px;font-size:12px;color:#999;font-weight:600}
.back{position:fixed;inset:0;z-index:20;background:rgba(0,0,0,.4);backdrop-filter:blur(6px);display:flex;align-items:flex-end;justify-content:center}
.sheet{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:#fff;border-radius:24px 24px 0 0;padding:16px 12px calc(28px + env(safe-area-inset-bottom));animation:slide .35s cubic-bezier(.32,1.25,.6,1) both}
@keyframes slide{from{transform:translateY(100%)}}
.head{display:flex;align-items:center;text-align:left;padding:0 8px 14px;border-bottom:1px solid #eee}
.x{width:34px;height:34px;border-radius:50%;border:1px solid #e5e5e5;background:#f6f6f6;font-size:18px}
.grid{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:14px}
.grid>*{width:72px;display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:none;font-size:10.5px;font-weight:600;color:#666}
.grid i{width:52px;height:52px;border-radius:14px;background:#f5f5f7;display:grid;place-items:center;font-size:22px}
:focus-visible{outline:2px solid #7c3aed;outline-offset:3px}
@media(min-width:700px){
body{background:#f4f4f6}
main{max-width:600px;margin:32px auto;position:relative;background:#fff;border-radius:32px;overflow:hidden;box-shadow:0 30px 80px -40px rgba(0,0,0,.3)}
.back{align-items:center;padding:24px}
.sheet{border-radius:24px}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;

function Claim() {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (!name) return setStatus("idle");
    if (name.length < 3) return setStatus("short");
    setStatus("checking");
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/check-username?username=${encodeURIComponent(name)}`, { signal: ctl.signal });
        if (!r.ok) throw new Error();
        const d = await r.json();
        setStatus(d.available ? "available" : "taken");
      } catch (e) {
        if (e.name !== "AbortError") setStatus("error");
      }
    }, 450);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [name]);

  const blocked = ["short", "checking", "taken"].includes(status);
  const note = {
    idle: "Free. No sign-up form.",
    short: "Use at least 3 characters.",
    checking: "Checking availability…",
    available: `linkitin.site/${name} is yours to claim.`,
    taken: "That username is taken. Try another.",
    error: "We couldn’t check that name. You can still continue.",
  }[status];

  return (
    <form
      id="claim"
      className="claim"
      onSubmit={(e) => {
        e.preventDefault();
        if (!blocked) window.location.href = name ? `/create?username=${encodeURIComponent(name)}` : "/create";
      }}
    >
      <label className="field">
        linkitin.site/
        <input value={name} placeholder="yourname" maxLength={24} autoCapitalize="none" autoComplete="off" spellCheck="false"
          onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))} />
      </label>
      <button className="primary" disabled={blocked}>Create your page</button>
      <p className="note" role="status">{note}</p>
    </form>
  );
}

export default function Home() {
  const [me, setMe] = useState(null);
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [birthday, setBirthday] = useState(false);
  const [song, setSong] = useState(false);

  useEffect(() => {
    try { setMe(JSON.parse(localStorage.getItem("mws_v6"))); } catch (_) {}
  }, []);

  const openShare = (url) => { setCopied(false); setShareUrl(url); };
  const copy = () =>
    navigator.clipboard?.writeText(shareUrl).then(() => setCopied(true)).catch(() => {});
  const u = encodeURIComponent(shareUrl);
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <meta name="theme-color" content="#ffffff" />
        <link rel="canonical" href={SITE} />
        <link rel="icon" href="/icon.png" />
        <link rel="apple-touch-icon" href="/icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={SITE} />
        <meta property="og:image" content={`${SITE}/og-image.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&display=swap" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <main>
        <div className="photo">
          L
          {me?.username && (
            <button type="button" className="mine" onClick={() => openShare(`${SITE}/${me.username}`)}>My page</button>
          )}
          <button type="button" className="share" aria-label="Share" onClick={() => openShare(SITE)}>
            <i className="fas fa-share-nodes" />
          </button>
        </div>

        <h1>Your world deserves more than one link.</h1>
        <div className="pills">
          <button type="button" className="pill" onClick={() => setBirthday(!birthday)}>
            <i className="fas fa-user" /> {birthday ? "Your birthday" : "Your age"}
          </button>
          <span className="pill role"><i className="fas fa-star" /> Your badge</span>
          <span className="pill"><i className="fas fa-chart-line" /> Itin score</span>
        </div>
        <p className="bio">One page for your photo, bio, social links and favourite song.</p>

        <Claim />

        <div className="socials" aria-label="Social profiles you can add">
          {SOCIALS.map(([icon, color, label]) => (
            <span key={label} className="soc" style={{ color }} title={label}><i className={icon} /></span>
          ))}
        </div>

        <div className="links">
          {CARDS.map(([href, icon, label]) => (
            <a key={label} className="link" href={href}>
              <span className="ic"><i className={icon} /></span>
              <span className="grow">{label}</span>
              <i className="fas fa-arrow-up-right-from-square" />
            </a>
          ))}
          <button type="button" className="link" aria-expanded={song} onClick={() => setSong(!song)}>
            <span className="ic"><i className="fas fa-music" /></span>
            <span className="grow">
              Your favourite song
              <small>{song ? "Your Spotify player opens here on your page." : "Visitors can play it"}</small>
            </span>
            <i className={song ? "fas fa-chevron-up" : "fas fa-play"} />
          </button>
        </div>

        <section>
          <h2>Questions</h2>
          {FAQS.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </section>

        <a className="foot" href="https://samarthags.in" target="_blank" rel="noopener noreferrer">Built by Samartha GS</a>
      </main>

      {shareUrl && (
        <div className="back" onClick={() => setShareUrl("")} onKeyDown={(e) => e.key === "Escape" && setShareUrl("")}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Share" onClick={(e) => e.stopPropagation()}>
            <div className="head">
              <div className="grow"><b>Share</b><small>{shareUrl}</small></div>
              <button type="button" className="x" autoFocus onClick={() => setShareUrl("")} aria-label="Close">×</button>
            </div>
            {shareUrl !== SITE && (
              <div className="links">
                <a className="link" href={`/${me.username}`}>View my page</a>
                <a className="link" href="/create">Edit and analytics</a>
              </div>
            )}
            <div className="grid">
              <button type="button" onClick={copy}>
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
    </>
  );
}
