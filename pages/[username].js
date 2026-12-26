
import { publicUser } from "../lib/publicUser";
import Head from "next/head";
import { useEffect, useState } from "react";
import clientPromise from "../lib/mongodb";
import ItinScoreBadge from "../components/ItinScoreBadge";
import {
  PLAT,
  socialUrl,
  roleInfo,
  moods,
  visibleLink,
} from "../lib/design";
import QR from "../components/QR";

/* =========================================================
   LINKITIN — PUBLIC PROFILE
   ========================================================= */

function linkIcon(title = "") {
  if (/shop|store|buy/i.test(title))
    return "fas fa-bag-shopping";

  if (/portfolio|work/i.test(title))
    return "fas fa-briefcase";

  if (/video|watch/i.test(title))
    return "fas fa-play";

  if (/contact|book/i.test(title))
    return "fas fa-envelope";

  return "fas fa-link";
}

const safeUrl = (u = "") =>
  /^(https?:|mailto:|tel:)/i.test(u) ? u : "#";

function calcAge(dob) {
  if (!dob) return null;

  const t = new Date();
  const b = new Date(dob + "T00:00:00");

  let a = t.getFullYear() - b.getFullYear();

  if (
    t.getMonth() < b.getMonth() ||
    (
      t.getMonth() === b.getMonth() &&
      t.getDate() < b.getDate()
    )
  ) {
    a--;
  }

  return a > 0 ? a : null;
}

const track = (username, event) =>
  fetch("/api/track", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username,
      event,
    }),
  }).catch(() => {});

const delay = (n) => ({
  animationDelay: `${Math.min(n, 8) * 65}ms`,
});

/* =========================================================
   DESIGN SYSTEM
   ========================================================= */

