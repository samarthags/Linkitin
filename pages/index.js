import Head from "next/head";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const SITE = "https://linkitin.site";
const TITLE = "Linkitin | A personal website and link in bio page";
const DESC = "One link for your photo, bio, badge, social links and favourite song. See your views and clicks. Free, with no sign-up form.";

const FEATURES = [
  ["Your identity", "Lead with your face, your name and what you do.", ["Profile photo", "Username", "Badge", "AI-written bio from one line"]],
  ["Everything you share", "Stop choosing which link gets the spot in your bio.", ["Social profiles", "Portfolio and websites", "Videos and projects, as links"]],
  ["Your personal touch", "Let people hear what you have on repeat.", ["Favourite Spotify song", "Visitors can play it on your page"]],
  ["Your audience", "Find out what people actually open.", ["Profile views", "Link clicks and song plays", "Shares", "Itin score"]],
];
const PEOPLE = [
  ["Developers", "your repos, demos and writing"],
  ["Designers", "your portfolio and latest work"],
  ["Creators", "every channel you post on"],
  ["Students", "your projects and résumé"],
  ["Freelancers", "your work and how to reach you"],
  ["Artists", "your releases and your shop"],
  ["Businesses", "your site, menu or booking link"],
];
const STEPS = [
  ["Claim your username", "It becomes your address. There is no sign-up form."],
  ["Build your space", "Add a photo, bio, badge, links and a song."],
  ["Share it everywhere", "Use the link or your QR code."],
];
const FAQS = [
  ["Is Linkitin free?", "Yes, it is free."],
  ["Do I need an account?", "No. Editing access is saved in the browser you used to create your page, so clearing browser data removes it."],
  ["Who can edit my page or see its analytics?", "Editing and analytics are for the owner, on the device that holds the editing access. Visitors see your public page."],
  ["Does it work on phones?", "Yes. It is designed for phones first and adapts to tablets and computers."],
  ["Who built Linkitin?", "Linkitin is an independent project by Samartha GS."],
];

function Claim({ id }) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState("idle");
  const [retry, setRetry] = useState(0);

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
  }, [name, retry]);

  const blocked = ["short", "checking", "taken"].includes(status);
  const submit = (e) => {
    e.preventDefault();
    if (!blocked) window.location.href = name ? `/create?username=${encodeURIComponent(name)}` : "/create";
  };
  const note = {
    idle: "Free. No sign-up form.",
    short: "Use at least 3 characters.",
    checking: "Checking availability…",
    available: `linkitin.site/${name} is yours to claim.`,
    taken: "That username is taken. Try another.",
    error: "We couldn’t check that name. Try again, or continue to the next step.",
  }[status];

  return (
    <form onSubmit={submit} className="claim">
      <div className={`field ${status}`}>
        <label htmlFor={id}>linkitin.site/</label>
        <input id={id} value={name} placeholder="yourname" maxLength={24} autoCapitalize="none" autoComplete="off" spellCheck="false"
          aria-describedby={`${id}-note`} aria-invalid={status === "taken"}
          onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))} />
        <button className="btn" disabled={blocked}>Create your page</button>
      </div>
      <p id={`${id}-note`} className={`note ${status}`} role="status">
        {note} {status === "error" && <button type="button" onClick={() => setRetry(retry + 1)}>Retry</button>}
      </p>
    </form>
  );
}

const LINKS = ["Portfolio", "Instagram", "YouTube"];

/* The same sample profile, seen as a website and as an app */
function Duo() {
  const [app, setApp] = useState(false);
  return (
    <div className="duo">
      <div className="switch" role="group" aria-label="Preview style">
        {["As a website", "As an app"].map((t, i) => (
          <button key={t} type="button" aria-pressed={app === !!i} onClick={() => setApp(!!i)}>{t}</button>
        ))}
      </div>
      <div className={`canvas ${app ? "app" : ""}`}>
        <div className="id"><span className="ava">M</span><div><strong>Maya Rao</strong><small>Designer and musician</small></div></div>
        <p className="bio">I design posters by day and write small songs at night.</p>
        <ul>{LINKS.map((l) => <li key={l}>{l}</li>)}</ul>
        <p className="tag">Sample profile</p>
      </div>
    </div>
  );
}

