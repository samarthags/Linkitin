import { publicUser } from "../lib/publicUser";

import { useRef } from "react";
import Head from "next/head";
import { useEffect, useState } from "react";
import clientPromise from "../lib/mongodb";
import ItinScoreBadge from "../components/ItinScoreBadge";

import { PLAT, socialUrl, roleInfo, moods, visibleLink } from "../lib/design";
import QR from "../components/QR";
function linkIcon(title = "") {
  if (/shop|store|buy/i.test(title)) return "fas fa-bag-shopping";
  if (/portfolio|work/i.test(title)) return "fas fa-briefcase";
  if (/video|watch/i.test(title)) return "fas fa-play";
  if (/contact|book/i.test(title)) return "fas fa-envelope";
  return "fas fa-link";
}
const safeUrl = (u = "") => (/^(https?:|mailto:|tel:)/i.test(u) ? u : "#");

function calcAge(dob) {
  if (!dob) return null;
  const t = new Date(),
    b = new Date(dob + "T00:00:00");
  let a = t.getFullYear() - b.getFullYear();
  if (
    t.getMonth() < b.getMonth() ||
    (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())
  )
    a--;
  return a > 0 ? a : null;
}

const track = (username, event, target) =>
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, event, target }),
    keepalive: true,
  }).catch(() => {});

