import Head from "next/head";
import { useEffect, useState } from "react";

const DESC = "A personal page with your photo, bio, links and favourite song. Free, with no sign-up form.";
const WORDS = ["music", "work", "videos", "socials", "story"];
const FEATURES = [
  ["Introduce yourself", "Add your photo, name and a badge from student to pilot. Write one line about yourself and AI turns it into a bio you can edit."],
  ["Bring your socials", "Instagram, YouTube, WhatsApp, GitHub, LinkedIn and more. Only the ones you fill in appear."],
  ["Add any link", "Projects, shops, videos or blogs. Give each one an icon or your own image, and put them in your order."],
  ["Pick your song", "Search Spotify and let visitors play your favourite track on your page."],
  ["Share it anywhere", "Send your link to any app, copy it, or let people scan your QR code."],
  ["See what people open", "Follow your profile views, link clicks, song plays, shares and Itin score."],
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
body{font:400 17px/1.6 'Figtree',sans-serif;background:#f6f7fb;color:#17213d}
a{color:inherit}
button,input{font:inherit;color:inherit}
h1,h2,h3{font-family:'Bricolage Grotesque',sans-serif;line-height:1.05;letter-spacing:-.025em}
h1{font-size:clamp(46px,7.4vw,94px);font-weight:800}
h2{font-size:clamp(32px,4.5vw,52px)}
h3{font-size:24px}
.wrap{max-width:1120px;margin:auto;padding:0 22px}
.hero{background:#2f4bd8;color:#fff;overflow:hidden}
.hero .wrap{min-height:100svh;display:grid;align-content:center;gap:48px;padding-top:48px;padding-bottom:48px}
.line{display:block;animation:rise .7s cubic-bezier(.2,.7,.2,1) both}
.line:nth-child(2){animation-delay:.12s}
.word{display:inline-block;color:#ffd166;animation:flip .5s ease both}
.lead{max-width:480px;font-size:20px;margin:22px 0 28px}
.claim{display:flex;flex-wrap:wrap;gap:8px;max-width:540px}
.claim label{flex:1;min-width:230px;display:flex;align-items:center;padding-left:16px;background:#fff;color:#5b6585;border-radius:12px}
.claim input{flex:1;min-width:0;height:54px;border:0;background:none;color:#17213d;font-weight:600;outline:0}
.claim label:focus-within{box-shadow:0 0 0 3px #ffd166}
.btn{min-height:54px;padding:0 24px;border:0;border-radius:12px;background:#ffd166;color:#17213d;font-weight:700;cursor:pointer;transition:transform .15s}
.btn:active{transform:scale(.97)}
.btn:disabled{opacity:.6}
.note{margin-top:12px;font-size:15px}
.page{justify-self:center;width:100%;max-width:320px;background:#fff;color:#17213d;border-radius:160px 160px 20px 20px;padding:28px 24px 24px;text-align:center}
.face{width:128px;height:128px;margin:0 auto 16px;border-radius:50%;background:#ffd166;display:grid;place-items:center;font:800 56px 'Bricolage Grotesque',sans-serif}
.page p{color:#5b6585;font-size:15px;overflow-wrap:anywhere}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:20px;font-weight:600;font-size:14px}
.tiles span{padding:14px 8px;border-radius:10px;background:#eef1f8}
.tiles span:last-child{grid-column:1/-1;background:#17213d;color:#fff}
section.wrap{padding-top:96px;padding-bottom:64px}
.row{display:grid;gap:8px;padding:30px 0;border-top:1px solid #cdd5e8}
.row p{max-width:560px;color:#46507a}
h2{margin-bottom:36px}
details{border-top:1px solid #cdd5e8}
summary{cursor:pointer;padding:20px 0;font-weight:700}
details p{padding-bottom:20px;max-width:640px}
.end{background:#17213d;color:#fff;padding:88px 0}
footer{padding:28px 22px;text-align:center;font-size:14px}
:focus-visible{outline:3px solid #ff8a3d;outline-offset:3px}
@media(min-width:900px){
.hero .wrap{grid-template-columns:1.35fr 1fr;align-items:center}
.row{grid-template-columns:1fr 1.4fr;gap:40px}
}
@supports(animation-timeline:view()){.row h3{animation:slide both;animation-timeline:view();animation-range:entry 0% cover 25%}}
@keyframes rise{from{opacity:0;transform:translateY(40px)}}
@keyframes flip{from{opacity:0;transform:translateY(.4em) rotateX(-70deg)}}
@keyframes slide{from{opacity:.2;transform:translateX(-24px)}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{animation:none!important;transition:none!important}}
`;

function Claim({ name, setName, mine }) {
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

  if (mine) {
    return (
      <p className="note">
        Your page is <a href={`/${mine}`}>linkitin.site/{mine}</a>. <a href="/create">Edit it or see your stats</a>.
      </p>
    );
  }

  return (
    <>
      <form className="claim" onSubmit={submit}>
        <label>
          linkitin.site/
          <input value={name} aria-label="Username" placeholder="yourname" maxLength={24} autoCapitalize="none" autoComplete="off" spellCheck="false"
            onChange={(e) => { setName(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "")); setMsg("Free. No sign-up form."); }} />
        </label>
        <button className="btn" disabled={busy}>{busy ? "Checking…" : "Claim my link"}</button>
      </form>
      <p className="note" role="status">{msg}</p>
    </>
  );
}

export default function Home() {
  const [name, setName] = useState("");
  const [mine, setMine] = useState("");
  const [word, setWord] = useState(0);

  useEffect(() => {
    try { setMine(JSON.parse(localStorage.getItem("mws_v6"))?.username || ""); } catch (_) {}
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, []);

  const shown = name || mine || "yourname";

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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Figtree:wght@400;600;700&display=swap" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <main>
        <header className="hero">
          <div className="wrap">
            <div>
              <h1 aria-label="One page for all your music, work, videos and socials">
                <span className="line" aria-hidden="true">One page for</span>
                <span className="line" aria-hidden="true">your <span className="word" key={word}>{WORDS[word]}</span></span>
              </h1>
              <p className="lead">Linkitin puts everything you are and everything you make at one address.</p>
              <Claim name={name} setName={setName} mine={mine} />
            </div>

            <div className="page" aria-hidden="true">
              <div className="face">{shown[0].toUpperCase()}</div>
              <h3>{shown}</h3>
              <p>linkitin.site/{shown}</p>
              <div className="tiles">
                <span>Instagram</span><span>YouTube</span><span>Portfolio</span><span>Projects</span>
                <span>Play my favourite song</span>
              </div>
            </div>
          </div>
        </header>

        <section className="wrap">
          <h2>What goes on your page</h2>
          {FEATURES.map(([title, text]) => (
            <div className="row" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </section>

        <section className="wrap">
          <h2>Questions, answered</h2>
          {FAQS.map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </section>

        <div className="end">
          <div className="wrap">
            <h2>Claim your name</h2>
            <Claim name={name} setName={setName} mine={mine} />
          </div>
        </div>
      </main>

      <footer>
        © {new Date().getFullYear()} Linkitin. <a href="https://samarthags.in" target="_blank" rel="noopener noreferrer">Built by Samartha GS</a>
      </footer>
    </>
  );
}