const CSS = `

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  background: #f1f3f5;
  color: #17181a;
  font: 400 16px/1.5 "DM Sans", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

button,
a,
input {
  -webkit-tap-highlight-color: transparent;
}

button,
input {
  font-family: inherit;
}

::selection {
  background: #17181a;
  color: #fff;
}

/* =========================================================
   PROFILE CONTAINER
   ========================================================= */

.profile {
  --tone: color-mix(in srgb, var(--b) 32%, white);
  --ease: cubic-bezier(.22, 1, .36, 1);
  --surface: #f5f6f7;
  --text: #111214;
  --muted: #72747a;
  --border: #eceef0;

  position: relative;
  isolation: isolate;
  background: #fff;
  min-height: 100svh;
  max-width: 580px;
  margin: auto;
  text-align: center;
  overflow-wrap: anywhere;
}

.profile :is(h1, p) {
  margin: 0;
}

.profile a {
  color: inherit;
  text-decoration: none;
}

.profile button {
  font: inherit;
  color: inherit;
  cursor: pointer;
  border: 0;
}

.profile :is(button, a) {
  touch-action: manipulation;

  transition:
    transform .35s var(--ease),
    background-color .3s ease,
    box-shadow .35s var(--ease),
    border-color .3s ease,
    color .3s ease,
    opacity .3s ease;
}

.profile :focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}

/* =========================================================
   PORTRAIT
   ========================================================= */

.identity {
  position: relative;
  min-width: 0;
}

.photo {
  position: relative;
  height: clamp(300px, min(108vw, 55svh), 480px);
  overflow: hidden;
  display: grid;
  place-items: center;
  background: var(--tone);
  color: var(--ink);
  font-family: "Space Grotesk", sans-serif;
  font-weight: 700;
  font-size: 100px;
}

.photo.noPhoto {
  height: 260px;
}

.photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 28%;
  animation: portraitIn 1.25s var(--ease) both;
}

.photo:before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;

  background: linear-gradient(
    180deg,
    rgba(0,0,0,.10),
    transparent 25%
  );
}

.photo:after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;

  background: linear-gradient(
    to bottom,
    transparent 38%,
    rgba(255,255,255,.04) 50%,
    rgba(255,255,255,.25) 66%,
    rgba(255,255,255,.72) 83%,
    rgba(255,255,255,.97) 96%,
    #fff 100%
  );
}

/* =========================================================
   SHARE BUTTON
   ========================================================= */

.profile .share,
.profile .x {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  font-size: 17px;
}

.profile .share {
  position: absolute;
  top: max(18px, env(safe-area-inset-top));
  right: 18px;
  z-index: 3;

  background: rgba(255,255,255,.78);

  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);

  border: 1px solid rgba(255,255,255,.7);
  box-shadow: 0 4px 24px rgba(0,0,0,.06);

  color: #17181a;
  animation: enter .8s .2s var(--ease) backwards;
}

.share svg {
  width: 20px;
  height: 20px;
}

/* =========================================================
   DISPLAY NAME
   ========================================================= */

.profile h1 {
  position: relative;
  z-index: 2;

  font-family:
    "Space Grotesk",
    "DM Sans",
    sans-serif;

  font-size: clamp(2.8rem, 11.5vw, 4.1rem);
  font-weight: 700;
  line-height: .99;
  letter-spacing: -.075em;

  margin: -62px 20px 0;
  color: #111214;

  text-wrap: balance;
  overflow-wrap: anywhere;
  font-optical-sizing: auto;
}

.profile h1.long {
  font-size: clamp(2.1rem, 8.7vw, 3.3rem);
  line-height: 1.04;
  letter-spacing: -.065em;
}

.profile .hello {
  color: var(--ink);
  font-size: 14px;
  font-weight: 500;
  margin-top: 13px;
  animation: enter .75s .15s var(--ease) backwards;
}

/* =========================================================
   PROFILE METADATA
   ========================================================= */

.pills,
.socials {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
}

.pills {
  gap: 7px;
  padding: 0 18px;
  margin-top: 19px;
  animation: enter .8s .2s var(--ease) backwards;
}

.profile .pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  border-radius: 8px;
  background: #f3f4f5;
  color: #4b4d52;

  padding: 8px 11px;

  font-size: 12px;
  font-weight: 600;
  line-height: 1.35;
  max-width: 100%;
}

.pill i {
  font-size: 11px;
}

.profile .role {
  background: var(--tone);
  color: var(--ink);
}

/* =========================================================
   MAIN CONTENT
   ========================================================= */

.content {
  padding:
    0
    clamp(18px, 5vw, 36px)
    max(32px, env(safe-area-inset-bottom));

  min-width: 0;
}

.profile .bio {
  margin: 23px auto 0;
  max-width: 40ch;

  white-space: pre-line;
  color: #64666c;

  font-size: clamp(.98rem, .92rem + .4vw, 1.12rem);
  line-height: 1.7;
  font-weight: 400;

  text-wrap: pretty;
  letter-spacing: -.015em;
}

/* =========================================================
   SOCIAL MEDIA
   ========================================================= */

.socials {
  gap: 9px;
  margin: 24px auto 0;
}

.soc,
.ic,
.play {
  display: grid;
  place-items: center;

  width: 48px;
  height: 48px;

  flex: none;
  font-size: 20px;

  background: #f4f5f6;
  border-radius: 12px;
}

.profile .soc {
  border: 1px solid #eceef0;
  color: #242529;
}

.soc i {
  transition: transform .35s var(--ease);
}

.socials:empty,
.links:empty {
  display: none;
}

/* =========================================================
   LINK CARDS
   ========================================================= */

.links {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
  margin-top: 30px;
}

.profile .link {
  position: relative;

  display: flex;
  align-items: center;
  gap: 15px;

  width: 100%;
  min-height: 76px;

  text-align: left;
  background: #f5f6f7;

  border: 1px solid #eceef0;
  border-radius: 15px;

  padding: 13px 18px 13px 13px;

  font-size: clamp(1rem, .96rem + .3vw, 1.13rem);
  font-weight: 650;
  letter-spacing: -.025em;

  overflow: hidden;
}

.ic {
  width: 47px;
  height: 47px;
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
  font-size: 18px;

  transition: transform .4s var(--ease);
}

.ic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.links .link:first-child {
  background: var(--tone);
  border-color: transparent;
}

.links .link:first-child .ic {
  color: var(--ink);
}

.grow {
  min-width: 0;
  flex: 1;
}

.grow small,
.grow em {
  display: block;
  font-size: 12px;
  font-weight: 450;
  color: #6d7077;
  letter-spacing: 0;
}

.grow em {
  font-style: normal;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: .16em;
  margin-bottom: 4px;
}

/* =========================================================
   SPOTIFY MUSIC
   ========================================================= */

.song {
  margin-top: 12px;
}

.song .link {
  background: #f5f6f7;
}

.song .ic {
  background: #e9f6ed;
  color: #168c46;
}

.play {
  width: 36px;
  height: 36px;
  font-size: 12px;

  background: #fff;
  border-radius: 10px;

  transition:
    transform .4s var(--ease),
    background .3s ease,
    color .3s ease;
}

.song .link[aria-expanded="true"] .play {
  background: #17181a;
  color: #fff;
}

.song .link[aria-expanded="true"] {
  background: #eef0f2;
}

.song iframe {
  display: block;
  width: 100%;
  border: 0;
  border-radius: 13px;
  margin-top: 12px;
}

.music-player {
  overflow: hidden;
  animation: playerIn .65s var(--ease) both;
  transform-origin: top center;
}

/* =========================================================
   FOOTER
   ========================================================= */

.profile .foot {
  display: inline-block;

  margin-top: 24px;
  padding: 12px 0;

  color: #83868c;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -.01em;
}

.footer-brand {
  font-weight: 700;
  color: #222326;
}

/* =========================================================
   SHARE OVERLAY
   ========================================================= */

.back {
  position: fixed;
  inset: 0;
  z-index: 100;

  display: flex;
  align-items: end;
  justify-content: center;

  background: rgba(18,20,24,.32);

  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);

  animation: fade .3s ease both;
}

.sheet {
  width: min(100%, 490px);
  max-height: 88svh;

  overflow: auto;
  overscroll-behavior: contain;

  background: #fff;
  border-radius: 22px 22px 0 0;

  padding:
    13px
    20px
    max(28px, env(safe-area-inset-bottom));

  box-shadow: 0 -12px 80px rgba(0,0,0,.09);

  animation: sheetIn .55s var(--ease) both;
}

.handle {
  width: 32px;
  height: 4px;
  background: #d9dadd;
  border-radius: 4px;
  margin: 0 auto 17px;
}

.head {
  display: flex;
  align-items: center;
  text-align: left;
  gap: 15px;

  padding: 8px 0 18px;
  border-bottom: 1px solid #eff0f2;
}

.head b {
  font-family: "Space Grotesk", sans-serif;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -.055em;
}

.head small {
  font-size: 12px;
  margin-top: 4px;
  color: #85878d;

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile .x {
  background: #f3f4f5;
  font-size: 25px;
  font-weight: 400;
  flex: none;
}

/* =========================================================
   SHARE OPTIONS
   ========================================================= */

.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px 8px;
  margin-top: 24px;
}

.profile .grid > * {
  display: grid;
  place-items: center;

  width: 100%;
  min-width: 0;

  font-size: 11px;
  font-weight: 500;

  background: transparent;
  gap: 8px;
  padding: 0;
}

.grid i {
  display: grid;
  place-items: center;

  width: 50px;
  height: 50px;

  border-radius: 13px;
  background: #f3f4f6;
  font-size: 21px;

  transition:
    transform .35s var(--ease),
    background .25s ease;
}

.sheet input {
  width: 100%;
  font: inherit;
  padding: 13px;

  margin-top: 16px;

  border-radius: 10px;
  border: 1px solid #e5e6e9;
  background: #f7f8f9;
}

.qr-area {
  margin-top: 24px;
  padding: 20px;
  background: #f6f7f8;
  border-radius: 14px;
  animation: enter .5s var(--ease) both;
}

/* =========================================================
   EMPTY PROFILE
   ========================================================= */

.not-found {
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  background: #fff;
}

.not-found h1 {
  font-family: "Space Grotesk", sans-serif;
  font-size: clamp(2rem, 8vw, 4rem);
  letter-spacing: -.065em;
  line-height: 1;
  margin: 0;
}

.not-found p {
  color: #777;
  margin: 18px 0 24px;
}

.not-found a {
  background: #111;
  color: #fff;
  text-decoration: none;
  padding: 14px 24px;
  border-radius: 10px;
  font-weight: 600;
}

/* =========================================================
   ANIMATIONS
   ========================================================= */

.up {
  animation: enter .85s var(--ease) backwards;
}

@keyframes portraitIn {
  from {
    transform: scale(1.07);
    opacity: .4;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes enter {
  from {
    opacity: 0;
    translate: 0 20px;
  }

  to {
    opacity: 1;
    translate: 0 0;
  }
}

@keyframes fade {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes sheetIn {
  from {
    opacity: 0;
    transform: translateY(70px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes playerIn {
  from {
    opacity: 0;
    transform: translateY(-8px) scale(.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes desktopSheetIn {
  from {
    opacity: 0;
    transform: translateY(15px) scale(.96);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* =========================================================
   HOVER INTERACTIONS
   ========================================================= */

@media (hover: hover) {

  .profile .soc:hover {
    background: var(--tone);
    border-color: transparent;
    transform: translateY(-3px);
  }

  .profile .soc:hover i {
    transform: scale(1.08);
  }

  .profile .share:hover {
    background: #fff;
    transform: translateY(-2px);
    box-shadow: 0 8px 30px rgba(0,0,0,.09);
  }

  .profile .link:hover {
    transform: translateY(-3px);
    border-color: #dfe1e5;
    box-shadow: 0 10px 24px rgba(20,24,32,.045);
  }

  .profile .link:hover .ic {
    transform: scale(1.05);
  }

  .profile .grid > *:hover i {
    transform: translateY(-3px);
    background: var(--tone);
  }

  .profile .x:hover {
    background: #e9ebee;
  }

  .profile .foot:hover {
    color: #17181a;
  }

  .profile button.pill:hover {
    background: #e9ebee;
  }
}

.profile :is(
  .soc,
  .link,
  .share,
  .grid > *,
  button.pill,
  .x
):active {
  transform: scale(.97);
  transition-duration: .12s;
}

/* =========================================================
   SMALL MOBILE
   ========================================================= */

@media (max-width: 370px) {

  .profile h1 {
    font-size: 2.65rem;
  }

  .profile h1.long {
    font-size: 2rem;
  }

  .soc {
    width: 43px;
    height: 43px;
    font-size: 18px;
  }

  .socials {
    gap: 7px;
  }

  .profile .pill {
    font-size: 11px;
    padding: 6px 8px;
  }

  .pills {
    gap: 5px;
  }

  .content {
    padding-left: 15px;
    padding-right: 15px;
  }

  .grid i {
    width: 44px;
    height: 44px;
  }
}

/* =========================================================
   TABLET
   ========================================================= */

@media (min-width: 581px) {

  .profile {
    margin: 4vh auto;
    min-height: auto;
    border-radius: 24px;
    overflow: hidden;

    border: 1px solid rgba(0,0,0,.035);
    box-shadow: 0 20px 80px rgba(25,35,45,.045);
  }

  .back {
    align-items: center;
    padding: 24px;
  }

  .sheet {
    border-radius: 20px;
    padding: 25px;
    animation: desktopSheetIn .45s var(--ease) both;
  }

  .handle {
    display: none;
  }
}

/* =========================================================
   DESKTOP
   ========================================================= */

@media (min-width: 960px) {

  body {
    display: grid;
    align-items: center;
    min-height: 100svh;
  }

  .profile {
    width: min(92vw, 1080px);
    max-width: none;

    display: grid;
    grid-template-columns: 48% 52%;
    align-items: center;
  }

  .identity {
    align-self: stretch;
    display: flex;
    flex-direction: column;
    padding-bottom: 42px;
  }

  .photo {
    flex: 1;
    min-height: 470px;
    max-height: 680px;
    border-radius: 0 18px 0 0;
  }

  .profile h1 {
    font-size: clamp(3rem, 4.6vw, 4.1rem);
  }

  .profile h1.long {
    font-size: clamp(2.3rem, 3.7vw, 3.3rem);
  }

  .content {
    padding: 48px clamp(32px, 4vw, 58px);
  }

  .profile .bio {
    margin-top: 0;
    font-size: 1.16rem;
  }

  .profile .foot {
    margin-bottom: -12px;
  }
}

/* =========================================================
   ACCESSIBILITY
   ========================================================= */

@media (prefers-reduced-motion: reduce) {

  html {
    scroll-behavior: auto;
  }

  .profile *,
  .profile *:before,
  .profile *:after {
    animation: none !important;
    transition: none !important;
  }
}

`;

