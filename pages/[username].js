import { publicUser } from "../lib/publicUser";
import CarbonSculpture from "../components/CarbonSculpture";
import { useRouter } from "next/router";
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

function MagicCard({ username, name }) {
  const router = useRouter();

  const [opening, setOpening] = useState(false);

  const timerRef = useRef(null);
  const lockedRef = useRef(false);

  const destination = `/${encodeURIComponent(username)}/magic`;

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
    };
  }, []);

  async function navigate() {
    try {
      const success = await router.push(destination);

      if (!success) {
        lockedRef.current = false;
        setOpening(false);
      }
    } catch {
      window.location.assign(destination);
    }
  }

  function handleClick(event) {
    // Preserve standard browser behavior for
    // opening the destination in another tab.
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    if (lockedRef.current) return;

    lockedRef.current = true;

    track(username, "link_click");

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduced) {
      navigate();
      return;
    }

    setOpening(true);

    timerRef.current = setTimeout(navigate, 850);
  }

  function prefetch() {
    router.prefetch(destination).catch(() => {});
  }

  return (
    <a
      href={destination}
      className={`magic-card up ${opening ? "magic-opening" : ""}`}
      style={delay(5)}
      onClick={handleClick}
      onMouseEnter={prefetch}
      onFocus={prefetch}
      aria-label={`Experience Magic for ${name}`}
    >
      <CarbonSculpture opening={opening} />

      <div className="magic-shade" aria-hidden="true" />

      <div className="magic-grain" aria-hidden="true" />

      <div className="magic-words" aria-hidden="true">
        <span>Heyyyy.</span>
        <span>Wooow.</span>
        <span>Ohhhh.</span>
        <span>Magicc.</span>
      </div>

      <div className="magic-footer">
        <span className="magic-made">MADE FOR {name}</span>

        <span className="magic-brand">MAGIC®</span>
      </div>

      <div className="magic-reveal" aria-hidden="true">
        <small>THE ART OF</small>

        <strong>{name}</strong>

        <small>MAGIC®</small>
      </div>
    </a>
  );
}