const inks = [
  ["Carbon", "#18191c", "#f8f7ee", "#c7c7bb"],
  ["Cobalt", "#1a3390", "#f3efff", "#98b7ff"],
  ["Clay", "#f4e4d4", "#501c1b", "#ca6141"],
  ["Plum", "#3c1638", "#f7e0dc", "#ef9fa6"],
];
const tau = Math.PI * 2;
function draw(c, user, seed, colors, phase, bend, qr, quality) {
  const ctx = c.getContext("2d");
  ctx.setTransform(c.width / 900, 0, 0, c.height / 1200, 0, 0);
  const [, paper, ink, accent] = colors;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 900, 1200);
  function type(str, x, y, size, width = 760, font = "Arial", weight = 550) {
    ctx.fillStyle = ink;
    ctx.font = weight + " " + size + "px " + font;
    while (ctx.measureText(str).width > width && size > 10)
      ctx.font = weight + " " + --size + "px " + font;
    ctx.fillText(str, x, y, width);
  }
  function line(y) {
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(54, y, 792, 1.5);
    ctx.globalAlpha = 1;
  }
  type("Linkitin", 54, 86, 42, 285, "Arial", 700);
  type(
    "MAGIC     /     " + String(seed % 10000).padStart(4, "0"),
    572,
    82,
    24,
    271,
    "monospace",
  );
  line(116);
  ctx.save();
  ctx.translate(450, 480);
  ctx.rotate(phase * 0.13 + bend.x * 0.46);
  const grad = ctx.createLinearGradient(-235, -245, 208, 258);
  grad.addColorStop(0, ink);
  grad.addColorStop(0.52, accent);
  grad.addColorStop(1, ink);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 1.45;
  const count = quality ? 100 : 70,
    steps = quality ? 420 : 210;
  const lobes = 3 + (seed % 5);
  for (let j = 0; j < count; j++) {
    const z = j / count;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = (i * tau) / steps;
      const r =
        191 +
        74 * Math.cos(z * 3.9 + t * lobes + phase) +
        37 * Math.sin(t * 2 - z * 6 + phase * 0.5) +
        41 * z +
        24 * bend.y * Math.cos(3 * t);
      const a = t + z * (0.42 + bend.x * 0.45) + 0.06 * Math.cos(t * 3 + phase);
      const x = r * Math.cos(a) * 1.05,
        y =
          r * Math.sin(a) * 0.95 +
          38 * Math.sin(t * 2 + phase + z * 3) * bend.y;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
  type(user.name, 49, 928, 106, 793, "Arial", 700);
  line(972);
  type("linkitin.site/" + user.username, 54, 1058, 32, 550, "monospace");
  type("A one-of-a-kind print by Linkitin", 54, 1112, 22, 530);
  if (qr) ctx.drawImage(qr, 664, 994, 182, 182);
}
function PrintStudio({ user, active }) {
  const canvas = useRef(null),
    bend = useRef({ x: 0.28, y: -0.35 }),
    qr = useRef(),
    phase = useRef(0);
  const hash = Array.from(user.username).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) >>> 0,
    19,
  );
  const [index, select] = useState(0),
    [edition, remix] = useState(0),
    [paused, pause] = useState(false),
    [ready, mark] = useState(false),
    [error, fail] = useState(false),
    [revision, refresh] = useState(0);
  const seed = hash + edition * 137;
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    pause(motion.matches);
    let alive = true;
    import("qrcode")
      .then(async (m) => {
        const link = new URL(
          "/" + user.username,
          process.env.NEXT_PUBLIC_BASE_URL || window.location.origin,
        ).href;
        const code = await m.default.toCanvas(link, { width: 420, margin: 4 });
        if (alive) {
          qr.current = code;
          mark(true);
        }
      })
      .catch(() => {
        if (alive) fail(true);
      });
    return () => {
      alive = false;
    };
  }, [user.username]);
  useEffect(() => {
    if (!active) return;
    let frame,
      last = 0;
    function paint(t) {
      if (!last || t - last > 48) {
        if (!paused && last) phase.current += Math.min(80, t - last) * 0.00055;
        draw(
          canvas.current,
          user,
          seed,
          inks[index],
          phase.current,
          bend.current,
          qr.current,
          false,
        );
        last = t;
      }
      if (!paused) frame = requestAnimationFrame(paint);
    }
    paint(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [user, seed, index, paused, ready, revision, active]);
  function save() {
    const c = document.createElement("canvas");
    c.width = 1800;
    c.height = 2400;
    draw(
      c,
      user,
      seed,
      inks[index],
      phase.current,
      bend.current,
      qr.current,
      true,
    );
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = "Linkitin-" + user.username + ".png";
    a.click();
  }
  function move(e) {
    const el = e.currentTarget;
    if (e.type === "pointerdown") el.setPointerCapture(e.pointerId);
    if (!el.hasPointerCapture(e.pointerId)) return;
    const b = el.getBoundingClientRect();
    const norm = (n) => Math.max(-1, Math.min(1, n * 2 - 1));
    bend.current = {
      x: norm((e.clientX - b.left) / b.width),
      y: norm((e.clientY - b.top) / b.height),
    };
    if (paused) refresh((x) => x + 1);
  }
  return (
    <section
      className="inlineMagic"
      aria-label="Magic print studio"
      hidden={!active}
    >
      <header>
        <strong>Magic Studio</strong>
        <button onClick={() => pause((v) => !v)}>
          {paused ? "Play" : "Pause"}
        </button>
      </header>
      <canvas
        width="900"
        height="1200"
        ref={canvas}
        onPointerDown={move}
        onPointerMove={move}
        aria-label={"Generative poster for " + user.name}
      />
      <p>Drag to reshape your print.</p>
      <div className="palette">
        {inks.map(([label, color], i) => (
          <button
            key={label}
            aria-label={label}
            title={label}
            aria-pressed={i === index}
            style={{ background: color }}
            onClick={() => select(i)}
          />
        ))}
        <span>{inks[index][0]}</span>
      </div>
      <div className="buttons">
        <button onClick={() => remix((v) => v + 1)}>↻ Remix</button>
        <button onClick={save} disabled={!ready}>
          Save PNG ↓
        </button>
      </div>
      {error && <p>QR unavailable. Reload to try again.</p>}
    </section>
  );
}

function ProfilePanel({ user, children }) {
  const enabled = user.sponsorEnabled ?? Boolean(user.sponsorAmount);
  const [magic, toggle] = useState(false);
  const [visited, visit] = useState(false);
  const rail = useRef(null);
  function switchPanel(next) {
    if (next) visit(true);
    toggle(next);
    if (
      next &&
      rail.current.getBoundingClientRect().top > window.innerHeight * 0.38
    ) {
      rail.current.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  }
  return (
    <>
      <div
        ref={rail}
        className={"actionRail" + (magic ? " showingMagic" : "")}
        role="group"
        aria-label="Profile actions"
      >
        {enabled && !magic ? (
          <Sponsor key={"support:" + user.username} user={user} />
        ) : (
          <button
            className="give"
            onClick={() => switchPanel(false)}
            aria-pressed={!magic}
          >
            <i className="fas fa-link" aria-hidden="true" />
            Links
          </button>
        )}
        <button
          className="magicLink"
          aria-pressed={magic}
          onClick={() => switchPanel(!magic)}
        >
          {" "}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="21"
            height="21"
            fill="currentColor"
          >
            <path d="M10 3Q11.6 11.4 20 13Q11.6 14.6 10 23Q8.4 14.6 0 13Q8.4 11.4 10 3ZM19 0Q19.8 4.2 24 5Q19.8 5.8 19 10Q18.2 5.8 14 5Q18.2 4.2 19 0Z" />
          </svg>
          Magic
        </button>
      </div>
      {visited && <PrintStudio user={user} active={magic} />}
      {!magic && <div className="regularPanel">{children}</div>}
    </>
  );
}
function Music({ user }) {
  const [noArt, setNoArt] = useState(false);
  const [missing, setMissing] = useState(false);
  const id = /^[a-z0-9]{22}$/i.test(user.favSongTrackId || "")
    ? user.favSongTrackId
    : user.favSongUrl?.match(
        /^https:\/\/open[.]spotify[.]com\/(?:intl-[a-z-]+\/)?track\/([a-z0-9]{22})(?:[?#/]|$)/i,
      )?.[1];
  const song = id || user.favSong;
  const url = id
    ? "https://open.spotify.com/track/" + id
    : "https://open.spotify.com/search/" +
      encodeURIComponent(
        [user.favSong, user.favArtist].filter(Boolean).join(" "),
      );
  if (!song && !user.favouriteArtist) return null;
  return (
    <section
      className={"musicLine" + (song && user.favouriteArtist ? " duet" : "")}
      aria-label="Music"
    >
      {user.favouriteArtist && (
        <div className="fave" title={user.favouriteArtist}>
          {user.artistImage && !noArt ? (
            <img alt="" src={user.artistImage} onError={() => setNoArt(true)} />
          ) : (
            <span className="artistInitial" aria-hidden="true">
              {Array.from(user.favouriteArtist)[0]}
            </span>
          )}
          <span>
            <small>Favourite artist</small>
            <strong>{user.favouriteArtist}</strong>
          </span>
        </div>
      )}
      {song && (
        <div className="record">
          {user.favSongImage && !missing ? (
            <img
              className="sleeve"
              src={user.favSongImage}
              alt=""
              onError={() => setMissing(true)}
            />
          ) : (
            <span className="sleeve" aria-hidden="true">
              <i className="fas fa-music" />
            </span>
          )}
          <div className="recordText">
            <strong title={user.favSong}>
              {user.favSong || "Favourite song"}
            </strong>
            {user.favArtist && (
              <span title={user.favArtist}>{user.favArtist}</span>
            )}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track(user.username, "spotify_play")}
            >
              <i className="fab fa-spotify" aria-hidden="true" />
              Open Spotify
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
function Dots() {
  return (
    <span className="dotLoad" role="status" aria-label="Loading">
      <i />
      <i />
      <i />
    </span>
  );
}
function Sponsor({ user }) {
  const box = useRef(null);
  const [open, toggle] = useState(false),
    [amount, change] = useState("100"),
    [result, set] = useState(null);
  const valid =
    /^\d{2,4}$/.test(amount) && Number(amount) >= 10 && Number(amount) <= 1000;
  const [copied, copyStatus] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!open || !valid) return;
    const stop = new AbortController();
    let alive = true;
    const limit = setTimeout(() => {
      alive = false;
      stop.abort();
      set({ error: true, amount });
    }, 8500);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/sponsor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: user.username,
            amount: Number(amount),
          }),
          signal: stop.signal,
        });
        if (!response.ok) throw Error();
        const { url } = await response.json();
        if (!url.startsWith("upi://pay?")) throw Error();
        const id = new URL(url).searchParams.get("pa");
        if (!id) throw Error();
        if (!alive) return;
        clearTimeout(limit);
        set({ url, id, amount });
        try {
          const qr = await import("qrcode");
          const image = await qr.default.toDataURL(url, {
            width: 560,
            margin: 4,
          });
          if (alive) set({ url, id, image, amount });
        } catch {
          if (alive) set({ url, id, image: false, amount });
        }
      } catch {
        if (alive) {
          clearTimeout(limit);
          set({ error: true, amount });
        }
      }
    }, 300);
    return () => {
      alive = false;
      clearTimeout(timer);
      clearTimeout(limit);
      stop.abort();
    };
  }, [amount, open, attempt, valid, user.username]);
  const choose = (v) => {
    if (v !== amount) {
      set(null);
      change(v);
    }
  };
  const link = (app) => {
    const url = result.url;
    if (/Android/i.test(navigator.userAgent))
      return (
        "intent://pay?" +
        url.split("?")[1] +
        "#Intent;scheme=upi;package=" +
        (app === "Google Pay"
          ? "com.google.android.apps.nbu.paisa.user"
          : "com.phonepe.app") +
        ";end"
      );
    return url.replace(
      "upi://",
      app === "Google Pay" ? "gpay://upi/" : "phonepe://",
    );
  };
  return (
    <>
      <button
        className="give"
        aria-haspopup="dialog"
        onClick={() => {
          toggle(true);
          box.current.showModal();
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z" />
        </svg>
        <span>Sponsor</span>
      </button>
      <dialog
        ref={box}
        className="supportSheet"
        onClick={(e) => {
          if (e.target === box.current) {
            const b = box.current.getBoundingClientRect();
            if (
              e.clientX < b.left ||
              e.clientX > b.right ||
              e.clientY < b.top ||
              e.clientY > b.bottom
            )
              box.current.close();
          }
        }}
        aria-labelledby="tipHeading"
        onClose={() => {
          toggle(false);
          copyStatus(false);
          set(null);
        }}
      >
        <button
          className="dismiss"
          aria-label="Close sponsorship"
          onClick={() => box.current.close()}
        >
          ×
        </button>
        <small className="via">DIRECT UPI</small>
        <h2 id="tipHeading">Support {user.name}</h2>
        <label>
          Enter an amount from ₹10 to ₹1,000
          <span className="rupees">
            ₹
            <input
              onFocus={(e) => e.target.select()}
              inputMode="numeric"
              aria-label="Amount in rupees"
              maxLength={4}
              value={amount}
              onChange={(e) =>
                choose(e.target.value.replace(/[^0-9]/g, "").replace(/^0+/, ""))
              }
            />
          </span>
        </label>
        <div className="quick">
          {["50", "100", "250", "500"].map((n) => (
            <button
              key={n}
              aria-pressed={amount === n}
              onClick={() => choose(n)}
            >
              ₹{n}
            </button>
          ))}
        </div>
        {!valid ? (
          <p role="alert">Enter ₹10 to ₹1,000.</p>
        ) : !result || result.amount !== amount ? (
          <Dots />
        ) : result.error ? (
          <button
            onClick={() => {
              set(null);
              retry((n) => n + 1);
            }}
          >
            Couldn’t load UPI. Try again
          </button>
        ) : (
          <>
            <div className="payReady">
              {result.image && <img alt="Payment QR code" src={result.image} />}
              <div>
                <strong>
                  {result.image ? "Scan to pay" : "Pay directly"} · ₹{amount}
                </strong>
                <button
                  className="upiCopy"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(result.id);
                      copyStatus(true);
                    } catch {
                      copyStatus("manual");
                    }
                  }}
                >
                  {result.id} <i className="far fa-copy" />
                </button>
                {copied === "manual" ? (
                  <input
                    readOnly
                    value={result.id}
                    aria-label="UPI ID"
                    onFocus={(e) => e.target.select()}
                  />
                ) : copied ? (
                  <small role="status">UPI ID copied</small>
                ) : (
                  <small>Tap ID to copy</small>
                )}
              </div>
            </div>
            <div className="payApps">
              {["Google Pay", "PhonePe"].map((app) => (
                <a key={app} href={link(app)}>
                  {app}
                </a>
              ))}
              <a className="payNow" href={result.url}>
                Pay ₹{amount} with UPI
              </a>
            </div>
            <p>
              Check the recipient in your app before paying. If it doesn’t open,
              copy the ID or scan the QR.
            </p>
          </>
        )}
      </dialog>
    </>
  );
}
function Entrance() {
  const [done, finish] = useState(false);
  useEffect(() => {
    let active = true;
    const delay = setTimeout(() => finish(true), 3000);
    const minimum = new Promise((resolve) => setTimeout(resolve, 360));
    const ready = new Promise((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", resolve, { once: true });
    });
    Promise.all([minimum, ready, document.fonts?.ready]).then(() => {
      if (active) finish(true);
    });
    return () => {
      active = false;
      clearTimeout(delay);
    };
  }, []);
  return (
    <div aria-hidden={done} className={"entrance " + (done ? "finished" : "")}>
      <Dots />
      <small>Developed by Samartha GS</small>
    </div>
  );
}
const CSS = `.profile .supportBtn,.profile .payNow{display:flex;align-items:center;justify-content:center;gap:9px;margin:18px auto 0;background:#17181b;color:white;padding:13px 23px;border-radius:99px;font-size:15px;font-weight:650}
.supportSheet{padding:24px;border:none;border-radius:26px;width:min(90vw,364px);margin:auto;text-align:center;color:#202126;overflow-wrap:anywhere}
.supportSheet::backdrop{background:#0c0d1366;backdrop-filter:blur(6px)}
.supportSheet h2{margin:0 0 12px;letter-spacing:-.04em;font-size:23px}
.supportSheet p{font-size:14px;color:#5c6168}
.supportSheet img{display:block;width:min(100%,210px);margin:12px auto 0}
.profile .supportSheet button{margin-top:10px;padding:10px;background:transparent}
*{box-sizing:border-box}
body{margin:0;background:#f0f3f7;color:#1c1d20;font:400 16px/1.5 "DM Sans Variable",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.profile{--tone:color-mix(in srgb,var(--b) 38%,white);--ease:cubic-bezier(.2,0,0,1);background:white;min-height:100svh;max-width:580px;margin:auto;text-align:center;overflow-wrap:anywhere}
.profile :is(h1,p){margin:0}
.profile a{color:inherit;text-decoration:none}
.profile button{font:inherit;color:inherit;cursor:pointer;border:0}
.profile :is(button,a){-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .27s var(--ease),background-color .25s,border-radius .3s var(--ease),box-shadow .3s}
.profile :focus-visible{outline:3px solid #2463b7;outline-offset:3px}
.give i{display:inline-block;margin-right:10px;animation:pulseTip 3s infinite}
.profile .supportSheet{border-radius:20px;padding:28px 20px 20px}
.supportSheet[open]{animation:arrive .32s both}.supportSheet label{font-size:14px;color:#666}
.profile .supportSheet .dismiss{position:absolute;top:0;right:7px;font-size:21px;margin:0}
.supportSheet h2{padding-inline:16px}
.rupees{display:flex;align-items:center;justify-content:center;font-size:36px;color:#191a1d;margin:9px auto}
.rupees input{font:inherit;color:inherit;font-weight:700;border:0;width:4ch;border-bottom:1px solid #ddd}
.quick,.payApps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.profile .quick button,.payApps a{font-weight:600;line-height:1.25;padding:13px 4px;border-radius:10px;background:#f2f3f5;margin:0;font-size:14px}
.profile .quick [aria-pressed=true]{background:#202125;color:white}
.payApps{grid-template-columns:1fr 1fr;margin:12px 0}.profile .payApps .payNow{grid-column:1/-1;border-radius:10px;margin:0}
.profile .supportSheet img{width:min(100%,175px)}
.entrance{position:fixed;z-index:120;inset:0;display:grid;place-items:center;background:white;transition:opacity .36s,visibility .36s;animation:failOpen .1s 3.4s forwards}
.entrance.finished{opacity:0;visibility:hidden;pointer-events:none}
.entrance small{position:absolute;bottom:max(25px,env(safe-area-inset-bottom));font-size:12px;color:#606167}
.dotLoad{display:inline-flex;gap:7px;padding:30px}.dotLoad i{background:#242527;width:8px;height:8px;border-radius:100%;animation:hop .86s ease infinite alternate}
.dotLoad i:nth-child(2){animation-delay:.16s}.dotLoad i:nth-child(3){animation-delay:.32s}
@keyframes hop{50%{transform:translateY(-7px);opacity:.4}}
@keyframes failOpen{to{visibility:hidden;opacity:0}}
@keyframes arrive{from{transform:translateY(14px);opacity:0}}
.profile{--accent:#a93e2a;--line:#e9e5de;--paper:#fffefa;background:var(--paper);color:#22221f}
.etch{width:100%;height:100%;position:absolute;inset:0;color:#c79873;opacity:.34}
.seal{display:grid;place-items:center;width:102px;height:102px;position:relative;z-index:1;border-radius:50%;background:#78382d;color:#fff3de;font:italic 62px/1 Georgia,serif;box-shadow:0 0 0 5px var(--paper),0 0 0 6px #c2a899;letter-spacing:-.055em;padding-right:4px}
.profile .supportSheet{width:min(410px,100%);max-height:93svh;overscroll-behavior:contain;background:var(--paper);color:#211f1e;padding:25px 22px max(24px,env(safe-area-inset-bottom));border-radius:20px;overflow:auto;box-shadow:0 10px 60px #28191022}
.profile .supportSheet::backdrop{background:#20181273;backdrop-filter:blur(5px)}
body:has(.supportSheet[open]){overflow:hidden}
.profile .supportSheet .dismiss{width:42px;height:42px;top:10px;right:10px;padding:0;border-radius:50%;background:#f1eee8}
.via{color:#914b35;letter-spacing:.15em}
.profile .supportSheet h2{margin:6px 0 4px;font-size:26px;line-height:1.2}
.profile .rupees{font-size:37px;gap:3px;margin:13px auto 16px}
.profile .rupees input{background:none;width:4.4ch;text-align:center;border-color:#ab9586}
.profile .quick button{background:#f1eee8}.profile .quick [aria-pressed=true]{background:#252321}
.profile .payReady{display:flex;align-items:center;justify-content:center;gap:12px;border-block:1px solid var(--line);margin:17px 0;padding:11px 0;text-align:left;min-height:131px}
.profile .payReady img{width:min(42%,137px);margin:0;border-radius:9px}
.payReady>div{min-width:0;font-size:14px}.payReady small{display:block;color:#776f67}
.profile .payReady button{font-size:14px;width:100%;margin:0;padding:7px 0;color:#834430;overflow-wrap:anywhere;text-align:left}
.payReady input{width:100%}
.profile .payApps a{border-radius:11px;background:#fff;border:1px solid var(--line)}
.profile .payApps .payNow{background:#242523;color:white;font-size:16px}
.profile .supportSheet p{font-size:12px;line-height:1.5}
@media(max-width:540px){.profile .supportSheet{margin:auto auto 0;border-radius:23px 23px 0 0}}
.profile .supportSheet .rupees input:focus-visible{outline:none;border-color:#834430;box-shadow:0 2px 0 #834430}
body{background:#e7e1d9;color:#30251c}
.profile{--paper:#fbf5eb;--line:#e4d8c8;--brown:#755033;background:var(--paper);color:#30251c;max-width:540px}
.photo{height:clamp(290px,min(112vw,55svh),540px);position:relative;isolation:isolate;background:#ede2d1}
.photo img,.photo:after{position:absolute;inset:0;height:100%;width:100%;object-fit:cover;object-position:center 31%}
.photo img{animation:develop .9s both}
.photo:after{content:"";background:linear-gradient(transparent 54%,#fbf5eb40 66%,#fbf5ebd9 88%,var(--paper));pointer-events:none}
.photo.noPhoto{display:grid;place-items:center;background:linear-gradient(#eaddc9,var(--paper));height:196px}
.seal{background:#63472f;margin-bottom:26px}
.profile .share,.profile .x{display:grid;place-items:center;border-radius:50%;background:#fffaf0cc;width:44px;height:44px;box-shadow:0 2px 8px #2a1b1514;border:1px solid #ffffff88;backdrop-filter:blur(14px)}
.profile .share{position:absolute;right:17px;top:max(17px,env(safe-area-inset-top));z-index:3}
.profile .hello{position:absolute;left:17px;top:max(17px,env(safe-area-inset-top));z-index:2;background:#fffaf0cf;backdrop-filter:blur(14px);line-height:42px;font-size:13px;font-weight:620;padding:0 15px;border:1px solid #fff8;border-radius:32px}
.identity{position:relative}
.profile .identity h1{position:relative;margin:-52px 12px 0;color:#fff4db;font:800 clamp(48px,16vw,86px)/1.13 "Sora Variable",system-ui,sans-serif;letter-spacing:-.064em;paint-order:stroke fill;-webkit-text-stroke:.058em #322519;text-shadow:0 .04em #322519,0 .08em #322519,0 .12em #322519,0 .15em #322519;text-wrap:balance}
.profile .identity h1.long{font-size:clamp(32px,8.5vw,43px);margin-top:-60px}
.profile.mono .identity h1{margin-top:-27px}
.pills,.socials{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px}
.pills{position:relative;margin-top:24px;padding:0 10px}
.profile .pill,.profile .pills button[aria-label^="Itin Score"]{max-width:100%;display:inline-flex;align-items:center;gap:5px;padding:7px 12px!important;background:#eedfc9!important;color:#362718!important;border:1px solid #fffb!important;border-radius:26px;font:620 13px/1.25 "DM Sans Variable",system-ui,sans-serif!important;box-shadow:none!important}
.profile .pill.role{background:#58432d!important;color:white!important}
.content{padding:0 clamp(12px,4.2vw,22px) max(22px,env(safe-area-inset-bottom));min-width:0;container-type:inline-size}
.profile .bio{margin:15px auto 0;font-size:clamp(15px,3.8vw,17px);line-height:1.5;white-space:pre-line;text-wrap:pretty;letter-spacing:-.015em}
.socials:not(:empty){margin:17px auto 0;gap:clamp(7px,3vw,15px)}
.profile .soc{height:44px;border-radius:13px;display:inline-flex;align-items:center;justify-content:center;background:#efe6d8;color:#312417}
.soc{width:44px;font-size:21px}

.actionRail{position:relative;isolation:isolate;display:grid;grid-template-columns:1fr 1fr;width:min(100%,clamp(278px,71vw,338px));background:#57341f;border-radius:99px;margin:17px auto 0;padding:4px;color:#fff8ef}
.actionRail:before{content:"";position:absolute;inset:4px auto 4px 4px;width:calc(50% - 4px);border-radius:99px;background:var(--paper);transition:transform .29s cubic-bezier(.2,.75,.2,1);z-index:-1}
.actionRail{scroll-margin-top:18px}
.profile .actionRail :is(.give,.magicLink){display:flex;align-items:center;justify-content:center;gap:9px;background:none;font-size:clamp(16px,4vw,18px);font-weight:750;letter-spacing:-.035em;border-radius:99px;min-height:42px;padding:0 6px;transition:color .22s}
.actionRail .give svg{fill:currentColor;width:17px;height:17px}
.profile .actionRail .give{color:#392414}

.actionRail.showingMagic:before{transform:translateX(100%)}
.profile .actionRail.showingMagic .magicLink{color:#392414}
.profile .actionRail.showingMagic .give{color:#fff8ef}
.inlineMagic:not([hidden]),.regularPanel{animation:arrive .32s both}
.inlineMagic{max-width:380px;margin:20px auto 0}
.inlineMagic header,.inlineMagic .palette,.inlineMagic .buttons{display:flex;align-items:center;justify-content:space-between;gap:8px}
.inlineMagic header{padding:0 6px 9px;font-size:19px;letter-spacing:-.04em}
.profile .inlineMagic button{background:transparent;padding:10px;font-size:14px;font-weight:650;border-radius:12px}
.inlineMagic canvas{display:block;width:min(100%,40svh);margin:auto;aspect-ratio:3/4;touch-action:none;box-shadow:0 8px 18px #41261820;cursor:grab}
.inlineMagic canvas:active{cursor:grabbing}
.profile .inlineMagic p{font-size:13px;color:#71553e;margin:14px 0 8px}
.inlineMagic .palette{justify-content:center;gap:4px;font-size:14px}
.profile .inlineMagic .palette button{width:44px;height:44px;border-radius:50%;border:7px solid var(--paper);box-shadow:inset 0 0 0 1px #40241020}
.profile .inlineMagic .palette [aria-pressed=true]{outline:2px solid #482c18;outline-offset:-5px}
.palette span{min-width:52px}
.inlineMagic .buttons{margin-top:14px}
.profile .inlineMagic .buttons button{flex:1;min-height:45px;background:#efe4d3}
.profile .inlineMagic .buttons button:last-child{background:#54361f;color:white}
.inlineMagic button:disabled{opacity:.5}
@media(prefers-reduced-motion:reduce){.actionRail:before{transition:none}}
@media(max-width:400px){.profile .pills{gap:5px}.profile .pills .pill,.profile .pills button[aria-label^="Itin Score"]{padding:7px 9px!important;font-size:12px!important}}
.links:not(:empty){display:grid;gap:9px;margin-top:13px}
.profile .link{display:flex;align-items:center;justify-content:center;gap:12px;min-height:48px;padding:7px 16px;background:transparent;border:1px solid #bea997;border-radius:16px;font-size:17px;font-weight:720}
.link .grow{min-width:0}.ic{display:grid;place-items:center;flex:none}.ic img{width:36px;height:36px;object-fit:cover;border-radius:9px}

.musicLine{display:flex;align-items:center;min-width:0;gap:9px;margin:15px auto 0}

.musicLine{margin-top:20px;padding:14px 0 7px;border-top:1px solid var(--line);gap:10px}
.record{order:-1;display:flex;align-items:center;flex:1;min-width:0;gap:clamp(9px,3cqw,15px);text-align:left}
.sleeve{display:grid;place-items:center;width:clamp(60px,20cqw,88px);aspect-ratio:1;object-fit:cover;border-radius:14px;background:#e7d5be;color:#593c29;font-size:21px;flex:none;box-shadow:0 5px 12px #422a1315}
.recordText{min-width:0}
.recordText strong,.recordText span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.28}
.recordText strong{font-size:clamp(17px,5cqw,22px);letter-spacing:-.042em}
.recordText span{font-size:14px;color:#735b48}
.profile .recordText a{display:inline-flex;align-items:center;min-height:36px;gap:5px;color:#245434;white-space:nowrap;font-size:12px;font-weight:730;margin-bottom:-6px}
.recordText i{font-size:17px}
.profile .duet .fave{border-left:1px solid var(--line);box-sizing:content-box;padding-left:8px!important}
.artistInitial{color:white}
.profile .fave{display:flex;align-items:center;gap:10px;min-width:0;padding:6px 14px;flex:1;text-align:left}
.fave img,.artistInitial{display:grid;place-items:center;flex:none;width:46px;height:46px;object-fit:cover;border-radius:50%;background:#564738;font-weight:700;text-transform:uppercase}
.fave span:not(.artistInitial){min-width:0;max-width:100%}
.fave small,.fave strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fave small{font-size:11px;color:#795d45}.fave strong{font-weight:700;font-size:14px}.fave i{margin-left:auto}
.profile .duet .fave{flex:0 0 clamp(64px,20%,98px);flex-direction:column;text-align:center;gap:5px;justify-content:center;padding:0;min-height:70px}
.duet .fave small,.duet .fave i{display:none}.duet .fave strong{font-size:clamp(12px,3vw,13px);letter-spacing:-.025em;line-height:1.2;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.duet .fave img,.duet .artistInitial{width:clamp(44px,12vw,52px);height:clamp(44px,12vw,52px)}
.profile .foot{display:grid;gap:3px;width:fit-content;margin:9px auto 0;padding:7px;font-size:12px;color:#716458}
.foot strong{font:800 13px/1.3 "Sora Variable",sans-serif;color:#392b1f;letter-spacing:.105em}
.profile .sheet{width:min(100%,430px);max-height:92svh;overscroll-behavior:contain;margin:auto;border:none;border-radius:22px;padding:17px 19px max(22px,env(safe-area-inset-bottom));color:inherit;background:var(--paper);text-align:center;overflow:auto}
.sheet[open]{animation:arrive .28s both}.sheet::backdrop{background:#21190970;backdrop-filter:blur(6px)}body:has(.sheet[open]){overflow:hidden}
.sheet .head{display:flex;gap:12px;align-items:center;text-align:left}.head .grow{flex:1;min-width:0}.head b{font-size:19px;line-height:1.22;display:block}.head small{display:block;color:#786958;overflow-wrap:anywhere}.profile .sheet .x{font-size:23px;flex:none}
.sheet input{width:100%;padding:12px}.qrCenter img{width:162px!important;border-radius:14px}.qrCenter>div{gap:6px!important;padding:14px 0!important}.qrCenter a{background:transparent!important;padding:5px 8px!important;font-size:12px!important;color:#654b31!important}
.sharingActions{display:flex;gap:8px}.profile .sharingActions button{background:#eadfce;border-radius:13px;min-height:46px;font-size:14px;font-weight:620;flex:1}.sharingActions i{margin-right:7px}.profile .sharingActions button:last-child{background:#392a1e;color:white}
.profile .shareTip{font-size:12px;margin:15px 0 12px;color:#6f6050}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px 3px}.grid a{display:grid;place-items:center;gap:4px;font-size:12px}.grid i{display:grid;place-items:center;width:43px;height:43px;background:#efe6d8;font-size:20px;border-radius:13px}
.profile :is(button,a):active{transform:scale(.96)}
.up{animation:arrive .42s backwards}

@keyframes develop{from{transform:scale(1.04);opacity:.3}}
@media(max-width:540px){.profile .sheet{margin:auto auto 0;border-radius:21px 21px 0 0}}
@media(max-width:360px){.profile .soc{width:41px}.socials:not(:empty){gap:4px}}
@media(min-width:570px){.profile{margin:26px auto;overflow:hidden;border-radius:30px;min-height:0;box-shadow:0 16px 58px #3b2c1914}}
@media(min-width:970px){body{display:grid;place-items:center;min-height:100svh}.profile{width:min(94vw,1080px);max-width:none;display:grid;grid-template-columns:46% 54%;align-items:center}.content{padding:42px 34px}.identity{align-self:stretch;display:flex;flex-direction:column;padding-bottom:35px}.photo{flex:1;min-height:455px;max-height:700px}.mono .identity{justify-content:center}.photo.noPhoto{min-height:265px;flex:none}.profile .bio{margin-top:0}.mono .seal{width:140px;height:140px}}
@media(prefers-reduced-motion:reduce){.profile *{animation:none!important;transition:none!important}.entrance{display:none}}


.profile .identity h1.medium{font-size:clamp(36px,10vw,52px)}
.profile .identity h1{overflow-wrap:anywhere}
.profile .pills{margin-top:28px}
@media(min-width:970px){.profile .identity h1:not(.medium,.long){font-size:min(7.5vw,82px)}}
@keyframes driftIn{from{opacity:0;translate:0 9px}to{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:no-preference){
.profile :is(.hello,.share,.pills>*,.cake span,.soc,.actionRail,.record,.fave,.foot,.grid a,.sharingActions button,.sheet[open] b){animation:driftIn .54s cubic-bezier(.2,.8,.3,1) backwards}
.profile .pills>*{animation-delay:.14s}.profile .pills>:nth-child(2){animation-delay:.2s}.profile .pills>:nth-child(3){animation-delay:.26s}
.profile .actionRail{animation-delay:.31s}.profile .fave{animation-delay:.12s}
.profile :is(.soc,.link,.share,.pill,.recordText a,.grid a,i,.ic,.foot,.actionRail svg){transition:translate .24s,scale .24s,background-color .24s,color .24s}
@media(hover:hover){.profile :is(.soc,.link,.foot,.share,.grid a):hover{translate:0 -2px}.profile .link:hover{background:#f2e6d5}.profile :is(button,a):hover :is(i,.ic,svg){scale:1.09}}
}

`;