function Demo() {
  const [tab, setTab] = useState("Links");
  const [open, setOpen] = useState("Work");
  const [sheet, setSheet] = useState(false);
  const [msg, setMsg] = useState("");
  const trigger = useRef(null);
  const closeBtn = useRef(null);
  const close = () => { setSheet(false); trigger.current?.focus(); };
  useEffect(() => { if (sheet) closeBtn.current?.focus(); }, [sheet]);

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Linkitin", url: SITE });
      else { await navigator.clipboard.writeText(SITE); setMsg("Link copied"); }
    } catch (e) {
      if (e.name !== "AbortError") setMsg("Couldn’t share. Copy linkitin.site instead.");
    }
  };

  const groups = { Work: ["Case studies", "Poster shop"], Elsewhere: ["Instagram", "YouTube"] };

  return (
    <div className="demo" onKeyDown={(e) => e.key === "Escape" && sheet && close()}>
      <div className="dhead"><strong>@maya</strong><button ref={trigger} type="button" onClick={() => setSheet(true)}>Share</button></div>
      <div className="dbody" key={tab}>
        {tab === "Links" && Object.entries(groups).map(([g, items]) => (
          <div className="group" key={g}>
            <button type="button" aria-expanded={open === g} onClick={() => setOpen(open === g ? "" : g)}>{g}<i>+</i></button>
            <div className="fold" data-open={open === g}><ul>{items.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
        ))}
        {tab === "About" && <p>I design posters by day and write small songs at night. Based wherever my sketchbook is.</p>}
        {tab === "Music" && <p>A favourite Spotify song sits here, ready for visitors to play. This sample has no audio.</p>}
      </div>
      <div className="dtabs" role="group" aria-label="Sample profile sections">
        {["Links", "About", "Music"].map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      {sheet && (
        <div className="sheet" role="dialog" aria-label="Share options">
          <p>Share Linkitin</p>
          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(SITE)}`} alt="QR code for linkitin.site" width="120" height="120" />
          <button type="button" className="btn" onClick={share}>{msg || "Share link"}</button>
          <button ref={closeBtn} type="button" onClick={close}>Close</button>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [me, setMe] = useState(null);
  const [mine, setMine] = useState(false);
  const [copied, setCopied] = useState(false);
  const myUrl = me?.username ? `${SITE}/${me.username}` : "";
  const shareMine = async () => {
    try {
      if (navigator.share) return await navigator.share({ url: myUrl });
      await navigator.clipboard.writeText(myUrl);
      setCopied(true);
    } catch (_) {}
  };
  useEffect(() => {
    try { setMe(JSON.parse(localStorage.getItem("mws_v6"))); } catch (_) {}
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
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content={`${SITE}/og-image.png`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Instrument+Serif&display=swap" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <header className="wrap">
        <Link href="/" className="logo">Linkitin</Link>
        <nav aria-label="Main">
          <a href="#features">Features</a><a href="#how">How it works</a><a href="#faq">FAQ</a>
        </nav>
        {me?.username && <button type="button" className="mine" onClick={() => setMine(true)}>My page</button>}
      </header>

      {mine && me?.username && (
        <div className="back" onKeyDown={(e) => e.key === "Escape" && setMine(false)}>
          <div className="owner" role="dialog" aria-modal="true" aria-label="My page">
            <strong>@{me.username}</strong>
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(myUrl)}`} alt="QR code for your page" width="160" height="160" />
            <a className="btn" href={`/${me.username}`}>View my page</a>
            <a href="/create">Edit and analytics</a>
            <button type="button" onClick={shareMine}>{copied ? "Link copied" : "Share"}</button>
            <button type="button" autoFocus onClick={() => setMine(false)}>Close</button>
          </div>
        </div>
      )}

      <main>
        <section className="hero wrap">
          <div>
            <h1>Your world deserves more than one link.</h1>
            <p className="lead">A personal website and interactive space for everything that makes you, you.</p>
            <Claim id="hero-name" />
          </div>
          <Duo />
        </section>

        <section className="space">
          <div className="wrap split">
            <div>
              <h2>Your profile. Your own space.</h2>
              <p className="lead">One address, two ways to feel at home.</p>
            </div>
            <div className="sides">
              <h3>A personal website</h3>
              <p>Your photo, bio, badge, links and music, at an address with your name on it.</p>
              <h3>That moves like an app</h3>
              <p>Made for thumbs: tap to open, play a song or share, without digging through menus.</p>
            </div>
          </div>
        </section>

        <section className="wrap split">
          <div>
            <h2>Go on, tap around.</h2>
            <p className="lead">Open a group, switch sections, bring up the share panel. It is a sample of app-style interaction, so nothing here touches a real profile.</p>
          </div>
          <Demo />
        </section>

        <section id="features" className="wrap">
          {FEATURES.map(([title, text, items]) => (
            <article className="feature" key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
              <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
            </article>
          ))}
          <p className="private">Visitors explore, play and share. Editing and analytics stay with the owner.</p>
        </section>

        <section className="wrap">
          <h2>Room for whatever you do</h2>
          <p className="people">
            {PEOPLE.map(([who, what]) => <span key={who}><strong>{who}</strong> bring {what}. </span>)}
          </p>
        </section>

        <section id="how" className="wrap">
          <h2>From name to live page</h2>
          <ol>
            {STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </section>

        <section id="faq" className="wrap split">
          <h2>Questions</h2>
          <div>{FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>

        <section className="end">
          <div className="wrap">
            <h2>Your name is a good place to start.</h2>
            <Claim id="end-name" />
          </div>
        </section>
      </main>

      <footer className="wrap">
        <span>© {new Date().getFullYear()} Linkitin</span>
        <a href="https://samarthags.in" target="_blank" rel="noopener noreferrer">Built by Samartha GS</a>
      </footer>
    </>
  );
}

const CSS = `
:root{--ink:#191714;--mute:#68635b;--line:#e4dfd6;--sand:#f4f1ec;--blue:#2938c7}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font:400 17px/1.6 'Instrument Sans',system-ui,sans-serif;color:var(--ink);background:#fff;overflow-x:hidden}
a{color:inherit;text-decoration:none}
button,input{font:inherit;color:inherit}
button{cursor:pointer;border:0;background:none}
ul,ol{list-style:none}
:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
.wrap{max-width:1160px;margin:0 auto;padding-left:20px;padding-right:20px}
header{display:flex;justify-content:space-between;align-items:center;min-height:72px}
.logo,h1,h2,.id strong{font-family:'Instrument Serif',Georgia,serif;font-weight:400}
.logo{font-size:28px}
nav{display:none;gap:32px;font-size:15px}
nav a,footer a{background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:background-size .3s}
nav a:hover,footer a:hover{background-size:100% 1px}
h1{font-size:clamp(52px,9vw,104px);line-height:.94;letter-spacing:-.025em;animation:rise .8s both}
h2{font-size:clamp(38px,5.5vw,62px);line-height:1;letter-spacing:-.015em}
h3{font-size:20px;line-height:1.3}
p{color:var(--mute)}
.lead{font-size:19px;max-width:460px;margin-top:20px;animation:rise .8s .1s both}
section{padding-top:80px;padding-bottom:80px;scroll-margin-top:16px}
.hero{display:grid;gap:56px;padding-top:32px}
.claim{margin-top:32px;max-width:560px}
.field{display:flex;flex-wrap:wrap;align-items:center;border-bottom:2px solid var(--ink)}
.field label{color:var(--mute)}
.field input{flex:1;min-width:110px;height:56px;border:0;background:none;font-weight:600}
.field:focus-within{border-color:var(--blue)}
.field.available{border-color:#17703f}.field.taken{border-color:#b3311f}
.btn{min-height:50px;padding:0 22px;border-radius:6px;background:var(--ink);color:#fff;font-weight:600;transition:background .2s,transform .2s}
.btn:hover:not(:disabled){background:var(--blue)}
.btn:active{transform:scale(.97)}
.btn:disabled{opacity:.4;cursor:not-allowed}
.field .btn{width:100%;margin:6px 0 14px}
.note{font-size:14px;margin-top:10px}.note.available{color:#17703f}.note.taken,.note.error{color:#b3311f}
.note button{text-decoration:underline;padding:10px}
.switch,.dtabs{display:flex;gap:4px}
.switch button,.dtabs button{flex:1;min-height:44px;border-radius:6px;font-size:14px;font-weight:600;transition:.3s}
.switch button[aria-pressed=true],.dtabs button[aria-pressed=true]{background:var(--ink);color:#fff}
.canvas{margin-top:12px;padding:28px 22px;min-height:440px;background:var(--sand);border-radius:8px;transition:border-radius .5s,background .5s}
.id{display:flex;gap:14px;align-items:center}
.ava{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--blue);color:#fff;font:34px 'Instrument Serif',serif}
.id strong{display:block;font-size:34px;line-height:1}
small{color:var(--mute);font-size:14px}
.bio{margin:28px 0;color:var(--ink);font:28px/1.2 'Instrument Serif',serif}
.canvas li{padding:14px 2px;border-top:1px solid #cfc8bc;font-weight:600;transition:all .5s cubic-bezier(.3,1.2,.5,1)}
.canvas.app{border-radius:36px;background:var(--ink)}
.app .id,.app .bio,.app .id small,.app .tag{color:#fff}
.app .bio{font:400 16px/1.5 'Instrument Sans',sans-serif}
.app li{background:#fff;border:0;border-radius:18px;padding:16px 18px;margin-top:10px}
.tag{font-size:12px;margin-top:20px}
.space{background:var(--sand)}
.split{display:grid;gap:40px;align-items:start}
.sides h3{padding-top:24px;border-top:1px solid var(--ink)}
.sides p{margin:8px 0 32px}
.demo{position:relative;overflow:hidden;width:100%;max-width:420px;justify-self:center;padding:16px;border:1px solid var(--ink);border-radius:28px;min-height:460px;display:flex;flex-direction:column}
.dhead{display:flex;justify-content:space-between;align-items:center}
.dhead button{min-height:44px;padding:0 14px;text-decoration:underline}
.dbody{flex:1;padding:20px 0;animation:rise .35s both}
.group>button{display:flex;justify-content:space-between;width:100%;padding:16px 0;border-bottom:1px solid var(--line);font-weight:600;text-align:left}
.group i{font-style:normal;transition:transform .3s}
.group [aria-expanded=true] i{transform:rotate(45deg)}
.fold{display:grid;grid-template-rows:0fr;visibility:hidden;transition:.35s}
.fold[data-open=true]{grid-template-rows:1fr;visibility:visible}
.fold ul{overflow:hidden}
.fold li{padding:10px 14px;margin-top:8px;background:var(--sand);border-radius:8px}
.sheet{position:absolute;inset:auto 0 0;display:grid;justify-items:center;gap:12px;padding:24px;background:var(--sand);border-radius:24px 24px 0 0;animation:up .35s both}
.sheet .btn{width:100%}
.sheet>button:last-child{min-height:44px}
.feature{display:grid;gap:12px;padding:40px 0;border-top:1px solid var(--line)}
.feature ul{font-weight:600}
.private{padding-top:24px;border-top:1px solid var(--ink)}
.people{margin-top:28px;font:clamp(28px,4vw,44px)/1.3 'Instrument Serif',serif}
.people strong{font-weight:400;color:var(--ink);border-bottom:2px solid var(--blue)}
ol{counter-reset:s;margin-top:36px;display:grid;gap:32px}
ol li{counter-increment:s;border-top:2px solid var(--ink);padding-top:14px}
ol li:before{content:counter(s);display:block;font:64px/1 'Instrument Serif',serif;margin-bottom:16px}
details{border-bottom:1px solid var(--line)}
summary{cursor:pointer;padding:18px 0;font-weight:600}
details p{padding-bottom:20px;animation:rise .3s both}
.end{background:var(--sand)}
.end h2{max-width:640px}
footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding-top:28px;padding-bottom:calc(32px + env(safe-area-inset-bottom));font-size:14px}
.mine{font-weight:600;min-height:44px}
.back{position:fixed;inset:0;z-index:20;display:grid;align-items:end;justify-items:center;background:rgba(25,23,20,.45)}
.owner{display:grid;justify-items:center;gap:14px;width:100%;max-width:420px;max-height:92vh;overflow:auto;padding:24px 20px calc(24px + env(safe-area-inset-bottom));background:#fff;border-radius:24px 24px 0 0;animation:up .35s both}
.owner .btn{width:100%;display:grid;place-items:center}
.owner>a:not(.btn),.owner>button{min-height:44px;display:grid;place-items:center}
@media(min-width:520px){.field{flex-wrap:nowrap}.field .btn{width:auto;margin:0 0 8px}}
@media(min-width:760px){
nav{display:flex}
.back{align-items:center}.owner{border-radius:24px}
.split{grid-template-columns:1fr 1fr;gap:64px}
.feature{grid-template-columns:1.4fr 1fr 1fr;gap:32px}.feature h2{font-size:38px}
ol{grid-template-columns:repeat(3,1fr)}
}
@media(min-width:980px){.hero{grid-template-columns:1.2fr .8fr;align-items:center}}
@supports(animation-timeline:view()){.people,.end h2{animation:rise both;animation-timeline:view();animation-range:entry 0% cover 25%}}
@keyframes rise{from{opacity:0;transform:translateY(18px)}}
@keyframes up{from{transform:translateY(100%)}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{animation:none!important;transition:none!important}}
`;