function Music({ user }) {
  const frame = useRef(null);
  useEffect(() => {
    let timer;
    function checkFocus() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (
          frame.current &&
          document.activeElement === frame.current &&
          !document.hidden
        ) {
          track(user.username, "spotify_play");
        }
      }, 50);
    }
    window.addEventListener("blur", checkFocus);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("blur", checkFocus);
    };
  }, [user.username]);
  return [
    ["track", user.favSongTrackId, user.favSong],
    ["artist", user.artistId, user.favouriteArtist],
  ].map(([kind, id, title]) =>
    /^[a-z0-9]{22}$/i.test(id || "") ? (
      <iframe
        key={kind}
        ref={kind === "track" ? frame : null}
        className="spotifyOnly"
        title={"Spotify " + kind + " · " + (title || kind)}
        loading="lazy"
        height="152"
        width="100%"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        src={"https://open.spotify.com/embed/" + kind + "/" + id + "?theme=0"}
      />
    ) : null,
  );
}
function Sponsor({ user }) {
  const dialog = useRef(null);
  const [payment, set] = useState(null);
  async function begin() {
    set(null);
    dialog.current.showModal();
    try {
      const res = await fetch("/api/sponsor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          amount: user.sponsorAmount,
        }),
      });
      if (!res.ok) throw Error();
      const { url } = await res.json();
      if (!url.startsWith("upi://pay?")) throw Error();
      const qr = await import("qrcode");
      const image = await qr.default
        .toDataURL(url, { margin: 3, width: 420 })
        .catch(() => null);
      set({ url, image });
    } catch {
      set({ error: true });
    }
  }
  return (
    <>
      <button className="supportBtn" onClick={begin}>
        <i className="far fa-heart" /> Sponsor · ₹{user.sponsorAmount}
      </button>
      <dialog
        ref={dialog}
        className="supportSheet"
        aria-labelledby="sponsorTitle"
        onClose={() => set(null)}
      >
        <h2 id="sponsorTitle">Sponsor {user.name}</h2>
        {!payment ? (
          <p role="status">Preparing UPI…</p>
        ) : payment.error ? (
          <p role="alert">
            Sponsorship is unavailable. Refresh the profile and try again.
          </p>
        ) : (
          <>
            <p>
              Send ₹{user.sponsorAmount} directly to this creator. Check the
              recipient and amount in your UPI app before paying.
            </p>
            {payment.image && (
              <img alt="Scan with your UPI app" src={payment.image} />
            )}
            <a className="payNow" href={payment.url}>
              Open UPI app · ₹{user.sponsorAmount}
            </a>
          </>
        )}
        <button onClick={() => dialog.current.close()}>Close</button>
      </dialog>
    </>
  );
}
const CSS = `.profile .magic-card {
  position: relative;

  display: block;

  width: 100%;
  height: clamp(155px, 42vw, 190px);

  margin-top: 22px;

  isolation: isolate;
  overflow: hidden;

  container-type: inline-size;

  border: 1px solid #303030;
  border-radius: 16px;

  background: #080808;
  color: #f7f7f5;

  text-align: left;

  cursor: pointer;

  transition:
    transform .5s var(--ease),
    box-shadow .5s,
    border-color .4s;
}

.carbon-canvas {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  pointer-events: none;
}

.magic-shade {
  position: absolute;
  inset: 0;

  pointer-events: none;

  background: linear-gradient(
    90deg,
    #080808 0%,
    #080808cc 22%,
    #08080833 60%,
    transparent 90%
  );

  transition: opacity .6s;
}

.magic-grain {
  position: absolute;
  inset: 0;

  opacity: .065;
  pointer-events: none;

  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath fill='%23fff' filter='url(%23n)' d='M0 0h160v160H0z'/%3E%3C/svg%3E");
}

.magic-words {
  position: absolute;

  top: 0;
  left: 18px;
  right: 12px;
  bottom: 30px;

  z-index: 3;

  display: flex;
  align-items: center;

  font-family: "Syne", sans-serif;
  font-weight: 800;
  font-style: normal;

  font-size: clamp(40px, 17cqw, 85px);

  letter-spacing: -.095em;
  line-height: 1;

  transition:
    opacity .4s,
    transform .6s var(--ease);
}

.magic-words span {
  position: absolute;

  white-space: nowrap;
  opacity: 0;

  animation:
    magicWord 16s var(--ease) infinite;
}

.magic-words span:nth-child(2) {
  animation-delay: -12s;
}

.magic-words span:nth-child(3) {
  animation-delay: -8s;
}

.magic-words span:nth-child(4) {
  animation-delay: -4s;
}

@keyframes magicWord {
  0% {
    opacity: 0;

    transform:
      translateY(30px)
      scale(.85, 1.3);

    filter: blur(7px);
  }

  6%, 19% {
    opacity: 1;

    transform:
      translateY(0)
      scale(1);

    filter: blur(0);
  }

  25%, 100% {
    opacity: 0;

    transform:
      translateY(-25px)
      scale(1.08, .7);

    filter: blur(7px);
  }
}

.magic-footer {
  position: absolute;

  left: 18px;
  right: 17px;
  bottom: 16px;

  z-index: 4;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 10px;

  font-family: "Space Grotesk", sans-serif;
  font-size: 9px;
  font-weight: 600;
  font-style: normal;

  letter-spacing: 1.6px;
  line-height: 1.3;

  color: #c7c7c7;

  transition: opacity .4s;
}

.magic-made {
  text-transform: uppercase;
  overflow-wrap: anywhere;
}

.magic-brand {
  flex-shrink: 0;
  white-space: nowrap;
}

.magic-reveal {
  position: absolute;
  inset: 0;

  z-index: 6;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 10px;

  opacity: 0;
  pointer-events: none;

  background: radial-gradient(
    ellipse,
    #080808e0,
    transparent 85%
  );
}

.magic-reveal small {
  font-family: "Space Grotesk", sans-serif;
  font-size: 8px;
  font-weight: 600;

  letter-spacing: 3px;

  color: #bbbbbb;
}

.magic-reveal strong {
  max-width: 90%;

  font-family: "Unbounded", sans-serif;
  font-size: clamp(22px, 8cqw, 44px);
  font-weight: 900;
  font-style: normal;

  letter-spacing: -.07em;
  text-transform: uppercase;

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.magic-opening .magic-words {
  opacity: 0;

  transform:
    translateY(-25px)
    scale(.9);
}

.magic-opening .magic-footer {
  opacity: 0;
}

.magic-opening .magic-shade {
  opacity: .2;
}

.magic-opening .magic-reveal {
  animation:
    magicReveal .85s var(--ease) both;
}

@keyframes magicReveal {
  0%, 15% {
    opacity: 0;
    transform: scale(.85);
    filter: blur(10px);
  }

  55%, 100% {
    opacity: 1;
    transform: scale(1);
    filter: blur(0);
  }
}


.profile .supportBtn,.profile .payNow{display:flex;align-items:center;justify-content:center;gap:9px;margin:18px auto 0;background:#17181b;color:white;padding:13px 23px;border-radius:99px;font-size:15px;font-weight:650}
.supportSheet{padding:24px;border:none;border-radius:26px;width:min(90vw,364px);margin:auto;text-align:center;color:#202126;overflow-wrap:anywhere}
.supportSheet::backdrop{background:#0c0d1366;backdrop-filter:blur(6px)}
.supportSheet h2{margin:0 0 12px;letter-spacing:-.04em;font-size:23px}
.supportSheet p{font-size:14px;color:#5c6168}
.supportSheet img{display:block;width:min(100%,210px);margin:12px auto 0}
.profile .supportSheet button{margin-top:10px;padding:10px;background:transparent}
.spotifyOnly{display:block;margin:18px 0 0;border:0;border-radius:14px}
.profile .sheet .grid{gap:6px}
@media(prefers-reduced-motion:reduce){.magic-words span:not(:first-child){display:none}.magic-words span:first-child{opacity:1;transform:none}}

*{box-sizing:border-box}
body{margin:0;background:#f0f3f7;color:#1c1d20;font:400 16px/1.5 "DM Sans Variable",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.profile{--tone:color-mix(in srgb,var(--b) 38%,white);--ease:cubic-bezier(.2,0,0,1);background:white;min-height:100svh;max-width:580px;margin:auto;text-align:center;overflow-wrap:anywhere}
.profile :is(h1,p){margin:0}
.profile a{color:inherit;text-decoration:none}
.profile button{font:inherit;color:inherit;cursor:pointer;border:0}
.profile :is(button,a){-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .27s var(--ease),background-color .25s,border-radius .3s var(--ease),box-shadow .3s}
.profile :focus-visible{outline:3px solid #2463b7;outline-offset:3px}
.photo{height:clamp(270px,min(102vw,52svh),448px);position:relative;overflow:hidden;display:grid;place-items:center;background:var(--tone);color:var(--ink);font-weight:680;font-size:88px}
.photo.noPhoto{height:230px}
.photo img{position:absolute;inset:0;object-fit:cover;object-position:50% 28%;width:100%;height:100%;animation:portraitIn .85s var(--ease) both}
.photo:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(transparent 56%,#ffffff54 72%,#ffffffef 94%,white)}
.profile .share,.profile .x{width:46px;height:46px;border-radius:50%;background:white;display:grid;place-items:center;font-size:18px}
.profile .share{position:absolute;top:max(16px,env(safe-area-inset-top));right:16px;z-index:1;box-shadow:0 2px 8px #17263017;color:#202124}
.profile h1{position:relative;font-size:clamp(2.15rem,9.6vw,3.15rem);font-weight:690;line-height:1.08;letter-spacing:-.052em;margin:-48px 18px 0;text-wrap:balance}
.profile h1.long{font-size:clamp(1.85rem,7.6vw,2.5rem)}
.profile .hello{color:var(--ink);font-weight:550;margin-top:7px}
.pills,.socials{display:flex;align-items:center;justify-content:center;flex-wrap:wrap}
.pills{gap:6px;padding:0 10px;margin-top:15px;animation:enter .58s .09s backwards}
.profile .pill{display:inline-flex;gap:5px;align-items:center;border-radius:30px;background:#f2f4f6;color:#45484e;padding:7px 10px;font-size:.79rem;font-weight:580;line-height:1.35;max-width:100%}
.pill i{font-size:11px}
.profile .role{background:var(--tone);color:var(--ink)}
.content{padding:0 clamp(16px,5vw,32px) max(32px,env(safe-area-inset-bottom));min-width:0}
.profile .bio{margin:19px auto 0;max-width:39ch;white-space:pre-line;color:#51545b;font-size:clamp(1rem,.9rem + .47vw,1.155rem);line-height:1.58;text-wrap:pretty;letter-spacing:-.012em}
.socials{gap:clamp(6px,2vw,12px);margin:21px auto 0}
.soc,.ic,.play{display:grid;place-items:center;background:#f2f4f7;width:48px;height:48px;border-radius:50%;font-size:20px;flex:none}
.links{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-top:26px}
.socials:empty,.links:empty{display:none}
.profile .link{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#f6f7f9;border-radius:24px;padding:14px 19px 14px 14px;font-size:clamp(1rem,.94rem + .32vw,1.15rem);font-weight:630;letter-spacing:-.02em}
.ic{border-radius:16px;width:46px;height:46px;background:white;overflow:hidden}
.ic img{width:100%;height:100%;object-fit:cover}
.links .link:first-child{background:var(--tone)}
.links .link:first-child .ic{color:var(--ink)}
.grow{min-width:0;flex:1}
.grow small,.grow em{display:block;font-weight:450;font-size:13px;color:#5b6069;letter-spacing:0}
.grow em{font-style:normal;letter-spacing:.12em;font-size:10px;font-weight:650}
.out{width:21px;flex:none;transition:transform .3s var(--ease)}
.play{width:36px;height:36px;font-size:13px;background:white}
.song{margin-top:12px}
.profile .onSpotify{color:#254b77;font-size:13px;font-weight:650;margin-top:6px}.artistLink{display:flex;justify-content:space-between;gap:12px;font-size:14px;align-items:center;text-align:left;padding:16px 10px}.artistLink b{text-align:right}.musicSet{display:grid;gap:10px;margin-top:12px}.musicItem{background:#f6f7f9;border-radius:22px;padding:14px;min-width:0}.record{display:flex;gap:12px;align-items:center;text-align:left}.record .art{width:clamp(46px,14vw,62px);aspect-ratio:1;flex:none;display:grid;place-items:center;background:#fff;border-radius:13px;overflow:hidden;font-size:23px}.record .artist{border-radius:50%}.art img{width:100%;height:100%;object-fit:cover}.record strong{font-size:17px;line-height:1.2}.profile .record button{display:grid;place-items:center;width:44px;height:44px;background:#1c2127;color:white;border-radius:50%;flex:none;font-size:14px}.profile .direct{display:inline-block;font-size:12px;color:#364b5e;font-weight:620;margin-top:4px}.musicItem iframe{display:block;background:#242424;animation:enter .26s both;border:0;border-radius:18px;margin-top:12px}
.profile .open,.profile .foot{font-size:14px;font-weight:560;display:inline-block;padding:12px;color:var(--ink)}
.profile .foot{margin-top:20px;color:#565c66}
.back{position:fixed;inset:0;background:#13192259;z-index:20;display:flex;align-items:end;justify-content:center;animation:fade .22s both}
.sheet{background:white;border-radius:32px 32px 0 0;padding:12px 14px max(24px,env(safe-area-inset-bottom));width:min(100%,490px);max-height:85svh;overflow:auto;animation:enter .4s var(--ease) both}
.handle{background:#dadce0;width:36px;height:4px;border-radius:4px;margin:0 auto 12px}
.head{display:flex;align-items:center;text-align:left;padding:8px}
.profile .x{font-size:23px;background:#f4f5f7}
.grid{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:15px}
.profile .grid>*{display:grid;place-items:center;width:76px;font-size:12px;background:white;gap:5px}
.grid i{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:#f3f5f8;font-size:20px}
.sheet input{width:100%;font:inherit;padding:10px;border-radius:12px;border:1px solid #ddd}
.up{animation:enter .55s var(--ease) backwards}
@keyframes portraitIn{from{transform:scale(1.035);opacity:.55}}
@keyframes fade{from{opacity:0}}
@keyframes enter{from{opacity:0;translate:0 13px}}
@media(hover:hover){
.profile :is(.soc,.share):hover{background:var(--tone);border-radius:17px;transform:translateY(-2px)}
.profile .link:hover{transform:translateY(-2px);box-shadow:0 5px 14px #2021240f;border-radius:19px}
.link:hover .out{transform:translate(2px,-2px)}
.profile .foot:hover{text-decoration:underline}
}
.profile :is(.soc,.link,.share,.grid>*,button.pill):active{transform:scale(.965)}
@media(max-width:370px){.soc{width:44px;height:44px}.profile .pill{font-size:12px;padding:6px 8px}.pills{gap:5px}}
@media(min-width:581px){.profile{margin:4vh auto;min-height:auto;border-radius:36px;overflow:hidden}.back{align-items:center}.sheet{border-radius:28px}.handle{display:none}}
@media(min-width:960px){
body{display:grid;align-items:center;min-height:100svh}
.profile{width:min(92vw,1060px);max-width:none;display:grid;grid-template-columns:48% 52%;align-items:center}
.identity{align-self:stretch;display:flex;flex-direction:column;padding-bottom:42px}
.photo{flex:1;min-height:455px;max-height:660px;border-radius:0 32px 0 0}
.content{padding:48px clamp(32px,4vw,56px)}
.profile .bio{margin-top:0;font-size:1.22rem}
.profile .foot{margin-bottom:-12px}
}
.profile .socials:not(:empty){width:fit-content;max-width:100%;margin:17px auto 0;padding:3px 7px;gap:0 3px;background:#f4f6f8;border-radius:26px}
.profile .soc{background:none;color:#191e25;width:44px;height:44px;font-size:19px}
.profile .soc:hover{background:#e1e7ed}
.profile .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(67px,1fr));gap:9px 4px}
.profile .grid>*{width:100%;padding:4px 0;min-height:54px;font-size:11px;gap:6px;color:#2d3740}
.profile .grid i{background:none;width:28px;height:28px;font-size:21px}
.profile .sheet{padding-inline:14px;max-width:430px}
@media(prefers-reduced-motion:reduce){.profile *,.profile *:before,.profile *:after{animation:none!important;transition:none!important}}

`;

