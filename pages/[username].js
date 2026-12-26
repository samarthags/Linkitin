
import Head from "next/head";
import { useRouter } from "next/router";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";

import { publicUser } from "../lib/publicUser";
import clientPromise from "../lib/mongodb";
import ItinScoreBadge from "../components/ItinScoreBadge";
import QR from "../components/QR";

import {
  PLAT,
  socialUrl,
  roleInfo,
  visibleLink,
} from "../lib/design";

/* ==========================================
   LINKITIN — MIDNIGHT BLOOM
========================================== */

const BASE = (
  process.env.NEXT_PUBLIC_BASE_URL ||
  "https://linkitin.site"
).replace(/\/$/, "");

const delay = n => ({
  "--delay": Math.min(n, 12) * 55 + "ms"
});

const safeUrl = v =>
  typeof v === "string" &&
  /^(https?:|mailto:|tel:|sms:)/i.test(v)
    ? v
    : "#";

/* ANALYTICS */

function track(username, event) {
  fetch("/api/track", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username,
      event
    }),
    keepalive: true,
  }).catch(() => {});
}

/* AGE AND BIRTHDAY */

function birthDate(dob) {
  return new Date(
    typeof dob === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(dob)
      ? dob + "T00:00:00"
      : dob
  );
}

function calcAge(dob) {
  if (!dob) return null;

  const d = birthDate(dob);
  const now = new Date();

  if (!Number.isFinite(d.getTime())) return null;

  let age = now.getFullYear() - d.getFullYear();

  if (
    now.getMonth() < d.getMonth() ||
    (
      now.getMonth() === d.getMonth() &&
      now.getDate() < d.getDate()
    )
  ) {
    age--;
  }

  return age > 0 ? age : null;
}

/* ICONS */

function Icon({ type }) {
  const paths = {
    share: (
      <>
        <path d="M12 15V3m-5 5 5-5 5 5"/>
        <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>
      </>
    ),
    close: (
      <path d="m6 6 12 12M18 6 6 18"/>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="12" height="13" rx="3"/>
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>
      </>
    ),
    check: (
      <path d="m5 12 4 4L19 6"/>
    ),
    qr: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <path d="M14 14h3v3h-3zm7 0v7h-7"/>
      </>
    ),
  };

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[type]}
    </svg>
  );
}

/* ==========================================
   RESOURCE LOADER
========================================== */

function useReady(avatar) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    let timer;
    let minimum;
    let onLoad;

    const image = new Image();

    const portrait = new Promise(resolve => {
      if (!avatar) return resolve();

      image.onload = image.onerror = resolve;
      image.src = avatar;

      if (image.complete) resolve();
    });

    const page = new Promise(resolve => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        onLoad = resolve;

        window.addEventListener("load", onLoad, {
          once: true
        });
      }
    });

    Promise.all([
      new Promise(resolve => {
        minimum = setTimeout(resolve, 300);
      }),

      Promise.race([
        Promise.allSettled([
          portrait,
          page,
          document.fonts?.ready || Promise.resolve()
        ]),

        new Promise(resolve => {
          timer = setTimeout(resolve, 2100);
        }),
      ]),
    ]).then(() => {
      clearTimeout(timer);

      if (alive) setReady(true);
    });

    return () => {
      alive = false;

      clearTimeout(timer);
      clearTimeout(minimum);

      image.onload = image.onerror = null;

      if (onLoad) {
        window.removeEventListener("load", onLoad);
      }
    };
  }, [avatar]);

  return ready;
}

function Loader({ ready }) {
  return (
    <div
      className={"lt-loader" + (ready ? " done" : "")}
      role="status"
      aria-label="Loading profile"
      aria-hidden={ready}
    >
      <div className="lt-dots" aria-hidden="true">
        <i/>
        <i/>
        <i/>
      </div>

      <small>
        Dev by <b>Samarth</b>
      </small>
    </div>
  );
}

/* ==========================================
   PORTRAIT — SOFT IPHONE DEPTH
========================================== */

function Portrait({
  name,
  avatar,
  share,
  onShare
}) {
  const ref = useRef(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [avatar]);

  function move(e) {
    if (
      e.pointerType !== "mouse" ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const el = ref.current;
    const r = el.getBoundingClientRect();

    el.style.setProperty(
      "--px",
      ((e.clientX - r.left) / r.width - .5) * 12 + "px"
    );

    el.style.setProperty(
      "--py",
      ((e.clientY - r.top) / r.height - .5) * 10 + "px"
    );
  }

  function reset() {
    ref.current?.style.setProperty("--px", "0px");
    ref.current?.style.setProperty("--py", "0px");
  }

  const hasPhoto = avatar && !broken;

  return (
    <div
      ref={ref}
      className={
        "lt-photo" + (hasPhoto ? "" : " no-photo")
      }
      onPointerMove={move}
      onPointerLeave={reset}
    >
      {hasPhoto ? (
        <>
          <img
            className="lt-photo-back"
            src={avatar}
            alt=""
            aria-hidden="true"
          />

          <div className="lt-photo-depth">
            <img
              className="lt-photo-front"
              src={avatar}
              alt={name}
              fetchPriority="high"
              onError={() => setBroken(true)}
            />
          </div>
        </>
      ) : (
        <span className="lt-initial">
          {name.charAt(0).toUpperCase()}
        </span>
      )}

      <button
        type="button"
        className="lt-share"
        aria-label="Share profile"
        aria-haspopup="dialog"
        aria-expanded={share}
        onClick={onShare}
      >
        <Icon type="share"/>
      </button>
    </div>
  );
}

/* ==========================================
   NAME ANIMATION
========================================== */

function AnimatedName({ name }) {
  let index = 0;

  return (
    <h1
      aria-label={name}
      className={name.length > 22 ? "long" : ""}
    >
      <span
        className="lt-name-words"
        aria-hidden="true"
      >
        {name.split(/\s+/).filter(Boolean).map((word, w) => (
          <span className="lt-name-word" key={w}>
            {Array.from(word).map((char, i) => (
              <span
                className="lt-letter"
                key={i}
                style={{
                  "--letter-delay":
                    Math.min(index++ * 24, 500) + "ms"
                }}
              >
                {char}
              </span>
            ))}
          </span>
        ))}
      </span>
    </h1>
  );
}

/* ==========================================
   ANIMATED BADGES
========================================== */

function Badge({
  icon,
  children,
  role,
  birthday,
  onClick,
  label,
  n = 0
}) {
  const Tag = onClick ? "button" : "span";

  return (
    <Tag
      {...(
        onClick
          ? {
              type: "button",
              onClick,
              "aria-label": label
            }
          : {}
      )}
      className={
        "lt-pill rise" +
        (role ? " role" : "") +
        (birthday ? " birthday" : "")
      }
      style={{
        ...delay(n + 2),
        "--loop": n * -.7 + "s"
      }}
    >
      <span className="lt-badge-icon">
        <i className={icon} aria-hidden="true"/>
      </span>

      <span
        className="lt-badge-text"
        key={String(children)}
      >
        {children}
      </span>
    </Tag>
  );
}

/* ==========================================
   MAGIC — MIDNIGHT BLOOM

   CSS-only metallic sculpture.
   Smooth rotation and expanding petals.
========================================== */

function MagicCard({ username, name }) {
  const router = useRouter();
  const timer = useRef(null);
  const lock = useRef(false);

  const [opening, setOpening] = useState(false);

  const href =
    "/" + encodeURIComponent(username) + "/magic";

  const fit =
    Math.max(
      4.8,
      Math.min(
        9.6,
        125 / Math.max(10, Array.from(name).length)
      )
    ) + "cqw";

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  async function go() {
    try {
      if (!await router.push(href)) {
        lock.current = false;
        setOpening(false);
      }
    } catch {
      window.location.assign(href);
    }
  }

  function open(e) {
    if (
      e.button !== 0 ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      e.defaultPrevented
    ) {
      return;
    }

    e.preventDefault();

    if (lock.current) return;

    lock.current = true;

    track(username, "link_click");

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      go();
      return;
    }

    setOpening(true);

    timer.current = setTimeout(go, 680);
  }

  const prefetch = () => {
    router.prefetch(href).catch(() => {});
  };

  return (
    <a
      href={href}
      onClick={open}
      onMouseEnter={prefetch}
      onFocus={prefetch}
      className={
        "lt-magic rise" + (opening ? " opening" : "")
      }
      style={delay(5)}
      aria-label={"Explore Magic for " + name}
    >
      <div className="lt-bloom" aria-hidden="true">
        <div className="lt-orb">
          {Array.from({ length: 6 }, (_, i) => (
            <i
              key={i}
              style={{ "--petal": i }}
            />
          ))}
        </div>

        <div className="lt-orbit"/>
      </div>

      <span
        className="lt-magic-shade"
        aria-hidden="true"
      />

      <div className="lt-magic-words" aria-hidden="true">
        <span
          className="lt-magic-name"
          style={{ "--fit": fit }}
        >
          {name}
        </span>

        <span>Wowww.</span>

        <span>Magicc.</span>
      </div>

      <span className="lt-magic-caption">
        Made for {name}
      </span>

      <div className="lt-magic-reveal" aria-hidden="true">
        <strong>Magic.</strong>
      </div>
    </a>
  );
}

/* ==========================================
   SPOTIFY — STANDARD EMBED ONLY
========================================== */

function spotifyId(value) {
  if (typeof value !== "string") return null;

  const s = value.trim();

  if (/^[A-Za-z0-9]{22}$/.test(s)) {
    return s;
  }

  const uri = s.match(
    /^spotify:track:([A-Za-z0-9]{22})$/
  );

  if (uri) return uri[1];

  try {
    const u = new URL(s);

    if (
      u.protocol !== "https:" ||
      u.hostname !== "open.spotify.com"
    ) {
      return null;
    }

    const m = u.pathname.match(
      /^(?:\/intl-[a-z-]+)?\/(?:embed\/)?track\/([A-Za-z0-9]{22})\/?$/i
    );

    return m ? m[1] : null;
  } catch {
    return null;
  }
}

function SpotifyPlayer({ user }) {
  const id = spotifyId(user.favSongTrackId);

  if (!id) return null;

  return (
    <section
      className="lt-spotify rise"
      style={delay(8)}
      aria-label="Favourite music"
    >
      <iframe
        key={id}
        src={"https://open.spotify.com/embed/track/" + id}
        title={user.favSong || "Favourite song"}
        width="100%"
        height="152"
        loading="eager"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
      />
    </section>
  );
}

/* ==========================================
   CLIPBOARD
========================================== */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    const previous = document.activeElement;

    field.value = text;
    field.readOnly = true;

    field.style.cssText =
      "position:fixed;left:0;top:0;opacity:0";

    document.body.appendChild(field);

    field.focus();
    field.select();
    field.setSelectionRange(0, text.length);

    let ok = false;

    try {
      ok = document.execCommand("copy");
    } catch {}

    field.remove();
    previous?.focus?.();

    return ok;
  }
}

/* ==========================================
   SOCIAL SHARING
========================================== */

function shareItems(url, avatar, name) {
  const u = encodeURIComponent(url);
  const title = encodeURIComponent(name + " on Linkitin");

  return [
    [
      "WhatsApp",
      "fab fa-whatsapp",
      "https://wa.me/?text=" + u,
      "#168a46"
    ],
    [
      "Instagram",
      "fab fa-instagram",
      null,
      "#b43a77",
      "https://www.instagram.com/direct/inbox/"
    ],
    [
      "Telegram",
      "fab fa-telegram",
      "https://t.me/share/url?url=" + u,
      "#1689bf"
    ],
    [
      "X",
      "fab fa-x-twitter",
      "https://twitter.com/intent/tweet?url=" + u,
      "#141414"
    ],
    [
      "Facebook",
      "fab fa-facebook-f",
      "https://www.facebook.com/sharer/sharer.php?u=" + u,
      "#1877f2"
    ],
    [
      "LinkedIn",
      "fab fa-linkedin-in",
      "https://www.linkedin.com/sharing/share-offsite/?url=" + u,
      "#0a66c2"
    ],
    [
      "Reddit",
      "fab fa-reddit-alien",
      "https://www.reddit.com/submit?url=" + u + "&title=" + title,
      "#ed481d"
    ],
    [
      "Bluesky",
      "fab fa-bluesky",
      "https://bsky.app/intent/compose?text=" + u,
      "#0877dd"
    ],
    [
      "Discord",
      "fab fa-discord",
      null,
      "#5865f2",
      "https://discord.com/app"
    ],
    [
      "Snapchat",
      "fab fa-snapchat",
      null,
      "#967400",
      "https://web.snapchat.com/"
    ],
    [
      "Threads",
      "fab fa-threads",
      null,
      "#181818",
      "https://www.threads.com/"
    ],
    [
      "LINE",
      "fab fa-line",
      "https://line.me/R/share?text=" + u,
      "#158d45"
    ],
    [
      "Tumblr",
      "fab fa-tumblr",
      "https://www.tumblr.com/widgets/share/tool?canonicalUrl=" +
        u +
        "&posttype=link",
      "#34465d"
    ],
    [
      "Email",
      "fas fa-envelope",
      "mailto:?subject=" + title + "&body=" + u,
      "#4d4d4d"
    ],
    [
      "SMS",
      "fas fa-comment-sms",
      "sms:?body=" + u,
      "#2e8150"
    ],
    ...(
      avatar && /^https?:/i.test(avatar)
        ? [[
            "Pinterest",
            "fab fa-pinterest",
            "https://www.pinterest.com/pin/create/button/?url=" +
              u +
              "&media=" +
              encodeURIComponent(avatar),
            "#bd081c"
          ]]
        : []
    ),
  ];
}