/* =========================================================
   PROFILE COMPONENT
   ========================================================= */

export default function ProfilePage({ user, pageUrl }) {
  const [broken, setBroken] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [birthday, setBirthday] = useState(false);
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState(false);
  const [clock, setClock] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [manual, setManual] = useState(false);

  /* -------------------------------------------------------
     PROFILE ANALYTICS
     ------------------------------------------------------- */

  useEffect(() => {
    if (user?.username) {
      track(user.username, "view");
    }
  }, [user?.username]);

  useEffect(() => {
    setBroken(false);
    setPlaying(false);
    setBirthday(false);
    setShare(false);
    setShowQR(false);
    setCopied(false);
    setManual(false);
  }, [user?.username]);

  /* -------------------------------------------------------
     PROFILE DATA
     ------------------------------------------------------- */

  const name = user?.name || "Profile not found";

  const title = user
    ? `${user.name} (@${user.username}) | Linkitin`
    : "Not Found | Linkitin";

  const bio = user?.aboutme || user?.bio || "";

  const desc =
    bio.slice(0, 150) || `${name} on Linkitin`;

  const [, role, badgeIcon] = roleInfo(
    user?.interests?.role
  );

  const age = clock && calcAge(user?.dob);

  const [a, b, ink] =
    moods[user?.mood] || [
      "#e9effa",
      "#a8ccff",
      "#174987",
    ];

  /* -------------------------------------------------------
     TIME AND DEVICE DETECTION
     ------------------------------------------------------- */

  useEffect(() => {
    const size = window.matchMedia("(max-width:767px)");

    const update = () => {
      setClock({
        date: new Date(),
        small: size.matches,
      });
    };

    update();

    size.addEventListener("change", update);

    document.addEventListener(
      "visibilitychange",
      update
    );

    const timer = setInterval(update, 15000);

    return () => {
      clearInterval(timer);

      size.removeEventListener("change", update);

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

  /* -------------------------------------------------------
     SOCIAL PROFILES
     ------------------------------------------------------- */

  const socials = Object.entries(
    user?.socialProfiles || {}
  ).filter(
    ([k, v]) =>
      PLAT[k] &&
      typeof v === "string" &&
      v.trim()
  );

  /* -------------------------------------------------------
     COPY PROFILE LINK
     ------------------------------------------------------- */

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);

      setCopied(true);
      setManual(false);
    } catch {
      setManual(true);
    }
  };

  useEffect(() => {
    if (!copied) return;

    const timer = setTimeout(() => {
      setCopied(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, [copied]);

  /* -------------------------------------------------------
     SHARE DIALOG
     ------------------------------------------------------- */

  const closeShare = () => {
    setShare(false);
    setShowQR(false);
    setManual(false);
    setCopied(false);
  };

  useEffect(() => {
    if (!share) return;

    const previousOverflow =
      document.body.style.overflow;

    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";

    const key = (e) => {
      if (e.key === "Escape") {
        closeShare();
      }

      if (e.key === "Tab") {
        const dialog = document.querySelector(
          ".sheet"
        );

        const elements = dialog?.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]'
        );

        if (!elements?.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (
          e.shiftKey &&
          document.activeElement === first
        ) {
          e.preventDefault();
          last.focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === last
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", key);

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener("keydown", key);

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [share]);

  const u = encodeURIComponent(pageUrl || "");

  const shares = [
    [
      "WhatsApp",
      "fab fa-whatsapp",
      `https://wa.me/?text=${u}`,
      "#25D366",
    ],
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
      "#111111",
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
    [
      "Email",
      "fas fa-envelope",
      `mailto:?body=${u}`,
      "#EA4335",
    ],
    [
      "SMS",
      "fas fa-comment-sms",
      `sms:?body=${u}`,
      "#1DB954",
    ],
  ];

  /* -------------------------------------------------------
     STRUCTURED SEO DATA
     ------------------------------------------------------- */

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
            socialUrl(
              k,
              user.socialProfiles[k]
            ) !== "#"
        )
        .map(([k, v]) => socialUrl(k, v)),
    },
  };

  /* =======================================================
     PAGE RENDER
     ======================================================= */

  return (
    <>
      <Head>
        <title>{title}</title>

        <meta
          name="description"
          content={desc}
        />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta
          name="theme-color"
          content="#ffffff"
        />

        <meta
          name="robots"
          content={
            user ? "index, follow" : "noindex"
          }
        />

        <link
          rel="canonical"
          href={pageUrl}
        />

        <link
          rel="icon"
          href="/icon.png"
        />

        {/* Premium typography */}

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
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />

        {/* Open Graph */}

        <meta
          property="og:type"
          content="profile"
        />

        <meta
          property="og:title"
          content={title}
        />

        <meta
          property="og:description"
          content={desc}
        />

        <meta
          property="og:url"
          content={pageUrl}
        />

        {user?.avatar && (
          <meta
            property="og:image"
            content={user.avatar}
          />
        )}

        <meta
          name="twitter:card"
          content="summary_large_image"
        />

        {jsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                jsonLd
              ).replace(/</g, "\\u003c"),
            }}
          />
        )}

        <style
          dangerouslySetInnerHTML={{
            __html: CSS,
          }}
        />
      </Head>

      {!user ? (
        <main className="not-found">
          <h1>Profile not found.</h1>

          <p>
            This username doesn't exist yet.
          </p>

          <a href="/create">
            Create your profile
          </a>
        </main>
      ) : (
        <main
          className="profile"
          style={{
            "--a": a,
            "--b": b,
            "--ink": ink,
          }}
        >
          {/* ===============================================
              PROFILE IDENTITY
              =============================================== */}

          <div className="identity">
            <div
              className={
                "photo" +
                (
                  !user.avatar || broken
                    ? " noPhoto"
                    : ""
                )
              }
            >
              {user.avatar && !broken ? (
                <img
                  src={user.avatar}
                  onError={() => setBroken(true)}
                  alt={name}
                  fetchPriority="high"
                  decoding="async"
                />
              ) : (
                name.charAt(0).toUpperCase()
              )}

              {/* Minimal share icon */}

              <button
                type="button"
                className="share"
                aria-label="Share profile"
                aria-haspopup="dialog"
                aria-expanded={share}
                onClick={() => {
                  setShare(true);
                  track(user.username, "share");
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 15V3" />

                  <path d="m7 8 5-5 5 5" />

                  <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
                </svg>
              </button>
            </div>

            {/* Bold display name */}

            <h1
              className={
                name.length > 16
                  ? "up long"
                  : "up"
              }
              style={delay(1)}
            >
              {name}
            </h1>

            {/* Dynamic greeting */}

            {user.greeting && clock && (
              <p className="hello">
                {hello}
              </p>
            )}

            {/* Profile metadata */}

            <div className="pills">
              {user.location && (
                <span className="pill">
                  <i
                    className="fas fa-location-dot"
                    aria-hidden="true"
                  />

                  {user.location}
                </span>
              )}

              {age && (
                <button
                  type="button"
                  className="pill"
                  aria-label={
                    birthday
                      ? "Show age"
                      : "Show birthday"
                  }
                  onClick={() =>
                    setBirthday(
                      (previous) => !previous
                    )
                  }
                >
                  {birthday ? (
                    new Date(
                      user.dob + "T00:00:00"
                    ).toLocaleDateString(
                      "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }
                    )
                  ) : (
                    <>
                      <i
                        className="fas fa-user"
                        aria-hidden="true"
                      />

                      {age} y/o
                    </>
                  )}
                </button>
              )}

              {role && (
                <span className="pill role">
                  <i
                    className={"fas fa-" + badgeIcon}
                    aria-hidden="true"
                  />

                  <span>{role}</span>
                </span>
              )}

              <ItinScoreBadge
                username={user.username}
              />
            </div>
          </div>

          {/* ===============================================
              MAIN PROFILE CONTENT
              =============================================== */}

          <div className="content">
            {/* Biography */}

            {bio && (
              <p
                className="bio up"
                style={delay(3)}
              >
                {bio}
              </p>
            )}

            {/* Social profiles */}

            <div
              className="socials up"
              style={delay(5)}
            >
              {socials.map(([k, v]) => (
                <a
                  key={k}
                  className="soc"
                  href={socialUrl(k, v)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={PLAT[k][3]}
                  onClick={() =>
                    track(
                      user.username,
                      "link_click"
                    )
                  }
                >
                  <i
                    className={PLAT[k][0]}
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>

            {/* =============================================
                CUSTOM LINKS
                No external arrow icons
                ============================================= */}

            <div className="links">
              {(user.links || [])
                .filter((l) =>
                  visibleLink(
                    l,
                    clock?.date,
                    clock?.small
                  )
                )
                .map((l, i) => (
                  <a
                    key={l.id || i}
                    className="link up"
                    style={delay(
                      4 + Math.min(i, 4)
                    )}
                    href={safeUrl(l.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      track(
                        user.username,
                        "link_click"
                      )
                    }
                  >
                    <span className="ic">
                      {/^(https:|data:)/.test(
                        l.icon || ""
                      ) ? (
                        <img
                          src={l.icon}
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <i
                          aria-hidden="true"
                          className={
                            /^fa[sb] /.test(
                              l.icon || ""
                            ) &&
                            l.icon !== "fas fa-link"
                              ? l.icon
                              : linkIcon(l.title)
                          }
                        />
                      )}
                    </span>

                    <span className="grow">
                      {l.title}
                    </span>
                  </a>
                ))}
            </div>

            {/* =============================================
                SPOTIFY MUSIC PLAYER
                No Open in Spotify button
                ============================================= */}

            {user.favSongTrackId && (
              <div
                className="song up"
                style={delay(6)}
              >
                <button
                  type="button"
                  className="link"
                  aria-expanded={playing}
                  aria-controls={
                    playing
                      ? "spotify-player"
                      : undefined
                  }
                  onClick={() => {
                    if (!playing) {
                      track(
                        user.username,
                        "spotify_play"
                      );
                    }

                    setPlaying(
                      (previous) => !previous
                    );
                  }}
                >
                  <span className="ic">
                    {user.favSongImage ? (
                      <img
                        src={user.favSongImage}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <i
                        className="fab fa-spotify"
                        aria-hidden="true"
                      />
                    )}
                  </span>

                  <span className="grow">
                    <em>ON REPEAT</em>

                    {user.favSong ||
                      "My favourite song"}

                    {user.favArtist && (
                      <small>
                        {user.favArtist}
                      </small>
                    )}
                  </span>

                  <span
                    className="play"
                    aria-hidden="true"
                  >
                    {playing ? (
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m6 15 6-6 6 6" />
                      </svg>
                    ) : (
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M8 5.5v13l11-6.5z" />
                      </svg>
                    )}
                  </span>
                </button>

                {playing && (
                  <div
                    className="music-player"
                    id="spotify-player"
                  >
                    <iframe
                      src={
                        "https://open.spotify.com/embed/track/" +
                        encodeURIComponent(
                          user.favSongTrackId
                        ) +
                        "?utm_source=generator&autoplay=1"
                      }
                      width="100%"
                      height="352"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      title={
                        user.favSong ||
                        "Favourite song"
                      }
                      loading="lazy"
                    />
                  </div>
                )}
              </div>
            )}

            {/* =============================================
                FOOTER
                ============================================= */}

            <a
              href="/"
              className="foot up"
              style={delay(8)}
            >
              Create your own profile — it's free
            </a>
          </div>

          {/* ===============================================
              SHARE DIALOG
              =============================================== */}

          {share && (
            <div
              className="back"
              onClick={closeShare}
            >
              <div
                className="sheet"
                role="dialog"
                aria-modal="true"
                aria-label="Share profile"
                onClick={(e) =>
                  e.stopPropagation()
                }
              >
                <div className="handle" />

                <div className="head">
                  <div className="grow">
                    <b>Share profile</b>

                    <small>{pageUrl}</small>
                  </div>

                  <button
                    type="button"
                    autoFocus
                    className="x"
                    onClick={closeShare}
                    aria-label="Close share dialog"
                  >
                    <svg
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="m6 6 12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>

                {/* Manual copy fallback */}

                {manual && (
                  <input
                    aria-label="Profile link"
                    readOnly
                    value={pageUrl}
                    onFocus={(e) =>
                      e.target.select()
                    }
                    onClick={(e) =>
                      e.target.select()
                    }
                  />
                )}

                {/* Share destinations */}

                <div className="grid">
                  <button
                    type="button"
                    onClick={() =>
                      setShowQR(
                        (previous) => !previous
                      )
                    }
                    aria-expanded={showQR}
                  >
                    <i
                      className="fas fa-qrcode"
                      aria-hidden="true"
                    />

                    QR code
                  </button>

                  <button
                    type="button"
                    onClick={copy}
                    aria-live="polite"
                  >
                    <i
                      className={
                        copied
                          ? "fas fa-check"
                          : "fas fa-copy"
                      }
                      style={{
                        color: "var(--ink)",
                      }}
                      aria-hidden="true"
                    />

                    {copied
                      ? "Copied!"
                      : "Copy link"}
                  </button>

                  {shares.map(
                    ([
                      label,
                      icon,
                      href,
                      color,
                    ]) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <i
                          className={icon}
                          style={{ color }}
                          aria-hidden="true"
                        />

                        {label}
                      </a>
                    )
                  )}
                </div>

                {/* QR code */}

                {showQR && (
                  <div className="qr-area">
                    <QR
                      url={pageUrl}
                      mood={user.mood}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      )}
    </>
  );
}

/* =========================================================
   SERVER-SIDE PROFILE DATA
   ========================================================= */

export async function getServerSideProps({
  params,
}) {
  const username =
    params.username.toLowerCase();

  const pageUrl =
    (
      process.env.NEXT_PUBLIC_BASE_URL ||
      "https://linkitin.site"
    ).replace(/\/$/, "") +
    "/" +
    username;

  const db = (
    await clientPromise
  ).db(process.env.DB_NAME);

  const fields =
    "username name location dob aboutme socialProfiles interests.role favSong favArtist favSongImage favSongTrackId links avatar greeting mood".split(
      " "
    );

  const projection = {
    _id: 0,

    ...Object.fromEntries(
      fields.map((f) => [f, 1])
    ),
  };

  const user = await db
    .collection("users")
    .findOne(
      publicUser(username),
      { projection }
    );

  if (!user) {
    return {
      notFound: true,
    };
  }

  user.interests = {
    role: user.interests?.role || "",
  };

  delete user.bio;

  return {
    props: {
      pageUrl,
      user: JSON.parse(
        JSON.stringify(user)
      ),
    },
  };
}
