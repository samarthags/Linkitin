import Head from "next/head";
import { useEffect, useState } from "react";

const URL_ = "https://linkitin.site";
const TITLE = "Linkitin | Free Link in Bio Page Builder";
const DESC = "Create a free link in bio page with your photo, links, badge, favourite song and an AI-written bio.";

const FEATURES = [
  ["fas fa-link", "All your links", "Socials, shop, videos and projects on one clean page."],
  ["fas fa-id-badge", "Your badge", "Show what you do the moment someone lands."],
  ["fab fa-spotify", "Favourite song", "Visitors can play it right on your profile."],
  ["fas fa-pen-nib", "AI bio", "Write one line about yourself and get a polished bio."],
  ["fas fa-chart-simple", "Analytics", "See views, link clicks, song plays and shares."],
  ["fas fa-bolt", "Itin score", "It grows when people view, share or tap your profile."],
];
const STEPS = [
  ["Claim your name", "Pick a username. No sign-up form."],
  ["Make it yours", "Add a photo, links, badge and song."],
  ["Share it", "Put one link in every bio."],
];
const FAQS = [
  ["Is Linkitin free?", "Yes, it is completely free."],
  ["Do I need an account?", "No. Your editing access is saved on this device and browser, so don't clear browser data."],
  ["Does it work on every device?", "It is designed for phones first and adapts to tablets and computers."],
  ["Who built it?", "Linkitin is an independent project by Samartha GS."],
];

function Claim({ name, setName, status }) {
  const go = (e) => {
    e.preventDefault();
    if (status !== "taken") window.location.href = "/create";
  };
  const note = {
    checking: "Checking…",
    available: `linkitin.site/${name} is available`,
    taken: "That name is taken. Try another.",
  }[status] || "Free. No sign-up needed.";
  return (
    <form onSubmit={go} className="claim">
      <label className={`field ${status}`}>
        <span>linkitin.site/</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
          placeholder="yourname"
          aria-label="Choose a username"
          autoCapitalize="none"
          spellCheck="false"
          maxLength={24}
        />
      </label>
      <button className="btn" disabled={status === "taken"}>Create page <i className="fas fa-arrow-right" /></button>
      <p className={`note ${status}`} role="status">{note}</p>
    </form>
  );
}