/* ==========================================
   PREMIUM SHARE MODAL
========================================== */

function ShareDialog({
  user,
  pageUrl,
  onClose,
  profileRef
}) {
  const panel = useRef(null);
  const closeRef = useRef(null);
  const inputRef = useRef(null);
  const timer = useRef(null);
  const lock = useRef(false);

  const [closing, setClosing] = useState(false);
  const [tab, setTab] = useState("share");
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const [prepared, setPrepared] = useState("");
  const [native, setNative] = useState(false);

  const name = user.name || user.username;

  function dismiss() {
    if (lock.current) return;

    lock.current = true;
    setClosing(true);

    timer.current = setTimeout(onClose, 190);
  }

  useEffect(() => {
    const old = document.activeElement;
    const overflow = document.body.style.overflow;
    const profile = profileRef.current;

    setNative(typeof navigator.share === "function");

    document.body.style.overflow = "hidden";

    profile?.setAttribute("inert", "");

    closeRef.current?.focus();

    function keys(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss();
      }

      if (e.key !== "Tab") return;

      const list = Array.from(
        panel.current?.querySelectorAll(
          "button:not([disabled]),a[href],input:not([disabled])"
        ) || []
      );

      if (!list.length) return;

      const first = list[0];
      const last = list[list.length - 1];

      const outside = !panel.current.contains(
        document.activeElement
      );

      if (
        e.shiftKey &&
        (document.activeElement === first || outside)
      ) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || outside)
      ) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", keys);

    return () => {
      clearTimeout(timer.current);

      document.removeEventListener("keydown", keys);

      document.body.style.overflow = overflow;

      profile?.removeAttribute("inert");

      old?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (manual && tab === "share") {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [manual, tab]);

  async function copy(app = "") {
    const ok = await copyText(pageUrl);

    setCopied(ok);
    setManual(!ok);
    setPrepared(ok ? app : "");
  }

  async function nativeShare() {
    try {
      await navigator.share({
        title: name + " on Linkitin",
        url: pageUrl
      });
    } catch (e) {
      if (e?.name !== "AbortError") {
        await copy();
      }
    }
  }

  return createPortal(
    <div
      className={
        "lt-overlay" + (closing ? " closing" : "")
      }
      onClick={dismiss}
    >
      <section
        ref={panel}
        className="lt-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lt-share-title"
        onClick={e => e.stopPropagation()}
      >
        <div className="lt-handle"/>

        <header className="lt-share-head">
          <h2 id="lt-share-title">
            Share profile
          </h2>

          <button
            type="button"
            ref={closeRef}
            className="lt-close"
            aria-label="Close"
            onClick={dismiss}
          >
            <Icon type="close"/>
          </button>
        </header>

        <div
          className="lt-tabs"
          role="group"
          aria-label="Share format"
        >
          <span
            className={
              "lt-tab-indicator" +
              (tab === "qr" ? " right" : "")
            }
            aria-hidden="true"
          />

          <button
            type="button"
            aria-pressed={tab === "share"}
            onClick={() => setTab("share")}
          >
            <Icon type="share"/>
            Share
          </button>

          <button
            type="button"
            aria-pressed={tab === "qr"}
            onClick={() => setTab("qr")}
          >
            <Icon type="qr"/>
            QR code
          </button>
        </div>

        {tab === "qr" ? (
          <div className="lt-qr" key="qr">
            <div className="lt-qr-art">
              <QR url={pageUrl} mood={user.mood}/>
            </div>
          </div>
        ) : (
          <div className="lt-share-body" key="share">
            <div
              className="lt-share-person modal-in"
              style={delay(1)}
            >
              <div className="lt-mini-photo">
                {name.charAt(0).toUpperCase()}

                {user.avatar && (
                  <img
                    src={user.avatar}
                    alt=""
                    onError={e => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
              </div>

              <div>
                <strong>{name}</strong>
                <small>@{user.username}</small>
              </div>
            </div>

            <div
              className="lt-copy-row modal-in"
              style={delay(2)}
            >
              <button
                type="button"
                className={
                  "lt-copy" + (copied ? " copied" : "")
                }
                onClick={() => copy()}
                aria-label={
                  copied ? "Link copied" : "Copy profile link"
                }
              >
                <Icon type={copied ? "check" : "copy"}/>

                <span>
                  {copied ? "Copied" : "Copy link"}
                </span>
              </button>

              {native && (
                <button
                  type="button"
                  className="lt-native"
                  onClick={nativeShare}
                  aria-label="More sharing options"
                >
                  <Icon type="share"/>
                </button>
              )}
            </div>

            {manual && (
              <input
                ref={inputRef}
                className="lt-manual"
                value={pageUrl}
                readOnly
                aria-label="Select and copy profile URL"
                onClick={e => e.currentTarget.select()}
              />
            )}

            <div className="lt-share-grid">
              {shareItems(
                pageUrl,
                user.avatar,
                name
              ).map(([label, icon, href, color, openUrl], i) => {
                const active = prepared === label;

                const content = (
                  <>
                    <span
                      className="lt-app-icon"
                      style={{ "--brand": color }}
                    >
                      <i className={icon} aria-hidden="true"/>

                      {active && (
                        <b
                          className="lt-app-check"
                          aria-hidden="true"
                        >
                          ✓
                        </b>
                      )}
                    </span>

                    <span>
                      {active ? "Open " + label : label}
                    </span>
                  </>
                );

                const props = {
                  className: "modal-in",
                  style: delay(i + 3)
                };

                if (href || active) {
                  return (
                    <a
                      key={label}
                      {...props}
                      href={href || openUrl}
                      target={
                        /^(mailto:|sms:)/i.test(href || "")
                          ? undefined
                          : "_blank"
                      }
                      rel="noopener noreferrer"
                    >
                      {content}
                    </a>
                  );
                }

                return (
                  <button
                    key={label}
                    {...props}
                    type="button"
                    onClick={() => copy(label)}
                    aria-label={"Copy link for " + label}
                  >
                    {content}
                  </button>
                );
              })}
            </div>

            <span className="lt-sr" role="status">
              {copied ? "Link copied" : ""}
            </span>
          </div>
        )}
      </section>
    </div>,

    document.body
  );
}

/* ==========================================
   LINK ICONS
========================================== */

function linkIcon(title = "") {
  if (/shop|store|buy/i.test(title)) {
    return "fas fa-bag-shopping";
  }

  if (/portfolio|work/i.test(title)) {
    return "fas fa-briefcase";
  }

  if (/video|watch/i.test(title)) {
    return "fas fa-play";
  }

  if (/contact|book/i.test(title)) {
    return "fas fa-envelope";
  }

  return "fas fa-link";
}

function socialColor(k) {
  return ({
    instagram: "#c13584",
    youtube: "#dc3333",
    spotify: "#168a46",
    linkedin: "#0a66c2",
    facebook: "#1877f2",
    whatsapp: "#168a46",
    telegram: "#1689bf",
    discord: "#5865f2",
    github: "#181818",
    twitter: "#181818",
    x: "#181818"
  })[k.toLowerCase()] || "#181818";
}

/* ==========================================
   MAIN PROFILE
========================================== */

function Profile({ user, pageUrl }) {
  const name = user.name || user.username;
  const bio = user.aboutme || "";

  const ready = useReady(user.avatar);
  const profileRef = useRef(null);

  const [birthday, setBirthday] = useState(false);
  const [share, setShare] = useState(false);
  const [clock, setClock] = useState(null);

  const [, role, badgeIcon] = roleInfo(
    user.interests?.role
  );

  const age = clock && calcAge(user.dob);

  const socials = Object.entries(
    user.socialProfiles || {}
  ).filter(([k, v]) =>
    PLAT[k] &&
    typeof v === "string" &&
    v.trim() &&
    safeUrl(socialUrl(k, v)) !== "#"
  );

  const title =
    name + " (@" + user.username + ") | Linkitin";

  const description =
    bio.slice(0, 150) || name + " on Linkitin";

  useEffect(() => {
    track(user.username, "view");
  }, [user.username]);

  useEffect(() => {
    const media = window.matchMedia(
      "(max-width:767px)"
    );

    const update = () => {
      setClock({
        date: new Date(),
        small: media.matches
      });
    };

    update();

    media.addEventListener?.("change", update);

    document.addEventListener(
      "visibilitychange",
      update
    );

    const id = setInterval(update, 15000);

    return () => {
      clearInterval(id);

      media.removeEventListener?.("change", update);

      document.removeEventListener(
        "visibilitychange",
        update
      );
    };
  }, []);

  const hour = clock?.date.getHours();

  const hello =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,

    mainEntity: {
      "@type": "Person",
      name,
      alternateName: "@" + user.username,
      image: user.avatar || undefined,
      description: bio,
      sameAs: socials
        .filter(([k]) => k !== "email" && k !== "whatsapp")
        .map(([k, v]) => socialUrl(k, v))
    }
  };

  return (
    <>
      <Head>
        <title>{title}</title>

        <meta
          name="description"
          content={description}
        />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="theme-color" content="#ffffff"/>

        <link rel="canonical" href={pageUrl}/>

        <meta property="og:type" content="profile"/>
        <meta property="og:title" content={title}/>
        <meta property="og:description" content={description}/>
        <meta property="og:url" content={pageUrl}/>

        {user.avatar && (
          <meta property="og:image" content={user.avatar}/>
        )}

        <meta name="twitter:card" content="summary_large_image"/>

        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />

        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
        />

        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"
        />

        {spotifyId(user.favSongTrackId) && (
          <link
            rel="preconnect"
            href="https://open.spotify.com"
          />
        )}

        {user.avatar && (
          <link
            rel="preload"
            as="image"
            href={user.avatar}
          />
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(
              /</g,
              "\\u003c"
            )
          }}
        />

        <style
          dangerouslySetInnerHTML={{
            __html: CSS
          }}
        />
      </Head>

      <noscript>
        <style>
          {
            ".lt-loader{display:none!important}.lt-profile{visibility:visible!important;opacity:1!important}"
          }
        </style>
      </noscript>

      <Loader ready={ready}/>

      <main
        ref={profileRef}
        className={
          "lt-profile" + (ready ? " ready" : "")
        }
        aria-busy={!ready}
      >

        {/* PROFILE IDENTITY */}

        <section className="lt-identity">
          <Portrait
            name={name}
            avatar={user.avatar}
            share={share}
            onShare={() => {
              setShare(true);
              track(user.username, "share");
            }}
          />

          <div className="lt-name-area">
            <AnimatedName name={name}/>

            {user.greeting && clock && (
              <p
                className="lt-hello rise"
                style={delay(2)}
              >
                {hello}
              </p>
            )}

            <div className="lt-pills">
              {user.location && (
                <Badge
                  icon="fas fa-location-dot"
                  n={0}
                >
                  {user.location}
                </Badge>
              )}

              {age && (
                <Badge
                  icon="fas fa-cake-candles"
                  birthday
                  n={1}
                  label={
                    birthday
                      ? "Show age"
                      : "Show date of birth"
                  }
                  onClick={() => setBirthday(v => !v)}
                >
                  {birthday
                    ? birthDate(user.dob).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric"
                        }
                      )
                    : age + " years"}
                </Badge>
              )}

              {role && (
                <Badge
                  icon={"fas fa-" + (badgeIcon || "user")}
                  role
                  n={2}
                >
                  {role}
                </Badge>
              )}

              <div
                className="lt-score rise"
                style={delay(5)}
              >
                <ItinScoreBadge username={user.username}/>
              </div>
            </div>
          </div>
        </section>

        {/* PROFILE CONTENT */}

        <section className="lt-content">
          {bio && (
            <p
              className="lt-bio rise"
              style={delay(3)}
            >
              {bio}
            </p>
          )}

          {/* SOCIALS */}

          {socials.length > 0 && (
            <div className="lt-socials">
              {socials.map(([k, v], i) => (
                <a
                  key={k}
                  className="lt-social rise"
                  style={{
                    ...delay(i + 4),
                    "--brand": socialColor(k),
                    "--loop": i * -.6 + "s"
                  }}
                  href={safeUrl(socialUrl(k, v))}
                  aria-label={PLAT[k][3] || k}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    track(user.username, "link_click");
                  }}
                >
                  <i
                    className={PLAT[k][0]}
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          )}

          {/* MAGIC CARD */}

          <MagicCard
            username={user.username}
            name={name}
          />

          {/* LINKS */}

          <div className="lt-links">
            {(user.links || [])
              .filter(l =>
                visibleLink(
                  l,
                  clock?.date,
                  clock?.small
                ) &&
                safeUrl(l.url) !== "#"
              )
              .map((l, i) => (
                <a
                  key={l.id || i}
                  className="lt-link rise"
                  style={delay(i + 6)}
                  href={safeUrl(l.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    track(user.username, "link_click");
                  }}
                >
                  <span className="lt-link-icon">
                    {/^(https:|data:image\/)/.test(l.icon || "")
                      ? (
                        <img
                          src={l.icon}
                          alt=""
                          loading="lazy"
                        />
                      ) : (
                        <i
                          aria-hidden="true"
                          className={
                            /^fa[sb] /.test(l.icon || "")
                              ? l.icon
                              : linkIcon(l.title)
                          }
                        />
                      )}
                  </span>

                  <strong>{l.title}</strong>
                </a>
              ))}
          </div>

          {/* SPOTIFY */}

          <SpotifyPlayer user={user}/>

          {/* ORIGINAL FOOTER STYLE */}

          <a
            href="/"
            className="lt-foot rise"
            style={delay(10)}
          >
            <strong>
              Linkitin<span>.</span>
            </strong>

            <small>
              Create your own profile — it’s free
            </small>
          </a>
        </section>
      </main>

      {share && (
        <ShareDialog
          user={user}
          pageUrl={pageUrl}
          profileRef={profileRef}
          onClose={() => setShare(false)}
        />
      )}
    </>
  );
}

/* ==========================================
   EXPORT
========================================== */

export default function ProfilePage({
  user,
  pageUrl
}) {
  return user ? (
    <Profile
      key={user.username}
      user={user}
      pageUrl={pageUrl}
    />
  ) : null;
}

/* ==========================================
   SERVER SIDE
========================================== */

export async function getServerSideProps({ params }) {
  const username = String(
    params?.username || ""
  ).toLowerCase();

  if (!username) {
    return { notFound: true };
  }

  const pageUrl =
    BASE + "/" + encodeURIComponent(username);

  const db = (await clientPromise).db(
    process.env.DB_NAME
  );

  const fields =
    "username name location dob aboutme socialProfiles interests.role favSong favArtist favSongImage favSongTrackId links avatar greeting mood".split(" ");

  const projection = {
    _id: 0,
    ...Object.fromEntries(
      fields.map(f => [f, 1])
    )
  };

  const user = await db
    .collection("users")
    .findOne(
      publicUser(username),
      { projection }
    );

  if (!user) {
    return { notFound: true };
  }

  user.interests = {
    role: user.interests?.role || ""
  };

  return {
    props: {
      pageUrl,
      user: JSON.parse(JSON.stringify(user))
    }
  };
}


import Head from "next/head";
import { useRouter } from "next/router";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";

import { publicUser } from "../lib/publicUser";
import clientPromise from "../lib/mongodb";
import ItinScoreBadge from "../components/ItinScoreBadge";
import QR from "../components/QR";

import {
  PLAT,
  socialUrl,
  roleInfo,
  visibleLink,
} from "../lib/design";

/* ==========================================
   LINKITIN — MONOCHROME PROFILE
========================================== */

const BASE = (
  process.env.NEXT_PUBLIC_BASE_URL ||
  "https://linkitin.site"
).replace(/\/$/, "");

const delay = n => ({
  "--delay": Math.min(n, 12) * 55 + "ms"
});

const safeUrl = v =>
  typeof v === "string" &&
  /^(https?:|mailto:|tel:|sms:)/i.test(v)
    ? v
    : "#";

/* ANALYTICS */

function track(username, event) {
  fetch("/api/track", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username,
      event
    }),
    keepalive: true,
  }).catch(() => {});
}

