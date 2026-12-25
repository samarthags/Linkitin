import Head from "next/head";
import { useEffect, useState } from "react";

const DESC = "One link for your photo, bio, badge, social links and favourite song. Free, with no sign-up form.";

// [background, text, heading, description, sample rows]
const FEATURES = [
  ["#d9f36b", "#17331f", "Your whole self on one page", "Photo, name, badge and bio. AI can write your bio from one line.",
    [["fas fa-camera", "Profile photo"], ["fas fa-star", "Your badge"], ["fas fa-wand-magic-sparkles", "AI-written bio"]]],
  ["#3b2bb5", "#ffffff", "Every link, one address", "Put your socials, portfolio, videos and projects together.",
    [["fab fa-instagram", "Instagram"], ["fab fa-youtube", "YouTube"], ["fas fa-globe", "Portfolio"]]],
  ["#ffc4e1", "#4a1033", "Play your favourite song", "Add a Spotify song that visitors can play on your page.",
    [["fas fa-music", "Favourite song"], ["fas fa-play", "Tap to play"]]],
  ["#5a1a12", "#ffe3b0", "Share it anywhere", "Send your link to any app, or let people scan your QR code.",
    [["fas fa-link", "Copy link"], ["fas fa-qrcode", "QR code"], ["fas fa-share-nodes", "Share"]]],
  ["#f1f0ea", "#111111", "See what people open", "Track your views, link clicks, song plays, shares and Itin score.",
    [["fas fa-eye", "Profile views"], ["fas fa-arrow-pointer", "Link clicks"], ["fas fa-chart-line", "Itin score"]]],
];
const FAQS = [
  ["Is Linkitin free?", "Yes, it is free."],
  ["Do I need an account?", "No. Editing access is saved in the browser you used to create your page, so clearing browser data removes it."],
  ["Who can see my analytics?", "Only the owner, on the device that holds the editing access."],
  ["Who built Linkitin?", "Linkitin is an independent project by Samartha GS."],
];

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font:400 17px/1.6 'Sora',sans-serif;background:#fff;color:#111}
a{color:inherit;text-decoration:none}
button,input{font:inherit;color:inherit}
nav{position:fixed;z-index:10;top:12px;left:12px;right:12px;max-width:1100px;margin:auto;display:flex;justify-content:space-between;align-items:center;padding:8px 8px 8px 22px;background:#fff;border-radius:99px;box-shadow:0 6px 24px rgba(0,0,0,.12)}
nav b{font-size:20px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 24px;border:0;border-radius:99px;background:#111;color:#fff;font-size:15px;font-weight:600;cursor:pointer}
.screen{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:24px;padding:96px 20px 48px}
.hero{background:#2a1c8f;color:#fff}
h1{font-size:clamp(56px,15vw,180px);font-weight:800;letter-spacing:-.05em;line-height:1}
h2{font-size:clamp(34px,6vw,68px);font-weight:800;letter-spacing:-.03em;line-height:1.08;max-width:850px}
.lead{max-width:560px;font-size:clamp(17px,2.4vw,22px)}
.claim{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;width:100%;max-width:560px}
.claim label{flex:1;min-width:240px;display:flex;align-items:center;padding:0 20px;background:#fff;color:#555;border-radius:99px}
.claim input{flex:1;min-width:0;height:56px;border:0;outline:0;background:none;color:#111;font-weight:600}
.claim label:focus-within{outline:3px solid #d9f36b}
.claim .btn{min-height:56px;background:#d9f36b;color:#17331f}
.cards{display:grid;gap:12px;width:100%;max-width:400px}
.card{display:flex;align-items:center;gap:14px;padding:18px 20px;background:#fff;color:#111;border-radius:99px;font-weight:600;text-align:left;box-shadow:0 14px 30px -18px rgba(0,0,0,.4)}
.card i{width:24px;text-align:center}
.faq{width:100%;max-width:640px;text-align:left}
details{background:#f4f4f6;border-radius:20px;padding:0 22px;margin-bottom:10px}
summary{cursor:pointer;padding:18px 0;font-weight:600}
details p{padding-bottom:18px}
footer{padding:28px 20px;text-align:center;font-size:13px}
:focus-visible{outline:3px solid #7c3aed;outline-offset:3px}
@media(min-width:900px){
.feature{flex-direction:row;gap:80px;text-align:left}
.feature>div:first-child{max-width:520px}
.feature h2{margin-bottom:20px}
.feature:nth-of-type(odd){flex-direction:row-reverse}
}
@supports(animation-timeline:view()){.cards{animation:rise both;animation-timeline:view();animation-range:entry 10% cover 35%}}
@keyframes rise{from{opacity:0;transform:translateY(60px)}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{animation:none!important}}
`;

function Claim() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("Free. No sign-up form.");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name) return (window.location.href = "/create");
    if (name.length < 3) return setMsg("Use at least 3 characters.");
    setBusy(true);
    try {
      const r = await fetch(`/api/check-username?username=${encodeURIComponent(name)}`);
      if (r.ok && !(await r.json()).available) {
        setBusy(false);
        return setMsg("That username is taken. Try another.");
      }
    } catch (_) {}
    window.location.href = `/create?username=${encodeURIComponent(name)}`;
  };

  return (
    <>
      <form className="claim" onSubmit={submit}>
        <label>
          linkitin.site/
          <input value={name} aria-label="Username" placeholder="yourname" maxLength={24} autoCapitalize="none" autoComplete="off" spellCheck="false"
            onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))} />
        </label>
        <button className="btn" disabled={busy}>{busy ? "Checking…" : "Claim my link"}</button>
      </form>
      <p role="status">{msg}</p>
    </>
  );
}

export default function Home() {
  const [me, setMe] = useState(null);
  useEffect(() => {
    try { setMe(JSON.parse(localStorage.getItem("mws_v6"))); } catch (_) {}
  }, []);

  return (
    <>
      <Head>
        <title>Linkitin | Everything you are, on one page</title>
        <meta name="description" content={DESC} />
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <link rel="canonical" href="https://linkitin.site" />
        <link rel="icon" href="/icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta property="og:title" content="Linkitin" />
        <meta property="og:description" content={DESC} />
        <meta property="og:image" content="https://linkitin.site/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;800&display=swap" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <nav>
        <b>Linkitin</b>
        <a className="btn" href={me?.username ? `/${me.username}` : "/create"}>
          {me?.username ? "My page" : "Get started"}
        </a>
      </nav>

      <main>
        <section className="screen hero">
          <h1>Linkitin</h1>
          <p className="lead">Welcome. Everything you are and everything you make, in one link.</p>
          <Claim />
          <a href="#features">See the features <i className="fas fa-chevron-down" /></a>
        </section>

        <div id="features">
          {FEATURES.map(([bg, color, title, text, rows]) => (
            <section key={title} className="screen feature" style={{ background: bg, color }}>
              <div>
                <h2>{title}</h2>
                <p className="lead">{text}</p>
              </div>
              <div className="cards">
                {rows.map(([icon, label]) => (
                  <div className="card" key={label}><i className={icon} />{label}</div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="screen">
          <h2>Questions? Answered</h2>
          <div className="faq">
            {FAQS.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>

        <section className="screen hero">
          <h2>Claim your Linkitin today</h2>
          <Claim />
        </section>
      </main>

      <footer>
        © {new Date().getFullYear()} Linkitin. <a href="https://samarthags.in" target="_blank" rel="noopener noreferrer">Built by Samartha GS</a>
      </footer>
    </>
  );
}