export default function Home() {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");

  const [pane, setPane] = useState("Profile");
  const [hash, setHash] = useState("");
  const [me, setMe] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try { setMe(JSON.parse(localStorage.getItem("mws_v6"))); } catch (_) {}
    const sync = () => setHash(window.location.hash.slice(1));
    sync();
    const esc = (e) => e.key === "Escape" && window.location.hash === "#me" && window.history.back();
    window.addEventListener("hashchange", sync);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("hashchange", sync); window.removeEventListener("keydown", esc); };
  }, []);

  const myUrl = me?.username ? `${URL_}/${me.username}` : "";
  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ url: myUrl });
      await navigator.clipboard.writeText(myUrl);
      setCopied(true);
    } catch (_) {}
  };

  useEffect(() => {
    if (name.length < 3) return setStatus("");
    setStatus("checking");
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/check-username?username=${name}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((d) => setStatus(d.available ? "available" : "taken"))
        .catch((e) => e.name !== "AbortError" && setStatus(""));
    }, 450);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [name]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (list) => list.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { threshold: 0.15 }
    );
    document.querySelectorAll(".rv").forEach((el) => { el.classList.add("wait"); io.observe(el); });
    return () => io.disconnect();
  }, []);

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
        <link rel="canonical" href={URL_} />
        <link rel="icon" href="/icon.png" />
        <link rel="apple-touch-icon" href="/icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:url" content={URL_} />
        <meta property="og:image" content={`${URL_}/og-image.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <header>
        <a href="/" className="logo">Linkitin</a>
        <nav><a href="#features">Features</a><a href="#faq">FAQ</a></nav>
        {me?.username ? <a href="#me" className="btn sm">My page</a> : <a href="/create" className="btn sm">Get started</a>}
      </header>

      <main>
        <section className="hero">
          <div className="copy">
            <h1>Your whole world, behind one link.</h1>
            <p className="lead">A personal page for your work, your socials and the song you can't stop playing.</p>
            <Claim name={name} setName={setName} status={status} />
          </div>
          <div className="stage">
            <div className="phone">
              <div className="ava">{(name[0] || "a").toUpperCase()}</div>
              <b>@{name || "yourname"}</b>
              <small>Designer and maker</small>
              <div className="pane" key={pane}>
                {pane === "Music" ? (
                  <div className="song"><i className="fas fa-play" /> On repeat<span><u /><u /><u /></span></div>
                ) : (
                  (pane === "Links" ? ["Shop", "Blog", "Newsletter"] : ["Portfolio", "Instagram", "YouTube"]).map((l) => (
                    <div className="row" key={l}>{l}<i className="fas fa-arrow-right" /></div>
                  ))
                )}
              </div>
              <div className="ptabs">
                {["Profile", "Links", "Music"].map((t) => (
                  <button key={t} type="button" aria-pressed={pane === t} onClick={() => setPane(t)}>{t}</button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="features">
          <h2 className="rv">Everything on one page</h2>
          <div className="grid">
            {FEATURES.map(([icon, t, d], i) => (
              <article className="card rv" key={t} style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
                <i className={icon} /><h3>{t}</h3><p>{d}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="rv">Live in three steps</h2>
          <ol className="grid">
            {STEPS.map(([t, d], i) => (
              <li className="step rv" key={t} style={{ transitionDelay: `${i * 100}ms` }}><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></li>
            ))}
          </ol>
        </section>

        <section id="faq" className="faq">
          <h2 className="rv">Questions</h2>
          {FAQS.map(([q, a]) => (
            <details key={q} className="rv"><summary>{q}</summary><p>{a}</p></details>
          ))}
        </section>

        <section className="end rv">
          <h2>Make your page today</h2>
          <a href="/create" className="btn light">Create your profile <i className="fas fa-arrow-right" /></a>
        </section>
      </main>

      <nav className="tabs" aria-label="App navigation">
        {[["", "fas fa-house", "Home"], ["features", "fas fa-grip", "Features"], ["faq", "fas fa-circle-question", "FAQ"], me?.username ? ["me", "fas fa-user", "My page"] : ["create", "fas fa-plus", "Create"]].map(([id, icon, label]) => (
          <a key={label} href={id === "create" ? "/create" : `#${id}`} className={hash === id ? "on" : ""}>
            <i className={icon} />{label}
          </a>
        ))}
      </nav>

      {hash === "me" && me?.username && (
        <div className="back">
          <a href="#" className="scrim" aria-label="Close" />
          <div className="sheet" role="dialog" aria-modal="true" aria-label="My page">
            <b>@{me.username}</b>
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(myUrl)}`} alt="QR code for your page" width="160" height="160" />
            <a className="btn" href={`/${me.username}`}>View my page</a>
            <a className="btn ghost" href="/create">Edit and analytics</a>
            <button type="button" className="btn ghost" onClick={share}>{copied ? "Link copied" : "Share"}</button>
            <a href="#">Close</a>
          </div>
        </div>
      )}

      <footer>
        <span>© {new Date().getFullYear()} Linkitin</span>
        <a href="https://samarthags.in" target="_blank" rel="noopener noreferrer">Built by Samartha GS</a>
      </footer>
    </>
  );
}

const CSS = `
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
html{scroll-behavior:smooth;scroll-padding-top:80px}
body{font-family:'Manrope',system-ui,sans-serif;background:#fff;color:#14161b;line-height:1.6;overflow-x:hidden}
a{color:inherit;text-decoration:none}
header,main,footer{max-width:1100px;margin:0 auto;padding-left:20px;padding-right:20px}
header{position:sticky;top:0;z-index:9;height:68px;display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,.88);backdrop-filter:blur(14px)}
.logo{font-weight:800;font-size:20px;letter-spacing:-.03em}
nav{display:none;gap:28px;font-size:14px;font-weight:600;color:#5d626e}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 24px;border:0;border-radius:14px;background:#14161b;color:#fff;font:700 15px 'Manrope',sans-serif;cursor:pointer;transition:transform .3s cubic-bezier(.34,1.5,.64,1),box-shadow .3s}
.btn i{transition:transform .3s}
.btn:active{transform:scale(.96)}
.btn:disabled{opacity:.4;cursor:not-allowed}
.sm{min-height:40px;padding:0 16px;font-size:13px;border-radius:11px}
.light{background:#fff;color:#14161b}
.hero{display:grid;gap:48px;padding:40px 0 72px;align-items:center}
h1{font-size:clamp(40px,8vw,72px);line-height:1.02;letter-spacing:-.045em;font-weight:800;animation:up .8s both}
.lead{font-size:18px;color:#5d626e;margin:20px 0 28px;max-width:440px;animation:up .8s .1s both}
.claim{display:grid;gap:10px;max-width:480px;animation:up .8s .2s both}
.field{display:flex;align-items:center;min-height:56px;padding:0 16px;border:1.5px solid #dfe1e6;border-radius:14px;color:#8b909c;transition:border-color .2s,box-shadow .2s}
.field:focus-within{border-color:#14161b;box-shadow:0 0 0 4px rgba(20,22,27,.07)}
.field input{flex:1;min-width:0;border:0;outline:0;font:600 16px 'Manrope',sans-serif;color:#14161b;height:52px}
.field.available{border-color:#177a4b}.field.taken{border-color:#c0392b}
.note{font-size:13px;color:#8b909c}.note.available{color:#177a4b}.note.taken{color:#c0392b}
.stage{display:grid;place-items:center;padding:40px 16px;background:#f3f4f6;border-radius:32px;animation:up .9s .25s both}
.phone{width:min(280px,100%);background:#fff;border-radius:36px;padding:32px 18px 20px;text-align:center;box-shadow:0 40px 70px -35px rgba(20,22,27,.4);animation:float 7s ease-in-out infinite}
.ava{width:76px;height:76px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;background:#14161b;color:#fff;font-size:30px;font-weight:800}
.phone b{display:block;overflow:hidden;text-overflow:ellipsis}
.phone small{display:block;color:#8b909c;margin-bottom:14px}
.row,.song{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 14px;margin-top:8px;border:1px solid #e8e9ed;border-radius:14px;font-size:13px;font-weight:700}
.row{animation:up .6s both}
.song{background:#14161b;color:#fff;justify-content:flex-start}
.song span{margin-left:auto;display:flex;gap:3px;height:14px;align-items:flex-end}
.song u{width:3px;height:100%;background:#fff;transform-origin:bottom;animation:eq 1s ease-in-out infinite}
.song u:nth-child(2){animation-delay:-.4s}.song u:nth-child(3){animation-delay:-.7s}
section:not(.hero){padding:56px 0}
h2{font-size:clamp(30px,5vw,44px);letter-spacing:-.035em;line-height:1.1;margin-bottom:28px}
h3{font-size:18px;margin:14px 0 4px}
p{color:#5d626e}
.grid{display:grid;gap:14px;list-style:none}
.card,.step{padding:24px;border:1px solid #e8e9ed;border-radius:20px}
.card>i{font-size:20px}
.step b{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#14161b;color:#fff}
details{border-bottom:1px solid #e8e9ed;padding:18px 0;max-width:720px}
summary{cursor:pointer;font-weight:700}
details p{margin-top:8px}
details[open] p{animation:up .35s both}
section.end{background:#14161b;border-radius:28px;text-align:center;color:#fff;margin:40px 0;padding:64px 20px}
footer{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;padding-top:24px;padding-bottom:calc(32px + env(safe-area-inset-bottom));font-size:13px;color:#8b909c}
.rv{transition:opacity .7s,translate .7s,transform .3s,box-shadow .3s,border-color .3s}
.rv.wait:not(.in){opacity:0;translate:0 24px}
:focus-visible{outline:2px solid #2f54eb;outline-offset:3px}
@media(hover:hover){
.btn:hover{transform:translateY(-2px);box-shadow:0 14px 28px -12px rgba(20,22,27,.5)}
.btn:hover i{transform:translateX(4px)}
.card:hover{transform:translateY(-5px);border-color:#c9ccd3;box-shadow:0 24px 40px -28px rgba(20,22,27,.35)}
nav a:hover{color:#14161b}
}
@media(min-width:720px){nav{display:flex}.grid{grid-template-columns:repeat(3,1fr)}}
@media(min-width:920px){.hero{grid-template-columns:1.15fr .85fr;padding-top:64px}}
@keyframes up{from{opacity:0;transform:translateY(20px)}}
@keyframes float{50%{transform:translateY(-10px)}}
@keyframes eq{50%{transform:scaleY(.25)}}
.pane{min-height:168px;animation:up .4s both}
.pane .row{animation:none}
.ptabs{display:flex;gap:4px;margin-top:14px;padding:4px;background:#f3f4f6;border-radius:14px}
.ptabs button{flex:1;border:0;background:none;padding:8px;border-radius:11px;font:700 11px 'Manrope',sans-serif;color:#8b909c;cursor:pointer;transition:.25s}
.ptabs button[aria-pressed=true]{background:#14161b;color:#fff}
.tabs{display:flex;position:fixed;z-index:10;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));padding:6px;gap:4px;background:rgba(255,255,255,.92);backdrop-filter:blur(16px);border:1px solid #e8e9ed;border-radius:22px;box-shadow:0 16px 36px -16px rgba(20,22,27,.35)}
.tabs a{flex:1;display:grid;justify-items:center;gap:2px;padding:7px;border-radius:16px;font-size:10.5px;font-weight:700;color:#8b909c;transition:.3s}
.tabs a.on{background:#14161b;color:#fff}
.tabs a:active{transform:scale(.93)}
footer{padding-bottom:calc(100px + env(safe-area-inset-bottom))}
.back{position:fixed;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center}
.scrim{position:absolute;inset:0;background:rgba(20,22,27,.4);backdrop-filter:blur(6px)}
.sheet{position:relative;width:100%;max-width:420px;max-height:92vh;overflow:auto;display:grid;gap:10px;justify-items:stretch;text-align:center;background:#fff;border-radius:28px 28px 0 0;padding:24px 20px calc(24px + env(safe-area-inset-bottom));animation:slide .35s cubic-bezier(.32,1.2,.6,1)}
.sheet img{justify-self:center}
.ghost{background:#f3f4f6;color:#14161b}
@keyframes slide{from{transform:translateY(100%)}}
@media(min-width:720px){.tabs{display:none}footer{padding-bottom:32px}.back{align-items:center}.sheet{border-radius:28px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.rv.wait:not(.in){opacity:1;translate:none}}
`;