/* BIRTHDAY */

function birthDate(dob) {
  return new Date(
    typeof dob === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(dob)
      ? dob + "T00:00:00"
      : dob
  );
}

function calcAge(dob) {
  if (!dob) return null;

  const d = birthDate(dob);
  const now = new Date();

  if (!Number.isFinite(d.getTime())) return null;

  let age = now.getFullYear() - d.getFullYear();

  if (
    now.getMonth() < d.getMonth() ||
    (
      now.getMonth() === d.getMonth() &&
      now.getDate() < d.getDate()
    )
  ) {
    age--;
  }

  return age > 0 ? age : null;
}

/* ==========================================
   ICONS
========================================== */

function Icon({ type }) {
  const paths = {
    share: (
      <>
        <path d="M12 15V3m-5 5 5-5 5 5"/>
        <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>
      </>
    ),
    close: (
      <path d="m6 6 12 12M18 6 6 18"/>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="12" height="13" rx="3"/>
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>
      </>
    ),
    check: (
      <path d="m5 12 4 4L19 6"/>
    ),
    qr: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <path d="M14 14h3v3h-3zm7 0v7h-7"/>
      </>
    ),
  };

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[type]}
    </svg>
  );
}

/* ==========================================
   RESOURCE LOADER
========================================== */

function useReady(avatar) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    let timer;
    let minimum;
    let onLoad;

    const image = new Image();

    const portrait = new Promise(resolve => {
      if (!avatar) return resolve();

      image.onload = image.onerror = resolve;
      image.src = avatar;

      if (image.complete) resolve();
    });

    const page = new Promise(resolve => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        onLoad = resolve;

        window.addEventListener("load", onLoad, {
          once: true
        });
      }
    });

    Promise.all([
      new Promise(resolve => {
        minimum = setTimeout(resolve, 300);
      }),

      Promise.race([
        Promise.allSettled([
          portrait,
          page,
          document.fonts?.ready || Promise.resolve()
        ]),

        new Promise(resolve => {
          timer = setTimeout(resolve, 2100);
        }),
      ]),
    ]).then(() => {
      clearTimeout(timer);

      if (alive) setReady(true);
    });

    return () => {
      alive = false;

      clearTimeout(timer);
      clearTimeout(minimum);

      image.onload = image.onerror = null;

      if (onLoad) {
        window.removeEventListener("load", onLoad);
      }
    };
  }, [avatar]);

  return ready;
}

function Loader({ ready }) {
  return (
    <div
      className={"lt-loader" + (ready ? " done" : "")}
      role="status"
      aria-label="Loading profile"
      aria-hidden={ready}
    >
      <div className="lt-dots" aria-hidden="true">
        <i/>
        <i/>
        <i/>
      </div>

      <small>
        Dev by <b>Samarth</b>
      </small>
    </div>
  );
}

/* ==========================================
   FULL BLEED PROFILE IMAGE
   NO EMPTY GAPS
========================================== */

function Portrait({
  name,
  avatar,
  share,
  onShare
}) {
  const ref = useRef(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [avatar]);

  function move(e) {
    if (
      e.pointerType !== "mouse" ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const el = ref.current;
    const r = el.getBoundingClientRect();

    el.style.setProperty(
      "--px",
      ((e.clientX - r.left) / r.width - .5) * 12 + "px"
    );

    el.style.setProperty(
      "--py",
      ((e.clientY - r.top) / r.height - .5) * 10 + "px"
    );
  }

  function reset() {
    ref.current?.style.setProperty("--px", "0px");
    ref.current?.style.setProperty("--py", "0px");
  }

  const hasPhoto = avatar && !broken;

  return (
    <div
      ref={ref}
      className={
        "lt-photo" + (hasPhoto ? "" : " no-photo")
      }
      onPointerMove={move}
      onPointerLeave={reset}
    >
      {hasPhoto ? (
        <div className="lt-photo-depth">
          <img
            className="lt-photo-front"
            src={avatar}
            alt={name}
            fetchPriority="high"
            onError={() => setBroken(true)}
          />
        </div>
      ) : (
        <span className="lt-initial">
          {name.charAt(0).toUpperCase()}
        </span>
      )}

      <button
        type="button"
        className="lt-share"
        aria-label="Share profile"
        aria-haspopup="dialog"
        aria-expanded={share}
        onClick={onShare}
      >
        <Icon type="share"/>
      </button>
    </div>
  );
}

/* ==========================================
   SMOOTH NAME ANIMATION
========================================== */

function AnimatedName({ name }) {
  let index = 0;

  return (
    <h1
      aria-label={name}
      className={name.length > 22 ? "long" : ""}
    >
      <span
        className="lt-name-words"
        aria-hidden="true"
      >
        {name.split(/\s+/).filter(Boolean).map((word, w) => (
          <span className="lt-name-word" key={w}>
            {Array.from(word).map((char, i) => (
              <span
                className="lt-letter"
                key={i}
                style={{
                  "--letter-delay":
                    Math.min(index++ * 24, 500) + "ms"
                }}
              >
                {char}
              </span>
            ))}
          </span>
        ))}
      </span>
    </h1>
  );
}

/* ==========================================
   SIMPLE BLACK AND WHITE BADGES
========================================== */

function Badge({
  icon,
  children,
  role,
  onClick,
  label,
  n = 0
}) {
  const Tag = onClick ? "button" : "span";

  return (
    <Tag
      {...(
        onClick
          ? {
              type: "button",
              onClick,
              "aria-label": String(children) + ", " + label
            }
          : {}
      )}
      className={
        "lt-pill rise" + (role ? " role" : "")
      }
      style={{
        ...delay(n + 2),
        "--loop": n * -.7 + "s"
      }}
    >
      <span className="lt-badge-icon">
        <i className={icon} aria-hidden="true"/>
      </span>

      <span
        className="lt-badge-text"
        key={String(children)}
      >
        {children}
      </span>
    </Tag>
  );
}

/* ==========================================
   MAGIC — CHROME BLOOM
========================================== */

function MagicCard({ username, name }) {
  const router = useRouter();
  const timer = useRef(null);
  const lock = useRef(false);

  const [opening, setOpening] = useState(false);

  const href =
    "/" + encodeURIComponent(username) + "/magic";

  const fit =
    Math.max(
      4.8,
      Math.min(
        9.6,
        125 / Math.max(10, Array.from(name).length)
      )
    ) + "cqw";

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  async function go() {
    try {
      if (!await router.push(href)) {
        lock.current = false;
        setOpening(false);
      }
    } catch {
      window.location.assign(href);
    }
  }

  function open(e) {
    if (
      e.button !== 0 ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      e.defaultPrevented
    ) {
      return;
    }

    e.preventDefault();

    if (lock.current) return;

    lock.current = true;

    track(username, "link_click");

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      go();
      return;
    }

    setOpening(true);

    timer.current = setTimeout(go, 680);
  }

  const prefetch = () => {
    router.prefetch(href).catch(() => {});
  };

  return (
    <a
      href={href}
      onClick={open}
      onMouseEnter={prefetch}
      onFocus={prefetch}
      className={
        "lt-magic rise" + (opening ? " opening" : "")
      }
      style={delay(5)}
      aria-label={"Explore Magic for " + name}
    >
      <div className="lt-bloom" aria-hidden="true">
        <div className="lt-orb">
          {Array.from({ length: 6 }, (_, i) => (
            <i
              key={i}
              style={{ "--petal": i }}
            />
          ))}
        </div>

        <div className="lt-orbit"/>
      </div>

      <span
        className="lt-magic-shade"
        aria-hidden="true"
      />

      <div className="lt-magic-words" aria-hidden="true">
        <span
          className="lt-magic-name"
          style={{ "--fit": fit }}
        >
          {name}
        </span>

        <span>Wowww.</span>

        <span>Magicc.</span>
      </div>

      <span className="lt-magic-caption">
        Made for {name}
      </span>

      <div className="lt-magic-reveal" aria-hidden="true">
        <strong>Magic.</strong>
      </div>
    </a>
  );
}

