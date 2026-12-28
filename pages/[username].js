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

function birthDetails(value, today) {
  if (!today || typeof value !== "string") return null;
  const date = value.split("T")[0];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const day = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10) !== date) return null;
  const month = day.getUTCMonth();
  let age = today.getFullYear() - day.getUTCFullYear();
  if (today.getMonth() < month ||
      (today.getMonth() === month && today.getDate() < day.getUTCDate())) age--;
  if (age < 1) return null;
  const dob = day.toLocaleDateString("en-GB", {
    day:"numeric", month:"short", year:"numeric", timeZone:"UTC"
  });
  return { age: age + " y/o", dob };
}

function BirthdayBadge({ details }) {
  const [birthday, setBirthday] = useState(false);
  useEffect(() => {
    let timer;
    function schedule() {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(() => setBirthday(prev => !prev), 4000);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [birthday]);
  return (
    <button type="button" className="pill cake" aria-pressed={birthday}
      aria-label={"Age " + details.age + ", born " + details.dob + ". Switch display"}
      onClick={() => setBirthday(prev => !prev)}>
      <i className="fas fa-cake-candles" aria-hidden="true" />
      <span className="dateSwap" aria-hidden="true">
        <span data-on={!birthday}>{details.age}</span>
        <span data-on={birthday}>{details.dob}</span>
      </span>
    </button>
  );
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
  type("Fraame", 54, 86, 42, 285, "Arial", 700);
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
  type("fraa.me/" + user.username, 54, 1058, 32, 550, "monospace");
  type("A one-of-a-kind print by Fraame", 54, 1112, 22, 530);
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
    a.download = "Fraame-" + user.username + ".png";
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
  const tabs = [["Home","fa-house"],["Magic","fa-wand-magic-sparkles"]];
  if (enabled) tabs.push(["Sponsor","fa-heart"]);
  const [current, select] = useState(0);
  const [visited, visit] = useState(false);
  const rail = useRef(null);
  function switchPanel(i) {
    select(i);
    if (i === 1) visit(true);
    const bar = rail.current;
    if (i !== 0 && bar.getBoundingClientRect().top > innerHeight * .55) {
      bar.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
    }
  }
  function navigate(e) {
    const n = tabs.length;
    const i = {ArrowRight:(current+1)%n,ArrowLeft:(current+n-1)%n,Home:0,End:n-1}[e.key];
    if (typeof i !== "number") return;
    e.preventDefault();
    rail.current.children[i].focus({preventScroll:true});
    switchPanel(i);
  }
  return (
    <>
      <div ref={rail} className="actionRail" data-size={tabs.length} role="tablist" aria-label="Profile sections" onKeyDown={navigate}
        style={{"--tabs":tabs.length,"--offset":current*100+"%"}}>
        {tabs.map(([label,icon],i)=>(
          <button key={label} type="button" role="tab" id={"tab-"+i} aria-controls={"panel-"+i}
            aria-selected={current===i} tabIndex={current===i?0:-1} onClick={()=>switchPanel(i)}>
            <i className={"fas "+icon} aria-hidden="true"/>{label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="panel-0" aria-labelledby="tab-0" hidden={current!==0} tabIndex={0}>{children}</div>
      <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" hidden={current!==1} tabIndex={0}>
        {visited && <PrintStudio user={user} active={current===1}/>}
      </div>
      {enabled && <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden={current!==2} tabIndex={0}>
        {current===2 && <Sponsor user={user}/>}
      </div>}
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
const UPI_APPS = [
  {
    name: "Google Pay",
    pkg: "com.google.android.apps.nbu.paisa.user",
    scheme: "gpay://upi/pay?",
    icon: "data:image/jpeg;base64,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",
  },
  {
    name: "PhonePe",
    pkg: "com.phonepe.app",
    scheme: "phonepe://pay?",
    icon: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QB6RXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAABJKGAAcAAAAiAAAAUKABAAMAAAABAAEAAKACAAQAAAABAAAAZKADAAQAAAABAAAAZAAAAABBU0NJSQAAAE1DT0xGRERSRzVQV1VKWkdUQVJIQTJCNFhF/+0AOFBob3Rvc2hvcCAzLjAAOEJJTQQEAAAAAAAAOEJJTQQlAAAAAAAQ1B2M2Y8AsgTpgAmY7PhCfv/AABEIAGQAZAMBIgACEQEDEQH/xAAfAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgv/xAC1EAACAQMDAgQDBQUEBAAAAX0BAgMABBEFEiExQQYTUWEHInEUMoGRoQgjQrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+fr/xAAfAQADAQEBAQEBAQEBAAAAAAAAAQIDBAUGBwgJCgv/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2wBDAAICAgICAgMCAgMEAwMDBAUEBAQEBQcFBQUFBQcIBwcHBwcHCAgICAgICAgKCgoKCgoLCwsLCw0NDQ0NDQ0NDQ3/2wBDAQICAgMDAwYDAwYNCQcJDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ3/3QAEAAf/2gAMAwEAAhEDEQA/APg+iiiv7MP0wKKKKACiug8OeE/FPjHUF0rwlo9/rV42MQWFtJcyc9MiNWwPc4FeueK/2Xfj/wCCPDD+MfE/grULPSYU82eYGKZrePu80cUjyRqO5ZQB3xXLWx2GpTVKrUipPZNpN+iM5VYRajJpM8DooorqNAooooAKKKKACiiigD//0Pg+iiiv7MP0wKKKKAPsD9kj9qa+/Z28SXFhq1t9v8Ia5NG2qQxIDc28ijYtzCerFF4aMnDL0w2M/wBBXh/xD4a8d+G7XxB4eu7fV9F1a38yGeIiSGeGQYIIP4qysMg5BAORX8mtfWn7Lf7Vfif9njXhY3Xm6p4M1CYNqOl7stCzYBubXJwsoH3l4WQDBwcMPzXjbghZinjsErVluv5rflLt32fc8TNMq9t+9pfF+f8AwT0f9tb9k2X4M65J8QvAlqzeCNWn/eQoCf7IupD/AKo/9O8h/wBUx+6f3Z/hLfAlf1WaXqvw++Nnw+F5YSWviPwt4jtGjdSN8U0Mg2vG6nlHU8MpwyMOxFfz/ftWfszaz+zx4z22glvPCGryO+j37/MU7m1nYDHnRjoePMT5hyGAXAvF0sWv7MzB2rR0V95JdH/eXXvvvcWVZi6n7it8S/H/AIJ8qUUUV+lnuBRRRQAUUUUAf//R+D6KKK/sw/TAr90/2Uv2a/2fPHP7P3g/xT4g8H6XrGq31rK19dzb5JHnWeRGDHfgFdu3aAMYr8LK9A8JfFn4ofD+ym0/wP4s1jQbWd/NkgsLyWCJpMY3FFYLuI6nGTXzfE+T4vMcLGjg6zpyTvdNq6s1bTXrf5HFj8NUrU1GnLldz+hr/hj79mX/AKJ5o/8A37f/AOLo/wCGPv2Zf+ieaP8A9+3/APi69F+C2pahrPwf8Eavq1zLeX174e0u4ubiZi8s00ttGzu7HkszEkk9TX5Zf8FAPjF8V/AXxusdF8E+LtY0Kwfw/aXDW1hdyQRNK89yrOVUgbiFAJ9AK/Dclo5vmOYSy+ni5KSvq5Stp8z5TCxxFes6KqNPXq+h+rXw/wDhX8PvhXZ3Wn/D3RLfQrW9kE08FqXETyKMb9jMyhscEgAkAZ6Ctfxl4I8JfEPQZvC/jfSbbWdKuGR5LW7TeheM7lYdwynoQQf1r8AvgT+0H8dNc+NfgTRtZ8feIb2wvvEOm29zbT38rxTQyToro6k4ZWBwQeor+iaubijI8Zk+KhLEVueclzcybvppu9bkY/CVMNUTnK7etz5c1b9i79mXVtNudO/4QWwsjcRsguLMyQ3ERI4eNw/DKeRkEeoI4r+cvXtNGi69qejK5lGn3tzaByMFxBI0e4jsTtzX0v8AFj9of48aZ8UPGWlad8QfEVtZ2mv6pbwQRahMkcUMd1IiIgDcKqgAAdAK+VpJJJpHmlZnkkYs7McszMckknkknkmv2rg/JsxwMJzxuI9opqLSbbtvff1W3Y+oy3C1qSbqz5r2GUUUV9qemFFFFAH/0vg+iiiv7MP0wKQ9DS0UAf1JfAP/AJId8Pv+xY0j/wBJIq/Hf/gpb/ycDp3/AGLNl/6UXVfp9+xj43s/HH7OHg65glD3GkWY0W8QHmObT/3QB92jCOPZhXi37bn7JXin47Xej+Ofh3LbNr2lWrafc2N3J5C3VrvMkZjlIKrJG7vw+AwbqCOf544axlHLOJqn12XKrzjd7J30v5eZ8bgakaGOftXbdH5Dfs6f8l9+HX/Yz6V/6UpX9Q1fhz8Cf2F/2hfDvxY8KeLvFGmafpOm6DrFnqNy0uoRTSPHbSrIyxpb+blmC4G4qPU1+41beJmZYXF4ui8LUU0ou9nfr5FZ5Xp1KkfZyT06H8rnxl/5LB46/wCxl1f/ANLJa82r0n4y/wDJYPHX/Yy6v/6WS15tX7xgv93p/wCFfkfW0/gXogooorpLCiiigD//0/g+iiiv7MP0wKKKKAPqP9mD9p/xJ+zj4juJYrc6t4a1Yp/ael79jFk4WeBjkLMo4OfldflbGFZf2Q8LftzfszeJ7CO7k8Wx6LMwy9rq0EttNGfQna0Tf8BdhX85lFfHZ9wPlua1frFW8Z9XG2vqmmvnuebi8qoYiXPLR+R/SZD+2T+zvqHiTR/COgeKV1rVdcv7fT7WHT7eaVfOuXEaF5CixqoJ5O7OOxr6gr+XX9niSOH49fDuSVgiL4n0rLMcAf6Snev6iq/HON+GsNk1alSwzb5k227d/JI+azTAww0oxg3r3P5XPjL/AMlg8df9jLq//pZLXm1ek/GX/ksHjr/sZdX/APSyWvNq/ovBf7vT/wAK/I+0p/AvRBRRRXSWFFFFAH//1Pg+iiiv7MP0wKKKKACiiigCSKWWCVJ4HaOSNg6OhKsrKchgRyCDyCOQa+y9K/b+/ac0rTYNN/t+yvPs8YjFxd6fDLcOFGAXcBdzerEZPU5NfGFFcONyzCYxJYulGdtrpO33mVWhTq/xIp+poavqt/rurXuuarMbi+1G5mu7mUgAyTTuZJGIGANzMTgDFZ9FFdqSSstjVIKKKKYBRRRQB//V+D6KKK/sw/TAooooAKKKKACiiigAooooAKKKKACiiigD/9k=",
  },
  {
    name: "Paytm",
    pkg: "net.one97.paytm",
    scheme: "paytmmp://pay?",
    icon: "data:image/jpeg;base64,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",
  },
];
function Sponsor({ user }) {
  const amountField = useRef(null);
  const [showQR, reveal] = useState(false);

  const [amount, change] = useState(""),
    [result, set] = useState(null);
  const valid =
    /^\d{2,4}$/.test(amount) && Number(amount) >= 10 && Number(amount) <= 1000;
  const [copied, copyStatus] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!valid) return;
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
        const query = new URL(url).searchParams;
        if (
          query.get("cu") !== "INR" ||
          Number(query.get("am")) !== Number(amount)
        )
          throw Error();
        const id = query.get("pa");
        if (!id) throw Error();
        if (!alive) return;
        clearTimeout(limit);
        set({ url, id, amount });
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
  }, [amount, attempt, valid, user.username]);
  const choose = (v) => {
    if (v !== amount) {
      set(null);
      reveal(false);
      copyStatus(false);
      change(v);
    }
  };
  useEffect(() => {
    if (!showQR || !result?.url) return;
    let alive = true;
    const url = result.url;
    import("qrcode")
      .then((qr) => qr.default.toDataURL(url, { width: 560, margin: 4 }))
      .then((image) => {
        if (alive)
          set((prev) => (prev?.url === url ? { ...prev, image } : prev));
      })
      .catch(() => {
        if (alive)
          set((prev) => (prev?.url === url ? { ...prev, image: false } : prev));
      });
    return () => {
      alive = false;
    };
  }, [showQR, result?.url]);
  const link = (app) => {
    const query = result.url.slice("upi://pay?".length);
    return /Android/i.test(navigator.userAgent)
      ? "intent://pay?" +
          query +
          "#Intent;scheme=upi;package=" +
          app.pkg +
          ";end"
      : app.scheme + query;
  };
  return (
    <section className="supportSheet" aria-labelledby="tipHeading">
        <small className="via">DIRECT UPI</small>
        <h2 id="tipHeading">Sponsor me</h2>
        <label>
          Enter an amount from ₹10 to ₹1,000
          <span className="rupees">
            ₹
            <input
              onFocus={(e) => e.target.select()}
              inputMode="numeric"
              aria-label="Amount in rupees"
              ref={amountField}
              placeholder="0"
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              value={amount}
              onChange={(e) => {
                const v = e.target.value.trim();
                if (/^\d*$/.test(v)) choose(v.replace(/^0+(?=\d)/, ""));
                else choose("");
              }}
            />
          </span>
        </label>
        {!valid ? (
          amount && <p role="alert">Enter ₹10 to ₹1,000 in whole rupees.</p>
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
              {showQR &&
                (result.image ? (
                  <img alt="Payment QR code" src={result.image} />
                ) : result.image === false ? (
                  <small role="alert">
                    QR unavailable. Use an app or copy the ID.
                  </small>
                ) : (
                  <Dots />
                ))}
              <div>
                <strong>
                  {showQR && result.image ? "Scan to pay" : "Pay directly"} · ₹
                  {amount}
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
              <button
                type="button"
                className="makeQR"
                aria-expanded={showQR}
                onClick={() => {
                  reveal(!showQR);
                  amountField.current.blur();
                }}
              >
                <i className="fas fa-qrcode" aria-hidden="true" />
                {showQR ? "Hide QR" : "Generate QR"}
              </button>
              {UPI_APPS.map((app) => (
                <a key={app.pkg} href={link(app)}>
                  <img alt="" width="32" height="32" src={app.icon} />
                  {app.name}
                </a>
              ))}
              <a className="payNow" href={result.url}>
                Pay ₹{amount} with any UPI app
              </a>
            </div>
            <p>
              Check the recipient in your app before paying. If it doesn’t open,
              copy the ID or scan the QR.
            </p>
          </>
        )}
      </section>
  );
}
const CSS = `/* Copyright 2018 The Manrope Project Authors (https://github.com/googlefonts/manrope)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
 */
@font-face{font-family:FraameManrope;src:url(data:font/woff2;base64,d09GMgABAAAAAFwkABMAAAAA6ZQAAFu1AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGlAb5hgckGA/SFZBUoNjBmA/U1RBVIECAIReL2oRCAqBpgyBhWILhDQAMIGSMgE2AiQDiGQEIAWGeAcgDAcb7dU14m1/JFA7AalcM99v0hoZCDYOIBkb67OQbnFSMWb//9cEOcZoYH8D1aoXKWR2VWK5NVvVyMHBq4JVuGnv08SlW4+esQnaJDOfSV+w8ltPxtpvZjnp8q904LzxaCXbeamvvjN0wsvQXOYQLH8QAOoLdH/zmqcmYcuGIUSKGARBRAg0B3falDrxr8yqfyCBodIXPvRWoyn/y9mywyIYC1lngDs5IiHxTh7+3+5597n3zsz7cAx1Zpc1EausXwWdUMUl2cF45+f5d7P/tc85SQ4hhACHEEKIIUSIIcRIEREjJuEjIiqlFClFtBqRIkUHqSK1XhIoQy3P6/jsz/H2ppYytmWQOgwyihYRKaWIFCnNBYSIiBBDRMRAMRx8f7WEt78EmCDWyYrX7XApfNVY7+vumd2rr0Gy+mwUSww4ICtiRKxKRZM78OnTaY9sKR07pTEOJiwuDX99CdFlRQZZUWQZN62CRTFWQDQ5bL3tsZ52cjhubaftx1YaGoK5dUNG5cixAQNGpIwR5TZ6xOoWjBE5quMVWhwg1iutkgY2Yb72R+knn8J/tBbYq+oeXMAAo+owGhUVofrPBkkxsIsivBv4nHskuaO/bVhh83bOpHyhxfO11T4IN5rT2EqCRihUjRiNnnjk06urR5LqURxlHYX7N1+uhec/jvX3LeCOL7V+qvcjKSk4crwKWPZAaptx69qdQ754D5IgNMKQcN+m38yyS5IZSvhXm75zX907oZNOaue3AqwBS4Q6I6sR51MO+3ub6TopdFwCQYX3amV5/T1cF8IJwCSpOIRudszOsU4cP8dKjhiQsosQaaQxYMQ0UoZGSnmMi1p0v6Xb2rHm/72pVul/gKgBuQ4cS63FGm61TKCxsbjGuHQ33LPR/7/RH/3RJNUwNwIalAYEgRFAuQZI1TVAcemAFglJ45zMOkutdR/EcBd0c5BI7ciecS4y3oY22lh10YUbThBueOGlxgfJxell4UXn/d6p0rUhXwsWtbwEWH761zloEawi3Z0jJ+4ctIRQK6hwwEJ9v0zptkZyyN+ZbhldCQmw/U74TsxGaG8Vn56U0e45R5gjDxFaABqmTIgBNsoAG3Fk+9/remYuxXokXrNslmCCiHnlr/R176c19HLbmyqK0C1FEaIus1wPsZQhlHKPPv/2M9b8UKn5/eWuq22mN5IiIjyFjI5/gAV4Xr4YlM56IwFnFrMQAraAAcsB86Hd6YEXeAMBrruttqG9xzJmd7bUnlyTuuYEY7vQDl9JZlLTIva4yeQgPLFZsyA8tba+AeFZy3YZQgSg4fzR98wvtTJIoEBAaTyYMCS8Kp0DBxZniAdlJdVD4tDdWdapVEfZXgPblwCpummdiy7K5Lops2a6GK4RVtF7gmIUe1Lso2rLVmqiVOo2OxQj/dHpG262Ts2GMVqNuQCmXwFrEue1KP+dZicgeKh0y213/OwXg6xsnrKb9gzGW6VKbPUuIzT4EeaGGzBt2iDt2iEdOiCdOiFduiCDBjFYWTFMeAI3ZQrOxobpqadY7OxI06a5eeYZdxhSpUrMWCfSEN6JOXEn4WTMzIKEiAfm6lh3EZr1859V4rC8IbNHItT6vper9FdVPvaJ+nQr3XUPrjyVxLNbs+7AlAkUMH8EYhlYLzs99GOpa1qyLVnWvALekbHTKKjfEqNcnvqCuSPQoXh9tZlIqOJ3+2IiuAcxBCh5RT+QMDMSeuuNJ5Nfd2oEsEi/Hp0bWmjT7Ior6tSqc8FnqhXKk7WRRrUdiI9yFT5SmRT5HhHPr/sjvWvAHywGjbJ5Blc/zYbLmrGlgkK2YKnMVIMvMB/aMJ3kR7hBwxoW8CK1p+7KH6V4lsyvCxnlmZd3ZDDloFcTV/OM+WHKSgNTX+OXVW4C9183lMvQkaYr/lxPNTJz3mGr+fqK7HzFxbiCMTeVirgYnzOov2LLpYrDDNF3aYg0I4etDW/qIJ8Lf+p3QCNiNFW+Aq3cemC5Zs7lM9TQm4TSlktvFkg/1lQ7Jn+PMDSSNH4uSHtyjFJnGIY8+RhXNodfvhQfdtUarqLR7CiVDLaVyPk0cW+eoy8ZV5Fcs5Vq7tUp+K3C2M5n1sOvzgfdE3VOL7Mg2v7uVninjpSXYrfKXnY6MQZfbyUq4t7jri6ws8tllW6tz/i4yuWgOTqUG6PlZV9LtsU4OfPXTszyR3A+NyxJttS2th2tN8DsnVt52SQtWA5/S52kdTHgEtfd9je5Ukaav0eciGKG7XY92//+Wwz5j7EW2qZ3SRdR53sExu/Lazf3dkiObc8Q9XoU7geEtyUxCK0tpO2Xrb9Fyqe7vCxRpxxJ36n732k6TGqZtZNo0GvnF3i+33thw8z3vptpl4RruzsdgA1R0X2bDpW4W2VFFYutxNubDl2Z/NtWhfm1VastFXTSpx0TbRLg5/fx+goW5XMulwVi4WatwFKikWKYknIVR5mRIs6i6e28VKx58qWl9Xn1W7t+DCD1Pox/eUO4p3sMsS3N16iNRgXQK4/u82QN1CeUq+Iye+jc0HcYqpJcLRVuo6VqXm5J3wD49SsfX79LHbiMUMm52PRPp0iOVpu7kvM1Em1xkJdMa/8F48OXr7mXkWMVuqkizi1xVtDknks6UE6LwkWauH/S1YlexuERWu/SCv/QOJ+Rl7ZaXBnmv7HFyWONHH8pFbfa4ExHc/W2t2Wl6rTabplJG26LEQHGZaUEUzYAe7mEYqm2q+tT42yLcD0BL4nVv5yXulF/WTh10D9lqjPU91JkWqD/Fo76t+GODUm/POmVIXWp0tb/uxywwrgQb2AJFG98fD4CBKIEkfOj8KYVdsqyVbZjdqhU6aBbuhQYNOgoK6tjbKaVeOaZE8CMEcAI6EaABSPArBFg9ghQR4B5I8AwApQRKOIhJAIb2wru3GEoFAwfH0OAADISEh6CyGHChMGEC8enouJptdewRFqLJ0oUrnWiuVlvPT8xdJj09BjiJEASJQqy2WZIkq3YUqQIsM02lO22E9rhTaQMGULstJNIpkykt2Tx8ra3MWTbBzEw8LLfflK5coU74ABfefJ4y5cv0EGH4A77C3dFivg44n0cRx0ldkyJAKVKBahUSaneZSs1+JHEDTdI3HKLQJs2/m67TaBdO3933CHQoYO/n/1MoFMnf7/4hUCXLv4GDQplZRVqwhPBpkwJZmMj99RTq9jZKUybFuaZZ1QwcRAWHInE4MYNB5s7LxwegnB5Y6BQ/PHxIQEChBIR8REokFSQUBg5OQYFBZkwYTBKSiuFCyekosJdQfGzEgIOaBF069jE0XieEgCPHGIqRH4dgmLtsuKSZ98QmPYHudyw2oFAyQu+3g0e8n3FqgmJLW+5E5wjhKh01epIpECJFCiRAiVSoEQK1CpftSJSKExKhf9LaohUPDA7FHylxGH1rWIhHD5W0cu2S47d9njHXgb3kBCNdNgkXIQYYool8tPIJ8BqCEfSkCi+0vuF9+ByQKtl+k8tKQC4VUwqlTYoabRRsdokrXSd44BRvBK0WdnapRzt1h69o73a1wITGcwhmmXCY3h+FQLYubtw82ImsVATdaZMVVyFJhgqK07apC+5HYCu4hIUmyBwZzQ+UXpUA+mF95c49alOfgiszSlqk6ZsQDZtweAfIXklHyKBVgmjKnyPKvkTY2ygsVFsr2nh+uHTmyXZItlWKbbZbmcpX2SNbV/4ep4jir3vmAof+dj1N6k2/fE8canEKwkkspltZLOLHHazh3fYyz5yyasNhJIHA4eAARMW5IMDkhg8hWX9iB0jJZTeqZQxJDFsQMNGYtlkWqC7pmkfn08jkPtkFAlCSjAyVhJCKHLCUlUykay9gPlONzOSZ4e32F+klgelBQwcAgZMWJBjAUx0OfZHJawrLRpW1LpT/8wAkJPN9haUBQAAAIBlYCgYjiehbIARHAIGTFht5KgPTlFpdPQMmlxRmuMIumrg/kjFMjSKGXAYtFEpQphsM3J3mVX7g4MYpqSSOVN+f3BkkNStqAJuTvj3Y35MhtEUrkt1ZaHLq1rXWqTCRVm92GWtfCHOJsAhYMCEBVkg96dIdQyUUGqVp/3101YuI23Lop0OOul6EeFuMn9kYjGMOl5+eQWcaKyE0g5GcAgYMGFBpjFpbEDDRmLZhBZdGpdOPAlstiSyhWS2WvbSdpEcdrOHd9jLPsttn1iZQX2OXcaQbV13u5siuGQGuXk06SMxqzoiE1w1XvNhmPdQzmHs+j42CKW7S7lxpWF/Ri23H8HkldFHSOkzpSB/SNBoK5Jb33Ixz5pZa2aumdFBtAjgncHqG/6ec+IHy0b1SamVEir/5+pPoOyshJuWUXpWZdVC8aRC5WnvCdnnnCjVkHGeq5B6EXROBoKbSDGECQmEixBbLDGPuvPo526+PDx6xtlROgq6n1IiiPrHwij5uOGmn7T6WadfdPlVtz739XtozCDa8igC4qNBoyZX3dLmtnZ3dLjrnl5Dhlk5zQcBTGCzLqqFDcRn1VX1da5KKmdr/V45+GwG0hJzTqc0eUmPPqoIw8TmbHWPr/mSz9nkQqc5yiID+kr9qtdRZShaIhEwrl29807Kh0PNCiK3FZi9nN3NOgW9UCGYrMI/y8CsUM3nTPDtQTFWQTgzuUSEAtFBgTx/GsnK/PRxGGFIE+Tl1VAtZX87jCqfR5lcmVJ30nN98Xc/jA+ZBJy5O0em/tRf4HBpUiRCijizQs8MpRGUQkiLJb550gEdUXY4CHdJohdJUm8VGV2M8GfXox5ie6Av/We8oVY1TAWBI9kpO5D9okR6Vot0p/RAxFx3O6gsNXzVP1UWeMZgGMEL8V04rGEoERR7AwWNORbZ7fuxOqyMcGMRgs44JzQpNzZxMS4MZ3Q0PsuJ7EmD0i723ZuvSs3pxgyraWjU69z0C6Cq0rQ2ilRDXUwmgxsWpxqTjoVlrMLi+xw/TQ32rSEP/eG0TmepFjI83Ko4Yskdv3afqUx1rCl2yW2/dC+VVO1rIhff8vPG2dlpc0CXmD4ZULsNGwOou5s0QXYovlDfobu+TFn2Tpxb366rPllyx21iYvWyNp2Ixyhw7HtrPbAneW4hkPL4ZV2GKVsaDQURbwgRnoC5CyFMIcz7yAQMB9MjrzbeAPMxXMwQgOeBbR7DxWmLmPsDmHwEET4ettJWxI/j4jscg0lRoqW0JM5M0+e75a4J8xCQdNuj2E6MmU75zdU+Xd98mrLxAXtXwj/hrquUFPKD01WhziNn5jblPqJjwMjvRdxs8skIXzMDSuyA7NCmmyzBPGLmtPwZvqtqa4rF8s0q9xeuTIJr+oZilfUUg0sAxxuYbpd7uWZSIC88nIdeFemJREE8vweukISnr0mlwRBLS9klkZ4kaKuaN9my5XUvI9LdleydxUZHSxW8/dIt2GycsT9bIlwroa6+D+JAT2V3SdzLBz/Ux1hHcoKpdKoQQlPTbcF4BWaVDm0/IyOFwtd3YvfVk1fREhXF52OxuZBRpH1wKUYieYoHclgVU/4M5KqJEaYcJZF0rvzwH3sOP18tydyAAety9hs+NyLGD6XGoHFAwD0w4AJgvnAIAkYmlaqcUu20s875zBfOu8CsxiX1GjVp1qJVm3YdOnXp1muAxYhxCxaDQCQSSqloxWiT9ErRUVRAgC++sjtcEPO3hVKZXKFUR8doYrWU4xMZUVKOaXphxTCLVrVm1xtOx31f9fytHaQTA3RLVANgsXrb5WkiShXm8iNYGzhDzcP3ySbRymO1HTJ9NQ3GJTrzANCdAG2bNgNWQUCPKPnxA6wvnxVgl34zbR8AcwmFiKK3XRYEsEAnmFdERUqovQUWZwT5/FcNaE5dNAPLHD8r3DwHl/iOoVKWgIvoS5RkwCbivuF5PKy23knLo3e94Q4PeviAkgglYolUEiKJkcQP1h1Kg/52+P+PvKW+yz9gDgm1GOZYozT0w30kAonoUa//4hoCDgPkAkwPpJ3p9dYnAfhosbXaWmPNtepGJ0cPDcc2Yh0ZAgRsBOynD8QtmJcgrlM1c33hX0ZdY7cUDLA+wcz8x3OXfaze9XOk0XkvCf/W0JPurwoOLh8UX3wBRAKJrRBklTBK4VRWn2mZa707WnR45bfwImaABO/5lZ13yLBT5rdqBrkOyJPv4BlBXoR/yI66HRxo96cnGtk4PPUsPBAL8UTCCUMW9YQb4ssdFlz0TXjjCiZcDT++9qFhdX7wT00YMDgWAhPJnTdPPF6E/Aj48yCxklSwUDIvhHiN2hoRoim8K9YGGlobbaITb+u5oupvel2aNyR62x7F9wLmsg8p8J5Cz/djoNw+e40nPvfRt8zHDBAzKm3/Vlm73KCjt/CSQuaukOvFytsrFPXFyhehUhP/jb21dooizlGrJ8WQ1FAHiqDGu56eCd3K6yjAuy7hRnYrObbCJwO8vTI7mxDqM2S7MLY5PY40Fj5yaY+4zT5ChaCNBtBIyx0T2EO2Dfz5vtfwIx7oSPE5CwvH6s2JSIRgo1S6ZfkcsxLv/XF9MkuAvSGM8drM2gFIJ85AQ34nKh/J9MqJ90YmgcihV5ZlROGsIfKBnLupwfbmxFMDd3BFRA4U6ZmBREjgOvnd2JUCqFxwUt3fOI51+VYwTyZ48TkjIAoBb4hbWhmJFObyawVC6odvDezg/FXHAVEICHEvFiSRQzmdTSZvxzYjs2bscNXIjxTIMiUGICpgTKimihFx5wB8hkDfEKtCI5tcDtlFx9PXRm4EUQfecIfuMWDBTi2h5ZiZCdEOR8uqVtqf021Fp13AI54TVWPOPqarI9PmXk5IIn9xWzmnDT6la72+tqSUYTiMBHM5d7gyMs9bYJm4+zrUwQ0sfPWYZwE3+/9wtjXcP/T33nN0wbakt6n4/PMlGIves01Zc0Qxh110QVOXw+236/MGNet+NzJYOjKIdXj7E6fjr5eDrs6cw9R7vrUWkj1SrR7TfywjSPbz0DR9Hcse+ssc0qn29kZPxLL7XXwf1jZYpXdTSydAEcnlyC7WbsFhMbH8CJvYgbhtzjEL34+YWefZQAemnYN8OyyFc5ZRm6DLUTSoJd2rI59m7rx55v/7endqXv9fyt6nJZ+Pa3trd9hjOySPSXyoUl0V1E7+sOtw6rlj1hBdWKUYx81QGO7bZmhESJk7wqVZnU7qPHOOVuhf5xT0nUre9PMc9OO+3ilYegyOSBWJzmad3B5Xw5s/WKfSQK6KpJxxxCltyxHpJx5zbCZE86907X7kOy32gi48UX7phXDfmf90E+OItyx2GG+C/e00hlQre3wNkJ2S4hX6SwlZ00oLaLNLif/hI4/qeR+Y72SI5BKTd9JRIe16tnJfQM3i6lO2JdWx60XooW+o688FQWex7JFf2jlJ1MMBUxeGT/ttr/3UtvvoK3e4ooUOy8h8oCKZK718bnELJj8tjKPyD1G3cu/NN1hpD6KYDtSU3ZP7jOpCitMOPgEnyir3A3yRMRMJuZuKiWbdU0zIuqW4gHZHMdHBuFiMQqH9TP2joDjkwYavA75as80qRsUfoVDSxoLpGHUReRB6MIYpXftorJIfGx0SigkF8pwFScYpdJFWzpUz6Ef7niTLTJGL2i35WFvYH/qEeLcErC1tz1e0Wt9d5Y2tInZLWai5o4O+eDsQzryC7H+iwnRJUWtRZdjp7zg1OXVIRkgQ6PbTA3MY5q0ntpSiB+dFQqcX0vtXGC7JnEqQT1poCpaxXfx0pbDVFjHaFJ161ArLqaosuWNIcXROC+q4pNecZN/2Km3nnOuESxhVKIfuiJaBA7YN+5/XgGNRaSmY+JYYUkErzdXtwqOCJ2vmtucMy7eTj9GFa5AyDFaDXR/fH/clrUX0BMbMi7sI6lWSWACy+IGsyXLoZMIC51lpM+kHmwLJQaaVJL2FJ91jdyJKiGHOL/Z75Lt79jB5hrLPlB4DOngR6MWSBDbdqDA0SRIUR4mctqiev/fNOeQ+oUR4EfkfwERc3qPidyoNLTpkCqaEgLKp6J29vOrPOzZKumYXF52oOPkvOsOoA0Or4m25QBAmb0axjFKVNNBaikdxzsoFFt8uH877aZ+1Ag794s+DDfLcSJKn2NGm0hA7LBV5JH0XrEX/QgqnZVnhDDxLkKdC6icBgex2iKnXHyfdHY8nP3WB82vZgHMcXwEVywmR+z6lkXJiXUIsE4GiQxaUEtCg+Ni9sUfppvkys5iF2RKcnFxr3xYjPexbglE7Izc9ENmvDSFo0OK1ANBz9n0+75r/xxImE1u45MtRSMJXDV2bnvb3Qzz1fZY37kLyIDHdHYZEZSoqihEfoX2z7yVCH0tFYeV6bc2WiOJ8t2u3izk1UiV3ql6uSaVNdzPBo1kyMXqE0/N1/cc+OZ5G4tjhuqXajNwPCZT6J1Zn5C1prZ67z3+8TlMpAXdQc+gaLC6dQhv0YXn0e1vZceDUegtLZvUbMUpdB8TO0YdKO+8iZbLZoIFJI+ZsI1p5QnaLMxbg+XD4174GchmdkoBCsFTm2Vygo3S5sUyQO/pbB2GnKx1TR5/NoV/4u97XoynckKw32HpCIHuKJ/gwXS9cwkEXZsa5f5lGtDDgla2kJSfmfZz5GSExYH3PtLq9GFGrri3iPnLCWCwNmuhBMiHoBOpR79FMe5Tpy8T5W/W9tkisQmf16KaWHBkaX/49/42tEZNu+ztjKm0UPui07Ne3PdkHN/20CS5sqyK0vqUPB4/9XwWP/F2RewHNr9uDFjI8zl2bH2LQSoILbvk0Zy8ndPhPHYJH/63IfS2/6HIF6gLhMHuF0tc9b+ol9MoRbXUpRuk8nTuCxbSRI4WK6Vr+w724da+65aIuH65SiNJ1tGd1v2Z1TYzrQz+i1OjUR8jaIHnSLlOP+rkU044OdczqkKwFqyP9Nnshp/eMH3d+YjCWI5PNUL51yF2wTcYIaSS2cdU7kfYzl4py7gJ2z2kKzgr1XYYmBihimFvImtB+oRYJrOD9WDXoj02zZiggTL34yJinDtFWSy79c11RXOGBIMx5Wl0fLCw4FKa48o9WPRaaESyibG7cwWmS0iTXcNyZRHBTCb3+LIsjPnSV40EzfXMaGfb6bVLAZTZVUswONfPLjuojWeqYbNZyFUqFl9Yz5cgQk/zDGS4p+1V5A3PYsMy9ofP+Ju3JI/VbZ9AduIHptzQkWtCDB43beH2uCNmLgenuoDYofqWdo1lk4tawcND2tcESehG0TaLwSBC2dGyCLLxcZx6qt+WClQVxI/LwKyjaTyNNYNjqF7r/IjIjipwO08vwcEHAq/qIJl2cyt2XFicRV5hVC8oeG+CTXFY4yzE8v6wEPOWJNfKRTDreOKAH0eMM+NwuwFJb8cwK7pXrEYthT2dnCpvlwtnENz5FYRBCTSP14d5/YM3QXLIHubdXeYGL+5bwQtDSMxrMWUg+88A0Y3gcwVEcBZpsOmd2z3GX/hz/e4/QmZtSN63+6L7bg/0MSZnGy/hek8M9fUVWtsAkL5sxkjEzLMxGUcYOiq4bht45Zo/xpdpTSt8M8hvzqAivsfzBTov7+vDUQzMRlJFX/W6KoRp3ZkOXfW7PZEFkT4z3E1MWlW8sdAxOhdUIJW1e/aZMkwBnBa9R+ouRVn2vsE9qRgvpqLHkYCwZcJ2yJjMcxTJUppNQrY1qW4oZWPTcvijznBpge5zPal/ZhEE+NIT2Itmg7n0Fm95+DX36hzeX4Kt30pf7/rWJ3tYI/+EXu+77QlfdrcKUHPorOjD1hrxweZ7FTtQuk/o23PlZcIjEdJyx+9euhQnillPt+ZG/0v3r4NtjTbgPMFyed4joe8NV2MIP5AQRlKfZUfgK4PGaRC7BjmtP1BauHdFeJ3ADBl6KiSxrd5Kl1c/WlqQTVnj1JL2D5MKXaLVda0zV8TEi62DNqYO+yp4BEV4m/l/c+Cvn4xT/OJv22Ploq2TbQrO/dL/Nlf/kuJhumQOQ5nSow5yAE0wdCJoBacbFz/MShhMyq9aS8CdaLWdvDRSlza6F5PzK2o2f8oqoCgvj9Xfz+b8x7zJqA2lVzHxRR8ldcB1ziL3axnj+vI2BvXr4L4G59ilX1XpN4s3h4m9niiwQbYj1IvMj0eKhxFvrVa4q8SlBAq480L86g/ZTNbSUlhFYZrr+d6DTkKFnINlXGO12tSxKuXhKOwPhcEr9/laszcKi6vc3cz34bDFNf1aATQQS2aIxKwqSmpgATpg/8iP3IS0DgOok5MHfJ/OVaW67kEmccN2B0emoqOuivPvVHShvw5gOA2HZj94U5ERaD+4yYfyqmALXMaOfUkZ36CqTz9vo2LXDu8rXnPoZ+oTab0dEi79NF5m3x9yLbzvjkXPl8MBclrtSYiFXX0gMTsWXTV+CYAQTjQHFSmpdsnXKtwliQwBJsKgrUXih3yT+oX0Tlu6o9wakd5ovl1h05VYfpoStqs7vKkwgV7jgvUalUoKO4JEDylHhNlmzJti1uYtzO/PZ1+dtcB+zbSo/fvTDKbt7rdK3dDsbvXdm9ldwz0B8IEzbDzL1t9+SAUg2fEdyk+MAwgcoD/u3noIZR+u3wz9+nAesxT9EReYbG0UWf5xZFLkwsFEkh1rGuDzjBB32HmppfGb29QQldKgla89uOkx73C1+zJvwr7B9tJ7s7HMd3+4SLm8ebO5/ptu7Q6u3C6G8FKqoXZgQKvbnMi8lJytOONcxflFtjdS9pvw2i6mYHu3UymAQEzOZ/UZ5rfv/7FhPRKNiUn0tn5NcvCe4DNceqhNZ5B8s0ssWURsoR6kWWTog0b5CabfEjiwCtBGdlCQyOSkpz4O+n1qDp79u0/0Pr7VF+/kQHcqcomr5PSQB0/lNWP+cVi5LEd/138yXpcs0YXukHzGS6RpsYCpMClRPJ/uwcNFOqbmiRxFNLS+FrSvKpSxF+fi8U6vc3AxRYHgVkyOIq3G8bhrMTzFLpHlXRod69VQlXHEEMsBIUYLZUCnVC84HjvxZ0/LL+BisrQleaskctfP1HbUzOKdrauHYWHXLn5XAIre3HqQktzxdObRolph6gm1fLHETNj0QvJsrbl+uX30My8G8x2ORIZNZBGxqnQZxNIyk/JAk75ksEA9JiJkA9deT6a2YKxWLFTFHnJdq2Ora6AJfxWDeukacfjb5LAKz4RoD9FvijqT7on783hSDtYu18obrODsjCwoTbGFKJ7mMNhjOLK7xCVAMVTnQ+VJ165H4WvfSSv1Evl5xiIZBz1dDM707BQbCQ9kM+4kgkwyzgc9nzrFyLrBSTymk5pXrnPdcUrqnzULJHiB4h1LtCAmFPsAI9UPl90SFy5qF30a1+ofuuyeKTcpUsdEcKef5PRHEem9iep4/9JRPSenYBhwK3N45jeweeWwSx8Sb9+6H8etTEoVs/P/vCknY/vudiYjTZ5I/P2ztH7zdHStzgaODfHDl2Eq5qBA+bX92XWat8FqeYxHZ2CS0ouw02Z0Oq3ezLSKmVStBhKRDmHWxZLZJQBgnqy+/hXXhtqhP4JmdQipGpyONBGhktctGZ0xJ0YpQt4yLRkWVlF50E05stOtXTkkEmGnl4cv621adcvQhCYJgTNtOX7zY6EQCuNvZ13GrNwExPJYkdr83DgMYZhgkwSwjlkyXsZ83NTKfni6tKBUVcZ62NLGfi8qAG2b0SVsaELskNpv++UnzSO93rTbFNH0L4VJGYf35Qu5TRJvYs5vSO3lXUmwSGAaUimc14JgOegvLXy3r5IwwA/d7k8TGhhMQt3o7+u52JoCJr+PFdvpaWWWiOqdbOE9FRS4zXcp42oi+02X/EtMkggynvyvcMEOIp1XZnxCjiPGcj89MA4hsxGGYe5jycMmHg6peGWnGvDRiwqcTT8VPyr6bHs/95Xl5H3v79m/3fnv4aU1sQ+zeH3fv3/9JwY5OJqhFkglgI2bgeUPe53Pncz8/rx8cetaULb3C10FO3j1avfbo/6+fPPr/WuXNEpccL2Nyw6cetj5Mh8D4N8V0iGXUNfNNQEHOIZY2ksmNcN5pwfaMnwQK7lfIJC435s/5yJk3B1SGhQanipSr3kEOBMb/BZ00b4y34fsdJ6ZuCGI6xpLJByMoqcmgf4/jbwsUKxPPLDObX/Ltaxec1WRbTYekVhJhdKMnO894iBuIWCx4c0OYx6y3TOT4lRiNRATkAqQ5iCkRBGQYeuWwHOml5wgdgfkx5FnBaEO25u+t62LtrFMl1ul35OY1sDXPz0v3ecnxPBHmHQqQYgiQVGN6QZWMJChPL9eLpkxHS54koBvQ7eGSUho13PwkiJuA9wogntSdHMwmVTrxGvKp4rmC+dMRyQPbV6cRP7IjgGPQcwmBFeL/mgfHi0qHZtr9dONDxyYESSHDAVGjZYiv91Eu4iCBRTWMHSrpdz+U9mXthhl51pGBmBZlfX7ecnL0WXv659MzGeB52ynW7o7Ckxc3JG43XCjiPml9visL8NnMPERSvZoZRu+1dmW70jx2BDxUkjXem7DeJZ7eYmJsQr+SEiyPj7PHRwfqahaHT7J7etgeyzlvpsVEt9xS8l60FKuqfwhdBxKCIKbEdoHa4qNH6rZCJ+zUGLfIbjfQ/rfoH2odEswgICEA1dFBYh2yBP+6pXyLAomf6BSFHhWSS7VVg3QnBQV80Vc+9evUshW1o7fz2rtmS5JdCNRet07jAVNRkGeULye26qJfbt5aUHazVAhbUSX9WmV7LUKUISA4+ba5lOmOmlxi+aaxup5NAS+0pUD6PPzMdCMMb18a7/wwv3IM+kpVkZj5oXV9vbWhPVCbd1mSY6EiMHFU2PsO7RkWXm/DzzzDCp0szEqcjdG6nmWTFObdHH793Q9gKVX5pFQRBeuRjUz2/h/+7y3GNjLwGdIrQZlFd8MpCCw1pOfNQtcsqzND7E7+1hiWEEBHsHJzqNxiH1RyIJ9hwSGTei+eb4NiMrjFvEibsNQuuOXE90lVbBBUO/LU3q6pbazxP+KgCDVRRpXfTl/pc1Ll2CXONy6iEKCu6M+pxecd5hzGJ5xPMbHkbdlbYPnyAQHxD8xEs0C7WpOksanJN4jTBEF77bZf1J9PY9aH7uN+kTtSoVWOtdlYf87Lxb2hNQvAj7+DJGhmixvBNil5vFPm3/IlA0IE4WSST8D10l7Vo6cM6ESnH/czfwA1Vb3T6CHUeELMdKJeEK3i9U+J7ieovmy/jgJAlseSpYsUdrU08TgUeANd0DhcWtbyRW5h46mSsqZT+RAy0oJDmMksNi01XZ0CTD/M6e5ABd9umRoJeHZrCZ1GWQ3x9yZj2pv5ZBRICLrx1y0IOgaddYnbCMssuBzlIKgHZEz+dm7udn56fu72dm5+mVuCPFbkSHj4SGR65A2/T4hUFlAPyFjFr6Ouco/1PS4GwRqNDWES+/kxkePjkTHC8eiwiUhYlH/rZl5R6c3CnFv5TFxNQNbhcHRRHAT/YfJnvAqqMYJAtHn+YkGeWLrYUCh9KvPstZuj5jEaXcc9Iv1O/g+xHFNFr1Ej8Hb3m/HmlHubGQBruwR1xYUC/eYUtg7XZ+GsLXgNk7kqqBpDC2lq6vys6pM+3IwLycKLSekpFy7GJ2bOJRGD2cfN3x7BN0/Md/4jsTais6qeVFQ+qa6sePqkGiRhqgtUcdo61eVPnlTUVD+vck3yMbXlXUpOzbiQIryYmPy7e/Hr7iZEoLrCWqtYqRcTEi6mpgpO41PnfPAcV0O9xFHgHI4HWGIqN2NTlyvbW/d6bawqtKu283Pjpy7zcnMFy3Hl5pduVmoX9dl07bVXpi1vxVawvrg+Nza5Jhoehj45lk1Dv7acbW+Bs5XgVQD81prMc59Vub0A98uUlOf+VXfzNZ/2Vz+bHoBgDmdWBgRUMhOZN/w+gXnLzKBxCgrZ6ZTmcdiFeZx0SyHQR5uciRX4f50wq0E0GrF1ICdcn2vDzcnnuIQ6EUORkBFQXunHZFYE+FfQHLRZ9r49bUlFhnQQLRndFa/DD9TQ8Er0poAwRHxWWERKlkAreXC4TFjyS5A4ne1BFKoNuwY3R3F9Ksv8gHzABRHdukJgXREkx5SLocdcAHWsxFOl2lGBqqrUAp5veGkF3901JsbZlRThfNffQOvBq6C1cLWL/3HzXHyZNTRaLYvJrG9gglXEbmQymrgkPqOlicGj1/icJBNeRju5kmPdnYVuP/1ulNzAh7AOXRMyGxoZLFpoeWWooLwsNFS5IH+zA5MBascip+j/01Fv7cCnCJZTfPOZoWH1ERg7qA6LAzK7y7Kyu8oyA2AJT1k5Ui+8LpTpm19OYdGCk6NCwpMi+PyUiPCQtCjuHXoknQZseRBUmrwsQL+/wG5kMJof2oug1fp+8ewMkxubQ8rLm8pDRN5+Lp6xMT5OwFwSFwnyzrP0s2X0KJfyP1J8ToCZcljOEj4tV4mxpRx+A//cABc/hhLpCv/sZyZ48UK0wgjuuuGf/qw09gkot2j21ItzhBSzerHVKSKbP0ZsUTUvD/SyqPjJPt47MrCtDcT4BDf08nuBy9xvEFO1wwlueuFv/qgz8Q40nmK2bpyD1LReZWXSniOwbxa3KA/wsqx8Yfr7RAa0Dcd5X9d70wj3Hy74X5zkuQHuBUibcwoh2POdnBSnjBORRyBmTEwh4AZbeRwffXGMpUVDlwpU+aoPv1jBnAJcOH7nkhrrcnTBfrWMeV7WfCOh61IsgaToDqfgTn2kQ7+xw1IPdGtG+JpITQD5lSOWwAUUWWZezgab6kkJ+nbm1Mx4hQoXFogTzjM9yqgZt+fSZqaDWeNOaWUtdX/EEy706ZkKruLGhEfYWoC3zC0sZJ81YjIyEtEJtyjTaPZOzE2GyXZ+vsRZD3gieIhDj7OEIssuGYKt5eojib6+hLN8Fpy4QiP8s7/j3AJ0oess+66BxjKQMgfAI0ALC+ng8/IvNcCtU9ab5w95cHL6vh9mOYAAi2x4bF2vT9ZJA0/C+Z+3u035mH+JoidTrA8i9NLZc+yZl9ZF1iUJ1j8i4GZaUkuC+rK80nQOMmDndE5f/OLOuXMHSFY4xsN44EfCmias7pO9LWZ1RPyWNk5IdU3KYQ2REtrGDWnTFlmKyF6PIgmGrNsfF094aMy4nCqJ45yo8SL5tLQUc4uETsOaIjcKUHO53CW10xV3JDYqNik82vnvTqnL8HKt9P0my6wzH2n3vI3qyqeEIGUjeZXR1s5YTUlWva0t68kp0NvbgBOm3t5OUZTB8tWry07j168vMmq7MXLEEB93KbyRn7uTV1hw40auF+/k5twozMvZ2cn/9vuhxt9Yi0D69lfwK6R3wCv4CoGcanwe1jGnmUtTNOj6NDN76fBcV1pF5Ulry1At3s/p6aKdiKq6fWHdilIpTVE+PuPURW56wihVUM0JKy9rNMdwJ2w7z7QVZV/ajwbEcuyewVYnS/yR+KtOOnr5IRwx8DSy9LtTh/UGC+j37wotNm4UmP4+uYhoFSslWfp4Go4YOuAMYSq0f+0KFdjj7Xei051SUwVTowIht8k/aRCfTdOy6Wltii/qHqw6as/gTrkMZSAYXoa98J4sbqjj17PO27WOXRyD3zLA5niycYzMGOMFRAiPjK3g2CT0hS9f5iOQ9xYVgCLuCf+FJ667uhGPhOj703dEvj0QWF5Rvwwvq0N9vNIseA0CQuSRw7smMXYCE3M3DPN9rBIJnyBwJzsmLYEosjMJUoxVMEoOpQBndILkux+f/Gu/7PbcvcPt7+vtBx+XOTUxiypb1dHjERFjMVFv5vHIiOixiMisxihOliiWf4k/tdgfkZISaggUU+fkiM+GjcrCXYq5+7OiUkvUkpQDul0pKdw/ReUi8y+Y/WHpyEE5K4CpF8oXekWQuB5w/c/Hf8Ff+cMh+fTbtzKVR/rjFTbvaebOr6gXX3gQJCZTo3Blcr4oujxElcHFkOtOUBl5npRCOvQsLKDQyPX2Bt7s+iCcHy0xxiHYzSFLnCHVTf80dfbH0J6RP9NEq7yfyhriPl66/HNcfewtR39bA48I9wPXKjUYG8kPjw9j8CMjBWFxoYCBKdj28PAxIjSJ+QNvs44j8yyHT5DNb0yIi5zlWpgmq9n7thkQHZw81QMNhvrmUtBO0Uxjir5nMcPLlH9YmL6IfE13xCKm+OsRCtHzq/MnZ0a5bN/ea+3qgSxqjor7B7dN+ZfuAqJEjF66LNowOV5w1hH8x5/PUbs4LlTqz2VeTE7Wiv25QqWJC2oiIHEt2wA8boDx4Z9zrCpVF7IV1ejp4U1mJwKriQxhgC+dNmSXjvV/qJwnxcWHRKaVzdmFyofnoSeLBBReYI8NXz0Hs0xJyU4UCpvmvPWtNdzziIH3+Q1UMUPiJ5ylpTVL89mKSoLkhEYLN2qJrX+IG0Ed0bUjluCpdOtfiSsriX+1tiUeJZwx/Edu5KitdYmBc+1GeXabmx2ZQNYf9ENQcX0K5qu93Y1HDFe/teTF+IWBfmX527utKsakFEI4TafE1UuvTM4mxZbE9DD+9ckLFqbe0/fR7Wi0+5fFh4KJCcHTkmLBYcIwikueavWQLsFTzBoglBE57VNW5jMdGeFzGhgY/tOu53REpM80piiclTAbFzubmBA7Qz0hEZK4mYTEuNmvVYeh3V0XPtfV2CqggnueSRvPn/imEvu/vsxFuxI4VF74iWqqYapBRfxIJx175Il4RKIMKsBUKDdYLfPN91Vk379EZ+NL7Xn/+rEh/Rwj7ve4CVZec6LWBdFWL67FQPTH81y3xbN/Oe+QQMApr0G5uZC/rP6hhWd/5vlVOhw4j26Cdvf/hGFDrQ+PPp3UND/ftM/qtU8S/vw94xRPaHr5EpKlG58k/f6n6MbOO7lfenp++fXOXcXELHfX/bkA6J0E1hIEDOHLvWEFbsuL9f5rcpbBji1r21wrQMtGOlNiKUXvP6+06NdNie0o7cqZH8svJ21zublEr2K3oemjo5oqd2j66yZaFeK8j30VPLWTzpjB/59Jw9cNFxu+aahp+LahtuEfDZec38VCfC3X/X0xUKIbq32e82rquYZvli24moKUnnoajdQOqhwIcfkk4EArhh/C9488IFl6Afx9QpntgumqrLH5Fo2zzXnb2e68o92N7u3N8t+cI6O1e9rZa1wGzLAOydoMR+oyeecqNgrtuz7nfJNVzBoCiA2BFLRhoLQIQoGmRtKw2XXA12wE2sjM59nFCiKmMfCvDbtAI2CVZYAHvQHr3w3RR9H45+S3J4B5FuDATaD+N0nQpHfSJKxkYeibpApK0eZND8STxoXZ5Tfqi8/6yuhpAe0dqu7db9BYH69M5X9Ht0EFQHmjl9cSNtlam15sisZ2HD9XQjyvTjyFfocEItAEMlw7k7d78xklIC5KBQZQHsgXpGa4DPzPAAE0497mp2d4KuEgXkJoZIBKevrL2mzhGEiFH6TDGiM9Fa5cCSoaM6hfUYJAKMVaTEkpkyASzVuPe2C0kCVIQOgpK3emhACRMoAB91ZOca/NQC5bvtkBav2L+t5pbWrzWrliRiNzk6zQUKdLmoqZZp4EXKriiqc7WuMqIVuWPXWSakEplMOVVopp7OtyzTkMYByVmqsc5uOauXoqITAiWmeE4Z/VVxIkJCa9O3wc7Jux/1aHgIBA2Uf+AGU/AMtYJ1Opz90LAq3Sbn2iu1rGfrzVef7YZ/yDb/hlSNw7sqxPSnalMhfyXW7l92IRUXWwvqkH7dWv91v9Tn/e9wbBXD+qx99H63g6/eeWeWRWTPO8Nu/NpwsgD1hAnZL61c1XekBGXCZV5qWsumycbK3skuyfHFO5d+S+kBuXeyL3t4evfKF8g3yX/KT8kvy6/C35Z/J/c+UVNBT2KHQpvFVUUDyheERxWvGxkqqSQClGaUjpUFnWi6CcpXxd+bWKvLe7SqbKtMpjlW9UxXw0VS1V/VTjVYtVa1RbVftUr6neRAFKC2WPykTVoOZR36H+VlOqxagVqS2pS4RXc311vt7UVM3UfNFiiNUU/UpVjopVpUZ1qF/DmtKcHmq0Gf3WT6f3eJ/vHx3k7dOP6RY4y6VucLfHfM5/Jz4hyUhzlrKVexnM5ETMOe/kzIV5P04YMI3hYHFx44E/rJsTCSGGLk6xyAYPeAmAC+MWqILRwRhiLMwFBIzLzCmYMcwB1gQbhe3AXsAuYW+b744vsR+xi7qsFRq6prp0Xb5uom6G7riuSPe87obuge43uv/q5eg90Puov0f/N1wUjo1LweXh6nFtuF7cFO4SbgO3j/vXIMjA3MDXIJsEyhGQAjwAMszqwDegGzsI8CSBNYJE4vEACXQbq8mf37V1TP8OTYbbR1YK7D50CcpCCgi67vXmFGNjWWokOP2QsjpCBz3dMZmn+7h6TKPZP7F9TL52uLhUqg8RB1c4HLkG9Pa4JJFcGsf4CsdzgqtJXkhiGlMTar6gtDWmT2vSHzyxoU+MgF7ivFHIP7aeEBkNnziWgEUVwlqYa73pvt67OeA4dy14kZwc5QGqZomfuXC6q/RKi8Bclyo06K6PikzVvROI/K1tWbCSS8cT+Xn5j6kXyrX69JzAU0LBEIDNvqn35OQCRyS5lMsVo4d5F29OFlW8mfV6fWwyH8imd8IFBJYCU1/uZXhd4jCRIgEkblQqRRvP0mapYm8/MrIRfPgwsJfjx5e14CUXok2aiFP1DDyrVdviRQu5US2kWn9J6xkjrvpfuB8kpEo433zWBM4J1xeZwaNa9Rlp7/l5YnaO6alW+BgPiPDVnD/KpVf1XCR6OndwtK1aIwfep6IY0Y4Nj3zN39T6vxap3qaduv1axMCB/RdhZ8A1hsiL7y++eRKCbEnpcgFBmHAv4VhtCf1N3Id5H9Bq+oQs/8SzijKhULBWSKAPTxVMYQ6lL2ftUSk54ZoYqci8XFwEIkPnRw4aXOHHp/iJM0ql12L1GsDAt2qsDA4QhCYVyprYLxCuVGoRuzf5efMnGtz0Bo7xvYVIlMGPOq0XRmDLsNjmopd103LHUgpPMUTYCJ3KpiGjrDQwxAQ1/5du5mRmIirBcK1txEaj41IEe8fJI+pIoqc5vU0oUh399Uf4DGOXok1LXiCENDdWTCRWOqwdN8dZe4caTZn4IMPbDtgghm9317drtPBm8BPwUha5kFnT2GO47y6zZL9ReRQL+X4Hyx0eyh5CbkWsNQpBOX0q3pjRe+o+vSF29PwItbFkoL1sfPYA/7MP5JDk4u1T8Uh4dATphnUiUwjdKM1n4MQee4YocdK8y3gDJVOslk8MzFpNwYZlDXoDFEi9Xkw5YIgXliluJXhlTJbIs3np1t2HeR9SBBDg27e/rBNmK9YHK/2ZjZigxvjshMR7Sxy6axxHBi8LgSIkGQ0YaiJdjHj3HWlXI1Fgoe8RHNaPyQwTB/jQHcSD3vfZWgU60Fz3HFX2mSJXwvEoGgYCJSHmWClSRoLk0rC+E5P3gwc/2EGQT4xYVgbyq4eQHvACHSL++ih3kLYNDdiRCLrcddziQGd5UFhFRdN8VZbLwo/mc4aTx+fGjWW0IlgqJmkgAYOgDq1oGkbCjGUi3c9We2dpITDSyFkBhpFIrinilKbNlq2d5DvCf0mgFF8lOr9vzJmLxot04OEzWG3sYP3dM5rW9iuNqsi4X4MVbhBDFRBelhCp7wjJgMQTgXr8qVBjmYdCvsJYZkvc1LroBJb/4v8eiVZGbNgUGxWh1sOKB7tgJOvoiAeZeTJShiEngV1MsB6/JS0bG9TJhlJYRNbuMJXMjUQSty9ev5YQyc1uwKdgqjI2HCa/TuRmi8cPwf1OQyKHbFIYEVm/msjek3z3969pUVyB3MNsJeIQuj9zFB2eVBGpVvqsn9oa+hMFHwQfMVaspcWSKq59OopdgQYwhB2e8o+/KbaQkSXHXhKQ9yugRLpOD0RduX3bIrlYBw985/2MmnscFnJ/LLDOlkFu7B1mK0i+7eyP4VOdvn3B93ASoqorbBeOF3losWC4yzODQv7xrPBHmiLLWM8n+cDLPgMvFVOIEome0qDc4a7nD/t/vir4nUbwfPXc/Cjd/32OGnlyoEqOChtAqMlwOcmQvZA7kUApIiwmzFihYNhspRqF5JiHWRPui5P99pllB8SpRBLTZqFBSoSR4fjY2Bww3cgXA0mABswVDQ5qqWvAeptDjzFMWg5PudAmz7n5CDU6Ugs3H6L1EQxch0v6SeELUH4Lamt/fiGBDn4uR0/3fxj2ZhG9lnCyjqiPiHiUHgf5D9ua6dcMtbv2tDQhqk6XR6lFrt6hFIpNAkNsbtq7Ip1HLlXsxVNXoAslCdVmQWJdLCq8n4+CFp9whfe6NIsDAb84baJOGJxu3Oxy07YMbZpFd01jy7QLI1yDV7M4bbAEuqdyYGlVbLwqi8loZCBzGQSRQqggJqgKRBPMLDqg9eRWxcBA5P64jM80xfFZgHOya0gmnv6XXvTo4mgYkiQ1ixLTQOh55OEniKcpxWBxp+OY2GdCRoEfFrwIOQnRwhQQLL1EB8tdObJ3MrFCJhH5PsArPQROwkhS118nU3Z2asnaB26lBRpgoE6mfPy/g3aWKQOZHeWBpmF1MO9yJ72hMzidNYKtCIY8I9Zh5XLak+WW+sMT0kngzfk6IZ3AZGo2ogGp8rTsKBXM8Upsw7Q4b7nv6JGkayO14VyC83mKpDDwUNqw8jfQzEkhzuUCiS4rhGaXoYWWXJBOOIkSG06eRtGH4gBqeQ6XuSXXVDqwL8sIIxshQNEEhi/ssD0Ik0QpwBtTAg5q+xLBZ13IhA+1JGugrWGxXnC1SQoYWHCu7UKEyDdMK8VTeeB+Qd+uZl6rImwUFYccFXrp0xwQYXzUXi/A81JfxOQszHPFQSFrYkU39qctvly1uYeYMxFSMZuYMeJNpypBBgg03Xd2sKbAF/YWeDg2dMw7KIMAQREM/VXjh/vxBGLdZPk5K+hzAI+6q9/Ff7pcQ5rhcT6TxrMihJG/XlpCvLh4c9PVdemT690daMCF/k+X0jahLtjIIHF2UAd30hsaq/z8TMnPKsauYVnBMNdT5fSBOmeNCLT/cYRIMdk1r6NE4PTdnhXCAbf+fWXJCyI5EOzIJyhv9l9q6ls5uDjbWllQQDMMQqsElnI4cnZwCR6nh49fXJ2ywtK9hy9/+WVc/9nFmXVu4wd/O+/l9NAH4+TPjGUid25heszm878nBvq+GDzKLPQE7TBJ7dc2lnj0e7nMMQW8817v0MSBNo0MeqCf+ldWQdXQxieAxWS+2Xv/n13kwAD4xoOhcOWSc8a5ZGI8G+jupn7Re6ZzCRl74fH9wfctjkUFFAkj5xmPdg153rtx3NbT9VPtODuZAFMfd3rhFcs/LCIt8PKzvf65NdHqeDBl6ouYL+5bL3XMQ/fhqVdtN+lZfFgqViIJDlFvLWyZI306TuO1MDCt4MW18xRUnOauO07B4NqhdBr2SEp6iXYtmQic+Na6vPLZsyADD5eMR4N0T5XGymAb79Ohhwk8hICxuKki2GMJlmarVDsrK6ceuRfIZsEYn6da2xwNeF796v3XebwqKZks+PNvE+qpyeZSRHYu5WYKnjkA/FarF+uRKQ6KrVskzrym3s5GpK2F6+vNybDssvuer6qYY2321EAJIVzoIomXaeGrjtmopUqiqqQ9E60Dn6xKczgIJHGEq9+7P7Ya3/vXeF9SLtM0gZsYSy56iW7BRx7eT9+vfqi+h1YdxX3s7FkyhIy6NxWJuTTQI5FoqooqtBUmJ+7dbJgKiNajDhb9asrpEB2gEPF3kfLArl4iAyuNeRDGwOmFBRft0hQfHLoRW645woBhU5HtJzAM04GGdn3/qt4SKyxlFeQk0OGCHbtSbk9ckseP+ZmGvqrIuLzE3HmB4y45QfdKWL0foWurnr+kDJwlCLOzkCgpGXAcvGBi2Pu7u6ne/pzKBDzrueqi7VzY3Z+KI8S9J3rhf3qC8mrkadlmUmWS5/n2hWyKtTVkFsKGHBT9Hkj56H8GvLm3xNpXrYzAUR9OONuo1UHqzTVdX2OBYLEuxc2seFtZbTKybdZltkmviuLK64J7HyRCV50xQiaSKXXoomaxO2L9zs9xUuseJ72oikGx+Af9PRWyi8LTc1HPArf+Gpb3yfz+Rx5fDQ61rP2CrbGbZGOYcOrVTY/7hN+G6BIWEWpJkAiHq7rBwcwOOpCg48mQP3G0uXSXOIO/lUHNQd4WMz1+9c568trGB6RTE6TfH+u/2Gbvciss38q8Tjly57VyvpVNXN8B66erX/nSDBqJFZWLSCKIosoS27bYPcEurWhnz8jOGugn6heHjjyZooRlHeX8mBVwkgmCjKFeLLbmgE6P0ZA0qxo8GMbtLPj7gaOFB+iXmQXQULHw5vG2rG2k4aZuWJmmiDLE5jRNwRbrFM4AxQsjyWRqcjLQfQrgwECGAGHS7Ms4bTLDNAkDzgO1gNlybJGtHIJ2aXpoKc9Qb7ZeqynXxGRtU+vM7LzvevDriNT95RSIikxWWaPe36Gz3KukmJnYrcnMd6NT0rBoXYybjo7Sw4kPqvoxdaB1BrbRBoFCj1zjZ5oJ1kRGvV7Uc2Qs8mlNv7ORBhbF8ir2E/hcnWKZXqJNjF0PjRAcl055Sv9H1u4i1ENvIeDlEILfE7x4x6MEsYLloWBb6Y5w9xcz9uSbiqgIlc8Gkm0h8gqt6y/tvnO28oOGoao4aGthXwymHfYDwtSb+HSpfX5eIleyJdpELJNCJNX6Yd5VWwAsI5MvnQ3SvGbI8mzDZvhE9yuAhLUWKHJfaNmfxl2tQxS6a9RB+yOc5b5Diy9eZl3oIAj1v70vMzLRtWsiNm3UfnT/AX+Fcu36aLVSoYcBCmPlpZj89lEDku8Orhc4rVwjWAEhe9BTW1iGtKD2k2H7yQV5/t7GSm01TnGPF/Y69y4sg3ePjg97V5kjSgfNBKFwm6mCtNLNGdIkFrNmGLdQz8VFJl/kNj8PtuXBRzhm7H+7eRQ0Qa4RRCzCFglxaQg+rlJC140tMIhc0leqWP1a9IFiX+KpKj+GWGAtwY61ejfJlREC/cm7XLFWrVE4nN+zgx1XvvrjJzEQqe8dmzcRiF4Y+FpjjSKlKht8Tsnla9Sr5L60sSNOYGsc3Op0jEVll6WR+G0X6CWTXZzkBjFjO+Wu3tBV1TnzIiAho2aAYFC1fUYiHkwTxbzQcu34quKnQhw8EYkTdqZtd/nphrqs7VWLvZ8L7BlZ11DV0GlUuWy3Ww4umDiT9y3LoePFMeuikHHGERws06wp7PfO5pjOn0/fUXuepQKChKmX/lwiA7es9UJx27IptLix63Ky5wjaMXO7LnHUUlqzYHGA5c9svC61crkSwfDwIX7Sxd/z6gsLkm36jQ4jWJ8A4xjl5+7E9bFooGLET7gAOgy5zhkA+N2H/o+7BiqK9rfIjuKHIffFRXfy6Uo7Hb3uGCHbQoiKmUx2aDT5enw8W1t3ju1a9jEMOIehfvL1kLduKPTbVzaoFyglall9XV9NZJhyG3ZDR7t53AmHLdMHsdEiLToYMQYq0QHEKEyGAcmmGjVZnlxpPgHuCLJ10VqkPercKTtgvOCuPYtpM/hSKxjqNMiUYof+6U5OTNq14D021qVDGDLDYMJkJGnU5SQnGQ5WH4rEJgs6QLAvuaa2W/uyeBEi9mIKhQ523nxls+1dydbZmzNlIDhBw+pt1joTcXjajYGUvF9ghRzyNOnmuorQ0TZ5gJSJU5Xq57vxIB7l3MdGg99bOC1tRWPnXr+EJBKMT4mIMm0pjYDU0wQHYp1nmv3UBInqgHp9k1j9/LcKn34+8eDV5JiDDJCtXPaMRbjzfCnrsNsdj19yXI8ejk9M2O8v8ShlIsFAzYUDEf4KsdzceZJXf3DmEy/QkokgWRhyGX0cU89BIvGwTz58Yn8yMfVklmBLXIQOjzgaUQuO4fivJc7hgKyHh5C7OLVizRphGf93cxkU9t+nva7LYTcEnyNgtXCGkQxqKI2OyqadIbdvpuyzM9s2W7brahOgyvMWLXFndU33M9zpu/6TUPzn1zuDw88da/Qww/CmMvhT3UB1hHR50fZkoVK1WoqkQMq8vmfcsxzzjN4Th54QkksmXd/eB66l42Dh5kIzBo4atwJnxwGRhKs2zHT/q89NzOed5ndXPYFCANXsYX/mkauyVMktzFUVNj15x7xi53HbNRqRMsLD/Q7ohkrCMkz2o2fOr025oZvNrHW18CLSKSyUIw5nZ1/5R2/WjFizezg633Qkx88L42Mh18IdU0aYg81Z2gTnarpyePglVs54NnBDjDD1ImG83AJUO0aoBQjIxPC2hgjqbvYI7o4n1AhQGXPxyod9wxrrm+3SBJwti5hSHoMiFQThq9LkWl+FEYKUsbFOvvJOGTk643i9J1a7wE3k2V/+rH2ML/QiSCGt67Zuly4azZBWFOmDsbnkeHgZXyDzP2T2M894Qc7skXAjMSAjIsQPRrlD/206EM6m/DFupA4IJvB4CgUV0TCSmkva90Y3qKUm+CTg7Lz9F13KdBaWRm+PHw5jvXPUrWnpmzB+mOr7WTXs9G0sl5jLVXG+7Vj47lg5G/ePCnBxz31zd/StGAq63lpOZFBMuAllFciE/IkvNSw8SO5JQRKH/BS1HJ4IpdHYl/CPaP76FV3b443Xv8zsGEFGrUcJUJPyD/kYScBn9ATdTihEEv1/PZy0SNdPROlAvPKKjENr4EKjUXbSJag7QJav8aSt7aXa0S7QhrxNY8tFejdTCaXSSlZrKh5b6eIkZWDY1BSK5PQYOTLtNkUDStcniK8c+Yu/yTHsvwDhp4b38QpRcBDPxp+2jM6aOLOjlmnfCS7OUYR4gS0jXecGbN/7Mc8qcgmEmKlcbrlwOiBFW6hM3qOOLGaOPzGCc6KnPVOk8/DyuS0/ZNuAYquIVJb21l8tFFhtDvFBCgoNCvnX21uyVFJ8YtVMgNLIounFx92Jg7gJv/7FQoOdWJTrif6qpLPCRJPvci7Sy//Xe4JcsqPUouIYhc8SjgUWO3Ve69WwGXRmM1f/D7SstLXTJdumrZTd43rU5F5JPOby1esvF3pFuayD+Bvw5IoAW23fbPtq24/b/tT2x7aPL38a2jN54E7xubDPkvWVkNQChSPXW29k69bQusJaFQ30PbCxbdYF6g/Vcv94Ikj3GDUJKgbqLcf7up70JO1i4Oob5xfnXvEr0nnS4KnEXeVMs+gFFyD49pGws6sml/I4BdzE8SFX12XME0WLrPNNttX2jbYL265uO7XtwL29mGfP61MBeSpX+TPKOQx/lV7meKEaD4aUN6tU6zr7+A5DtioMY4cmPvWp00QtDLXkzN2xNGkm6bEng26tbn50X+ItKM9ty8uq5bf/eENZ/s3XssolUEx5bXqkr79qwEh5fF7+Z5H2EEnD1DFWejPNJ10IZyGojblf0i4B5hiorx9z9YjDsVhBLtitw0N9uaJoPxKZ0M84yRRCQqeVOmmRdK32+pb7cVlEhB5+eKxV9mTqCQuAGOOSpj0Eyk2vi8IQ+agtS2jv4JyrE/Be9UJqdtBOuuE0KqMGyVa3ETh/ovlBtGwYjAYVxqCgFYNwDAGivDmBAefo3eRYk3U1z5ICTfKZPSkqXtULi1OCAD9ehO44KBk10OWiVqfGsxOmXmpIp2yzRo99uiFxeoWLbQiH//7XIBDU4xwmKg9FHiLuMtk7AGPDkjSk+tKMRBrI9/hwObaW6FnO6spRHAKHcBVi80dmaFNQkNr2WzeYRmczpRBdEQyHrRnSjt8Jo/eTOgxT00QOVMXmGjYqY2KysNqYZX904SCIIE3kYj5p8hi7GTuCNS08cVjM2jkMCNBG2VHP2hAxsrbAeM2elkkxDOILbPjimYJYo5SkN7X8hxH3feV4bgp+7njlt+haWF7OSWAeH6KcFgROSp0WULAdv13JjnYHW1F+bWBmx7HJaQfE0w/7Rp9NiAXP+m7X2iO1msMt3b9ZPEPWMUZElDHWWtGqmy1ZdtqkPCw92stXp5Z0Noh7qb4dE9JLgGFw9u7DMGl7Ujth+G4EKqJETSj6SQ9IeZeSR3H7o0HOnHkj+QaUbe5gg/GMCBc6n0Ruo9XgWV7TIWuBzgVNHYI02LWZATqYHNl+G15P9dS4YVnY9X1X1oxZx2aMRLY27ThPw3Q+aQNIQLL2moh2abM7AN+88gqJ2a7bJqOR/r61ck/y5wtuy7eraAKOH5zqycDaOahRyGxgwGF/fK1Q2BZUrb8cT4i2yIEnTj2NNOWBnLjCIgklVZxanaNhDoTv58DAUwINbRaL7mXxGfysocu2NPf0/q+DQ/f7f9Rms1lECoSV36nLq/v6XslkHLrU6bfz/j7SRGYwKQ/iH1LbtGv+uOw0aNKOtmnwvMpgG3H2kWKn3YgHz6esn+8Y5XRfCwn8z89hvv/axCCLJkxk5PbkJQPd9wYHjyCp4UBrNDXBxzm+4WtDZCrl9q5G3MHqgULb/Oh6VKViDg/PNdlVvd/OHybd2mLwhbP9B+/IrA8Bx699vBwUh12ZvPpx004WiL/Aar7cveHnA5Ae4uZd8OARQ68bZkzAz0pgOMKJ3IfrIHd31Ot82HVy4cdVMOz32VUE4bP1J/2yAAu60GXTgvRiUq3B0o2BGw2HVXwx+5R5qcpYqCLNT169R8vhJ2IuTNtyCczvr30Y7Lv59Q4If25W0hlQRcpP3bxJE5Cxb2bNXGON1dW9esWKly96hqbe7YAcA30dIRFU64yKgtKuc0BW/sHZFSGyJYjaX0B8Zee2ljNwXNza7C9c4PrVbjta5qqbEjg9DTIU1PGlZv0DtiXA/RTK7p/a58BNnRDmCBBOKYFqJ0y81HFnnHbqgMDi8apVbRJgOd/8EQkhN/jtvZ+alAo/HP77cWABGd3V7iH3mOPnaWR5+r1llLsl4MfWH7BQGfXyr7Itw8IPsXVm8IvmAsH6wrNvWh3Euu1aKtKLyTT0noMXmltalvouiOP3k/FA0OZ5+0iiIMjeUuB0Ek9axei/1vmsPyHuooKtFnMKZqNhFt4GpfGLTCCIzzo9DarJ0Hj/gm9kyzWV6F9Z82PBeiOTNWGMcFidZOGEAIIZOM0PfyfQdpL6plallJsAYs9RzCPaa+v0FCMbt/MqmdkEX46x5ZR8S38RR1erczRllYh8nLv7wdnnhxpAWu3MPyLa53KXCQ9Qo1hMzmctBmDlo201UqNgWGaKy7kj5uj1kXVDYQb3XXGBAQXVyWJB+1KlcuZKY9jncGiMD69CmdyrLyiGSVsOOYXNWbrszBmKwNKUSATDPuUTAYYVl2yzWskxuSXclU6CqJ21GlU1NQ6SIHOAjGEa2NkJ0ozMsjgIM0jdXUYsMXBALpsAWTYgKfVx0LxeWrVS0gM+p9DYO+yaP15MeGGiTD6cymm3quheHv00tlkMytlV4huV6URt+bajLRu+NSssXnAY5hZzFphxA1JjbTNCztks5r71JIR8c1t7tv1Cf4ImfMM1gbP2X+rjneNPJ4ZTD8yW6W1SxPm46quOza7QpFVdp4jTwlXyhifaJ+ZNSCM1lfNP+q4HZ4IWbMJ82fk/SLeDQ69AJ18wr2YXLJ1Oevl/sGRwfFXF9nbt8qFlA/3DfU3OP2UbjOAJPOHHHxyLRnzhyY0LhlCxib+WtHMgrzdcRwAUuvUwEI4w+czit4eYEqzXIuoaKEkQK9fNqOLJS+/tpfCRwhdjbv5n2ycH7ZrSHUSrhm7HSqe1sJrlU6j85MOnZ/x/unUJgzFbXBwh2EsiaocFV9FbO9gFMU29IGWLuyFILU6yMUM3tgiIoqXl6MrUBocATfgSXi9RahT60/AjEiC0eri4XJeDph1GBbU+zWJh2M9jnO3zj9caabbJOr/8fxfCXYM/Ztm6bH76xg5ZsHVJSo6OruJxFRK/mFvtbDjFZgdv1C60CQxRHrFBW+EQpI0W2oiEI2RaroXeSqSepW2Qc8x/jwtX/jkPCJmQYyTeS3CEoyjI1vbCkg9Z+BEQiLUyb2jeM6r5CjiA+UZRWs8t7amYW7g9OWR32IeeoFBsJ5GSSd13+Se9r2/RkcW9BSuIusMxb8KfjtqbMjUORsO09Q+1rlacTzwyG5F5aMTpSOXWwMF2JosWj3o19qCuBGPkJr54c33ZhFwsF8cr2SJNzGaI7mkfdmG2af/QvsCGWIT9NWL0IuQtNNnb+55v3c7gSQ2Gvzu4Fu8JfXt/D74W7j0lA8TwNGbEb+nK8NVor1HZIZzSekWD4ofLudWEYe2LC6OFF1ZyDxp30/nA14MkDZnBmypsMLyGN3OFaxbVeHdJRhvUJEBVyeeh4eA1eH4x74cb46LEMsx2o/Pbk0fu2uyStVk1dI3FcS4zx90Ms1ejTl/gq7Yo6f6eP65z3Cux4fe7aefCdbdOawHsrA6Vkrdp3wP1WXLJV15bswhzjT5JT46M6MCEFzX8iTy716AASTcPw5E7n0J4mlkC4j/u7G9axbTJcgnMElcx8+X5BHbL/68Mf8zJIc+PREED50Gkm3gQNgcWALqwtViSMVw5lqEj3nmGNLdQCqpH66nxoMNF9tOPXWtmG+s2LXmVD7bd28pBKRfLkD9R8iH50y9AMFyMsA/YI7TwrYRmTrbVoiVmXwn8bII2V6wv1xZpg+HdWgLLxxfIVy//NK3yDOA4nrs4KxTrt18ZxucohF682Z/MfinWOL29BSKBoMA0k+f3HPiWcWXo4roSk2wrUSBINsai1PWcB1HiFSPzCZGbiRTLglXUtwLkRqn/fPZoxEshNC3c+X6cpZ54rgWjfn5AclGss+Ow4l47YTxv8a3lwdtLmoyIVv551bRWcZtj8oXsLTe9EGn4DD7EeSIfLngXXiVvJryoGUWBHBIZRYjkLN65tNNei/bXaNZFbNvsbDu1B54dfuohTbF5GPDhGh704Gud6Dx3TRSjj/NdMa+k3qCHGqitN4f+/OdpjQpVnJiekACOE57tRBERoNB6GrKkUQTbd4VifXwi5M+n7X3PeFymy+V61N7oMj6qhYl+QFbdYOsRuh4yZeEqVRw0LKaW6Kiotit9Xip81no12TcNmYb0J7YFYrBvOur8tfHOKUn0lgYFSYFlD4iC6diY5cmvLZybNp/yxhsnLAnwOHTWZbWWMliaXu53iaqcv7R8Z//o7DLok5xwUEf0dj6esusgULQ8GJYuXKlCwneODdqJAe5eXNUuHjG3uRhr3NTkcRROrXTN/v53DRuZj7O1p8Myw+IWGFy29wqZzluj5ArEW3eCA4cs+eDNCWc+RCJSAnorSNVtGx0eTsKkaHO+WoIblEjD7IXZWYy18Mq5SNZ+d14UmWGsrSwopspPKnTAMGz5oRhgjfV2dVkej//pQZVUFMCxXTdjCzC759yVGzUx6sikjDArwuhp74EHaPYx0LDeP4Yhpxz24kMbMGxlwbSUjyA8eiIJBopQSggaNcf2r8Qy5PTbl9DXvnXNTS3a3DNosOz57s6hUq0Gt9ktBIY4gwqQYlF3NPleVfnwiy5h0CMT+sbpjbUuuRP+8XGckXLtbUlUrkuD8tXRF1elra2jp6ehZ26EMzRTYI7XRTr27l67tpZqd7/6QRkbHp/vCeqdmpVQRWXE8YOdTXDahoYGuI135WURKqpJiLHWljERZYTWzj6hqflKU0N9XG0NsRJDW1cvlqAWy8ve3tbT7U/SkjjPhyOT4h6PVtXWjSfhV+3b0dH70IlxZZGxqRkp42LOh70dUmmAB7Y4PZ61phcxjwCpk+khXQsuZ8vcnJNooV2v5rxCDHZV24iIk4I/3zxdmRM9sTe1TU4aVTExqSI+VXeRSxYkxXjxmLhWV7dUJkyE2VizvGB7mJJGzHX4XCE7sjiDdU+qFpz3nTVM3qLtNcwcw4Bdr5wzD0gJ0Qx+HeXTnGwi9l2zmcwwdVd2KSKKUNOQKLLV7xOciiFOQeO1rxsFfDMgxy9yU+IR4QZnvP87kiYZhzLj9ktJoYAdQ4wkg0D7QBq+/y9yTuMtad/I/1XkYGCcF2uVKWfxakhL8KeQjYg1+R44YH2I2RGlj8eGQzTx0QNZCfoL9ZUGIueupQ/IpYZjjdnZBUzCFmFz5TAwk/Cc/7oURpQS2gSDtMWENbRHpqpDsvS+Zdm8zDESCAECAbTL7zrbftmz+yLNfxJn9QK8+2htBQBfvPqdhD5Mi7kNL9IBPQwgwOSI1TSYeQRSA6WTDSPND6FYtjvpbG3IR9fgfal2hequBA0X5DQGVNuTRlWu2h/octpInoxzmKFxc0B9HppaCLQTejIjmPuTfR1K9ewq0ADbrZl06u0Ugu2oJhk6+PmUvgDVGTDqOGerhD0IkbdSqMYFuHpp3YChaUgNDAZ4yqhuUTJA2WNQmiy1aEK+9Eam6J1xe41o20Qu6X02KVYen90JUkHSlTrQEhSIppavBIjsk1QXJxTLlihJbUHe9V6hLkLVOeSNTeyZRNN3N7ZMdErQFUOVQ6SW7wxdK5oKlRuo03nmCqpLNyUtDUNTktpMiZdAtUhjbTNyKAGi6JpLBfehFswd5/zIEaIJ78mmuhhmqDwMZYHUKsdQReQnavxKaSgpmW3BSKJwnc4cCwxJas0lNZoxh5WmImK4qHGJVoW5RDJz/zqDIRhn5OapJvFoBmmf1qVkPFUsHK9qCaSbrLoiwQoQHJiARp+RRIlytWhXL3ilTg64sqRNZZjV/SOPkhXVjvmh1a1egugZ19XWKaCxeUO7BMOMWfygB7RHgBlrObQkM8NoWi5gHI4aXIBUwq2KN1ybbKIbZoZa5uANS2OcCZ3olNxfZ33gkIUSfYIZPmaPYGJg7gBObKdobARkdxasfY3qfpCSWpGIFhpHiqHYvLQyU89qH6PH0p37FjDXmDDuUwn+/ExcmCEQy2Lg4S1MiNGqaywdwkOgueUL7ormVkQW51ox3KhsxcVEyngi3MogjAjOrDVwH+GFsrgTApjNocYj0DCsF1pxYBtvJUCoS2Pwe6GVCWJ1rSzgMLeSIFLR6gY8xa1skEhvdQdSSisHBCJbPcCblHOnIwcHekehIocctl+4BCWKFZ243u+ngGEYFc98xYX4G+Om97wLzC0OC9vAcLv3vTePjoE0fsDzglr5okBzindvm6f4sGmn/fPwlHyhUb+PHY5m2O/5kfLHekghiUgqa6mtPay9wRuSbLOlZLrik9izBK3FBa46rmiRLxFBbY315OmA/aOSaKkz5Gv7dFTn/RTLcyiZmIScJFrscBGNsXqIHfBuMPt9e6nsE+09Dz8k0QMKqOXmgBd3336197h6VsGZF5cQIffxWP7oEeL/AQA=) format("woff2");font-weight:200 800;font-display:swap}
.profile .supportBtn,.profile .payNow{display:flex;align-items:center;justify-content:center;gap:9px;margin:18px auto 0;background:#17181b;color:white;padding:13px 23px;border-radius:99px;font-size:15px;font-weight:650}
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
.supportSheet{animation:arrive .32s both}.supportSheet label{font-size:14px;color:#666}
.profile .supportSheet .dismiss{position:absolute;top:0;right:7px;font-size:21px;margin:0}
.supportSheet h2{padding-inline:16px}
.rupees{display:flex;align-items:center;justify-content:center;font-size:36px;color:#191a1d;margin:9px auto}
.rupees input{font:inherit;color:inherit;font-weight:700;border:0;width:4ch;border-bottom:1px solid #ddd}
.quick,.payApps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.profile .quick button,.payApps a{font-weight:600;line-height:1.25;padding:13px 4px;border-radius:10px;background:#f2f3f5;margin:0;font-size:14px}
.profile .quick [aria-pressed=true]{background:#202125;color:white}
.payApps{grid-template-columns:1fr 1fr;margin:12px 0}.profile .payApps .payNow{grid-column:1/-1;border-radius:10px;margin:0}
.profile .supportSheet img{width:min(100%,175px)}
.entrance{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;background:var(--surface,#f5f9ff);color:var(--toneInk,#152c4c);transition:opacity .3s ease,visibility .3s;animation:failOpen .2s 5s forwards}
.entrance.finished{opacity:0;visibility:hidden;pointer-events:none;animation:none}
.entrance small{position:absolute;bottom:calc(24px + env(safe-area-inset-bottom,0px));font:550 12px/1.5 "DM Sans Variable",sans-serif;letter-spacing:.015em;color:var(--toneAccent,#395878)}
.entrance .dotLoad{gap:8px}
.entrance .dotLoad i{background:currentColor;animation:fraamePulse 1s ease-in-out infinite}
@keyframes fraamePulse{0%,60%,100%{opacity:.28;transform:translateY(0)}30%{opacity:1;transform:translateY(-6px)}}
.dotLoad{display:inline-flex;gap:7px;padding:30px}.dotLoad i{background:#242527;width:8px;height:8px;border-radius:100%;animation:hop .86s ease infinite alternate}
.dotLoad i:nth-child(2){animation-delay:.16s}.dotLoad i:nth-child(3){animation-delay:.32s}
@keyframes hop{50%{transform:translateY(-7px);opacity:.4}}
@keyframes failOpen{to{visibility:hidden;opacity:0}}
@keyframes arrive{from{transform:translateY(14px);opacity:0}}
.profile{--accent:#a93e2a;--line:#e9e5de;--paper:var(--surface);background:var(--paper);color:#22221f}
.etch{width:100%;height:100%;position:absolute;inset:0;color:var(--light);opacity:.34}
.seal{display:grid;place-items:center;width:102px;height:102px;position:relative;z-index:1;border-radius:50%;background:#78382d;color:#fff3de;font:italic 62px/1 Georgia,serif;box-shadow:0 0 0 5px var(--paper),0 0 0 6px #c2a899;letter-spacing:-.055em;padding-right:4px}
.profile .supportSheet{width:min(410px,100%);max-height:93svh;overscroll-behavior:contain;background:var(--paper);color:#211f1e;padding:25px 22px max(24px,env(safe-area-inset-bottom));border-radius:20px;overflow:auto;box-shadow:0 10px 60px #28191022}
.profile .supportSheet::backdrop{background:#20181273;backdrop-filter:blur(5px)}

.profile .supportSheet .dismiss{width:42px;height:42px;top:10px;right:10px;padding:0;border-radius:50%;background:var(--soft)}
.via{color:var(--toneAccent);letter-spacing:.15em}
.profile .supportSheet h2{margin:6px 0 4px;font-size:26px;line-height:1.2}
.profile .rupees{font-size:37px;gap:3px;margin:13px auto 16px}
.profile .rupees input{background:none;width:4.4ch;text-align:center;border-color:var(--edge)}
.profile .quick button{background:var(--soft)}.profile .quick [aria-pressed=true]{background:#252321}
.profile .payReady{display:flex;align-items:center;justify-content:center;gap:12px;border-block:1px solid var(--line);margin:17px 0;padding:11px 0;text-align:left;min-height:131px}
.profile .payReady img{width:min(42%,137px);margin:0;border-radius:9px}
.payReady>div{min-width:0;font-size:14px}.payReady small{display:block;color:var(--sub)}
.profile .payReady button{font-size:14px;width:100%;margin:0;padding:7px 0;color:var(--toneAccent);overflow-wrap:anywhere;text-align:left}
.payReady input{width:100%}
.profile .payApps a{border-radius:11px;background:#fff;border:1px solid var(--line)}
.profile .payApps .payNow{background:#242523;color:white;font-size:16px}
.profile .supportSheet p{font-size:12px;line-height:1.5}
@media(max-width:540px){.profile .supportSheet{margin:auto auto 0;border-radius:23px 23px 0 0}}
.profile .supportSheet .rupees input:focus-visible{outline:none;border-color:var(--toneAccent);box-shadow:0 2px 0 var(--toneAccent)}
body{background:var(--soft);color:var(--toneInk)}
.profile{--paper:var(--surface);--line:var(--edge);--brown:var(--toneAccent);background:var(--paper);color:var(--toneInk);max-width:540px}
.photo{position:relative;isolation:isolate;background:var(--soft)}
.photo.noPhoto{display:grid;place-items:center;background:linear-gradient(var(--soft),var(--paper));height:196px}
.seal{background:var(--toneInk);margin-bottom:26px}
.profile .share,.profile .x{display:grid;place-items:center;border-radius:50%;background:#ffffffdd;width:44px;height:44px;box-shadow:0 2px 8px #2a1b1514;border:1px solid #ffffff88;backdrop-filter:blur(14px)}
.profile .share{position:absolute;right:17px;top:max(17px,env(safe-area-inset-top));z-index:3}
.profile .hello{position:absolute;left:17px;top:max(17px,env(safe-area-inset-top));z-index:2;background:#ffffffdf;backdrop-filter:blur(14px);line-height:42px;font-size:13px;font-weight:620;padding:0 15px;border:1px solid #fff8;border-radius:32px}
.identity{position:relative}
.profile .identity h1{position:relative;margin:-18px 12px 0;color:var(--toneInk);font:800 clamp(46px,15.6vw,84px)/1.14 "Plus Jakarta Sans Variable",system-ui,sans-serif;letter-spacing:-.062em;paint-order:stroke fill;-webkit-text-stroke:.079em var(--surface);text-shadow:0 .06em var(--surface),0 .082em var(--light);text-wrap:balance}
.profile .identity h1.long{font-size:clamp(32px,8.5vw,43px);margin-top:-12px}
.profile.mono .identity h1{margin-top:-27px}
.pills,.socials{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px}
.pills{position:relative;margin-top:24px;padding:0 10px}
.profile .pill{max-width:100%;display:inline-flex;align-items:center;gap:5px;padding:7px 12px!important;background:var(--soft)!important;color:var(--toneInk)!important;border:1px solid #fffb!important;border-radius:26px;font:620 13px/1.25 "DM Sans Variable",system-ui,sans-serif!important;box-shadow:none!important}
.profile .pill.role{background:var(--toneInk)!important;color:white!important}
.content{padding:0 clamp(12px,4.2vw,22px) max(22px,env(safe-area-inset-bottom));min-width:0;container-type:inline-size}
.profile .bio{margin:15px auto 0;font-size:clamp(15px,3.8vw,17px);line-height:1.5;white-space:pre-line;text-wrap:pretty;letter-spacing:-.015em}
.socials:not(:empty){margin:17px auto 0;gap:clamp(7px,3vw,15px)}
.profile .soc{height:44px;border-radius:13px;display:inline-flex;align-items:center;justify-content:center;background:var(--soft);color:var(--toneInk)}
.soc{width:44px;font-size:21px}

.profile .actionRail{
  display:grid;grid-template-columns:repeat(var(--tabs),minmax(0,1fr));
  isolation:isolate;position:relative;box-sizing:border-box;
  width:min(100%,clamp(278px,76vw,326px));margin:19px auto 0;padding:3px;
  border:1px solid color-mix(in srgb,var(--toneInk) 32%,transparent);
  border-radius:40px;scroll-margin-top:20px;
}
.profile .actionRail[data-size="2"]{width:min(100%,214px)}
.actionRail:before{
  content:"";position:absolute;inset:3px auto 3px 3px;
  width:calc((100% - 6px)/var(--tabs));background:var(--toneInk);
  transform:translateX(var(--offset));border-radius:32px;
  transition:transform .34s cubic-bezier(.22,.82,.26,1);z-index:-1
}
.profile .actionRail button{
  display:flex;align-items:center;justify-content:center;gap:5px;
  background:none;color:var(--toneInk);font:710 clamp(12px,3.55vw,14px)/1 "DM Sans Variable",sans-serif;
  letter-spacing:-.02em;min-height:39px;padding:0;border-radius:28px;transition:color .2s
}
.profile .actionRail button[aria-selected=true]{color:white}
.profile .actionRail button:focus-visible{outline:2px solid var(--toneAccent);outline-offset:3px}
.profile .actionRail button i{font-size:.94em}
@media(max-width:319px){.profile .actionRail button i{display:none}}
.profile [role=tabpanel][hidden]{display:none}
.profile [role=tabpanel]:not([hidden]){animation:driftIn .3s backwards}
.inlineMagic{max-width:380px;margin:20px auto 0}
.inlineMagic header,.inlineMagic .palette,.inlineMagic .buttons{display:flex;align-items:center;justify-content:space-between;gap:8px}
.inlineMagic header{padding:0 6px 9px;font-size:19px;letter-spacing:-.04em}
.profile .inlineMagic button{background:transparent;padding:10px;font-size:14px;font-weight:650;border-radius:12px}
.inlineMagic canvas{display:block;width:min(100%,40svh);margin:auto;aspect-ratio:3/4;touch-action:none;box-shadow:0 8px 18px #41261820;cursor:grab}
.inlineMagic canvas:active{cursor:grabbing}
.profile .inlineMagic p{font-size:13px;color:var(--sub);margin:14px 0 8px}
.inlineMagic .palette{justify-content:center;gap:4px;font-size:14px}
.profile .inlineMagic .palette button{width:44px;height:44px;border-radius:50%;border:7px solid var(--paper);box-shadow:inset 0 0 0 1px #40241020}
.profile .inlineMagic .palette [aria-pressed=true]{outline:2px solid #482c18;outline-offset:-5px}
.palette span{min-width:52px}
.inlineMagic .buttons{margin-top:14px}
.profile .inlineMagic .buttons button{flex:1;min-height:45px;background:var(--soft)}
.profile .inlineMagic .buttons button:last-child{background:var(--toneInk);color:white}
.inlineMagic button:disabled{opacity:.5}
@media(prefers-reduced-motion:reduce){.actionRail:before{transition:none}}
@media(max-width:400px){.profile .pills{gap:5px}.profile .pills .pill{padding:7px 9px!important;font-size:12px!important}}
.links:not(:empty){display:grid;gap:9px;margin-top:13px}
.profile .link{display:flex;align-items:center;justify-content:center;gap:12px;min-height:48px;padding:7px 16px;background:transparent;border:1px solid var(--edge);border-radius:16px;font-size:17px;font-weight:720}
.link .grow{min-width:0}.ic{display:grid;place-items:center;flex:none}.ic img{width:36px;height:36px;object-fit:cover;border-radius:9px}

.musicLine{display:flex;align-items:center;min-width:0;gap:9px;margin:15px auto 0}

.musicLine{margin-top:20px;padding:14px 0 7px;border-top:1px solid var(--line);gap:10px}
.record{order:-1;display:flex;align-items:center;flex:1;min-width:0;gap:clamp(9px,3cqw,15px);text-align:left}
.sleeve{display:grid;place-items:center;width:clamp(60px,20cqw,88px);aspect-ratio:1;object-fit:cover;border-radius:14px;background:var(--soft);color:var(--toneInk);font-size:21px;flex:none;box-shadow:0 5px 12px #422a1315}
.recordText{min-width:0}
.recordText strong,.recordText span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.28}
.recordText strong{font-size:clamp(17px,5cqw,22px);letter-spacing:-.042em}
.recordText span{font-size:14px;color:var(--sub)}
.profile .recordText a{display:inline-flex;align-items:center;min-height:36px;gap:5px;color:#245434;white-space:nowrap;font-size:12px;font-weight:730;margin-bottom:-6px}
.recordText i{font-size:17px}
.profile .duet .fave{border-left:1px solid var(--line);box-sizing:content-box;padding-left:8px!important}
.artistInitial{color:white}
.profile .fave{display:flex;align-items:center;gap:10px;min-width:0;padding:6px 14px;flex:1;text-align:left}
.fave img,.artistInitial{display:grid;place-items:center;flex:none;width:46px;height:46px;object-fit:cover;border-radius:50%;background:var(--toneInk);font-weight:700;text-transform:uppercase}
.fave span:not(.artistInitial){min-width:0;max-width:100%}
.fave small,.fave strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fave small{font-size:11px;color:var(--sub)}.fave strong{font-weight:700;font-size:14px}.fave i{margin-left:auto}
.profile .duet .fave{flex:0 0 clamp(64px,20%,98px);flex-direction:column;text-align:center;gap:5px;justify-content:center;padding:0;min-height:70px}
.duet .fave small,.duet .fave i{display:none}.duet .fave strong{font-size:clamp(12px,3vw,13px);letter-spacing:-.025em;line-height:1.2;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.duet .fave img,.duet .artistInitial{width:clamp(44px,12vw,52px);height:clamp(44px,12vw,52px)}
.profile .foot{display:grid;gap:3px;width:fit-content;margin:9px auto 0;padding:7px;font-size:12px;color:var(--sub)}
.foot strong{font:800 13px/1.3 "Sora Variable",sans-serif;color:var(--toneInk);letter-spacing:.105em}
.profile .sheet{width:min(100%,430px);max-height:92svh;overscroll-behavior:contain;margin:auto;border:none;border-radius:22px;padding:17px 19px max(22px,env(safe-area-inset-bottom));color:inherit;background:var(--paper);text-align:center;overflow:auto}
.sheet[open]{animation:arrive .28s both}.sheet::backdrop{background:#21190970;backdrop-filter:blur(6px)}body:has(.sheet[open]){overflow:hidden}
.sheet .head{display:flex;gap:12px;align-items:center;text-align:left}.head .grow{flex:1;min-width:0}.head b{font-size:19px;line-height:1.22;display:block}.head small{display:block;color:var(--sub);overflow-wrap:anywhere}.profile .sheet .x{font-size:23px;flex:none}
.sheet input{width:100%;padding:12px}.qrCenter img{width:162px!important;border-radius:14px}.qrCenter>div{gap:6px!important;padding:14px 0!important}.qrCenter a{background:transparent!important;padding:5px 8px!important;font-size:12px!important;color:var(--sub)!important}
.sharingActions{display:flex;gap:8px}.profile .sharingActions button{background:var(--soft);border-radius:13px;min-height:46px;font-size:14px;font-weight:620;flex:1}.sharingActions i{margin-right:7px}.profile .sharingActions button:last-child{background:var(--toneInk);color:white}
.profile .shareTip{font-size:12px;margin:15px 0 12px;color:var(--sub)}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px 3px}.grid a{display:grid;place-items:center;gap:4px;font-size:12px}.grid i{display:grid;place-items:center;width:43px;height:43px;background:var(--soft);font-size:20px;border-radius:13px}
.profile :is(button,a):active{transform:scale(.96)}
.up{animation:arrive .42s backwards}

@media(max-width:540px){.profile .sheet{margin:auto auto 0;border-radius:21px 21px 0 0}}
@media(max-width:360px){.profile .soc{width:41px}.socials:not(:empty){gap:4px}}
@media(min-width:570px){.profile{margin:26px auto;overflow:hidden;border-radius:30px;min-height:0;box-shadow:0 16px 58px #3b2c1914}}
@media(min-width:970px){body{display:grid;place-items:center;min-height:100svh}.profile{width:min(94vw,1080px);max-width:none;display:grid;grid-template-columns:46% 54%;align-items:center}.content{padding:42px 34px}.identity{align-self:stretch;display:flex;flex-direction:column;padding-bottom:35px}.photo{flex:1;min-height:455px;max-height:700px}.mono .identity{justify-content:center}.photo.noPhoto{min-height:265px;flex:none}.profile .bio{margin-top:0}.mono .seal{width:140px;height:140px}}
@media(prefers-reduced-motion:reduce){.profile *{animation:none!important;transition:none!important}.entrance{transition:none}.entrance .dotLoad i{animation:none}}


.profile .identity h1.medium{font-size:clamp(36px,10vw,52px)}
.profile .identity h1{overflow-wrap:anywhere}
.profile .pills{margin-top:19px}
@media(min-width:970px){.profile .identity h1:not(.medium,.long){font-size:min(7.5vw,82px)}}
@keyframes driftIn{from{opacity:0;translate:0 9px}to{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:no-preference){
.profile :is(.hello,.share,.pills>*,.soc,.actionRail,.record,.fave,.foot,.grid a,.sharingActions button,.sheet[open] b){animation:driftIn .54s cubic-bezier(.2,.8,.3,1) backwards}
.profile .pills>*{animation-delay:.14s}.profile .pills>:nth-child(2){animation-delay:.2s}.profile .pills>:nth-child(3){animation-delay:.26s}
.profile .actionRail{animation-delay:.31s}.profile .fave{animation-delay:.12s}
.profile :is(.soc,.link,.share,.pill,.recordText a,.grid a,i,.ic,.foot,.actionRail svg){transition:translate .24s,scale .24s,background-color .24s,color .24s}
@media(hover:hover){.profile :is(.soc,.link,.foot,.share,.grid a):hover{translate:0 -2px}.profile .link:hover{background:#f2e6d5}.profile :is(button,a):hover :is(i,.ic,svg){scale:1.09}}
}


.profile .supportSheet{width:min(408px,calc(100% - 26px));max-height:88dvh;margin:auto;border-radius:24px;padding:26px 18px max(21px,env(safe-area-inset-bottom));color:var(--toneInk)}
.profile .supportSheet .via{font-size:11px;font-weight:750;color:var(--toneAccent)}
.profile .supportSheet h2{padding:0 19px;font-weight:800;font-size:clamp(22px,6vw,28px);letter-spacing:-.05em}
.profile .supportSheet .rupees{font:700 36px/1.25 "DM Sans Variable",sans-serif;color:var(--toneInk);margin:13px auto 0}
.profile .supportSheet .rupees input{font:inherit;width:5ch;padding:4px 0;border-radius:0}
.profile .payReady{margin:16px 0 10px;min-height:0;padding:13px 0;text-align:center}
.profile .payReady:has(img){text-align:left}
.profile .payReady .upiCopy{text-align:inherit}
.profile .supportSheet .payApps{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 12px}
.profile .supportSheet .payApps :is(a,.makeQR){display:flex;align-items:center;justify-content:center;gap:7px;margin:0;font-size:14px;font-weight:700;background:white;padding:9px 3px;min-height:52px;border:1px solid var(--edge);border-radius:14px}
.profile .supportSheet .payApps .payNow{background:var(--toneInk);color:var(--surface);font-size:15px}
.profile .supportSheet .payApps img{height:28px;width:28px;object-fit:contain;border-radius:7px;margin:0}
.profile .makeQR i{font-size:22px}
.profile .supportSheet p{color:var(--sub)}
@media(max-width:360px){.profile .supportSheet{padding-inline:12px}.profile .supportSheet .payApps :is(a,.makeQR){font-size:12px;gap:4px}}
@media(prefers-reduced-motion:no-preference){
.profile .supportSheet :is(.via,h2,label,.payReady,.payApps>*,p,.payReady img){animation:driftIn .36s cubic-bezier(.2,.8,.3,1) backwards}
.profile .supportSheet :is(h2,.payApps>:nth-child(2)){animation-delay:.045s}
.profile .supportSheet :is(label,.payApps>:nth-child(3)){animation-delay:.085s}
.profile .supportSheet .payApps>:nth-child(4){animation-delay:.13s}
.profile .supportSheet .payApps>.payNow{animation-delay:.17s}
.profile .payApps img{transition:scale .2s}
.profile .payApps a:hover img{scale:1.09}
.profile .supportSheet label,.profile .supportSheet .via{display:block}

@keyframes inkIn{from{opacity:0;translate:0 9px}}
}

.profile .hello i{margin-right:4px;color:var(--toneAccent)}
#__next .profile .identity h1.up{
  font-family:FraameManrope,"DM Sans Variable",sans-serif;font-style:normal;font-weight:760;
  font-size:clamp(32px,12.4cqw,64px);letter-spacing:-.052em;line-height:1.12;
  margin:14px 14px 0;-webkit-text-stroke:0;text-shadow:none
}
#__next .profile .identity h1.up.medium{font-size:clamp(28px,11.3cqw,56px)}
#__next .profile .identity h1.up.long{font-size:clamp(24px,7.9cqw,43px)}
.identity h1 span{position:relative}
.identity h1 span:after{content:"";position:absolute;bottom:-.075em;right:.02em;width:min(100%,1.28em);height:.06em;border-radius:8px;background:color-mix(in srgb,var(--light) 72%,var(--toneAccent));transform-origin:left}
.profile .identity .pills{margin-top:17px;gap:6px}
.profile .identity .pill{font-size:12px!important;padding:6px 10px!important;min-height:31px}
.profile .socials:not(:empty){margin:13px auto 0;gap:clamp(5px,2.6vw,13px)}
.profile .socials .soc{width:clamp(41px,11vw,46px);height:44px;font-size:20px;border-radius:14px}
.profile .content .bio{margin:14px auto 0;max-width:43ch;text-align:center;font:450 clamp(14px,3.9vw,16px)/1.52 "DM Sans Variable",sans-serif;letter-spacing:-.015em;text-wrap:pretty;overflow-wrap:anywhere}
.profile .links:not(:empty){width:94%;margin:21px auto 0;gap:10px}
.profile .link{min-height:46px;border-radius:13px;font-size:16px;line-height:1.3;font-weight:680;overflow-wrap:anywhere;gap:9px}
.profile .link:hover{background:var(--soft)}
.profile .musicLine{margin-top:19px;padding-top:18px}
.profile .duet .fave{flex-basis:24%}
.profile .foot{font:500 12px/1.4 "DM Sans Variable",sans-serif;margin:18px auto 0}
#__next .profile .foot strong{font:750 13px/1.3 "Sora Variable",sans-serif;letter-spacing:.16em}
@media(max-width:360px){
 .profile .identity .pill{font-size:11px!important;padding:6px 7px!important}
 .profile .socials:not(:empty){gap:6px}
 .profile .recordText a{font-size:11px}
}
@media(min-width:970px){.profile .actionRail{margin-top:0}}
@media(prefers-reduced-motion:no-preference){
 .identity h1 span:after{animation:fraameLine .52s .4s backwards}
 .actionRail button[aria-selected=true] i{animation:fraameTap .38s ease-out}
 .profile .socials .soc:active{scale:.92}
 @keyframes fraameLine{from{transform:scaleX(0)}}
 @keyframes fraameTap{50%{transform:translateY(-2px) scale(1.1)}}
}
@media(prefers-reduced-motion:reduce){.profile .identity h1 span:after,.profile .actionRail:before{animation:none;transition:none}}
.profile section.supportSheet{position:static;max-height:none;width:100%;margin:14px auto 0;overflow:visible;box-shadow:none;border:1px solid var(--edge);border-radius:20px;background:var(--surface);padding:20px 12px}
.profile .supportSheet .via,.profile .supportSheet label{display:block}
.profile .supportSheet .rupees input{color:var(--toneInk)}
@media(prefers-reduced-motion:no-preference){
.profile .sheet[open]::backdrop{animation:veilIn .22s both}
.profile .sheet[open] :is(.head,.qrCenter,.sharingActions button,.shareTip,.grid a){animation:driftIn .36s backwards}
.profile .sheet[open] .qrCenter{animation-delay:.06s}
.profile .sheet[open] .sharingActions button{animation-delay:.1s}
.profile .sheet[open] .shareTip{animation-delay:.13s}
@keyframes veilIn{from{opacity:0}}
}

.profile .identity .hello,.profile .identity .share,.profile .identity .pill{
 background:#ffffffeb!important;color:var(--toneInk)!important;
 border:1px solid #ffffffee!important;
 box-shadow:0 1px 3px #13294a0a,0 0 0 1px var(--edge);
 backdrop-filter:blur(13px);-webkit-backdrop-filter:blur(13px)
}
.profile .identity .hello{font:650 12px/34px "DM Sans Variable",sans-serif;margin:0;padding:0 12px;top:max(18px,env(safe-area-inset-top))}
.profile .identity .share{width:38px;height:38px;padding:0}
.profile .share:before{content:"";position:absolute;inset:-4px}
.profile .share svg{width:19px;height:19px}
.profile .identity .pills{gap:8px;min-height:33px;margin-top:18px}
.profile .identity .pill i{color:var(--toneAccent)}
.profile .identity .pill.cake{position:relative}
.profile .identity .pill.cake:after{content:"";position:absolute;inset:-5px 0}
#__next .profile .identity .pills .pill.role{-webkit-text-fill-color:currentColor!important;font-weight:680!important;background:#ffffffeb!important;color:var(--toneInk)!important}
.profile .sheet{box-sizing:border-box;max-height:90dvh;overflow:auto}
.profile .sheet .grid a{min-width:0;overflow-wrap:anywhere}
.profile .sheet .head .x{display:grid;place-items:center}
.profile .sheet .sharingActions .fa-check{color:inherit}
.profile .socials:empty{display:none}
.emptyFrame{min-height:100svh;width:100%;box-sizing:border-box;display:grid;grid-template-rows:auto 1fr auto;justify-items:center;align-items:center;padding:32px 20px max(27px,env(safe-area-inset-bottom));color:var(--toneInk);text-align:center;font:500 14px/1.5 "DM Sans Variable",sans-serif}
.emptyFrame a{text-decoration:none;color:inherit}
.emptyFrame .emptyWord{font:800 25px/1.2 "Plus Jakarta Sans Variable",sans-serif;letter-spacing:-.065em}
.emptyBody{padding:54px 0;width:min(100%,430px);overflow-wrap:anywhere}
.emptyBody small,.emptyFrame>span{color:var(--toneAccent);font-size:13px}
.emptyBody h1{font:740 clamp(30px,8.3vw,40px)/1.12 "Plus Jakarta Sans Variable",sans-serif;letter-spacing:-.05em;margin:12px 0;text-wrap:balance}
.emptyBody p{font-size:16px;line-height:1.6;max-width:34ch;margin:0 auto 26px;text-wrap:pretty}
.emptyBody .emptyStart,.emptyBody .emptyHome{box-sizing:border-box;display:block;width:fit-content;max-width:100%;border-radius:30px;margin:6px auto;padding:14px 22px;font-size:15px;font-weight:680}
.emptyBody .emptyStart{background:var(--toneInk);color:white}
.emptyBody .emptyHome{font-size:14px;color:var(--toneAccent)}
@media(prefers-reduced-motion:no-preference){
 .profile .share:is(:hover,:focus-visible) svg,.profile .sharingActions .fa-check{animation:shareLift .42s ease-out}
 .profile .share:active{scale:.93}
 .profile .sheet[open] .qrCenter img{animation:driftIn .32s both}
 .profile .sheet[open] .grid a:hover i{translate:0 -2px}
 .emptyBody>*{animation:driftIn .48s backwards}
 .emptyBody h1{animation-delay:60ms}.emptyBody p{animation-delay:110ms}.emptyBody a{animation-delay:160ms}
 @keyframes shareLift{45%{transform:translateY(-3px)}}
}
@media(max-width:360px){.profile .identity .pills{gap:5px}.profile .sheet .grid{grid-template-columns:repeat(3,minmax(0,1fr))}}

.profile .photo:not(.noPhoto){
  position:relative;width:100%;height:clamp(340px,108vw,560px);
  min-height:0;max-height:none;flex:none;overflow:hidden;
  isolation:isolate;background:var(--surface)
}
.profile .photo img{
  position:absolute;inset:0;width:100%;height:100%;display:block;
  object-fit:cover;object-position:center 35%;filter:none;
  transform:none;animation:none;transition:none
}
.profile .photo:not(.noPhoto)::after{
  content:"";position:absolute;inset:0;z-index:2;pointer-events:none;
  background:linear-gradient(to bottom,transparent 64%,var(--surface) 100%);
  background:linear-gradient(to bottom,
    transparent 57%,
    color-mix(in srgb,var(--surface) 4%,transparent) 65%,
    color-mix(in srgb,var(--surface) 17%,transparent) 74%,
    color-mix(in srgb,var(--surface) 43%,transparent) 82%,
    color-mix(in srgb,var(--surface) 72%,transparent) 89%,
    color-mix(in srgb,var(--surface) 94%,transparent) 96%,
    var(--surface) 100%)
}
@supports (mask-image:linear-gradient(transparent,black)) or (-webkit-mask-image:linear-gradient(transparent,black)){
  .profile .photo:not(.noPhoto)::before{
    content:"";position:absolute;inset:59% 0 0;z-index:1;pointer-events:none;
    -webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
    -webkit-mask-image:linear-gradient(to bottom,transparent,#0001 26%,#0006 53%,#000d 83%,black);
    mask-image:linear-gradient(to bottom,transparent,#0001 26%,#0006 53%,#000d 83%,black)
  }
}
.profile .identity .share,.profile .identity .hello{z-index:5}
#__next .profile:not(.mono) .identity h1.up{position:relative;z-index:3;margin-top:-8px;margin-bottom:0}
.profile .identity .pills{margin-top:21px}
@media(min-width:970px){.profile .photo:not(.noPhoto){height:540px}}
.profile .identity :is(.share,.hello,.pill){backdrop-filter:none;-webkit-backdrop-filter:none}
.profile .identity .hello,.profile .identity .share,.profile .identity h1.up{animation:none}
.profile .identity .pills{min-height:34px}
.profile .identity .pill.cake{font-variant-numeric:tabular-nums;white-space:nowrap}
.profile .identity .dateSwap{display:inline-grid;align-items:center;justify-items:center}
.dateSwap>span{grid-area:1/1;transition:transform .22s ease}
.dateSwap>span[data-on="false"]{visibility:hidden;transform:translateY(3px)}
@media(max-width:375px){
 .profile .identity .pills{padding:0 4px;gap:4px}
 .profile .identity .pill{padding:6px!important;gap:4px;font-size:11px!important}
 .profile .identity .pills button[aria-label^="Itin Score"]{padding:6px 8px!important}
}
@media(min-width:970px){.profile .identity{justify-content:center}}

.profile.waiting *,.profile.waiting *::after{animation:none!important}
@media(prefers-reduced-motion:no-preference){
 .profile.ready .identity :is(.hello,.share){animation:driftIn .42s .08s backwards}
 #__next .profile.ready .identity h1.up{animation:driftIn .52s cubic-bezier(.22,.78,.23,1) backwards}
 .profile.ready .identity h1 span:after{animation-delay:.36s}
 .profile.ready .actionRail{animation-delay:.23s}
 .profile.ready .content .musicLine{animation:driftIn .44s .36s backwards}
 .profile.ready .content .foot{animation-delay:.44s}
 .profile.ready .inlineMagic:not([hidden]) :is(header,canvas,.palette,.buttons){animation:driftIn .37s backwards}
 .profile.ready .inlineMagic canvas{animation-delay:.05s}
 .profile.ready .inlineMagic .palette{animation-delay:.1s}
 .profile.ready .inlineMagic .buttons{animation-delay:.15s}
}

`;

const delay = (n) => ({ animationDelay: `${n * 52}ms` });

export default function ProfilePage(props) {
  return <ProfileContent key={props.user?.username || props.pageUrl} {...props} />;
}

function ProfileContent({ user, pageUrl, requested = "" }) {
  const [failedPhoto, setFailedPhoto] = useState(null);
  const root = useRef(null);
  const [ready, setReady] = useState(!user);

  useEffect(() => {
    if (!root.current) return;
    let active = true;
    const finish = () => {
      if (active) setReady(true);
    };
    const timeout = window.setTimeout(finish, 4500);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let minimum;
    const delay = new Promise(resolve => {
      minimum = window.setTimeout(resolve, reduced ? 0 : 420);
    });
    const images = Array.from(root.current.querySelectorAll("img"), image => {
      const checkPhoto = () => {
        if (active && image.complete && !image.naturalWidth && image.matches(".photo img")) {
          setFailedPhoto(user?.avatar);
        }
      };
      checkPhoto();
      if (image.decode) return image.decode().catch(checkPhoto);
      if (image.complete) return Promise.resolve();
      return new Promise(resolve => {
        image.addEventListener("load", resolve, { once:true });
        image.addEventListener("error", resolve, { once:true });
      });
    });
    const fonts = document.fonts;
    Promise.allSettled([delay, ...images, fonts?.load("760 48px FraameManrope"), fonts?.ready])
      .then(() => {
        window.clearTimeout(timeout);
        finish();
      });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      window.clearTimeout(minimum);
    };
  }, [user?.avatar]);
  const broken = Boolean(user?.avatar && failedPhoto === user.avatar);

  const [copied, setCopied] = useState(false);
  const sheet = useRef(null);

  useEffect(() => {
    if (user?.username) track(user.username, "view");
  }, [user?.username]);

  const name = user?.name?.trim() || (user ? "Fraame profile" : "Profile not found");
  const title = user
    ? `${name} | Fraame`
    : "Not Found | Fraame";
  const bio = user?.aboutme || user?.bio || "";
  const desc = bio.slice(0, 150) || `${name} on Fraame`;

  const [, role, badgeIcon] = roleInfo(user?.interests?.role);
  const [clock, setClock] = useState(null);
  const details = birthDetails(user?.dob, clock?.date);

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
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(id);
  }, [copied]);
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
        <meta property="og:type" content={user ? "profile" : "website"} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={pageUrl} />
        {user?.avatar && <meta property="og:image" content={user.avatar} />}
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={desc} />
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
        <main className="emptyFrame">
          <a className="emptyWord" href="/">Fraame</a>
          <div className="emptyBody">
            <small>404 · Profile not found</small>
            <h1>{requested ? "No profile here yet." : "This page is unavailable."}</h1>
            <p>{requested ? <>Nobody has created <strong>fraa.me/{requested}</strong> yet. Make it yours with your links, music and work.</> : "Check the address or create your own page on Fraame."}</p>
            <a className="emptyStart" href={requested ? "/create?username=" + encodeURIComponent(requested) : "/create"}>
              {requested ? "Create fraa.me/" + requested : "Create your free profile"}
            </a>
            <a className="emptyHome" href="/">Explore Fraame</a>
          </div>
          <span>Developed by Samarth</span>
        </main>
      ) : (
        <>
        <div className={"entrance" + (ready ? " finished" : "")} aria-hidden={ready}>
          {!ready && <><Dots /><small>Developed by Samarth</small></>}
        </div>
        <main
          ref={root}
          aria-busy={!ready}
          className={"profile " + (ready ? "ready" : "waiting") + (!user.avatar || broken ? " mono" : "")}
          style={{ "--a": a, "--b": b, "--ink": ink }}
        >

          <div className="identity">
            <div
              className={"photo" + (!user.avatar || broken ? " noPhoto" : "")}
            >
              {user.avatar && !broken ? (
                <img
                  loading="eager"
                  fetchPriority="high"
                  src={user.avatar}
                  onError={() => setFailedPhoto(user.avatar)}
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
                type="button"
                aria-haspopup="dialog"
                onClick={() => {
                  setManual(false);
                  setCopied(false);
                  if (!sheet.current || sheet.current.open) return;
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

            {clock && <p className="hello"><i className="fas fa-water" aria-hidden="true"/> {hello}</p>}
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
              {name.slice(0, name.lastIndexOf(" ") + 1)}<span>{name.slice(name.lastIndexOf(" ") + 1)}</span>
            </h1>

            <div className="pills">
              {details && <BirthdayBadge key={user.username} details={details} />}
              {role && (
                <span className="pill role">
                  <i className={"fas fa-" + (/developer|coder|programmer/i.test(role) ? "code" : badgeIcon)} />
                  <span>{role}</span>
                </span>
              )}
              <ItinScoreBadge username={user.username} />
            </div>
          </div>
          <div className="content">
            <ProfilePanel user={user} key={user.username}>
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
              {bio && (
                <p className="bio up" style={delay(3)}>
                  {bio}
                </p>
              )}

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
              <strong>FRAAME</strong>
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
                type="button"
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
              <button type="button" aria-live="polite" onClick={copy}>
                <i className={copied ? "fas fa-check" : "far fa-copy"} />
                {copied ? "Copied" : "Copy link"}
              </button>
              {clock && typeof navigator !== "undefined" && navigator.share && (
                <button
                  onClick={async () => {
                    try {
                      await navigator.share({ url: pageUrl, title });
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
              {shares.map(([label, icon, href], index) => (
                <a
                  key={label}
                  style={{animationDelay: (100 + index*24)+"ms"}}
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
        </>
      )}
    </>
  );
}

export async function getServerSideProps({ params, res }) {
  const username = params.username.toLowerCase();
  const pageUrl =
    (process.env.NEXT_PUBLIC_BASE_URL || "https://fraa.me").replace(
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
  if (!user) {
    res.statusCode = 404;
    res.setHeader("Cache-Control", "private, no-store");
    const valid = /^[a-z0-9_-]{3,24}$/.test(username) &&
      !["api","create","admin","_next","dashboard","settings","login","signup","privacy","terms"].includes(username);
    const requested = valid && !(await db.collection("users").findOne(
      { username }, { projection: { _id: 1 } }
    )) ? username : "";
    return { props: { user: null, requested, pageUrl } };
  }
  user.interests = { role: user.interests?.role || "" };
  delete user.bio;
  return { props: { pageUrl, user: JSON.parse(JSON.stringify(user)) } };
}
