import Head from "next/head";
import { useEffect, useState } from "react";

const DESC = "A personal page with your photo, bio, links and favourite song. Free, with no sign-up form.";
const WORDS = ["music", "work", "videos", "socials", "story"];
const SOCIALS = ["Instagram", "YouTube", "WhatsApp", "GitHub", "LinkedIn", "Spotify", "Telegram", "Discord", "Snapchat", "Twitch", "Pinterest", "Behance", "Dribbble", "Reddit"];

// Hand-drawn icons: every path is one stroke set on a 48x48 grid
const ICONS = {
  photo: "M6 15h9l3-5h12l3 5h9v24H6z M24 19a8 8 0 1 0 .1 0 M37 21h1",
  bio: "M8 40l3-11L32 8l8 8-21 21z M27 13l8 8 M38 30v10 M33 35h10",
  badge: "M24 5l5 6 8-1 1 8 6 5-5 6 1 8-8 2-4 7-7-4-7 4-4-7-8-2 1-8-5-6 6-5 1-8 8 1z M17 24l5 5 9-10",
  social: "M24 24m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M10 6a4 4 0 1 0 .1 0 M40 12a4 4 0 1 0 .1 0 M14 36a4 4 0 1 0 .1 0 M13 13l7 7 M37 17l-8 4 M17 37l4-8",
  link: "M20 28l8-8 M18 19l-6 6a8.5 8.5 0 0 0 12 12l5-5 M30 29l6-6a8.5 8.5 0 0 0-12-12l-5 5",
  song: "M18 35V11l22-5v24 M12 30a6 5 0 1 0 .1 0 M34 25a6 5 0 1 0 .1 0 M18 18l22-5",
  share: "M42 6L5 21l15 7 7 15z M20 28L42 6",
  qr: "M6 6h14v14H6z M28 6h14v14H28z M6 28h14v14H6z M28 28h6v6h-6z M40 28v6 M28 41h6 M40 40h2v2",
  stats: "M6 6v36h36 M14 34V24 M23 34V14 M32 34V20 M41 34V9",
  draft: "M11 5h19l9 9v29H11z M30 5v9h9 M17 25l5 5 10-10",
};