/* ==========================================
   SPOTIFY EMBED ONLY
========================================== */

function spotifyId(value) {
  if (typeof value !== "string") return null;

  const s = value.trim();

  if (/^[A-Za-z0-9]{22}$/.test(s)) {
    return s;
  }

  const uri = s.match(
    /^spotify:track:([A-Za-z0-9]{22})$/
  );

  if (uri) return uri[1];

  try {
    const u = new URL(s);

    if (
      u.protocol !== "https:" ||
      u.hostname !== "open.spotify.com"
    ) {
      return null;
    }

    const m = u.pathname.match(
      /^(?:\/intl-[a-z-]+)?\/(?:embed\/)?track\/([A-Za-z0-9]{22})\/?$/i
    );

    return m ? m[1] : null;
  } catch {
    return null;
  }
}

function SpotifyPlayer({ user }) {
  const id = spotifyId(user.favSongTrackId);

  if (!id) return null;

  return (
    <section
      className="lt-spotify rise"
      style={delay(8)}
      aria-label="Favourite music"
    >
      <iframe
        key={id}
        src={"https://open.spotify.com/embed/track/" + id}
        title={user.favSong || "Favourite song"}
        width="100%"
        height="152"
        loading="eager"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
      />
    </section>
  );
}

/* ==========================================
   CLIPBOARD
========================================== */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    const previous = document.activeElement;

    field.value = text;
    field.readOnly = true;

    field.style.cssText =
      "position:fixed;left:0;top:0;opacity:0";

    document.body.appendChild(field);

    field.focus();
    field.select();
    field.setSelectionRange(0, text.length);

    let ok = false;

    try {
      ok = document.execCommand("copy");
    } catch {}

    field.remove();
    previous?.focus?.();

    return ok;
  }
}

/* ==========================================
   SHARE APPS
========================================== */

function shareItems(url, avatar, name) {
  const u = encodeURIComponent(url);
  const title = encodeURIComponent(name + " on Linkitin");

  return [
    [
      "WhatsApp",
      "fab fa-whatsapp",
      "https://wa.me/?text=" + u,
      "#168a46"
    ],
    [
      "Instagram",
      "fab fa-instagram",
      null,
      "#b43a77",
      "https://www.instagram.com/direct/inbox/"
    ],
    [
      "Telegram",
      "fab fa-telegram",
      "https://t.me/share/url?url=" + u,
      "#1689bf"
    ],
    [
      "X",
      "fab fa-x-twitter",
      "https://twitter.com/intent/tweet?url=" + u,
      "#141414"
    ],
    [
      "Facebook",
      "fab fa-facebook-f",
      "https://www.facebook.com/sharer/sharer.php?u=" + u,
      "#1877f2"
    ],
    [
      "LinkedIn",
      "fab fa-linkedin-in",
      "https://www.linkedin.com/sharing/share-offsite/?url=" + u,
      "#0a66c2"
    ],
    [
      "Reddit",
      "fab fa-reddit-alien",
      "https://www.reddit.com/submit?url=" + u + "&title=" + title,
      "#ed481d"
    ],
    [
      "Bluesky",
      "fab fa-bluesky",
      "https://bsky.app/intent/compose?text=" + u,
      "#0877dd"
    ],
    [
      "Discord",
      "fab fa-discord",
      null,
      "#5865f2",
      "https://discord.com/app"
    ],
    [
      "Snapchat",
      "fab fa-snapchat",
      null,
      "#967400",
      "https://web.snapchat.com/"
    ],
    [
      "Threads",
      "fab fa-threads",
      null,
      "#181818",
      "https://www.threads.com/"
    ],
    [
      "LINE",
      "fab fa-line",
      "https://line.me/R/share?text=" + u,
      "#158d45"
    ],
    [
      "Tumblr",
      "fab fa-tumblr",
      "https://www.tumblr.com/widgets/share/tool?canonicalUrl=" +
        u +
        "&posttype=link",
      "#34465d"
    ],
    [
      "Email",
      "fas fa-envelope",
      "mailto:?subject=" + title + "&body=" + u,
      "#4d4d4d"
    ],
    [
      "SMS",
      "fas fa-comment-sms",
      "sms:?body=" + u,
      "#2e8150"
    ],
    ...(
      avatar && /^https?:/i.test(avatar)
        ? [[
            "Pinterest",
            "fab fa-pinterest",
            "https://www.pinterest.com/pin/create/button/?url=" +
              u +
              "&media=" +
              encodeURIComponent(avatar),
            "#bd081c"
          ]]
        : []
    ),
  ];
}

/* ==========================================
   SHARE MODAL
========================================== */

