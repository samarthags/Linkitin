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
    icon: "data:image/jpeg;base64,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",
  },
  {
    name: "Paytm",
    pkg: "net.one97.paytm",
    scheme: "paytmmp://pay?",
    icon: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QB6RXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAABJKGAAcAAAAiAAAAUKABAAMAAAABAAEAAKACAAQAAAABAAAAZKADAAQAAAABAAAAZAAAAABBU0NJSQAAADZHV0tWSVpUN1A2QVRUUlRHSVJJU0JMUUVB/+0AOFBob3Rvc2hvcCAzLjAAOEJJTQQEAAAAAAAAOEJJTQQlAAAAAAAQ1B2M2Y8AsgTpgAmY7PhCfv/AABEIAGQAZAMBIgACEQEDEQH/xAAfAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgv/xAC1EAACAQMDAgQDBQUEBAAAAX0BAgMABBEFEiExQQYTUWEHInEUMoGRoQgjQrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+fr/xAAfAQADAQEBAQEBAQEBAAAAAAAAAQIDBAUGBwgJCgv/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2wBDAAICAgICAgMCAgMEAwMDBAUEBAQEBQcFBQUFBQcIBwcHBwcHCAgICAgICAgKCgoKCgoLCwsLCw0NDQ0NDQ0NDQ3/2wBDAQICAgMDAwYDAwYNCQcJDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ3/3QAEAAf/2gAMAwEAAhEDEQA/AOgooor++D/HsKKK6jwl4L8UeOdTGk+FtPlv7jgvsGI4lP8AFI5wqL7sR7ZrKvXpUKbq1pKMVu27JerOnCYOviq0cPhoOc5OyUU22/JLVnL0V95+Df2NoRHHdePNZdnOC1ppoAUexmkBJ98IPrXvOl/s5fBzSowi+Ho7ph1e6llmY/UM+38hX5rmXi3kWFm4UnKo/wC6tPvk1+Fz9zyP6OPFuPpqriFCgn0nJ833RUrejaZ+SdFfsJN8CvhDcJ5b+FdPA/2EMZ/NSD+teceI/wBkv4Xaujto4vNEmP3TBMZowfdJt5I9gy1xYXxlyapLlrU5w87Jr8Hf8D1Mw+jDxPRpueGrUqj7KUov5Xjb72j8wqK+jPiH+zN4/wDA8Uuo6ei6/pkYLNNZqRPGo7yQHLYHcoXA74r5zr9KyvOMFmVH2+BqKcfLp6rdPyaR+GcQcM5rkeJ+qZtQlSn5rR+ae0l5ptBRRRXpHhBRRRQB/9DoKKK6nwV4S1Pxz4o0/wAK6SP9Iv5Qm8jKxRjl5G9kUFj9MV/edevTo05VqrtGKbb7Jbs/yDweErYqvDDYeLlObUUlu23ZJerPQ/gx8GNX+LGrsSz2eiWbgXl7jknr5UWeDIR+Cjk9gf1L8J+EPDvgjR4tC8M2UdlaxDkKMvI3d5GPzO57kk/lxR4Q8J6P4I8O2XhnQohFaWUYUH+KRzy0jnu7tkk+vtXS1/I3G3G2JzzEuMW40Iv3Y/8At0u7f4bLq3/pF4V+FeB4SwMZSip4uS9+fb+7HtFf+TPV9EiiiivhT9aCiiigAr5R+OX7OWmeM4LjxP4LhjstfQGSWBAEhvsckEcBJT2box4b+8Pq6ivXyXPMZlWKji8FPlkvua7NdV/S1PnOKeFMs4hwEsuzSmpQez6xf80X0a/4Duro/Cm5trizuJbS7ieGeB2jljkBV0dThlYHkEEYIqGvvL9rL4TxeSPihoUIV1ZIdXRBwwbCx3GB3BwjnvlT2Jr4Nr+weGOIaGdZfDHUdL6SXaS3X6ryaP8ANHj7gvFcLZzUyrFapaxl/NB7S/Rro00FFFFfQHxh/9HoK+8/2NvBsYh1nx5dR5dnGm2jEdFAWSYj6koM+xr4Mr9bP2ctLj0v4OeHlQYa6jlunPq00rsD/wB84H4V/VPi3mU8LkTpQetSSj8tZP8AK3zP89/o45HTx/FqxFVXVCEpr/FpFfdzNrzR7hRXxt+27+0J4y/Zu+FmmeNfBFpp15fXuuQabIupxySQrDJBPKxAikiO7MQAJbGM8V8n/BX9vX48an8afB/wx+N/giw0iz8brbnT5ba3uLS5Ed6G+zXKCaaVZYJGXacAHHIPGD/OWF4exmIwrxdJLlV+uum9kf35Ux1KFT2Ut/8AM/XmivyS+PX7X/7Y3wU8W+JNQvPhzpC+A9L1mS0sNTu4Jh9qtGlKW7GRLvhpRjDCLGT93tXYJ+3J411348/BzwP4d0jTIPDHxK0TStVuxdJLJf20l+blZY45VlSPEbQgKTGc8nvga/6sY101VjyuLTd1JPZXafnboL6/S5uV3v6H6e0V+aPwq/a5+M3xL+JPxk8BWWh6TcSeBJZY9Fis7ec3E4i1I2h84GchyIQXO0L8w9OK3fgr8Ufihf8AifxVr11bDUbee1nu9SupY32WktlbTvbRLtYLGjOu3bgkjvnmvZwXAGOxGDxGLc4R9klo5au9mvTR6d5LlXl8LxD4l4DKM2wmUVaU5Sr395RbikubXzaaXMvsxfM3ayf6I0V+dsf7VHxfbRI/EZ0DTm0yG7+zT3YgmELSFQwh3eadrbcnPPUcevdeFf2kvH1x460PSPGPh6DT9J8StD9h2LIswiuW2RSh2YrIpbGflXjkY6HrxPhbnlCnKpJQfKnoppv3dWku9tbdjwsF47cLYmrTpRlUXO4pN05Je87Jt7KN9L99rrU+xNb0ex8QaPe6HqSCS1v4JLeZT3SRSp/Hnj3r8UPEWi3XhvX9R8P3v+v026mtXPTJiYrn6HGRX7h1+UX7Tmlx6Z8Y9YaJdq3sdtdY/wBp4lVj+LKTX03gtmU4Y6vgG/dlHm+cWl+Kf4H559KXI6dTKcJm6Xv058j/AMM03+Djp6s8Aooor+jT+Ij/0vz5/wCF+fFj/oN/+S1v/wDG6/px/ZA8RXXiv9mX4da/fTCe5utFiE8gAXdLEzRucKAB8ynoK/ksr+kH/glv4/h8Vfs1jwk8oa88Hatd2LRk/MLe7b7XC30JlkUf7hr9y8SvbV8thOUm1GS3fdNfnY/KuBsny3AY2bweHhTlKNrxjGLeqdtEjC/4Kwbf+GfNA3dP+Ertc/T7HeV85fB79mT9qbxR488D/Hr4sX9iNG8F6DbX2iyiaCW4ksrK2eawtkgt0AHzOC7SHdjPLHAr9dvjD8E/hz8ePDUHhH4m6a+p6ZbXiX0UUdxNbMs6I8YbfC6MflkYYJxzXoei6Np3h/RbDw/pUXk2Gm2sNnbRFi+yCBBGi5YknCqBkkk96/OMLxJ9Vy2OEoxXPeV210l/K7799D9DqYD2ld1JvTT713P5O49M8NeNvhT4u+K3jXxvPN8QYtZtEtdHupllm1OC6Km4uSXJlPllm+78q7cdxj7G8e/DBIPhX+z78bNC+JWi+A/EkHhO3sbRdZmmtmY2Eski3FrLDBcfMn2na6ugGCpB6iv1I1v9gD9k7X9WutZu/BCQz3krTSraX95bQ73OWKRRTrGgJ5wqgDsK7Txx+yH8AfiJ4Y8LeDvE3hxpNI8F20lpotvBe3VuLaGURh1LRyq0mfLXJcsc85yTX0eJ40wlSdNw50k22uWOicbcqV7NX7nFDKqiTva9u73vufmd/wAEtp9Rvvjp8U7/AFS/XWLubTlkutSjZpI7ueS+ZmnDsqlhM2XBKqSDnA6V9ifs7f8AInfFj/r1f/0Td19SfCD4C/Cj4EaVd6R8LtBi0eLUJFlvJfMkuLi4ZAQnmTTM8hCAnaudq5OBknOx4Y+E/gfwfZ6xp+hWLwwa8pS+V55JPMUh1wCzErxI33cdazfGODdPGw5ZfvXR5dFtTld310utrX+R8hxBwbjsdmeXYyjKPLQWIUrt3/e0+WNtHez3vbTa5+eVp/ya7ff9jdH/AOky13Xin/kdvgf/ANgrQ/8A0etfX6/A74ap4Tk8EJpbjSJbwX7Q/aZtxuAoQNv37/ujGM4rQu/hF4Bvr7QdSudOZ7jwzDBBprefKPKjtmDRggPh9pGfmyT3r6ar4k5XKtKooTs51pbLapBRX2u+/l3Py2h4L55DDQoupTuqeHj8Ut6VVzl9jZp6d3vbc9Lr+e3/AIKO/GDxt4Z/aavdA8M6mLW2s9F0wPH5MUmJZFeQnLox5Vl71/QlX8lX7Xfj+H4m/tKfEDxZZyiazfV5LG0kByrW+nKtpGy+zCHcPrXyfhrCosynXg2uWL1Xm1/kz9t44weExeAjhsZTjOLknaSUlonrZ37nJf8AC/Pix/0G/wDyWt//AI3R/wAL8+LH/Qb/APJa3/8AjdeO0V+5fXcR/O/vZ+T/AOp+Q/8AQFS/8Fw/yP/T/Jevv7/gnR8e7b4M/HSLQfEFyLfw545SPSbt3bEcF6GJsp2yQAA7NExPAEuTwK+AaK/p/McDTxmGnhau0lb/AIPyep+P4TEyw9aNaG6P7ZKK/MH/AIJ+/toWXxc8O2fwg+JF+sfjnRoBFZXM7YOtWcK/KwYn5rqJRiVerqPMGfn2/p9X84ZnltfAYiWGxCs1+K7ryZ+r4TF08TSVWm9H/VgooorzzpCiiigAoorkvHPjnwp8NfCmo+NvG2ow6Vo2lQma5uZjgADoqjq7ucKiKCzMQACTVQhKclCCu2KUlFXex88ftp/Hq1+APwK1nXrW4WPxFrUb6RoMYPzm8uFIMwHXbbx7pSemVVf4hX8p+SeWJJPUnkk+9fUP7WX7S2vftN/E2XxTcrJZeH9ND2mgaa5/497UtkySAEgzzkBpCM4wqAkKDXy9X9AcI5E8twVqv8SesvLsvl+bZ+ZZ5mSxeI9z4Y6L/P5hRRRX1R4p/9T8l6KKK/qw/Fy3p+oX+k31vqml3M1ne2kqT29xbu0U0MsZ3K6OpDKykZBBBBr9rP2Xv+ColqtrZ+Cv2kldJYwsMPiq1iLrIBwDfQRgsG9ZYlIP8SDlj+JFFeTm+SYTMqXs8THbZrdej/pHdgcxr4SfNSfy6M/s/wDCnjLwn470aHxD4L1ix1zTLgAx3VhOlxEcjONyEgEdwcEdxXS1/GP4P8eeN/h9qQ1jwJr+peH73jM2m3UlqzY7N5bAMPZgRX1z4a/4KOftbeHIEtn8WW+sRpwP7U062mfHvJGkch/Fia/M8Z4bYqMr4WqpLzun+Ca/I+uw/FlFr99Bp+Wv+R/T/RX81d5/wVC/atuYTFDe6DaMRjzIdKUsPf8AeSOv6V8++P8A9rv9pP4mwy2fi3x/q72c2RJaWMi6dbsp/haO0WEMPZs1zUPDjMJS/ezjFerf6L8zWrxVhYr3Itv7j+iH49ftqfAr4A2txba7rMeteIo1Ij0HSHW5vC/OBMQfLt1z1MrKcfdVulfz4ftLftZfE39pvXkufFMo03w/ZSF9N0C0dvstv1AkkJwZ5yDgyMBjkIqgkV8vnJJY8knJPck9zRX6DkXCOCyx+1Xv1P5n09F0/PzPmMyzyvi1yfDHsv1CiiivqjxQooooA//V/Jeiiiv6sPxcKKKKACiiigAooooAKKKKACiiigAooooA/9k=",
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
.entrance{position:fixed;z-index:120;inset:0;display:grid;place-items:center;background:white;transition:opacity .36s,visibility .36s;animation:failOpen .1s 3.4s forwards}
.entrance.finished{opacity:0;visibility:hidden;pointer-events:none}
.entrance small{position:absolute;bottom:max(25px,env(safe-area-inset-bottom));font-size:12px;color:#606167}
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
@media(prefers-reduced-motion:reduce){.profile *{animation:none!important;transition:none!important}.entrance{display:none}}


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
  font-family:"DM Sans Variable",system-ui,sans-serif;font-style:normal;font-weight:680;
  font-size:clamp(28px,10.3cqw,53px);letter-spacing:-.045em;line-height:1.12;
  margin:14px 14px 0;-webkit-text-stroke:0;text-shadow:none
}
#__next .profile .identity h1.up.medium{font-size:clamp(26px,10.6cqw,50px)}
#__next .profile .identity h1.up.long{font-size:clamp(23px,7.2cqw,39px)}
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
    transparent 62%,
    color-mix(in srgb,var(--surface) 8%,transparent) 70%,
    color-mix(in srgb,var(--surface) 25%,transparent) 78%,
    color-mix(in srgb,var(--surface) 58%,transparent) 86%,
    color-mix(in srgb,var(--surface) 90%,transparent) 95%,
    var(--surface) 100%)
}
@supports (mask-image:linear-gradient(transparent,black)) or (-webkit-mask-image:linear-gradient(transparent,black)){
  .profile .photo:not(.noPhoto)::before{
    content:"";position:absolute;inset:65% 0 0;z-index:1;pointer-events:none;
    -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
    -webkit-mask-image:linear-gradient(to bottom,transparent,black 94%);
    mask-image:linear-gradient(to bottom,transparent,black 94%)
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

`;

const delay = (n) => ({ animationDelay: `${n * 52}ms` });

export default function ProfilePage({ user, pageUrl, requested = "" }) {
  const [failedPhoto, setFailedPhoto] = useState(null);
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
        <main
          className={"profile" + (!user.avatar || broken ? " mono" : "")}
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
