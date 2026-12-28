import { publicUser } from "../lib/publicUser";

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

    timerRef.current = setTimeout(navigate, 350);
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
      <div className="coverType">
        <small>LINKITIN　/　PRINT STUDIO</small>
        <strong>
          Magic<i>.</i>
        </strong>
        <span>
          Remix my poster <b>↗</b>
        </span>
      </div>
      <svg viewBox="-125 -125 250 250" aria-hidden="true">
        {Array.from({ length: 64 }, (_, i) => (
          <ellipse
            key={i}
            rx={86 - i * 0.4}
            ry={46 + Math.cos(i * 0.08) * 8}
            cx={27}
            stroke="currentColor"
            strokeWidth=".9"
            fill="none"
            transform={"rotate(" + i * (5.4 + username.length * 0.02) + ")"}
          />
        ))}
      </svg>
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
  const song = /^[a-z0-9]{22}$/i.test(user.favSongTrackId || "");
  const artist = /^[a-z0-9]{22}$/i.test(user.artistId || "");
  return (
    <>
      {user.favouriteArtist && (
        <a
          className="fave"
          target="_blank"
          rel="noopener noreferrer"
          href={
            "https://open.spotify.com/" +
            (artist
              ? "artist/" + user.artistId
              : "search/" + encodeURIComponent(user.favouriteArtist))
          }
        >
          {user.artistImage ? (
            <img alt="" src={user.artistImage} />
          ) : (
            <i className="fas fa-microphone" />
          )}
          <span>
            <small>Favourite artist</small>
            <strong>{user.favouriteArtist}</strong>
          </span>
          <i className="fab fa-spotify" />
        </a>
      )}
      {song && (
        <iframe
          ref={frame}
          className="spotifyOnly"
          title={"Spotify · " + user.favSong}
          height="152"
          width="100%"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          src={
            "https://open.spotify.com/embed/track/" +
            user.favSongTrackId +
            "?theme=0"
          }
        />
      )}
    </>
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
        <span>Sponsor {user.name}</span>
        <small>UPI</small>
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
const CSS = `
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


.profile .identity h1{font-family:-apple-system,BlinkMacSystemFont,"DM Sans Variable",system-ui,sans-serif;font-weight:760;letter-spacing:-.055em}
.profile .magic-card{border-radius:18px;margin:22px 0 15px}
.profile .socials:not(:empty),.profile .link,.profile .share{border-radius:14px}
.profile .links .link{padding:12px 14px;border:1px solid #e7e8eb;box-shadow:0 3px 9px #15192204;background:white;min-height:66px}
.profile .links .ic{border-radius:10px;background:#f3f4f6;color:#24272c}
.profile .link:hover,.profile .fave:hover{background:#f8f9fa;transform:translateY(-2px)}
.profile .fave{display:flex;align-items:center;gap:14px;margin:22px 0 12px;text-align:left;padding:12px 0;border-top:1px solid #e6e6e7}
.fave img{width:52px;height:52px;border-radius:13px;object-fit:cover}.fave span{flex:1}.fave small,.fave strong,.profile .foot strong{display:block}
.fave small{font-size:12px;color:#666}.fave i{font-size:22px}.profile .foot strong{font-size:27px;letter-spacing:-.075em;color:#1a1a1c;font-weight:820}
.profile .sheet{border-radius:20px;padding:15px 20px 23px;animation:arrive .32s both}
.profile .sheet .grid{grid-template-columns:repeat(4,1fr);gap:9px 4px}
.profile .sheet .grid>*{border-radius:10px;animation:arrive .42s both}.profile .grid>*:hover{background:#f3f4f6}
.qrCenter img{width:150px!important}.qrCenter>div{padding:6px 0!important;gap:4px!important}
.qrCenter a{padding:9px 16px!important;font-size:12px!important;border-radius:10px!important}
.profile .give{margin-top:15px;background:#202023;color:white;width:100%;padding:16px 10px;border-radius:14px;font-weight:650}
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
@keyframes pulseTip{15%,35%{transform:scale(1.18)}25%{transform:none}}
@media(prefers-reduced-motion:reduce){.entrance{display:none}.profile *{transition:none!important}}
body{background:#edece8;color:#24221f}
.profile{--accent:#a93e2a;--line:#e9e5de;--paper:#fffefa;background:var(--paper);color:#22221f}
.profile .photo{background:#f5eee5}
.profile .photo:after{background:linear-gradient(transparent 54%,#fffefa77 73%,var(--paper) 99%)}
.profile .photo.noPhoto{height:185px;background:linear-gradient(#f4e9dc,var(--paper));isolation:isolate}
.etch{width:100%;height:100%;position:absolute;inset:0;color:#c79873;opacity:.34}
.seal{display:grid;place-items:center;width:102px;height:102px;position:relative;z-index:1;border-radius:50%;background:#78382d;color:#fff3de;font:italic 62px/1 Georgia,serif;box-shadow:0 0 0 5px var(--paper),0 0 0 6px #c2a899;letter-spacing:-.055em;padding-right:4px}
.profile .share{background:var(--paper);color:#34271f;border-radius:50%;box-shadow:0 1px 5px #53301912}
.profile .hello{position:relative;margin:-39px auto 7px;color:#73594c;font-size:14px;letter-spacing:.01em}
.profile.mono .hello{margin-top:-18px}
.profile .identity h1{font-weight:720;font-size:clamp(38px,9vw,53px);line-height:1.09;letter-spacing:-.048em;margin:0 18px;color:#211f1e}
.profile .identity h1.long{font-size:clamp(29px,7vw,39px)}
.profile .pills{margin-top:14px;gap:6px}
.profile .pill,.profile .pills button[aria-label^="Itin Score"]{color:#514e49!important;background:#f3f1eb!important;border:0!important;border-radius:9px!important;padding:7px 10px!important;font:550 13px/1.3 "DM Sans Variable",system-ui!important;box-shadow:none!important}
.profile .pills button[aria-label^="Itin Score"]:after{content:"Itin score";font-size:12px}
.profile .bio{color:#57534c;line-height:1.55;font-size:16px}
.profile .socials:not(:empty){background:transparent;border-radius:0;gap:6px}
.profile .soc{border:1px solid var(--line);border-radius:12px;color:#35312f;background:#fff}
.profile .magic-card{isolation:isolate;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;background:#242523;color:#fffaf1;border-radius:16px;text-align:left;padding:22px;margin:27px auto 0;height:clamp(150px,40vw,184px)}
.magic-card svg{position:absolute;right:-7%;width:59%;color:#ece3cc;animation:engrave 36s linear infinite;z-index:-1}
.coverType{display:grid;align-items:center;gap:10px}
.coverType small,.via{font:600 10px/1.4 ui-monospace,monospace;letter-spacing:.09em}
.coverType strong{font:italic 500 clamp(43px,11vw,61px)/.98 Georgia,serif;letter-spacing:-.065em}
.coverType i{color:#f09874}.coverType span{font-size:13px;font-weight:550}.coverType b{margin-left:5px}
.profile .magic-card:active,.profile .magic-opening{transform:scale(.975)}
@keyframes engrave{to{transform:rotate(360deg)}}
.profile .links{margin-top:12px;gap:10px}
.profile .links .link{border-color:var(--line);box-shadow:none;border-radius:13px;background:#fff;font-size:16px}
.profile .links .ic{background:#f4f2ed;color:#302f2b}
.profile .give{background:#f6e9df;color:#713624;display:flex;align-items:center;text-align:left;gap:13px;border:1px solid #ebd9ca;border-radius:13px;padding:18px;font-size:16px;margin:12px 0 0}
.give span{flex:1}.give small{font:bold 12px monospace;letter-spacing:.08em}
.profile .give:hover{background:#f3dfcf}.give:hover svg{fill:#b45337;color:#b45337}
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
.profile .foot{display:grid;gap:3px;justify-items:center;width:fit-content;margin:30px auto 0;color:#787069;font-size:13px}
.profile .foot strong{letter-spacing:-.065em;color:#2a2622;font-size:24px}
@media(max-width:540px){.profile .supportSheet{margin:auto auto 0;border-radius:23px 23px 0 0}}
@media(max-width:360px){.profile .magic-card{padding:16px}.coverType small{font-size:8px}.profile .supportSheet{padding-inline:15px}}
@media(min-width:960px){.profile{border-radius:23px}.profile.mono .identity{justify-content:center;padding-bottom:42px;background:linear-gradient(#f6ebdc,#fffefa)}.profile.mono .photo{min-height:230px;flex:none;background:none}.profile.mono .photo:after{display:none}.profile.mono .hello{margin-top:0}.profile.mono .share{top:14px}.profile.mono .seal{width:134px;height:134px;font-size:77px}.profile .magic-card:first-of-type{margin-top:18px}}
.profile .supportSheet .rupees input:focus-visible{outline:none;border-color:#834430;box-shadow:0 2px 0 #834430}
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
                onClick={() => {
                  setShare(true);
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
              className={name.length > 16 ? "up long" : "up"}
              style={delay(1)}
            >
              {name}
            </h1>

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

            <MagicCard name={name} username={user.username} />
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

            {(user.sponsorEnabled ?? Boolean(user.sponsorAmount)) && (
              <Sponsor key={"support:" + user.username} user={user} />
            )}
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
            <a href="/" className="foot">
              <strong>Linkitin</strong>
              <span>Create your free profile</span>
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
                <div className="qrCenter">
                  <QR url={pageUrl} />
                </div>
                <div className="grid">
                  {typeof navigator !== "undefined" && navigator.share && (
                    <button
                      onClick={async () => {
                        try {
                          await navigator.share({ url: pageUrl, title: name });
                        } catch (e) {
                          if (e.name !== "AbortError") copy();
                        }
                      }}
                    >
                      <i className="fas fa-ellipsis" />
                      More
                    </button>
                  )}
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
    "username sponsorEnabled sponsorAmount name location dob aboutme socialProfiles interests.role favSong favArtist favouriteArtist artistImage artistId favSongImage favSongTrackId links avatar greeting mood".split(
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