function ShareDialog({
  user,
  pageUrl,
  onClose,
  profileRef
}) {
  const panel = useRef(null);
  const closeRef = useRef(null);
  const inputRef = useRef(null);
  const timer = useRef(null);
  const lock = useRef(false);

  const [closing, setClosing] = useState(false);
  const [tab, setTab] = useState("share");
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const [prepared, setPrepared] = useState("");
  const [native, setNative] = useState(false);

  const name = user.name || user.username;

  function dismiss() {
    if (lock.current) return;

    lock.current = true;
    setClosing(true);

    timer.current = setTimeout(onClose, 190);
  }

  useEffect(() => {
    const old = document.activeElement;
    const overflow = document.body.style.overflow;
    const profile = profileRef.current;

    setNative(typeof navigator.share === "function");

    document.body.style.overflow = "hidden";

    profile?.setAttribute("inert", "");

    closeRef.current?.focus();

    function keys(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss();
      }

      if (e.key !== "Tab") return;

      const list = Array.from(
        panel.current?.querySelectorAll(
          "button:not([disabled]),a[href],input:not([disabled])"
        ) || []
      );

      if (!list.length) return;

      const first = list[0];
      const last = list[list.length - 1];

      const outside = !panel.current.contains(
        document.activeElement
      );

      if (
        e.shiftKey &&
        (document.activeElement === first || outside)
      ) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || outside)
      ) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", keys);

    return () => {
      clearTimeout(timer.current);

      document.removeEventListener("keydown", keys);

      document.body.style.overflow = overflow;

      profile?.removeAttribute("inert");

      old?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (manual && tab === "share") {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [manual, tab]);

  async function copy(app = "") {
    const ok = await copyText(pageUrl);

    setCopied(ok);
    setManual(!ok);
    setPrepared(ok ? app : "");
  }

  async function nativeShare() {
    try {
      await navigator.share({
        title: name + " on Linkitin",
        url: pageUrl
      });
    } catch (e) {
      if (e?.name !== "AbortError") {
        await copy();
      }
    }
  }

  return createPortal(
    <div
      className={
        "lt-overlay" + (closing ? " closing" : "")
      }
      onClick={dismiss}
    >
      <section
        ref={panel}
        className="lt-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lt-share-title"
        onClick={e => e.stopPropagation()}
      >
        <div className="lt-handle"/>

        <header className="lt-share-head">
          <h2 id="lt-share-title">
            Share profile
          </h2>

          <button
            type="button"
            ref={closeRef}
            className="lt-close"
            aria-label="Close"
            onClick={dismiss}
          >
            <Icon type="close"/>
          </button>
        </header>

        <div
          className="lt-tabs"
          role="group"
          aria-label="Share format"
        >
          <span
            className={
              "lt-tab-indicator" +
              (tab === "qr" ? " right" : "")
            }
            aria-hidden="true"
          />

          <button
            type="button"
            aria-pressed={tab === "share"}
            onClick={() => setTab("share")}
          >
            <Icon type="share"/>
            Share
          </button>

          <button
            type="button"
            aria-pressed={tab === "qr"}
            onClick={() => setTab("qr")}
          >
            <Icon type="qr"/>
            QR code
          </button>
        </div>

        {tab === "qr" ? (
          <div className="lt-qr" key="qr">
            <div className="lt-qr-art">
              <QR url={pageUrl} mood={user.mood}/>
            </div>
          </div>
        ) : (
          <div className="lt-share-body" key="share">
            <div
              className="lt-share-person modal-in"
              style={delay(1)}
            >
              <div className="lt-mini-photo">
                {name.charAt(0).toUpperCase()}

                {user.avatar && (
                  <img
                    src={user.avatar}
                    alt=""
                    onError={e => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}
              </div>

              <div>
                <strong>{name}</strong>
                <small>@{user.username}</small>
              </div>
            </div>

            <div
              className="lt-copy-row modal-in"
              style={delay(2)}
            >
              <button
                type="button"
                className={
                  "lt-copy" + (copied ? " copied" : "")
                }
                onClick={() => copy()}
                aria-label={
                  copied ? "Link copied" : "Copy profile link"
                }
              >
                <Icon type={copied ? "check" : "copy"}/>

                <span>
                  {copied ? "Copied" : "Copy link"}
                </span>
              </button>

              {native && (
                <button
                  type="button"
                  className="lt-native"
                  onClick={nativeShare}
                  aria-label="More sharing options"
                >
                  <Icon type="share"/>
                </button>
              )}
            </div>

            {manual && (
              <input
                ref={inputRef}
                className="lt-manual"
                value={pageUrl}
                readOnly
                aria-label="Select and copy profile URL"
                onClick={e => e.currentTarget.select()}
              />
            )}

            <div className="lt-share-grid">
              {shareItems(
                pageUrl,
                user.avatar,
                name
              ).map(([label, icon, href, color, openUrl], i) => {
                const active = prepared === label;

                const content = (
                  <>
                    <span
                      className="lt-app-icon"
                      style={{ "--brand": color }}
                    >
                      <i className={icon} aria-hidden="true"/>

                      {active && (
                        <b
                          className="lt-app-check"
                          aria-hidden="true"
                        >
                          ✓
                        </b>
                      )}
                    </span>

                    <span>
                      {active ? "Open " + label : label}
                    </span>
                  </>
                );

                const props = {
                  className: "modal-in",
                  style: delay(i + 3)
                };

                if (href || active) {
                  return (
                    <a
                      key={label}
                      {...props}
                      href={href || openUrl}
                      target={
                        /^(mailto:|sms:)/i.test(href || "")
                          ? undefined
                          : "_blank"
                      }
                      rel="noopener noreferrer"
                    >
                      {content}
                    </a>
                  );
                }

                return (
                  <button
                    key={label}
                    {...props}
                    type="button"
                    onClick={() => copy(label)}
                    aria-label={"Copy link for " + label}
                  >
                    {content}
                  </button>
                );
              })}
            </div>

            <span className="lt-sr" role="status">
              {copied ? "Link copied" : ""}
            </span>
          </div>
        )}
      </section>
    </div>,

    document.body
  );
}

/* ==========================================
   LINK AND SOCIAL ICONS
========================================== */

function linkIcon(title = "") {
  if (/shop|store|buy/i.test(title)) {
    return "fas fa-bag-shopping";
  }

  if (/portfolio|work/i.test(title)) {
    return "fas fa-briefcase";
  }

  if (/video|watch/i.test(title)) {
    return "fas fa-play";
  }

  if (/contact|book/i.test(title)) {
    return "fas fa-envelope";
  }

  return "fas fa-link";
}

function socialColor(k) {
  return ({
    instagram: "#c13584",
    youtube: "#dc3333",
    spotify: "#168a46",
    linkedin: "#0a66c2",
    facebook: "#1877f2",
    whatsapp: "#168a46",
    telegram: "#1689bf",
    discord: "#5865f2",
    github: "#181818",
    twitter: "#181818",
    x: "#181818"
  })[k.toLowerCase()] || "#181818";
}

/* ==========================================
   MAIN PROFILE
========================================== */

function Profile({ user, pageUrl }) {
  const name = user.name || user.username;
  const bio = user.aboutme || "";

  const ready = useReady(user.avatar);
  const profileRef = useRef(null);

  const [birthday, setBirthday] = useState(false);
  const [share, setShare] = useState(false);
  const [clock, setClock] = useState(null);

  const [, role, badgeIcon] = roleInfo(
    user.interests?.role
  );

  const age = clock && calcAge(user.dob);

  const socials = Object.entries(
    user.socialProfiles || {}
  ).filter(([k, v]) =>
    PLAT[k] &&
    typeof v === "string" &&
    v.trim() &&
    safeUrl(socialUrl(k, v)) !== "#"
  );

  const title =
    name + " (@" + user.username + ") | Linkitin";

  const description =
    bio.slice(0, 150) || name + " on Linkitin";

  useEffect(() => {
    track(user.username, "view");
  }, [user.username]);

  useEffect(() => {
    const media = window.matchMedia(
      "(max-width:767px)"
    );

    const update = () => {
      setClock({
        date: new Date(),
        small: media.matches
      });
    };

    update();

    media.addEventListener?.("change", update);

    document.addEventListener(
      "visibilitychange",
      update
    );

    const id = setInterval(update, 15000);

    return () => {
      clearInterval(id);

      media.removeEventListener?.("change", update);

      document.removeEventListener(
        "visibilitychange",
        update
      );
    };
  }, []);

  const hour = clock?.date.getHours();

  const hello =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: pageUrl,

    mainEntity: {
      "@type": "Person",
      name,
      alternateName: "@" + user.username,
      image: user.avatar || undefined,
      description: bio,
      sameAs: socials
        .filter(([k]) => k !== "email" && k !== "whatsapp")
        .map(([k, v]) => socialUrl(k, v))
    }
  };

  return (
    <>
      <Head>
        <title>{title}</title>

        <meta
          name="description"
          content={description}
        />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="theme-color" content="#ffffff"/>

        <link rel="canonical" href={pageUrl}/>

        <meta property="og:type" content="profile"/>
        <meta property="og:title" content={title}/>
        <meta property="og:description" content={description}/>
        <meta property="og:url" content={pageUrl}/>

        {user.avatar && (
          <meta property="og:image" content={user.avatar}/>
        )}

        <meta
          name="twitter:card"
          content="summary_large_image"
        />

        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />

        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
        />

        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"
        />

        {spotifyId(user.favSongTrackId) && (
          <link
            rel="preconnect"
            href="https://open.spotify.com"
          />
        )}

        {user.avatar && (
          <link
            rel="preload"
            as="image"
            href={user.avatar}
          />
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(
              /</g,
              "\\u003c"
            )
          }}
        />

        <style
          dangerouslySetInnerHTML={{
            __html: CSS
          }}
        />
      </Head>

      <noscript>
        <style>
          {
            ".lt-loader{display:none!important}.lt-profile{visibility:visible!important;opacity:1!important}"
          }
        </style>
      </noscript>

      <Loader ready={ready}/>

      <main
        ref={profileRef}
        className={
          "lt-profile" + (ready ? " ready" : "")
        }
        aria-busy={!ready}
      >

        {/* PROFILE IMAGE AND NAME */}

        <section className="lt-identity">
          <Portrait
            name={name}
            avatar={user.avatar}
            share={share}
            onShare={() => {
              setShare(true);
              track(user.username, "share");
            }}
          />

          <div className="lt-name-area">
            <AnimatedName name={name}/>

            {user.greeting && clock && (
              <p
                className="lt-hello rise"
                style={delay(2)}
              >
                {hello}
              </p>
            )}

            <div className="lt-pills">
              {user.location && (
                <Badge
                  icon="fas fa-location-dot"
                  n={0}
                >
                  {user.location}
                </Badge>
              )}

              {age && (
                <Badge
                  icon="fas fa-cake-candles"
                  n={1}
                  label={
                    birthday
                      ? "Show age"
                      : "Show date of birth"
                  }
                  onClick={() => setBirthday(v => !v)}
                >
                  {birthday
                    ? birthDate(user.dob).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric"
                        }
                      )
                    : age + " years"}
                </Badge>
              )}

              {role && (
                <Badge
                  icon={"fas fa-" + (badgeIcon || "user")}
                  role
                  n={2}
                >
                  {role}
                </Badge>
              )}

              <div
                className="lt-score rise"
                style={delay(5)}
              >
                <ItinScoreBadge username={user.username}/>
              </div>
            </div>
          </div>
        </section>

        {/* CONTENT */}

        <section className="lt-content">
          {bio && (
            <p
              className="lt-bio rise"
              style={delay(3)}
            >
              {bio}
            </p>
          )}

          {/* SOCIAL ICONS */}

          {socials.length > 0 && (
            <div className="lt-socials">
              {socials.map(([k, v], i) => (
                <a
                  key={k}
                  className="lt-social rise"
                  style={{
                    ...delay(i + 4),
                    "--brand": socialColor(k),
                    "--loop": i * -.6 + "s"
                  }}
                  href={safeUrl(socialUrl(k, v))}
                  aria-label={PLAT[k][3] || k}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    track(user.username, "link_click");
                  }}
                >
                  <i
                    className={PLAT[k][0]}
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          )}

          {/* MAGIC */}

          <MagicCard
            username={user.username}
            name={name}
          />

          {/* CUSTOM LINKS */}

          <div className="lt-links">
            {(user.links || [])
              .filter(l =>
                visibleLink(
                  l,
                  clock?.date,
                  clock?.small
                ) &&
                safeUrl(l.url) !== "#"
              )
              .map((l, i) => (
                <a
                  key={l.id || i}
                  className="lt-link rise"
                  style={delay(i + 6)}
                  href={safeUrl(l.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    track(user.username, "link_click");
                  }}
                >
                  <span className="lt-link-icon">
                    {/^(https:|data:image\/)/.test(l.icon || "")
                      ? (
                        <img
                          src={l.icon}
                          alt=""
                          loading="lazy"
                        />
                      ) : (
                        <i
                          aria-hidden="true"
                          className={
                            /^fa[sb] /.test(l.icon || "")
                              ? l.icon
                              : linkIcon(l.title)
                          }
                        />
                      )}
                  </span>

                  <strong>{l.title}</strong>
                </a>
              ))}
          </div>

          {/* SPOTIFY EMBED */}

          <SpotifyPlayer user={user}/>

          {/* OLD FOOTER */}

          <a
            href="/"
            className="lt-foot rise"
            style={delay(10)}
          >
            <strong>
              Linkitin<span>.</span>
            </strong>

            <small>
              Create your own profile — it’s free
            </small>
          </a>
        </section>
      </main>

      {share && (
        <ShareDialog
          user={user}
          pageUrl={pageUrl}
          profileRef={profileRef}
          onClose={() => setShare(false)}
        />
      )}
    </>
  );
}

/* ==========================================
   PAGE EXPORT
========================================== */

export default function ProfilePage({
  user,
  pageUrl
}) {
  return user ? (
    <Profile
      key={user.username}
      user={user}
      pageUrl={pageUrl}
    />
  ) : null;
}

/* ==========================================
   MONGODB SERVER SIDE
========================================== */

export async function getServerSideProps({ params }) {
  const username = String(
    params?.username || ""
  ).toLowerCase();

  if (!username) {
    return { notFound: true };
  }

  const pageUrl =
    BASE + "/" + encodeURIComponent(username);

  const db = (await clientPromise).db(
    process.env.DB_NAME
  );

  const fields =
    "username name location dob aboutme socialProfiles interests.role favSong favArtist favSongImage favSongTrackId links avatar greeting mood".split(" ");

  const projection = {
    _id: 0,
    ...Object.fromEntries(
      fields.map(f => [f, 1])
    )
  };

  const user = await db
    .collection("users")
    .findOne(
      publicUser(username),
      { projection }
    );

  if (!user) {
    return { notFound: true };
  }

  user.interests = {
    role: user.interests?.role || ""
  };

  return {
    props: {
      pageUrl,
      user: JSON.parse(JSON.stringify(user))
    }
  };
}

/* ==========================================
   COMPLETE CSS DESIGN SYSTEM
========================================== */

const CSS = `

:root {
  --lt-ease: cubic-bezier(.22,1,.36,1);
}

* {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background: #f1f1f1;
  color: #171717;

  font: 500 15px/1.55 Manrope,system-ui,sans-serif;

  -webkit-font-smoothing: antialiased;
}

button,input {
  font: inherit;
}

button,a {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

button {
  cursor: pointer;
}

a {
  color: inherit;
  text-decoration: none;
}

button:focus-visible,
a:focus-visible,
input:focus-visible {
  outline: 2px solid #555;
  outline-offset: 4px;
}

.lt-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* ==========================================
   MAIN PROFILE CONTAINER
========================================== */

.lt-profile {
  width: 100%;
  max-width: 540px;
  min-height: 100svh;
  margin: auto;

  background: #fff;
  text-align: center;

  visibility: hidden;
  opacity: 0;

  transition: opacity .45s var(--lt-ease);

  overflow-wrap: anywhere;
}

.lt-profile.ready {
  visibility: visible;
  opacity: 1;
}

.lt-profile h1,
.lt-profile p {
  margin: 0;
}

.lt-profile :is(a,button),
.lt-sheet :is(a,button) {
  transition:
    transform .4s var(--lt-ease),
    background .3s,
    border-color .3s,
    box-shadow .35s,
    color .3s;
}

.lt-profile :is(a,button):active,
.lt-sheet :is(a,button):active {
  transform: scale(.96);
}

/* ==========================================
   THREE DOT LOADER
========================================== */

.lt-loader {
  position: fixed;
  inset: 0;
  z-index: 10000;

  display: grid;
  place-items: center;

  background: #fff;

  transition:
    opacity .4s,
    visibility .4s;
}

.lt-loader.done {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.lt-loader.done * {
  animation-play-state: paused;
}

.lt-loader > small {
  position: absolute;

  bottom: max(
    26px,
    env(safe-area-inset-bottom)
  );

  font-size: 10px;
  color: #999;
}

.lt-loader > small b {
  color: #555;
}

.lt-dots {
  display: flex;
  gap: 7px;
}

.lt-dots i {
  height: 7px;
  width: 7px;

  background: #242321;
  border-radius: 50%;

  animation: lt-dot 1.1s ease-in-out infinite;
}

.lt-dots i:nth-child(2) {
  animation-delay: .14s;
}

.lt-dots i:nth-child(3) {
  animation-delay: .28s;
}

@keyframes lt-dot {
  0%,80%,100% {
    opacity: .3;
    transform: scale(.8);
  }

  40% {
    opacity: 1;
    transform: translateY(-6px) scale(1);
  }
}

/* ==========================================
   FULL BLEED PROFILE IMAGE
========================================== */

.lt-identity {
  position: relative;
  min-width: 0;
}

.lt-photo {
  --px: 0px;
  --py: 0px;

  position: relative;
  isolation: isolate;

  height: clamp(310px,88vw,435px);

  overflow: hidden;

  display: grid;
  place-items: center;

  background: #f4f4f4;
}

.lt-photo-depth {
  position: absolute;

  inset: -2%;

  transform:
    translate(var(--px),var(--py));

  transition:
    transform .65s var(--lt-ease);

  overflow: hidden;
}

.lt-photo-front {
  width: 100%;
  height: 100%;

  object-fit: cover;
  object-position: 50% 25%;

  display: block;
}

.ready .lt-photo-front {
  animation:
    lt-portrait 1.6s var(--lt-ease) both;
}

.lt-photo::after {
  content: "";

  position: absolute;
  inset: 0;

  z-index: 2;

  pointer-events: none;

  background:
    linear-gradient(
      180deg,
      transparent 57%,
      #ffffff15 70%,
      #ffffffb8 89%,
      #fff 100%
    );
}

.lt-photo.no-photo {
  height: 220px;

  background:
    radial-gradient(
      ellipse at 50% 30%,
      #eaeaea,
      #f8f8f8 70%,
      #fff
    );
}

.lt-initial {
  z-index: 1;

  font:
    700 92px/1
    "Plus Jakarta Sans",sans-serif;

  letter-spacing: -.08em;
  color: #303030;
}

.lt-share {
  position: absolute;
  z-index: 4;

  right: 18px;
  top: max(18px,env(safe-area-inset-top));

  display: grid;
  place-items: center;

  width: 46px;
  height: 46px;

  border: 1px solid #ffffffb0;
  border-radius: 50%;

  background: #ffffffc9;
  color: #181818;

  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);

  box-shadow:
    0 7px 24px #0002;
}

.ready .lt-share {
  animation:
    lt-pop .8s var(--lt-ease) .24s backwards;
}

@keyframes lt-portrait {
  from {
    transform: scale(1.045);
    opacity: .7;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}

/* ==========================================
   NAME — NO IMAGE GAP
========================================== */

.lt-name-area {
  position: relative;
  z-index: 3;

  margin: -21px 0 0;
  padding: 0 19px;
}

.lt-profile h1 {
  font:
    800 clamp(36px,10.4vw,52px)/1.14
    "Plus Jakarta Sans",system-ui,sans-serif;

  letter-spacing: -.065em;
  color: #171717;

  text-shadow:
    0 1px 0 #ffffff80,
    0 3px 15px #0000000d;
}

.lt-profile h1.long {
  font-size:
    clamp(28px,7.9vw,41px);
}

.lt-name-words {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;

  gap: 0 .24em;
  padding: 0 0 6px;
}

.lt-name-word {
  display: inline-flex;

  max-width: 100%;
  min-width: 0;

  flex-wrap: wrap;
  justify-content: center;
}

.lt-letter {
  display: inline-block;

  transform-origin: 50% 100%;
}

.ready .lt-letter {
  animation:
    lt-letter
    .85s
    var(--lt-ease)
    calc(.1s + var(--letter-delay))
    backwards;
}

@keyframes lt-letter {
  0% {
    opacity: 0;

    transform:
      translateY(35px)
      scale(.8,1.35);

    filter: blur(6px);
  }

  65% {
    opacity: 1;

    transform:
      translateY(-3px)
      scale(1.02,.98);

    filter: blur(0);
  }

  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

.lt-profile .lt-hello {
  color: #777;
  font-size: 13px;
  margin-top: 4px;
}

/* ==========================================
   BLACK AND WHITE BADGES
========================================== */

.lt-pills {
  display: flex;
  flex-wrap: wrap;

  justify-content: center;
  align-items: center;

  gap: 7px;
  margin-top: 12px;

  min-height: 34px;
}

.lt-pill {
  position: relative;

  isolation: isolate;
  overflow: hidden;

  display: inline-flex;
  align-items: center;

  gap: 6px;

  max-width: 100%;

  padding: 4px 10px 4px 5px;

  min-height: 34px;

  border: 1px solid #e7e7e7;
  border-radius: 999px;

  background: #fff;
  color: #383838;

  box-shadow:
    0 2px 6px #00000006;

  font-size: 11px;
  font-weight: 700;
  line-height: 1.3;
}

.lt-badge-icon {
  display: grid;
  place-items: center;

  flex: none;

  width: 23px;
  height: 23px;

  border-radius: 50%;

  background: #f1f1f1;
  color: #343434;

  font-size: 10px;
}

.lt-pill.role {
  background: #181818;
  border-color: #181818;
  color: #fff;

  box-shadow:
    0 3px 9px #00000012;
}

.lt-pill.role .lt-badge-icon {
  background: #ffffff22;
  color: #fff;
}

.lt-badge-text {
  position: relative;
  z-index: 1;

  animation:
    lt-badge-swap .4s var(--lt-ease) both;
}

.lt-score {
  display: inline-flex;
  align-items: center;

  max-width: 100%;
  min-width: 0;

  font-size: 12px;

  filter: grayscale(1);
}

@keyframes lt-badge-swap {
  from {
    opacity: 0;
    transform: translateY(5px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

/* ==========================================
   BIO
========================================== */

.lt-content {
  min-width: 0;

  padding:
    0
    clamp(17px,5vw,32px)
    max(28px,env(safe-area-inset-bottom));
}

.lt-profile .lt-bio {
  margin: 19px auto 0;

  max-width: 42ch;

  color: #626262;

  font-size: 14px;
  line-height: 1.75;

  white-space: pre-line;
  text-wrap: pretty;
}

/* ==========================================
   SOCIAL ICONS
========================================== */

.lt-socials {
  display: flex;
  flex-wrap: wrap;

  justify-content: center;
  align-items: center;

  gap: 9px;
  margin: 20px 0 0;
}

.lt-social {
  position: relative;

  isolation: isolate;
  overflow: hidden;

  display: grid;
  place-items: center;

  flex: none;

  width: 46px;
  height: 46px;

  border: 1px solid #e8e8e8;
  border-radius: 50%;

  background:
    linear-gradient(
      155deg,
      #fff,
      #f6f6f6
    );

  box-shadow:
    0 4px 12px #00000009,
    inset 0 1px 0 #fff;

  color: #191919;

  font-size: 19px;
}

.lt-social i {
  position: relative;
  z-index: 1;

  transition:
    transform .4s var(--lt-ease),
    color .3s;
}

.lt-social::after,
.lt-link::after,
.lt-copy::after {
  content: "";

  position: absolute;
  inset: 0;

  pointer-events: none;

  background:
    linear-gradient(
      110deg,
      transparent 10%,
      #ffffffc0 48%,
      transparent 82%
    );

  transform:
    translateX(-125%);

  transition:
    transform .8s var(--lt-ease);
}

/* ==========================================
   MAGIC — SILVER CHROME SCULPTURE
========================================== */

.lt-magic {
  position: relative;
  display: block;

  isolation: isolate;
  overflow: hidden;

  container-type: inline-size;

  height: clamp(108px,28vw,132px);

  margin-top: 21px;

  border-radius: 19px;

  background:
    radial-gradient(
      ellipse at 80% 50%,
      #444 0%,
      #262626 30%,
      #111 60%,
      #0b0b0b 100%
    );

  border: 1px solid #2a2a2a;
  color: #fff;

  text-align: left;

  box-shadow:
    0 8px 24px #0000001a;
}

.lt-bloom {
  position: absolute;
  inset: 0;

  pointer-events: none;

  transition:
    transform .72s var(--lt-ease);
}

.lt-orb {
  position: absolute;

  top: 50%;
  left: 78%;

  width: clamp(150px,46cqw,240px);

  aspect-ratio: 1;

  transform:
    translate(-50%,-50%)
    rotate(-18deg);

  animation:
    lt-bloom-spin
    16s
    linear
    infinite;
}

.lt-orb i {
  position: absolute;
  display: block;

  top: 50%;
  left: 50%;

  width: 76%;
  height: 32%;

  border-radius:
    18% 82% 72% 28% /
    48% 82% 18% 52%;

  transform-origin: 10% 50%;

  transform:
    translate(-10%,-50%)
    rotate(calc(var(--petal)*60deg))
    translateX(7%);

  background:
    linear-gradient(
      155deg,
      #202020 3%,
      #838383 23%,
      #fafafa 40%,
      #b2b2b2 47%,
      #454545 59%,
      #121212 82%
    );

  box-shadow:
    inset -3px -5px 12px #151515a0,
    0 4px 16px #08080870;

  animation:
    lt-petal
    5s
    ease-in-out
    calc(var(--petal)*-.7s)
    infinite;
}

.lt-orbit {
  position: absolute;

  border: 1px solid #ffffff28;
  border-radius: 50%;

  width: 48%;
  height: 138%;

  left: 54%;
  top: -19%;

  transform: rotate(-35deg);

  animation:
    lt-orbit 8s ease-in-out infinite;
}

@keyframes lt-bloom-spin {
  from {
    transform:
      translate(-50%,-50%)
      rotate(-18deg);
  }

  to {
    transform:
      translate(-50%,-50%)
      rotate(342deg);
  }
}

@keyframes lt-petal {
  0%,100% {
    scale: 1 1;
    filter: brightness(.85);
  }

  50% {
    scale: 1.04 1.15;
    filter: brightness(1.15);
  }
}

@keyframes lt-orbit {
  0%,100% {
    transform:
      rotate(-35deg)
      scale(.94);

    opacity: .45;
  }

  50% {
    transform:
      rotate(-15deg)
      scale(1.1);

    opacity: 1;
  }
}

.lt-magic-shade {
  position: absolute;
  inset: 0;

  pointer-events: none;

  background:
    linear-gradient(
      90deg,
      #0b0b0b 0%,
      #0b0b0bf2 24%,
      #0b0b0b70 51%,
      transparent 80%
    );

  transition: opacity .5s;
}

/* MAGIC MOVING TEXT */

.lt-magic-words {
  position: absolute;

  inset: 0 15px 23px;

  display: flex;
  align-items: center;

  font:
    800 clamp(25px,9.2cqw,42px)/1.15
    "Plus Jakarta Sans",sans-serif;

  letter-spacing: -.045em;

  transition:
    opacity .3s,
    transform .5s var(--lt-ease);
}

.lt-magic-words > span {
  position: absolute;

  max-width: 100%;

  white-space: nowrap;

  overflow: hidden;
  text-overflow: ellipsis;

  opacity: 0;

  animation:
    lt-word
    9.6s
    var(--lt-ease)
    infinite;
}

.lt-magic-words > span:nth-child(1) {
  animation-delay: -.5s;

  font-size:
    clamp(18px,var(--fit),44px);
}

.lt-magic-words > span:nth-child(2) {
  animation-delay: -6.9s;
}

.lt-magic-words > span:nth-child(3) {
  animation-delay: -3.7s;
}

@keyframes lt-word {
  0% {
    opacity: 0;

    transform:
      translateY(18px)
      scale(.9,1.18);

    filter: blur(5px);
  }

  6%,27% {
    opacity: 1;
    transform: none;
    filter: blur(0);
  }

  33.33%,100% {
    opacity: 0;

    transform:
      translateY(-15px)
      scale(1.02,.9);

    filter: blur(5px);
  }
}

.lt-magic-caption {
  position: absolute;

  bottom: 13px;
  left: 16px;
  right: 16px;

  font-size: 10px;
  font-weight: 600;

  color: #d7d7d7;

  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  transition: opacity .3s;
}

/* MAGIC CLICK EFFECT */

.lt-magic-reveal {
  position: absolute;
  inset: 0;

  display: grid;
  place-items: center;

  background: #101010a0;

  opacity: 0;

  pointer-events: none;

  font:
    700 34px/1
    "Plus Jakarta Sans",sans-serif;

  letter-spacing: -.05em;
}

.lt-magic.opening .lt-bloom {
  transform:
    scale(2.5)
    rotate(25deg);
}

.lt-magic.opening :is(
  .lt-magic-words,
  .lt-magic-caption
) {
  opacity: 0;
  transform: translateY(-15px);
}

.lt-magic.opening .lt-magic-reveal {
  animation:
    lt-reveal .68s var(--lt-ease) both;
}

@keyframes lt-reveal {
  0%,12% {
    opacity: 0;
    transform: scale(.8);
    filter: blur(7px);
  }

  65%,100% {
    opacity: 1;
    transform: none;
    filter: blur(0);
  }
}

/* ==========================================
   PERFECT BLACK AND WHITE LINKS
========================================== */

.lt-links {
  display: grid;

  grid-template-columns:
    minmax(0,1fr);

  gap: 10px;

  margin-top: 15px;
}

.lt-links:empty {
  display: none;
}

.lt-link {
  position: relative;

  isolation: isolate;
  overflow: hidden;

  display: grid;

  grid-template-columns:
    38px
    minmax(0,1fr)
    38px;

  align-items: center;

  gap: 8px;

  min-height: 64px;

  padding: 10px 13px;

  border-radius: 16px;
  border: 1px solid #e7e7e7;

  background: #fff;

  box-shadow:
    0 4px 10px #00000007,
    inset 0 1px 0 white;

  font-size: 14px;
  letter-spacing: -.02em;
}

.lt-link strong {
  position: relative;
  z-index: 1;

  min-width: 0;

  font-weight: 700;
  line-height: 1.45;

  text-wrap: pretty;

  transition:
    transform .4s var(--lt-ease);
}

.lt-link-icon {
  position: relative;
  z-index: 1;

  display: grid;
  place-items: center;

  width: 38px;
  height: 38px;

  border-radius: 11px;

  background: #f4f4f4;

  border: 1px solid #eeeeee;

  color: #222;

  font-size: 15px;

  overflow: hidden;

  box-shadow:
    0 2px 6px #201b1408;

  transition:
    transform .4s var(--lt-ease);
}

.lt-link-icon img {
  width: 100%;
  height: 100%;

  object-fit: cover;
}

.lt-link:active strong {
  transform: scale(.98);
}

/* ==========================================
   SPOTIFY EMBED
========================================== */

.lt-spotify {
  margin-top: 18px;

  min-width: 0;
}

.lt-spotify iframe {
  display: block;

  width: 100%;
  height: 152px;

  border: 0;
  border-radius: 12px;
}

/* ==========================================
   ORIGINAL LINKITIN FOOTER
========================================== */

.lt-foot {
  display: flex;

  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 5px;

  margin-top: 27px;

  padding: 10px 0 6px;
}

.lt-foot strong {
  font:
    800 22px/1.15
    "Plus Jakarta Sans",system-ui,sans-serif;

  letter-spacing: -.065em;

  color: #242424;
}

.lt-foot strong span {
  color: #a6a6a6;
}

.lt-foot small {
  font-size: 11px;
  font-weight: 600;

  color: #858585;

  letter-spacing: -.01em;
}

/* ==========================================
   ENTRANCE ANIMATIONS
========================================== */

.lt-profile:not(.ready) :is(
  .lt-orb,
  .lt-orb i,
  .lt-orbit,
  .lt-magic-words > span
) {
  animation-play-state: paused;
}

.ready .rise {
  animation:
    lt-rise
    .8s
    var(--lt-ease)
    var(--delay,0ms)
    backwards;
}

@keyframes lt-rise {
  from {
    opacity: 0;

    translate: 0 17px;
    scale: .975;
  }

  to {
    opacity: 1;

    translate: 0 0;
    scale: 1;
  }
}

@keyframes lt-pop {
  from {
    opacity: 0;

    transform:
      translateY(8px)
      scale(.87);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

/* ==========================================
   SHARE MODAL
========================================== */

.lt-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;

  display: flex;
  justify-content: center;
  align-items: flex-end;

  background: #201c185e;

  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);

  animation:
    lt-fade .23s both;
}

.lt-sheet {
  width: min(100%,480px);

  max-height: 92vh;
  max-height: 92svh;

  overflow-y: auto;
  overscroll-behavior: contain;

  padding:
    12px
    20px
    max(23px,env(safe-area-inset-bottom));

  border-radius: 28px 28px 0 0;

  background: #fff;
  color: #1b1917;

  box-shadow:
    0 -12px 60px #1c19132b;

  animation:
    lt-sheet .5s var(--lt-ease) both;
}

.lt-handle {
  width: 34px;
  height: 4px;

  background: #d9d7d2;
  border-radius: 10px;

  margin: 0 auto 14px;
}

.lt-share-head {
  display: flex;

  justify-content: space-between;
  align-items: center;

  gap: 12px;
}

.lt-share-head h2 {
  margin: 0;

  font:
    700 27px/1.1
    "Plus Jakarta Sans",sans-serif;

  letter-spacing: -.04em;
}

.lt-close {
  width: 43px;
  height: 43px;

  flex: none;

  display: grid;
  place-items: center;

  border: 0;
  border-radius: 50%;

  background: #f2f1ef;
  color: #1d1b19;
}

/* ==========================================
   SHARE AND QR TABS
========================================== */

.lt-tabs {
  position: relative;

  display: grid;

  grid-template-columns: 1fr 1fr;

  gap: 4px;

  margin-top: 16px;

  padding: 4px;

  border-radius: 14px;

  background: #f2f1ef;
}

.lt-tab-indicator {
  position: absolute;

  top: 4px;
  bottom: 4px;
  left: 4px;

  width: calc(50% - 6px);

  background: #fff;

  border-radius: 11px;

  box-shadow:
    0 2px 8px #00000010;

  transition:
    transform .45s var(--lt-ease);
}

.lt-tab-indicator.right {
  transform:
    translateX(calc(100% + 4px));
}

.lt-tabs button {
  position: relative;
  z-index: 1;

  display: flex;

  justify-content: center;
  align-items: center;

  gap: 7px;

  min-height: 42px;

  background: none;
  border: 0;

  border-radius: 11px;

  color: #6c6760;

  font-size: 13px;
  font-weight: 700;
}

.lt-tabs button[aria-pressed=true] {
  color: #171513;
}

.lt-tabs svg {
  width: 17px;
  height: 17px;
}

/* SHARE PROFILE PREVIEW */

.lt-share-person {
  display: flex;
  align-items: center;

  gap: 12px;

  padding: 11px;

  margin-top: 13px;

  border: 1px solid #ebe8e3;
  border-radius: 16px;

  background:
    linear-gradient(
      135deg,
      #faf9f7,
      #f5f3ef
    );
}

.lt-mini-photo {
  position: relative;

  display: grid;
  place-items: center;

  flex: none;

  width: 48px;
  height: 48px;

  overflow: hidden;

  border-radius: 13px;

  background: #eae4db;
  color: #776650;

  font:
    700 22px
    "Plus Jakarta Sans",sans-serif;
}

.lt-mini-photo img {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  object-fit: cover;
}

.lt-share-person > div:last-child {
  min-width: 0;
}

.lt-share-person strong,
.lt-share-person small {
  display: block;
  overflow-wrap: anywhere;
}

.lt-share-person small {
  font-size: 11px;
  color: #77736d;
}

/* COPY LINK */

.lt-copy-row {
  display: flex;

  gap: 8px;

  margin-top: 10px;
}

.lt-copy,
.lt-native {
  position: relative;

  isolation: isolate;
  overflow: hidden;

  display: flex;

  justify-content: center;
  align-items: center;

  gap: 9px;

  min-height: 47px;

  border: 0;
  border-radius: 14px;

  background: #22201d;
  color: #fff;

  font-size: 13px;
  font-weight: 700;
}

.lt-copy {
  flex: 1;
}

.lt-copy::after {
  background:
    linear-gradient(
      110deg,
      transparent 15%,
      #ffffff26 48%,
      transparent 80%
    );
}

.lt-copy.copied {
  background: #3e5041;
}

.lt-copy.copied svg {
  animation:
    lt-pop .4s var(--lt-ease);
}

.lt-native {
  width: 47px;
  flex: none;

  border: 1px solid #ebe8e3;

  background: #f4f2ef;
  color: #22201d;
}

/* ==========================================
   SHARE APPLICATIONS
========================================== */

.lt-share-grid {
  display: grid;

  grid-template-columns:
    repeat(4,minmax(0,1fr));

  gap: 18px 6px;

  margin-top: 21px;
}

.lt-share-grid > a,
.lt-share-grid > button {
  display: flex;

  flex-direction: column;
  align-items: center;

  gap: 6px;

  min-width: 0;

  padding: 0;
  border: 0;

  background: none;
  color: #626262;

  font-size: 10px;
  font-weight: 700;

  text-align: center;

  overflow-wrap: anywhere;
}

.lt-app-icon {
  position: relative;

  display: grid;
  place-items: center;

  width: 46px;
  height: 46px;

  border-radius: 16px;
  border: 1px solid #e9e6e1;

  background:
    linear-gradient(
      145deg,
      #fff,
      #f3f1ed
    );

  color: var(--brand);

  font-size: 20px;

  box-shadow:
    0 3px 7px #2d21140a;

  transition:
    transform .4s var(--lt-ease),
    background .3s;
}

.lt-app-check {
  position: absolute;

  right: -3px;
  top: -3px;

  display: grid;
  place-items: center;

  width: 16px;
  height: 16px;

  border-radius: 50%;

  background: #375641;
  color: #fff;

  font-size: 10px;

  animation:
    lt-pop .4s var(--lt-ease);
}

/* ==========================================
   QR CODE ONLY
========================================== */

.lt-qr {
  display: grid;
  place-items: center;

  padding: 24px 0 12px;

  animation:
    lt-rise .5s var(--lt-ease) both;
}

.lt-qr-art {
  display: grid;
  place-items: center;

  max-width: 100%;

  padding: 15px;

  border-radius: 20px;
  border: 1px solid #ebe8e3;

  background: #fff;

  overflow: hidden;
}

.lt-qr-art :is(svg,canvas,img) {
  max-width: 100%;
  height: auto;
}

.lt-qr-art :is(
  button,
  p,
  small,
  h1,
  h2,
  h3
) {
  display: none !important;
}

.lt-manual {
  width: 100%;

  margin-top: 10px;

  padding: 12px;

  border: 1px solid #ddd8d0;
  border-radius: 12px;

  font-size: 12px;
}

/* ==========================================
   MODAL MOTION
========================================== */

.modal-in {
  animation:
    lt-rise
    .58s
    var(--lt-ease)
    var(--delay,0ms)
    backwards;
}

.lt-overlay.closing {
  animation:
    lt-fadeout .19s both;
}

.lt-overlay.closing .lt-sheet {
  animation:
    lt-sheetout .19s both;
}

@keyframes lt-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes lt-fadeout {
  to { opacity: 0; }
}

@keyframes lt-sheet {
  from {
    opacity: 0;

    transform:
      translateY(48px)
      scale(.98);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes lt-sheetout {
  to {
    opacity: 0;

    transform:
      translateY(32px)
      scale(.985);
  }
}

/* ==========================================
   PREMIUM HOVER INTERACTIONS
========================================== */

@media (hover:hover) {

  .lt-social:hover {
    transform: translateY(-4px);

    box-shadow:
      0 9px 15px #201b1410;
  }

  .lt-social:hover i {
    color: var(--brand);

    transform:
      scale(1.15)
      rotate(-7deg);
  }

  .lt-social:hover::after,
  .lt-link:hover::after,
  .lt-copy:hover::after {
    transform:
      translateX(125%);
  }

  .lt-pill:hover {
    box-shadow:
      0 6px 13px #30261a12;
  }

  button.lt-pill:hover {
    transform:
      translateY(-2px);
  }

  .lt-link:hover,
  .lt-magic:hover {
    transform:
      translateY(-3px);

    box-shadow:
      0 10px 25px #22190f13;
  }

  .lt-link:hover .lt-link-icon {
    transform:
      scale(1.08)
      rotate(-5deg);
  }

  .lt-link:hover strong {
    transform:
      translateY(-1px);
  }

  .lt-share:hover {
    transform:
      translateY(-3px);

    background: #fff;
  }

  .lt-close:hover {
    transform: rotate(9deg);
  }

  .lt-share-grid > a:hover .lt-app-icon,
  .lt-share-grid > button:hover .lt-app-icon {
    transform:
      translateY(-4px)
      scale(1.06);

    background: #ece9e3;
  }

  .lt-foot:hover {
    transform:
      translateY(-2px);
  }
}

/* ==========================================
   SMALL MOBILE
========================================== */

@media (max-width:370px) {

  .lt-content,
  .lt-name-area {
    padding-inline: 14px;
  }

  .lt-profile h1 {
    font-size: 34px;
  }

  .lt-profile h1.long {
    font-size: 28px;
  }

  .lt-socials {
    gap: 7px;
  }

  .lt-social {
    width: 44px;
    height: 44px;
  }

  .lt-pill {
    font-size: 10px;
    padding-right: 8px;
  }

  .lt-sheet {
    padding-inline: 15px;
  }

  .lt-share-grid {
    gap: 15px 4px;
  }
}

/* ==========================================
   TABLET
========================================== */

@media (min-width:581px) {

  .lt-profile {
    width: min(92vw,540px);

    min-height: 0;

    margin: 4vh auto;

    border-radius: 28px;
    overflow: hidden;

    box-shadow:
      0 18px 65px #271e100b;
  }

  .lt-overlay {
    align-items: center;

    padding: 20px;
  }

  .lt-sheet {
    border-radius: 25px;

    padding-top: 22px;
  }

  .lt-handle {
    display: none;
  }
}

/* ==========================================
   DESKTOP RESPONSIVE
========================================== */

@media (min-width:960px) {

  .lt-profile {
    display: grid;

    grid-template-columns:
      minmax(0,44%)
      minmax(0,56%);

    align-items: center;

    width: min(92vw,1010px);
    max-width: none;

    margin: 5vh auto;
  }

  .lt-identity {
    align-self: start;

    display: flex;
    flex-direction: column;
    justify-content: flex-start;

    padding-bottom: 32px;

    border-right: 1px solid #f3f3f3;
  }

  .lt-photo {
    height:
      clamp(365px,37vw,490px);
  }

  .lt-photo.no-photo {
    min-height: 280px;
  }

  .lt-profile h1 {
    font-size:
      clamp(40px,4.5vw,53px);
  }

  .lt-profile h1.long {
    font-size: 36px;
  }

  .lt-content {
    padding:
      42px
      clamp(28px,4vw,46px);
  }

  .lt-profile .lt-bio {
    margin-top: 0;
  }
}

/* ==========================================
   ACCESSIBILITY
========================================== */

@media (prefers-reduced-motion:reduce) {

  html {
    scroll-behavior: auto;
  }

  .lt-profile *,
  .lt-profile *::before,
  .lt-profile *::after,
  .lt-loader *,
  .lt-overlay,
  .lt-sheet,
  .lt-sheet * {
    animation: none !important;
    transition: none !important;
  }

  .lt-magic-words > span {
    opacity: 0;
  }

  .lt-magic-words > span:last-child {
    opacity: 1;
  }
}

`;

}

