import Head from "next/head";
import { useEffect, useState } from "react";

const KEY = "mws_v6", DRAFT = "linkitin_draft";
const EMPTY = {
  username: "", name: "", dob: "", location: "", bio: "", aboutme: "", avatar: "",
  socialProfiles: {}, links: [], favSong: "", favArtist: "", favSongUrl: "", favSongTrackId: "",
  interests: { role: "", hobbies: [], sports: [], vibes: [], music: [], passions: [], skills: [] },
};
const TABS = ["About you", "Badge and bio", "Socials", "Links", "Publish"];
const SOCIALS = "email:Email,instagram:Instagram,whatsapp:WhatsApp,youtube:YouTube,facebook:Facebook,twitter:Twitter / X,tiktok:TikTok,snapchat:Snapchat,telegram:Telegram,discord:Discord,linkedin:LinkedIn,github:GitHub,twitch:Twitch,spotify:Spotify,reddit:Reddit,pinterest:Pinterest,medium:Medium,codepen:CodePen,stackoverflow:Stack Overflow,behance:Behance,dribbble:Dribbble"
  .split(",").map((s) => s.split(":"));
const ROLES = "Student,Coder,Software Dev,web_dev:Web Developer,app_dev:App Developer,data_sci:Data Scientist,ai_eng:AI Engineer,DevOps,cybersec:Cyber Security,Trader,Investor,Crypto,Banker,Accountant,fin_analyst:Fin. Analyst,Designer,ui_ux:UI/UX Designer,Creator,Artist,Photographer,Filmmaker,Musician,Writer,Blogger,Influencer,Podcaster,Streamer,Entrepreneur,Business,Manager,Consultant,Marketer,Sales,Lawyer,Architect,Engineer,Researcher,Doctor,Nurse,Pharmacist,Psychologist,Teacher,Professor,Lecturer,Scientist,Athlete,Traveler,Foodie,Chef,Farmer,Gamer,Parent,Volunteer,Model,Editor,Animator,Illustrator,Copywriter,Journalist,Actor,Dancer,Comedian,Life Coach,Nutritionist,Real Estate,event_mgr:Event Manager,Pilot,Electrician,Mechanic,Other"
  .split(",").map((s) => (s.includes(":") ? s.split(":") : [s.toLowerCase().replace(/ /g, "_"), s]));