const delay = (n) => ({ animationDelay: `${n * 52}ms` });

export default function ProfilePage({ user, pageUrl }) {
  const [broken, setBroken] = useState(false);

  const [birthday, setBirthday] = useState(false);
  const [copied, setCopied] = useState(false);
  const sheet = useRef(null);

  useEffect(() => {
    if (user?.username) track(user.username, "view");
  }, [user?.username]);

  const name = user?.name || "Profile not found";
  const title = user
    ? `${user.name} (@${user.username}) | Linkitin`
    : "Not Found | Linkitin";
  const bio = user?.aboutme || user?.bio || "";
  const desc = bio.slice(0, 150) || `${name} on Linkitin`;

  const [, role, badgeIcon] = roleInfo(user?.interests?.role);
  const [clock, setClock] = useState(null);
  const age = clock && calcAge(user?.dob);

  const [a, b, ink] = moods[user?.mood] || ["#e9effa", "#a8ccff", "#174987"];
  useEffect(() => {
    const size = window.matchMedia("(max-width:767px)");
    const update = () => setClock({ date: new Date(), small: size.matches });
    update();
    size.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    const timer = setInterval(update, 15000);
    return () => {
      clearInterval(timer);
      size.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  const hour = clock?.date.getHours();
  const hello =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const socials = Object.entries(user?.socialProfiles || {}).filter(
    ([k, v]) => PLAT[k] && typeof v === "string" && v.trim(),
  );

  const [manual, setManual] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
    } catch {
      setManual(true);
    }
  };
  const u = encodeURIComponent(pageUrl || "");
  const shares = [
    ["WhatsApp", "fab fa-whatsapp", `https://wa.me/?text=${u}`],
    ["Telegram", "fab fa-telegram", `https://t.me/share/url?url=${u}`],
    [
      "Facebook",
      "fab fa-facebook-f",
      `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    ],
    ["X", "fab fa-x-twitter", `https://twitter.com/intent/tweet?url=${u}`],
    [
      "LinkedIn",
      "fab fa-linkedin-in",
      `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    ],
    ["Email", "fas fa-envelope", `mailto:?body=${u}`],
    ["SMS", "fas fa-comment-sms", `sms:?body=${u}`],
    ["Reddit", "fab fa-reddit-alien", `https://reddit.com/submit?url=${u}`],
    [
      "Tumblr",
      "fab fa-tumblr",
      `https://www.tumblr.com/widgets/share/tool?canonicalUrl=${u}`,
    ],
    [
      "Threads",
      "fab fa-threads",
      `https://www.threads.net/intent/post?text=${u}`,
    ],
    ["Bluesky", "fas fa-feather", `https://bsky.app/intent/compose?text=${u}`],
    [
      "LINE",
      "fab fa-line",
      `https://social-plugins.line.me/lineit/share?url=${u}`,
    ],
  ];

  const jsonLd = user && {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,
    mainEntity: {
      "@type": "Person",
      name: user.name,
      image: user.avatar || undefined,
      alternateName: "@" + user.username,
      knowsAbout: user.interests?.skills,
      description: bio,
      sameAs: socials
        .filter(
          ([k]) =>
            k !== "email" &&
            k !== "whatsapp" &&
            socialUrl(k, user.socialProfiles[k]) !== "#",
        )
        .map(([k, v]) => socialUrl(k, v)),
    },
  };

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />
        <meta name="theme-color" content="#faf4ea" />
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
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
            }}
          />
        )}

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      {!user ? (
        <main>
          <h1>Profile not found</h1>
          <p className="bio">This username doesn't exist yet.</p>
          <a className="foot" href="/create">
            Create your profile
          </a>
        </main>
      ) : (
        <main
          className={"profile" + (!user.avatar || broken ? " mono" : "")}
          style={{ "--a": a, "--b": b, "--ink": ink }}
        >
          <Entrance />
          <div className="identity">
            <div
              className={"photo" + (!user.avatar || broken ? " noPhoto" : "")}
            >
              {user.avatar && !broken ? (
                <img
                  src={user.avatar}
                  onError={() => setBroken(true)}
                  alt={name}
                />
              ) : (
                <>
                  <svg
                    className="etch"
                    viewBox="0 0 500 180"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 28 }, (_, i) => (
                      <path
                        key={i}
                        d={
                          "M-30 " +
                          (30 + i * 4) +
                          " Q55 " +
                          (165 - i * 6) +
                          " 176 " +
                          (55 + i * 3) +
                          " T535 " +
                          (108 - i * 4)
                        }
                        fill="none"
                        stroke="currentColor"
                        strokeWidth=".8"
                      />
                    ))}
                  </svg>
                  <span className="seal">{Array.from(name)[0]}</span>
                </>
              )}
              <button
                className="share"
                aria-haspopup="dialog"
                onClick={() => {
                  setManual(false);
                  setCopied(false);
                  sheet.current.showModal();
                  track(user.username, "share");
                }}
                aria-label="Share"
              >
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 15V2m-4 4 4-4 4 4M7 10H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2" />
                </svg>
              </button>
            </div>

            {clock && <p className="hello">{hello}</p>}
            <h1
              className={
                name.length > 15
                  ? "up long"
                  : name.length > 9
                    ? "up medium"
                    : "up"
              }
              style={delay(1)}
            >
              {name}
            </h1>

            <div className="pills">
              {age && (
                <button
                  className="pill cake"
                  aria-pressed={birthday}
                  title="Switch between age and birthday"
                  onClick={() => setBirthday((b) => !b)}
                >
                  <i className="fas fa-cake-candles" aria-hidden="true" />
                  <span key={String(birthday)} aria-live="polite">
                    {birthday
                      ? new Date(user.dob + "T00:00:00").toLocaleDateString(
                          "en-GB",
                          { day: "numeric", month: "short", year: "numeric" },
                        )
                      : age + " y/o"}
                  </span>
                </button>
              )}
              {role && (
                <span className="pill role">
                  <i className={"fas fa-" + badgeIcon} />
                  <span>{role}</span>
                </span>
              )}
              <ItinScoreBadge username={user.username} />
            </div>
          </div>
          <div className="content">
            {bio && (
              <p className="bio up" style={delay(3)}>
                {bio}
              </p>
            )}

            <div className="socials">
              {socials.map(([k, v], index) => (
                <a
                  key={"social:" + k}
                  className="soc"
                  style={delay(4 + Math.min(index, 7))}
                  href={socialUrl(k, v)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={PLAT[k][3]}
                  onClick={() => track(user.username, "social_click", k)}
                >
                  <i className={PLAT[k][0]} />
                </a>
              ))}
            </div>
            <ProfilePanel user={user} key={user.username}>
              <div className="links">
                {(user.links || [])
                  .filter((l) => visibleLink(l, clock?.date, clock?.small))
                  .map((l, i) => (
                    <a
                      key={l.id || i}
                      className="link up"
                      style={delay(4 + Math.min(i, 4))}
                      href={safeUrl(l.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => track(user.username, "link_click", l.id)}
                    >
                      <span className="ic">
                        {/^(https:|data:)/.test(l.icon || "") ? (
                          <img src={l.icon} alt="" />
                        ) : (
                          <i
                            className={
                              /^fa[sb] /.test(l.icon || "") &&
                              l.icon !== "fas fa-link"
                                ? l.icon
                                : linkIcon(l.title)
                            }
                          />
                        )}
                      </span>
                      <span className="grow">{l.title}</span>
                    </a>
                  ))}
              </div>

              <Music
                key={
                  "music:" +
                  user.username +
                  ":" +
                  user.favSongTrackId +
                  ":" +
                  user.artistId
                }
                user={user}
              />
            </ProfilePanel>
            <a href="/" className="foot">
              <strong>LINKITIN</strong>
              <span>Create your free profile</span>
            </a>
          </div>
          <dialog
            className="sheet"
            ref={sheet}
            aria-label="Share profile"
            onClick={(e) => {
              if (e.target === sheet.current) {
                const b = e.target.getBoundingClientRect();
                if (
                  e.clientX < b.left ||
                  e.clientX > b.right ||
                  e.clientY < b.top ||
                  e.clientY > b.bottom
                )
                  e.target.close();
              }
            }}
          >
            {" "}
            <div className="head">
              <div className="grow">
                <b>Share {name}’s page</b>
                <small>{pageUrl}</small>
              </div>
              <button
                autoFocus
                className="x"
                onClick={() => sheet.current.close()}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            {manual && (
              <input
                aria-label="Profile link"
                readOnly
                value={pageUrl}
                onFocus={(e) => e.target.select()}
                onClick={(e) => e.target.select()}
              />
            )}
            <div className="qrCenter">
              <QR url={pageUrl} />
            </div>
            <div className="sharingActions">
              {" "}
              <button onClick={copy}>
                <i className={copied ? "fas fa-check" : "far fa-copy"} />
                {copied ? "Copied" : "Copy link"}
              </button>
              {clock && typeof navigator !== "undefined" && navigator.share && (
                <button
                  onClick={async () => {
                    try {
                      await navigator.share({ url: pageUrl, title: name });
                    } catch (e) {
                      if (e.name !== "AbortError") copy();
                    }
                  }}
                >
                  <i className="fas fa-share-from-square" />
                  More apps
                </button>
              )}
            </div>
            <p className="shareTip">
              Scan the code or share the link in your favourite app.
            </p>
            <div className="grid">
              {" "}
              {shares.map(([label, icon, href]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className={icon} style={{ color: "inherit" }} />
                  {label}
                </a>
              ))}
            </div>
          </dialog>
        </main>
      )}
    </>
  );
}

export async function getServerSideProps({ params }) {
  const username = params.username.toLowerCase();
  const pageUrl =
    (process.env.NEXT_PUBLIC_BASE_URL || "https://linkitin.site").replace(
      /\/$/,
      "",
    ) +
    "/" +
    username;
  const db = (await clientPromise).db(process.env.DB_NAME);
  const fields =
    "username sponsorEnabled sponsorAmount name dob aboutme socialProfiles interests.role favSong favArtist favouriteArtist artistImage artistId favSongImage favSongUrl favSongTrackId links avatar greeting mood".split(
      " ",
    );
  const projection = {
    _id: 0,
    ...Object.fromEntries(fields.map((f) => [f, 1])),
  };
  const user = await db
    .collection("users")
    .findOne(publicUser(username), { projection });
  if (!user) return { notFound: true };
  user.interests = { role: user.interests?.role || "" };
  delete user.bio;
  return { props: { pageUrl, user: JSON.parse(JSON.stringify(user)) } };
}