// [icon, colour, title, text]
const FEATURES = [
  ["photo", "#ffd166", "Profile photo", "Add your picture. It’s resized for you, so it loads fast."],
  ["bio", "#ff9b85", "AI bio", "Write one line about yourself and get a bio you can edit."],
  ["badge", "#7fe0c3", "Your badge", "Student, developer, artist, pilot and many more."],
  ["social", "#a9c1ff", "Your socials", "Only the accounts you fill in appear on your page."],
  ["link", "#f7b2e0", "Unlimited ideas, one place", "Add projects, shops, videos or blogs, with your own images."],
  ["song", "#c9f27b", "Favourite song", "Search Spotify and let visitors play your track."],
  ["share", "#ffb65c", "Quick sharing", "Copy your link or send it to any app on your phone."],
  ["qr", "#d6c2ff", "QR code", "Show it on your screen and friends can scan it."],
  ["stats", "#8fdcff", "Your numbers", "See views, link clicks, song plays, shares and Itin score."],
  ["draft", "#ffe29a", "Saved drafts", "Leave halfway and carry on later on the same device."],
];
const FAQS = [
  ["Is Linkitin free?", "Yes, it is free."],
  ["Do I need an account?", "No. Editing access is saved in the browser you used to create your page, so clearing browser data removes it."],
  ["Who can see my analytics?", "Only you, on the device that holds the editing access."],
  ["Who built Linkitin?", "Linkitin is an independent project by Samartha GS."],
];

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font:400 17px/1.6 'Figtree',sans-serif;background:#151a45;color:#fff;overflow-x:hidden}
a{color:inherit}button,input{font:inherit;color:inherit}
h1,h2,h3{font-family:'Bricolage Grotesque',sans-serif;line-height:1.05;letter-spacing:-.025em}
h1{font-size:clamp(48px,10vw,112px);font-weight:800}
h2{font-size:clamp(32px,5vw,56px);margin-bottom:36px}
h3{font-size:22px;margin:16px 0 6px}
.bg{position:fixed;inset:0;z-index:-1;overflow:hidden;background:radial-gradient(#ffffff22 1.2px,transparent 1.5px) 0 0/28px 28px}
.bg i{position:absolute;width:55vmax;height:55vmax;border-radius:50%;filter:blur(70px);opacity:.55;animation:drift 18s ease-in-out infinite alternate}
.bg i:nth-child(1){background:#3b5bff;top:-20%;left:-15%}
.bg i:nth-child(2){background:#d9468f;top:30%;right:-25%;animation-duration:23s;animation-delay:-8s}
.bg i:nth-child(3){background:#0f9d8a;bottom:-25%;left:10%;animation-duration:27s;animation-delay:-4s}
.wrap{max-width:1100px;margin:auto;padding:0 20px}
.hero{min-height:100svh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:24px;padding:48px 20px}
.line{display:block}
.line span{display:inline-block;animation:drop .8s cubic-bezier(.2,.8,.2,1.2) both}
.word{color:#ffd166}
.lead{max-width:520px;font-size:20px}
.claim{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:100%;max-width:560px}
.claim label{flex:1;min-width:240px;display:flex;align-items:center;padding-left:18px;background:#fff;color:#5b6585;border-radius:14px}
.claim input{flex:1;min-width:0;height:56px;border:0;outline:0;background:none;color:#151a45;font-weight:700}
.claim label:focus-within{box-shadow:0 0 0 4px #ffd166}
.btn{min-height:56px;padding:0 26px;border:0;border-radius:14px;background:#ffd166;color:#151a45;font-weight:700;cursor:pointer;transition:transform .2s}
.btn:hover{transform:translateY(-3px) rotate(-1deg)}
.note{width:100%}
.strip{overflow:hidden;background:#fff;color:#151a45;transform:rotate(-2deg) scale(1.03);padding:14px 0}
.strip div{display:flex;width:max-content;animation:run 30s linear infinite}
.strip span{font:800 24px 'Bricolage Grotesque',sans-serif;padding:0 26px}
section.wrap{padding-top:96px}
.grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))}
.tile{padding:24px;border-radius:22px;background:#ffffff14;border:1px solid #ffffff2e;backdrop-filter:blur(10px);transition:transform .25s,background .25s}
.tile:hover{transform:translateY(-6px);background:#ffffff24}
.icon{width:68px;height:68px;border-radius:20px;display:grid;place-items:center;color:#151a45}
.icon svg{width:44px;height:44px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.icon path{stroke-dasharray:1;animation:draw 4s ease-in-out infinite}
.tile:hover .icon{animation:wiggle .5s}
.steps{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));list-style-position:inside}
.steps li{border-top:3px solid #ffd166;padding-top:14px;font:800 24px 'Bricolage Grotesque',sans-serif}
.steps p{font:400 17px/1.6 'Figtree',sans-serif;margin-top:6px}
details{border-top:1px solid #ffffff44}
summary{cursor:pointer;padding:20px 0;font-weight:700}
details p{padding-bottom:20px;animation:drop .3s both}
.end{text-align:center;padding:110px 20px 70px}
footer{padding:28px 20px;text-align:center;font-size:14px}
:focus-visible{outline:3px solid #ff9b85;outline-offset:3px}
@supports(animation-timeline:view()){.tile,.steps li{animation:pop both;animation-timeline:view();animation-range:entry 0% entry 90%}}
@keyframes drift{to{transform:translate(18vw,14vh) scale(1.25)}}
@keyframes drop{from{opacity:0;transform:translateY(-.6em) rotate(-6deg)}}
@keyframes run{to{transform:translateX(-50%)}}
@keyframes draw{0%{stroke-dashoffset:1}35%,100%{stroke-dashoffset:0}}
@keyframes wiggle{30%{transform:rotate(-12deg)}70%{transform:rotate(10deg)}}
@keyframes pop{from{opacity:0;scale:.85}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{animation:none!important;transition:none!important}}
`;

function Claim({ mine }) {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("Free. No sign-up form.");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name) return window.location.assign("/create");
    if (name.length < 3) return setMsg("Use at least 3 characters.");
    setBusy(true);
    try {
      const r = await fetch(`/api/check-username?username=${encodeURIComponent(name)}`);
      if (r.ok && !(await r.json()).available) {
        setBusy(false);
        return setMsg("That username is taken. Try another.");
      }
    } catch (_) {}
    window.location.assign(`/create?username=${encodeURIComponent(name)}`);
  };

  if (mine) return (
    <div className="claim">
      <a className="btn" style={{ display: "grid", placeItems: "center" }} href={`/${mine}`}>View my page</a>
      <a className="btn" style={{ display: "grid", placeItems: "center", background: "#fff" }} href="/create">Edit and see stats</a>
    </div>
  );

  return (
    <form className="claim" onSubmit={submit}>
      <label>
        linkitin.site/
        <input value={name} aria-label="Username" placeholder="yourname" maxLength={24} autoCapitalize="none" autoComplete="off" spellCheck="false"
          onChange={(e) => { setName(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "")); setMsg("Free. No sign-up form."); }} />
      </label>
      <button className="btn" disabled={busy}>{busy ? "Checking…" : "Claim my link"}</button>
      <p className="note" role="status">{msg}</p>
    </form>
  );
}

export default function Home() {
  const [mine, setMine] = useState("");
  const [word, setWord] = useState(0);

  useEffect(() => {
    try { setMine(JSON.parse(localStorage.getItem("mws_v6"))?.username || ""); } catch (_) {}
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2400);
    return () => clearInterval(t);
  }, []);

  const letters = (text) => [...text].map((c, i) => <span key={i} style={{ animationDelay: `${i * 45}ms` }}>{c === " " ? "\u00a0" : c}</span>);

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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800&family=Figtree:wght@400;700&display=swap" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <div className="bg" aria-hidden="true"><i /><i /><i /></div>

      <main>
        <header className="hero">
          <h1 aria-label="One page for all your music, work, videos, socials and story">
            <span className="line" aria-hidden="true">{letters("One page for")}</span>
            <span className="line" aria-hidden="true">your <span className="word" key={word}>{letters(WORDS[word])}</span></span>
          </h1>
          <p className="lead">Everything you are and everything you make, at one address.</p>
          <Claim mine={mine} />
          <a href="#features">See all features</a>
        </header>

        <div className="strip" aria-label={`Works with ${SOCIALS.join(", ")}`}>
          <div aria-hidden="true">{[...SOCIALS, ...SOCIALS].map((s, i) => <span key={i}>{s}</span>)}</div>
        </div>

        <section className="wrap" id="features">
          <h2>Everything on Linkitin</h2>
          <div className="grid">
            {FEATURES.map(([icon, colour, title, text]) => (
              <article className="tile" key={icon}>
                <div className="icon" style={{ background: colour }}>
                  <svg viewBox="0 0 48 48" aria-hidden="true"><path d={ICONS[icon]} pathLength="1" /></svg>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap">
          <h2>Live in three steps</h2>
          <ol className="steps">
            <li>Pick your name<p>Choose the address people will visit.</p></li>
            <li>Make it yours<p>Add your photo, bio, links and song.</p></li>
            <li>Publish and share<p>Send your link or show your QR code.</p></li>
          </ol>
        </section>

        <section className="wrap">
          <h2>Questions, answered</h2>
          {FAQS.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </section>

        <div className="end">
          <h2>Claim your name</h2>
          <Claim mine={mine} />
        </div>
      </main>

      <footer>
        © {new Date().getFullYear()} Linkitin. <a href="https://samarthags.in" target="_blank" rel="noopener noreferrer">Built by Samartha GS</a>
      </footer>
    </>
  );
}