const INTERESTS = {
  hobbies: "Reading,Gaming,Cooking,Traveling,Photography,Painting,Dancing,Singing,Hiking,Gardening,Journaling,Anime",
  sports: "Cricket,Football,Basketball,Volleyball,Badminton,Tennis,Kabaddi,Chess,Swimming,Cycling,Esports,Formula 1",
  music: "Pop,Rock,Hip Hop,R&B,Electronic,Jazz,Classical,Indie,K-Pop,Lo-fi,Bollywood,Carnatic",
  vibes: "Chill,Creative,Ambitious,Funny,Adventurous,Night owl,Early bird,Tech-savvy,Dreamer,Optimist",
  passions: "Family,Nature,Animals,Fitness,Food,Fashion,Technology,Science,Space,Mental Health",
  skills: "JavaScript,Python,Java,React,Next.js,Node.js,MongoDB,UI/UX Design,Figma,Video Editing,Public Speaking,Marketing",
};

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{font:400 16px/1.5 'Figtree',sans-serif;background:#f6f7fb;color:#17213d}
h1,h2{font-family:'Bricolage Grotesque',sans-serif;line-height:1.1;letter-spacing:-.02em}
h1{font-size:clamp(30px,5vw,44px)}h2{font-size:22px;margin-bottom:14px}
.wrap{max-width:1040px;margin:auto;padding:28px 18px 60px;display:grid;gap:28px}
@media(min-width:880px){.wrap{grid-template-columns:1fr 320px;align-items:start}.side{position:sticky;top:20px}}
.wrap>*{min-width:0}
.tabs{display:flex;gap:6px;overflow-x:auto;margin:18px 0;padding:3px}
button{font:inherit;color:inherit;cursor:pointer}
button:disabled{opacity:.45;cursor:default}
.btn,.chip{border:1px solid #c5cee4;background:#fff;border-radius:10px;padding:11px 18px;font-weight:700;white-space:nowrap}
.chip{padding:7px 12px;font-weight:600;font-size:14px}
.on,.main{background:#2f4bd8;border-color:#2f4bd8;color:#fff}
.panel{background:#fff;border-radius:18px;padding:22px;animation:in .25s ease}
label{display:block;font-weight:600;font-size:14px;margin-bottom:14px}
input,textarea,select{display:block;width:100%;margin-top:5px;padding:12px;border:1px solid #c5cee4;border-radius:10px;font:inherit;background:#fff;color:#17213d}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}
.grow{flex:1;min-width:0;overflow-wrap:anywhere}
.hint{font-size:13px;color:#56618a;margin:-8px 0 14px}
.err{color:#b3261e;font-weight:600;margin:12px 0}
.pic{width:88px;height:88px;border-radius:50%;object-fit:cover;background:#ffd166}
.prev{background:#2f4bd8;padding:20px;border-radius:24px}
.card{background:#fff;border-radius:130px 130px 16px 16px;padding:22px 16px;text-align:center;overflow-wrap:anywhere}
.card .pic{margin:0 auto 10px}
.card div{background:#eef1f8;border-radius:10px;padding:10px;margin-top:8px;font-weight:600;font-size:14px}
.bar{height:8px;background:#dde3f2;border-radius:9px;margin:12px 0 6px;overflow:hidden}
.bar i{display:block;height:100%;background:#f2a516;transition:width .4s}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px}
.stats div{background:#eef1f8;border-radius:12px;padding:14px}
.stats b{display:block;font-size:28px}
:focus-visible{outline:3px solid #ff8a3d;outline-offset:2px}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

// Shrink photos so they fit in localStorage and the publish request
function shrink(file, size, done) {
  if (!file?.type.startsWith("image/")) return;
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const c = document.createElement("canvas"), s = Math.min(img.width, img.height);
    c.width = c.height = size;
    c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
    URL.revokeObjectURL(url);
    done(c.toDataURL("image/jpeg", 0.82));
  };
  img.src = url;
}
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
const write = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (_) {} };
const post = (url, body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

function Songs({ form, set }) {
  const [q, setQ] = useState("");
  const [list, setList] = useState([]);
  useEffect(() => {
    if (q.length < 2) return setList([]);
    let live = true;
    const t = setTimeout(async () => {
      try {
        const d = await (await fetch(`/api/spotify-search?q=${encodeURIComponent(q)}`)).json();
        if (live) setList(d.tracks || []);
      } catch (_) {}
    }, 400);
    return () => { live = false; clearTimeout(t); };
  }, [q]);
  const pick = (t) => { set({ favSong: t?.name || "", favArtist: t?.artist || "", favSongTrackId: t?.id || "", favSongUrl: t?.url || "" }); setQ(""); };
  if (form.favSongTrackId) return (
    <div className="row"><span className="grow"><b>{form.favSong}</b> by {form.favArtist}</span><button className="chip" onClick={() => pick()}>Change song</button></div>
  );
  return (
    <>
      <label>Favourite song<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Spotify" /></label>
      {list.map((t) => <button key={t.id} className="chip grow" style={{ display: "block", width: "100%", marginBottom: 6, whiteSpace: "normal" }} onClick={() => pick(t)}>{t.name} by {t.artist}</button>)}
    </>
  );
}

function Picker({ title, options, picked, toggle }) {
  const [own, setOwn] = useState("");
  const add = () => { const v = own.trim(); if (v && !picked.includes(v)) toggle(v); setOwn(""); };
  return (
    <details style={{ marginBottom: 10 }}>
      <summary><b style={{ textTransform: "capitalize" }}>{title}</b> ({picked.length})</summary>
      <div className="row" style={{ marginTop: 10 }}>
        {[...new Set([...options, ...picked])].map((o) => <button key={o} aria-pressed={picked.includes(o)} className={`chip ${picked.includes(o) ? "on" : ""}`} onClick={() => toggle(o)}>{o}</button>)}
      </div>
      <div className="row">
        <input className="grow" style={{ width: "auto" }} aria-label={`Add your own ${title}`} placeholder="Add your own" value={own} onChange={(e) => setOwn(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <button className="chip" onClick={add}>Add</button>
      </div>
    </details>
  );
}

export default function Create() {
  const [view, setView] = useState("loading");
  const [form, setForm] = useState(EMPTY);
  const [saved, setSaved] = useState(null);
  const [tab, setTab] = useState(0);
  const [status, setStatus] = useState("");
  const [link, setLink] = useState({ title: "", url: "", icon: "fas fa-link" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [stats, setStats] = useState(null);
  const [qr, setQr] = useState(false);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const editing = !!saved;
  const url = saved?.publishedUrl || `https://linkitin.site/${saved?.username}`;
  const role = ROLES.find((r) => r[0] === form.interests.role)?.[1];

  useEffect(() => {
    const p = read(KEY);
    if (p?.username) { setSaved(p); setView("home"); return; }
    const u = (new URLSearchParams(window.location.search).get("username") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const d = read(DRAFT);
    setForm({ ...EMPTY, ...d, ...(u && { username: u }) });
    setView("form");
  }, []);

  useEffect(() => { if (view === "form" && !editing) write(DRAFT, form); }, [form, view, editing]);

  useEffect(() => {
    const u = form.username;
    if (editing || u.length < 3) return setStatus("");
    let live = true;
    setStatus("Checking…");
    const t = setTimeout(async () => {
      try {
        const d = await (await fetch(`/api/check-username?username=${u}`)).json();
        if (live) setStatus(d.available ? "Available" : "Taken");
      } catch (_) { if (live) setStatus(""); }
    }, 500);
    return () => { live = false; clearTimeout(t); };
  }, [form.username, editing]);

  useEffect(() => {
    if (view !== "home" || !saved) return;
    fetch(`/api/analytics?username=${saved.username}`).then((r) => (r.ok ? r.json() : null)).then(setStats).catch(() => {});
  }, [view, saved]);

  const toggle = (k) => (v) => setForm((f) => {
    const list = f.interests[k] || [];
    return { ...f, interests: { ...f.interests, [k]: list.includes(v) ? list.filter((x) => x !== v) : [...list, v] } };
  });

  const addLink = () => {
    if (!link.title.trim() || !link.url.trim()) return setError("Add both a label and an address.");
    const full = /^https?:\/\//i.test(link.url) ? link.url.trim() : `https://${link.url.trim()}`;
    set({ links: [...form.links, { ...link, url: full, id: Date.now() }] });
    setLink({ title: "", url: "", icon: "fas fa-link" });
    setError("");
  };
  const move = (i, d) => {
    const l = [...form.links];
    [l[i], l[i + d]] = [l[i + d], l[i]];
    set({ links: l });
  };

  const writeBio = async () => {
    setBusy("bio"); setError("");
    try {
      const r = await post("/api/bio", { name: form.name, role, about: form.bio });
      const d = await r.json();
      if (!r.ok || !d.bio) throw new Error();
      set({ aboutme: d.bio });
    } catch (_) { setError("Couldn’t write a bio. Try again, or type your own."); }
    setBusy("");
  };

  const publish = async () => {
    setBusy("publish"); setError("");
    const data = { ...form, aboutme: form.aboutme || form.bio };
    try {
      const r = await post("/api/create", { ...data, _isEditing: editing });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || `Publishing failed (${r.status}).`);
      const p = { ...data, savedAt: new Date().toISOString(), publishedUrl: d.url || `${window.location.origin}/${form.username}` };
      write(KEY, p); write(DRAFT, null);
      setSaved(p); setNote(editing ? "Your changes are live." : "Your page is live."); setView("home");
    } catch (e) { setError(e.message); }
    setBusy("");
  };

  const remove = async () => {
    if (busy !== "confirm") return setBusy("confirm");
    setBusy("delete"); setError("");
    try {
      const r = await post("/api/delete", { username: saved.username });
      if (!r.ok) throw new Error();
      write(KEY, null); setSaved(null); setForm(EMPTY); setStats(null); setTab(0); setView("form");
    } catch (_) { setError("Couldn’t delete your page. Try again."); }
    setBusy("");
  };

  const track = () => post("/api/track", { username: saved.username, event: "share" }).catch(() => {});
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setNote("Link copied."); track(); }
    catch (_) { setNote(`Copy this address: ${url}`); }
  };
  const share = async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ title: saved.name, url }); track(); } catch (_) {}
  };

  const checks = [form.username, form.name, form.avatar, form.aboutme || form.bio, role, form.favSong, Object.values(form.socialProfiles).some(Boolean), form.links.length];
  const done = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  const ready = form.username.length >= 3 && form.name.trim() && status !== "Taken" && status !== "Checking…";
  const enc = encodeURIComponent(url);

  return (
    <>
      <Head>
        <title>Your page | Linkitin</title>
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800&family=Figtree:wght@400;600;700&display=swap" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      {view === "loading" && <p className="wrap">Loading…</p>}

      {view === "home" && saved && (
        <main style={{ maxWidth: 640, margin: "auto", padding: "32px 18px" }}>
          <h1>Hi, {saved.name}</h1>
          <p style={{ margin: "8px 0 18px" }}><a href={url}>{url}</a></p>
          <div className="row">
            <button className="btn main" onClick={share}>Share</button>
            <button className="btn" onClick={copy}>Copy link</button>
            <button className="btn" onClick={() => setQr(!qr)}>{qr ? "Hide QR code" : "Show QR code"}</button>
            <button className="btn" onClick={() => { setForm({ ...EMPTY, ...saved }); setTab(0); setNote(""); setView("form"); }}>Edit page</button>
          </div>
          <div className="row">
            {[["WhatsApp", `https://wa.me/?text=${enc}`], ["Telegram", `https://t.me/share/url?url=${enc}`], ["X", `https://twitter.com/intent/tweet?url=${enc}`], ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${enc}`], ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${enc}`], ["Email", `mailto:?body=${enc}`]]
              .map(([n, h]) => <a key={n} className="chip" href={h} target="_blank" rel="noreferrer" onClick={track}>{n}</a>)}
          </div>
          <p role="status">{note}</p>
          {qr && <img alt="QR code for your page" width="220" height="220" src={`https://api.qrserver.com/v1/create-qr-code/?size=440x440&margin=12&data=${enc}`} />}
          <div className="panel" style={{ margin: "18px 0" }}>
            <h2>Your numbers</h2>
            <div className="stats">
              {[["Profile views", "views"], ["Link clicks", "linkClicks"], ["Song plays", "spotifyPlays"], ["Shares", "shares"], ["Itin score", "itinScore"]]
                .map(([n, k]) => <div key={k}><b>{stats?.[k] ?? "–"}</b>{n}</div>)}
            </div>
          </div>
          <button className="btn" style={{ color: "#b3261e" }} onClick={remove} disabled={busy === "delete"}>{busy === "confirm" ? "Tap again to delete for good" : "Delete page"}</button>
          {busy === "confirm" && <button className="chip" onClick={() => setBusy("")}>Keep my page</button>}
          {error && <p className="err" role="alert">{error}</p>}
          <p style={{ marginTop: 18, fontSize: 14 }}>You can edit only from this browser, so don’t clear its data.</p>
        </main>
      )}

      {view === "form" && (
        <main className="wrap">
          <div>
            <h1>{editing ? "Edit your page" : "Make your page"}</h1>
            {editing && <button className="chip" onClick={() => setView("home")}>Cancel editing</button>}
            <nav className="tabs">{TABS.map((t, i) => <button key={t} className={`chip ${tab === i ? "on" : ""}`} onClick={() => { setTab(i); setError(""); }}>{t}</button>)}</nav>

            <div className="panel" key={tab}>
              <h2>{TABS[tab]}</h2>
              {tab === 0 && <>
                <label>Username<input value={form.username} readOnly={editing} maxLength={24} autoCapitalize="none" onChange={(e) => set({ username: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "") })} /></label>
                <p className="hint" role="status">linkitin.site/{form.username || "yourname"} {status && `· ${status}`}</p>
                <label>Full name<input value={form.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} /></label>
                <label>Location<input value={form.location} maxLength={60} onChange={(e) => set({ location: e.target.value })} /></label>
                <label>Date of birth (optional)<input type="date" value={form.dob} onChange={(e) => set({ dob: e.target.value })} /></label>
                <label>Profile photo<input type="file" accept="image/*" onChange={(e) => shrink(e.target.files[0], 400, (avatar) => set({ avatar }))} /></label>
                {form.avatar && <div className="row"><img className="pic" src={form.avatar} alt="Your photo" /><button className="chip" onClick={() => set({ avatar: "" })}>Remove photo</button></div>}
                <Songs form={form} set={set} />
              </>}

              {tab === 1 && <>
                <label>Badge<select value={form.interests.role} onChange={(e) => set({ interests: { ...form.interests, role: e.target.value } })}><option value="">No badge</option>{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
                <label>One line about you<input value={form.bio} maxLength={160} placeholder="I love coding and singing" onChange={(e) => set({ bio: e.target.value })} /></label>
                <button className="btn main" onClick={writeBio} disabled={busy === "bio" || !form.bio}>{busy === "bio" ? "Writing…" : "Write my bio with AI"}</button>
                <label style={{ marginTop: 14 }}>Bio on your page<textarea rows={3} maxLength={300} value={form.aboutme} onChange={(e) => set({ aboutme: e.target.value })} /></label>
                {Object.entries(INTERESTS).map(([k, v]) => <Picker key={k} title={k} options={v.split(",")} picked={form.interests[k] || []} toggle={toggle(k)} />)}
              </>}

              {tab === 2 && SOCIALS.map(([k, l]) => <label key={k}>{l}<input value={form.socialProfiles[k] || ""} placeholder={k === "email" ? "you@example.com" : k === "whatsapp" ? "Number with country code" : "Username"} onChange={(e) => set({ socialProfiles: { ...form.socialProfiles, [k]: e.target.value } })} /></label>)}

              {tab === 3 && <>
                <label>Label<input value={link.title} maxLength={60} onChange={(e) => setLink({ ...link, title: e.target.value })} /></label>
                <label>Address<input value={link.url} inputMode="url" placeholder="https://" onChange={(e) => setLink({ ...link, url: e.target.value })} /></label>
                <label>Image (optional)<input type="file" accept="image/*" onChange={(e) => shrink(e.target.files[0], 96, (icon) => setLink((l) => ({ ...l, icon })))} /></label>
                <button className="btn main" onClick={addLink}>Add link</button>
                {form.links.map((l, i) => (
                  <div className="row" key={l.id} style={{ marginTop: 14 }}>
                    <span className="grow"><b>{l.title}</b><br />{l.url}</span>
                    <button className="chip" disabled={!i} onClick={() => move(i, -1)}>Up</button>
                    <button className="chip" disabled={i === form.links.length - 1} onClick={() => move(i, 1)}>Down</button>
                    <button className="chip" onClick={() => { setLink(l); set({ links: form.links.filter((x) => x.id !== l.id) }); }}>Edit</button>
                    <button className="chip" onClick={() => set({ links: form.links.filter((x) => x.id !== l.id) })}>Remove</button>
                  </div>
                ))}
              </>}

              {tab === 4 && <>
                <p>Your page is {done}% complete.</p>
                <div className="bar"><i style={{ width: `${done}%` }} /></div>
                {!ready && <p className="err">Add your name and an available username of at least 3 characters.</p>}
                <button className="btn main" onClick={publish} disabled={!ready || busy === "publish"}>{busy === "publish" ? "Publishing…" : editing ? "Save changes" : "Publish page"}</button>
              </>}
              {error && <p className="err" role="alert">{error}</p>}
            </div>

            <div className="row" style={{ marginTop: 14 }}>
              {tab > 0 && <button className="btn" onClick={() => setTab(tab - 1)}>Back</button>}
              {tab < 4 && <button className="btn main" onClick={() => setTab(tab + 1)}>Next</button>}
              {!editing && <span>Your draft saves on this device.</span>}
            </div>
          </div>

          <aside className="side prev" aria-label="Preview">
            <div className="card">
              {form.avatar ? <img className="pic" src={form.avatar} alt="" /> : <div className="pic" />}
              <h2 style={{ marginBottom: 4 }}>{form.name || "Your name"}</h2>
              {role && <b>{role}</b>}
              <p>{form.aboutme || form.bio}</p>
              {SOCIALS.filter(([k]) => form.socialProfiles[k]).map(([k, l]) => <div key={k}>{l}</div>)}
              {form.links.map((l) => <div key={l.id}>{l.title}</div>)}
              {form.favSong && <div>{form.favSong} by {form.favArtist}</div>}
            </div>
          </aside>
        </main>
      )}
    </>
  );
}
