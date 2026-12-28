import Head from "next/head";
import { useEffect, useState, useRef } from "react";
import client from "../../lib/mongodb";
import { publicUser } from "../../lib/publicUser";
export async function getServerSideProps({ params }) {
  const db = (await client).db(process.env.DB_NAME);
  const user = await db
    .collection("users")
    .findOne(publicUser(params.username), {
      projection: { _id: 0, name: 1, username: 1, aboutme: 1 },
    });
  return user ? { props: { user } } : { notFound: true };
}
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
export default function Magic({ user }) {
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
  }, [user, seed, index, paused, ready, revision]);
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
    <main>
      <Head>
        <title>{user.name} · Magic Studio</title>
        <meta name="robots" content="noindex" />
      </Head>
      <header>
        <a href={"/" + user.username}>← Profile</a>
        <b>
          Linkitin <em>Magic</em>
        </b>
        <button onClick={() => pause(!paused)}>
          {paused ? "Play" : "Pause"}
        </button>
      </header>
      <article>
        <figure>
          <canvas
            width="900"
            height="1200"
            ref={canvas}
            onPointerDown={move}
            onPointerMove={move}
            aria-label={"Generative poster for " + user.name}
          />
          <figcaption>Drag the lines to reshape the print.</figcaption>
        </figure>
        <section>
          <small>
            PRINT STUDIO &nbsp; / &nbsp; {String(edition + 1).padStart(2, "0")}
          </small>
          <h1>
            {user.name}
            <br />
            <i>in motion.</i>
          </h1>
          <p>
            This pattern starts with the letters in your link. Pick an ink,
            reshape the lines and share the print. Scan its code to visit the
            profile.
          </p>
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
      </article>
      <style>{`
*{box-sizing:border-box}body{margin:0;background:#f3f2ee;color:#20201e;font-family:"DM Sans Variable",system-ui,sans-serif}
main{max-width:1180px;margin:auto;padding:0 5vw 28px}
header,article,.buttons,.palette{display:flex;align-items:center;gap:14px}
header{height:76px;justify-content:space-between;border-bottom:1px solid #d8d7d1}
header b{font-size:20px;letter-spacing:-.065em}em,h1 i{font-family:Georgia,serif;font-weight:400}
a,button{color:inherit;font:600 14px system-ui;text-decoration:none;cursor:pointer;border:0;background:none;padding:10px 0}
article{min-height:calc(100svh - 110px);justify-content:space-around;gap:7%;padding-top:28px}
figure{margin:0;width:min(49%,53vh);flex:none;text-align:center}
canvas{display:block;width:100%;aspect-ratio:3/4;box-shadow:0 14px 28px #34261e22;cursor:grab;touch-action:none}
canvas:active{cursor:grabbing}figcaption{font-size:13px;color:#686865;margin:20px 0 0}
section{max-width:420px;min-width:0}small{font:12px monospace;letter-spacing:.1em}
h1{font-size:clamp(44px,6vw,76px);line-height:1.02;letter-spacing:-.065em;margin:22px 0;overflow-wrap:anywhere}
p{line-height:1.6;color:#65625c;text-wrap:pretty}
.palette{margin:34px 4px;font-size:14px}.palette button{width:32px;height:32px;border-radius:50%;box-shadow:0 0 0 1px #1111}
.palette [aria-pressed=true]{outline:1.5px solid;outline-offset:4px}
.buttons button{padding:16px 20px;border:1px solid #bfbeb9;border-radius:11px;flex:1}
.buttons button+button{background:#191917;color:white;border-color:#191917}
button:disabled{opacity:.5}
@media(max-width:720px){article{flex-direction:column;gap:21px;padding-top:18px}figure{width:min(76vw,39svh)}header{height:59px}section{width:100%;display:flex;flex-direction:column}h1{font-size:35px;margin:8px 0}h1 br{display:none}h1 i:before{content:" "}p{order:5;font-size:14px}.palette{margin:13px 4px 22px}figcaption{margin-top:14px}.buttons button{padding:15px 9px}}
`}</style>
    </main>
  );
}