/* ==========================================
   OLD LINKITIN FOOTER
========================================== */

.lt-foot {
  display: flex;

  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 5px;

  margin-top: 27px;

  padding: 10px 0 6px;
}

.lt-foot strong {
  font:
    800 22px/1.15
    "Plus Jakarta Sans",system-ui,sans-serif;

  letter-spacing: -.065em;

  color: #242321;
}

.lt-foot strong span {
  color: #a6a39b;
}

.lt-foot small {
  font-size: 11px;
  font-weight: 600;

  color: #8a867f;

  letter-spacing: -.01em;
}

/* ==========================================
   REVEAL ANIMATIONS
========================================== */

.lt-profile:not(.ready) :is(
  .lt-orb,
  .lt-orb i,
  .lt-orbit,
  .lt-magic-words > span,
  .lt-badge-icon i
),
.lt-profile:not(.ready) .lt-pill::after {
  animation-play-state: paused;
}

.ready .rise {
  animation:
    lt-rise
    .8s
    var(--lt-ease)
    var(--delay,0ms)
    backwards;
}

@keyframes lt-rise {
  from {
    opacity: 0;
    translate: 0 17px;
    scale: .975;
  }

  to {
    opacity: 1;
    translate: 0 0;
    scale: 1;
  }
}

@keyframes lt-pop {
  from {
    opacity: 0;
    transform: translateY(8px) scale(.87);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

/* ==========================================
   SHARE MODAL
========================================== */

.lt-overlay {
  position: fixed;
  inset: 0;

  z-index: 9999;

  display: flex;
  justify-content: center;
  align-items: flex-end;

  background: #201c185e;

  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);

  animation: lt-fade .23s both;
}

.lt-sheet {
  width: min(100%,480px);

  max-height: 92vh;
  max-height: 92svh;

  overflow-y: auto;
  overscroll-behavior: contain;

  padding:
    12px
    20px
    max(23px,env(safe-area-inset-bottom));

  border-radius: 28px 28px 0 0;

  background: #fff;
  color: #1b1917;

  box-shadow:
    0 -12px 60px #1c19132b;

  animation:
    lt-sheet .5s var(--lt-ease) both;
}

.lt-handle {
  width: 34px;
  height: 4px;

  background: #d9d7d2;
  border-radius: 10px;

  margin: 0 auto 14px;
}

.lt-share-head {
  display: flex;
  justify-content: space-between;
  align-items: center;

  gap: 12px;
}

.lt-share-head h2 {
  margin: 0;

  font:
    700 27px/1.1
    "Plus Jakarta Sans",sans-serif;

  letter-spacing: -.04em;
}

.lt-close {
  width: 43px;
  height: 43px;

  flex: none;

  display: grid;
  place-items: center;

  border: 0;
  border-radius: 50%;

  background: #f2f1ef;
  color: #1d1b19;
}

/* SHARE / QR SLIDING SWITCH */

.lt-tabs {
  position: relative;

  display: grid;

  grid-template-columns: 1fr 1fr;

  gap: 4px;

  margin-top: 16px;
  padding: 4px;

  border-radius: 14px;
  background: #f2f1ef;
}

.lt-tab-indicator {
  position: absolute;

  top: 4px;
  bottom: 4px;
  left: 4px;

  width: calc(50% - 6px);

  background: #fff;

  border-radius: 11px;

  box-shadow: 0 2px 8px #00000010;

  transition: transform .45s var(--lt-ease);
}

.lt-tab-indicator.right {
  transform: translateX(calc(100% + 4px));
}

.lt-tabs button {
  position: relative;
  z-index: 1;

  display: flex;
  justify-content: center;
  align-items: center;

  gap: 7px;
  min-height: 42px;

  background: none;
  border: 0;

  border-radius: 11px;

  color: #6c6760;

  font-size: 13px;
  font-weight: 700;
}

.lt-tabs button[aria-pressed=true] {
  color: #171513;
}

.lt-tabs svg {
  width: 17px;
  height: 17px;
}

/* SHARE PROFILE PREVIEW */

.lt-share-person {
  display: flex;
  align-items: center;

  gap: 12px;

  padding: 11px;
  margin-top: 13px;

  border: 1px solid #ebe8e3;
  border-radius: 16px;

  background:
    linear-gradient(135deg,#faf9f7,#f5f3ef);
}

.lt-mini-photo {
  position: relative;

  display: grid;
  place-items: center;

  flex: none;

  width: 48px;
  height: 48px;

  overflow: hidden;

  border-radius: 13px;

  background: #eae4db;
  color: #776650;

  font: 700 22px "Plus Jakarta Sans",sans-serif;
}

.lt-mini-photo img {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  object-fit: cover;
}

.lt-share-person > div:last-child {
  min-width: 0;
}

.lt-share-person strong,
.lt-share-person small {
  display: block;
  overflow-wrap: anywhere;
}

.lt-share-person small {
  font-size: 11px;
  color: #77736d;
}

/* COPY LINK */

.lt-copy-row {
  display: flex;

  gap: 8px;
  margin-top: 10px;
}

.lt-copy,
.lt-native {
  position: relative;
  isolation: isolate;
  overflow: hidden;

  display: flex;
  justify-content: center;
  align-items: center;

  gap: 9px;

  min-height: 47px;

  border: 0;
  border-radius: 14px;

  background: #22201d;
  color: #fff;

  font-size: 13px;
  font-weight: 700;
}

.lt-copy {
  flex: 1;
}

.lt-copy::after {
  background:
    linear-gradient(
      110deg,
      transparent 15%,
      #ffffff26 48%,
      transparent 80%
    );
}

.lt-copy.copied {
  background: #3e5041;
}

.lt-copy.copied svg {
  animation: lt-pop .4s var(--lt-ease);
}

.lt-native {
  width: 47px;
  flex: none;

  border: 1px solid #ebe8e3;

  background: #f4f2ef;
  color: #22201d;
}

/* SOCIAL SHARE GRID */

.lt-share-grid {
  display: grid;

  grid-template-columns:
    repeat(4,minmax(0,1fr));

  gap: 18px 6px;

  margin-top: 21px;
}

.lt-share-grid > a,
.lt-share-grid > button {
  display: flex;
  flex-direction: column;
  align-items: center;

  gap: 6px;

  min-width: 0;

  padding: 0;
  border: 0;

  background: none;
  color: #625f59;

  font-size: 10px;
  font-weight: 700;

  text-align: center;
  overflow-wrap: anywhere;
}

.lt-app-icon {
  position: relative;

  display: grid;
  place-items: center;

  width: 46px;
  height: 46px;

  border-radius: 16px;
  border: 1px solid #e9e6e1;

  background:
    linear-gradient(145deg,#fff,#f3f1ed);

  color: var(--brand);

  font-size: 20px;

  box-shadow:
    0 3px 7px #2d21140a;

  transition:
    transform .4s var(--lt-ease),
    background .3s;
}

.lt-app-check {
  position: absolute;

  right: -3px;
  top: -3px;

  display: grid;
  place-items: center;

  width: 16px;
  height: 16px;

  border-radius: 50%;

  background: #375641;
  color: #fff;

  font-size: 10px;

  animation:
    lt-pop .4s var(--lt-ease);
}

/* ==========================================
   QR ONLY
========================================== */

.lt-qr {
  display: grid;
  place-items: center;

  padding: 24px 0 12px;

  animation:
    lt-rise .5s var(--lt-ease) both;
}

.lt-qr-art {
  display: grid;
  place-items: center;

  max-width: 100%;

  padding: 15px;

  border-radius: 20px;

  background: #fff;

  overflow: hidden;

  border: 1px solid #ebe8e3;
}

.lt-qr-art :is(svg,canvas,img) {
  max-width: 100%;
  height: auto;
}

.lt-qr-art :is(
  button,
  p,
  small,
  h1,
  h2,
  h3
) {
  display: none !important;
}

.lt-manual {
  width: 100%;

  margin-top: 10px;
  padding: 12px;

  border: 1px solid #ddd8d0;
  border-radius: 12px;

  font-size: 12px;
}

/* MODAL ANIMATIONS */

.modal-in {
  animation:
    lt-rise
    .58s
    var(--lt-ease)
    var(--delay,0ms)
    backwards;
}

.lt-overlay.closing {
  animation: lt-fadeout .19s both;
}

.lt-overlay.closing .lt-sheet {
  animation: lt-sheetout .19s both;
}

@keyframes lt-fade {
  from {opacity:0}
  to {opacity:1}
}

@keyframes lt-fadeout {
  to {opacity:0}
}

@keyframes lt-sheet {
  from {
    opacity: 0;
    transform: translateY(48px) scale(.98);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes lt-sheetout {
  to {
    opacity: 0;
    transform: translateY(32px) scale(.985);
  }
}

/* ==========================================
   ADVANCED HOVER EFFECTS
========================================== */

@media (hover:hover) {

  .lt-social:hover {
    transform: translateY(-4px);

    box-shadow:
      0 9px 15px #201b1410;
  }

  .lt-social:hover i {
    color: var(--brand);

    transform:
      scale(1.15)
      rotate(-7deg);
  }

  .lt-social:hover::after,
  .lt-link:hover::after,
  .lt-copy:hover::after {
    transform: translateX(125%);
  }

  .lt-pill:hover {
    box-shadow:
      0 6px 13px #30261a12;
  }

  button.lt-pill:hover {
    transform: translateY(-2px);
  }

  .lt-link:hover,
  .lt-magic:hover {
    transform: translateY(-3px);

    box-shadow:
      0 10px 25px #22190f13;
  }

  .lt-link:hover .lt-link-icon {
    transform:
      scale(1.08)
      rotate(-5deg);
  }

  .lt-link:hover strong {
    transform: translateY(-1px);
  }

  .lt-share:hover {
    transform: translateY(-3px);

    background: #fff;
  }

  .lt-close:hover {
    transform: rotate(9deg);
  }

  .lt-share-grid > a:hover .lt-app-icon,
  .lt-share-grid > button:hover .lt-app-icon {
    transform:
      translateY(-4px)
      scale(1.06);

    background: #ece9e3;
  }

  .lt-foot:hover {
    transform: translateY(-2px);
  }
}

/* ==========================================
   SMALL MOBILE
========================================== */

@media (max-width:370px) {

  .lt-content,
  .lt-name-area {
    padding-inline: 14px;
  }

  .lt-profile h1 {
    font-size: 34px;
  }

  .lt-profile h1.long {
    font-size: 28px;
  }

  .lt-socials {
    gap: 7px;
  }

  .lt-social {
    width: 44px;
    height: 44px;
  }

  .lt-pill {
    font-size: 10px;
    padding-right: 8px;
  }

  .lt-sheet {
    padding-inline: 15px;
  }

  .lt-share-grid {
    gap: 15px 4px;
  }
}

/* ==========================================
   TABLET
========================================== */

@media (min-width:581px) {

  .lt-profile {
    width: min(92vw,540px);

    min-height: 0;

    margin: 4vh auto;

    border-radius: 28px;

    overflow: hidden;

    box-shadow:
      0 18px 65px #271e100b;
  }

  .lt-overlay {
    align-items: center;

    padding: 20px;
  }

  .lt-sheet {
    border-radius: 25px;

    padding-top: 22px;
  }

  .lt-handle {
    display: none;
  }
}

/* ==========================================
   DESKTOP RESPONSIVE
========================================== */

@media (min-width:960px) {

  .lt-profile {
    display: grid;

    grid-template-columns:
      minmax(0,44%)
      minmax(0,56%);

    align-items: center;

    width: min(92vw,1010px);
    max-width: none;

    margin: 5vh auto;
  }

  .lt-identity {
    align-self: start;

    display: flex;

    flex-direction: column;
    justify-content: flex-start;

    padding-bottom: 32px;

    border-right: 1px solid #f3f1ee;
  }

  .lt-photo {
    height: clamp(410px,42vw,520px);
  }

  .lt-photo.no-photo {
    min-height: 280px;
  }

  .lt-profile h1 {
    font-size: clamp(40px,4.5vw,53px);
  }

  .lt-profile h1.long {
    font-size: 36px;
  }

  .lt-content {
    padding:
      42px
      clamp(28px,4vw,46px);
  }

  .lt-profile .lt-bio {
    margin-top: 0;
  }
}

/* ==========================================
   REDUCED MOTION ACCESSIBILITY
========================================== */

@media (prefers-reduced-motion:reduce) {

  html {
    scroll-behavior: auto;
  }

  .lt-profile *,
  .lt-profile *::before,
  .lt-profile *::after,
  .lt-loader *,
  .lt-overlay,
  .lt-sheet,
  .lt-sheet * {
    animation: none !important;
    transition: none !important;
  }

  .lt-magic-words > span {
    opacity: 0;
  }

  .lt-magic-words > span:last-child {
    opacity: 1;
  }
}

`;