const delay = (n) => ({ animationDelay: `${n * 52}ms` });

export default function ProfilePage({ user, pageUrl }) {
  const [broken, setBroken] = useState(false);

  const [birthday, setBirthday] = useState(false);
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState(false);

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
  const [showQR, setShowQR] = useState(false);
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
  useEffect(() => {
    if (!share) return;
    const key = (e) => {
      if (e.key === "Escape") setShare(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [share]);
  const u = encodeURIComponent(pageUrl || "");
  const shares = [
    ["WhatsApp", "fab fa-whatsapp", `https://wa.me/?text=${u}`, "#25D366"],

    [
      "Snapchat",
      "fab fa-snapchat",
      `https://www.snapchat.com/scan?attachmentUrl=${u}`,
      "#B89B00",
    ],
    [
      "Telegram",
      "fab fa-telegram",
      `https://t.me/share/url?url=${u}`,
      "#26A5E4",
    ],
    [
      "Twitter",
      "fab fa-x-twitter",
      `https://twitter.com/intent/tweet?url=${u}`,
      "#111",
    ],
    [
      "Facebook",
      "fab fa-facebook-f",
      `https://facebook.com/sharer/sharer.php?u=${u}`,
      "#1877F2",
    ],
    [
      "LinkedIn",
      "fab fa-linkedin-in",
      `https://linkedin.com/sharing/share-offsite/?url=${u}`,
      "#0A66C2",
    ],
    [
      "Reddit",
      "fab fa-reddit-alien",
      `https://reddit.com/submit?url=${u}`,
      "#FF4500",
    ],
    ["Email", "fas fa-envelope", `mailto:?body=${u}`, "#EA4335"],
    ["SMS", "fas fa-comment-sms", `sms:?body=${u}`, "#1DB954"],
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
        <meta name="theme-color" content="#ffffff" />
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
        <main className="profile" style={{ "--a": a, "--b": b, "--ink": ink }}>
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
                name.charAt(0)
              )}
              <button
                className="share"
                onClick={() => {
                  setShare(true);
                  track(user.username, "share");
                }}
                aria-label="Share"
              >
                <i className="fas fa-share-nodes" />
              </button>
            </div>

            <h1
              className={name.length > 16 ? "up long" : "up"}
              style={delay(1)}
            >
              {name}
            </h1>
            {clock && <p className="hello">{hello}</p>}
            <div className="pills">
              {user.location && (
                <span className="pill">
                  <i className="fas fa-location-dot" /> {user.location}
                </span>
              )}
              {age && (
                <button className="pill" onClick={() => setBirthday(!birthday)}>
                  {birthday ? (
                    new Date(user.dob + "T00:00:00").toLocaleDateString(
                      "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      },
                    )
                  ) : (
                    <>
                      <i className="fas fa-user" /> {age} y/o
                    </>
                  )}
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

            <div className="socials up" style={delay(5)}>
              {socials.map(([k, v]) => (
                <a
                  key={k}
                  className="soc"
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
                    <svg
                      className="out"
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    >
                      <path d="M5 19 19 5M6 5h13v13" />
                    </svg>
                  </a>
                ))}
            </div>

            {user.sponsorAmount > 0 && (
              <Sponsor key={user.username} user={user} />
            )}
            <Music
              key={user.username + user.favSongTrackId + user.artistId}
              user={user}
            />
            <MagicCard name={name} username={user.username} />
            <a href="/" className="foot">
              Create your own profile — it's free
            </a>
          </div>
          {share && (
            <div className="back" onClick={() => setShare(false)}>
              <div
                className="sheet"
                role="dialog"
                aria-modal="true"
                aria-label="Share"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="handle" />
                <div className="head">
                  <div className="grow">
                    <b>Share</b>
                    <small>{pageUrl}</small>
                  </div>
                  <button
                    autoFocus
                    className="x"
                    onClick={() => setShare(false)}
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
                <div className="grid">
                  <button
                    onClick={() => setShowQR(!showQR)}
                    aria-expanded={showQR}
                  >
                    <i className="fas fa-qrcode" />
                    QR code
                  </button>
                  <button onClick={copy}>
                    <i
                      className={copied ? "fas fa-check" : "fas fa-copy"}
                      style={{ color: "inherit" }}
                    />
                    {copied ? "Copied!" : "Copy Link"}
                  </button>
                  {shares.map(([label, icon, href, color]) => (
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
                {showQR && <QR url={pageUrl} mood={user.mood} />}
              </div>
            </div>
          )}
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
    "username sponsorAmount name location dob aboutme socialProfiles interests.role favSong favArtist favouriteArtist artistImage artistId favSongImage favSongTrackId links avatar greeting mood".split(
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
