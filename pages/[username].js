
import { publicUser } from "../lib/publicUser";
import Head from "next/head";
import { useEffect, useRef, useState } from "react";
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
   UTILITIES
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
  "--delay": `${Math.min(n, 10) * 70}ms`,
});

/* =========================================================
   GLOBAL DESIGN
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
  background: #f2f3f5;
  color: #151517;

  font-family:
    "DM Sans",
    system-ui,
    sans-serif;

  font-size: 16px;
  line-height: 1.5;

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
  font: inherit;
}

a {
  color: inherit;
  text-decoration: none;
}

::selection {
  background: #191919;
  color: #fff;
}

/* =========================================================
   INITIAL LOADING EXPERIENCE
   ========================================================= */

.loading-screen {
  position: fixed;
  inset: 0;
  z-index: 9999;

  display: flex;
  align-items: center;
  justify-content: center;

  background: #fff;

  transition:
    opacity .65s cubic-bezier(.22,1,.36,1),
    visibility .65s,
    transform .65s cubic-bezier(.22,1,.36,1);
}

.loading-screen.finished {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: scale(1.025);
}

.loading-content {
  width: min(220px, 65vw);
  text-align: center;
}

.loading-logo {
  font-family: "Plus Jakarta Sans", sans-serif;
  font-size: 37px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -.085em;

  color: #161616;

  animation: loadingLogo 2s ease-in-out infinite;
}

.loading-logo span {
  color: #999;
}

.loading-track {
  position: relative;

  height: 3px;
  width: 100%;

  margin-top: 24px;
  border-radius: 10px;

  background: #eeeeef;
  overflow: hidden;
}

.loading-progress {
  position: relative;
  height: 100%;

  border-radius: inherit;

  background: linear-gradient(
    90deg,
    #111,
    #777,
    #111
  );

  background-size: 200% 100%;

  transition:
    width .4s cubic-bezier(.22,1,.36,1);

  animation: loadingShimmer 1.5s linear infinite;
}

.loading-caption {
  margin-top: 13px;
  font-size: 10px;
  font-weight: 600;
  color: #929297;
  letter-spacing: .13em;
  text-transform: uppercase;
}

@keyframes loadingLogo {
  0%, 100% {
    opacity: 1;
    transform: translateY(0);
  }

  50% {
    opacity: .65;
    transform: translateY(-3px);
  }
}

@keyframes loadingShimmer {
  to {
    background-position: 200% 0;
  }
}

/* =========================================================
   PROFILE SHELL
   ========================================================= */

.profile {
  --ease: cubic-bezier(.22,1,.36,1);
  --tone: color-mix(in srgb, var(--b) 30%, white);
  --soft-tone: color-mix(in srgb, var(--b) 12%, white);
  --surface: #f5f6f7;

  position: relative;
  isolation: isolate;

  background: #fff;

  min-height: 100svh;
  max-width: 580px;

  margin: auto;
  text-align: center;
  overflow-wrap: anywhere;
}

.profile.pending {
  opacity: 0;
}

.profile.ready {
  animation: profileReveal 1s var(--ease) both;
}

.profile h1,
.profile p {
  margin: 0;
}

.profile button {
  font: inherit;
  color: inherit;
  border: 0;
  cursor: pointer;
}

.profile :is(a, button) {
  touch-action: manipulation;

  transition:
    transform .4s var(--ease),
    background .35s ease,
    color .35s ease,
    box-shadow .4s var(--ease),
    border-color .35s ease;
}

.profile :focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}

@keyframes profileReveal {
  from {
    opacity: 0;
    transform: translateY(15px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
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
  overflow: hidden;

  display: grid;
  place-items: center;

  height: clamp(310px, min(110vw, 55svh), 490px);

  background: var(--tone);
  color: var(--ink);

  font-family: "Plus Jakarta Sans", sans-serif;
  font-weight: 800;
  font-size: 100px;
}

.photo.noPhoto {
  height: 270px;
}

.photo img {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  object-fit: cover;
  object-position: 50% 28%;
}

.ready .photo img {
  animation: portraitReveal 1.6s var(--ease) both;
}

.photo:before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;

  background: linear-gradient(
    180deg,
    rgba(0,0,0,.12),
    transparent 30%
  );
}

.photo:after {
  content: "";

  position: absolute;
  inset: 0;

  pointer-events: none;

  background: linear-gradient(
    180deg,
    transparent 38%,
    rgba(255,255,255,.02) 48%,
    rgba(255,255,255,.15) 60%,
    rgba(255,255,255,.48) 74%,
    rgba(255,255,255,.88) 90%,
    #fff 100%
  );
}

@keyframes portraitReveal {
  from {
    opacity: .5;
    transform: scale(1.08);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* =========================================================
   SHARE BUTTON
   ========================================================= */

.profile .share {
  position: absolute;
  top: max(18px, env(safe-area-inset-top));
  right: 18px;
  z-index: 3;

  width: 47px;
  height: 47px;

  display: grid;
  place-items: center;

  border-radius: 17px;

  color: #161616;
  background: rgba(255,255,255,.76);

  border: 1px solid rgba(255,255,255,.7);

  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);

  box-shadow: 0 5px 30px rgba(0,0,0,.05);
}

.share svg {
  width: 21px;
  height: 21px;
}

/* =========================================================
   NAME AND TYPOGRAPHY
   ========================================================= */

.profile h1 {
  position: relative;
  z-index: 2;

  font-family:
    "Plus Jakarta Sans",
    "DM Sans",
    sans-serif;

  font-weight: 800;

  font-size: clamp(2.75rem, 11.7vw, 4.2rem);
  line-height: 1.04;
  letter-spacing: -.075em;

  margin: -65px 18px 0;

  color: #101012;

  text-wrap: balance;
  overflow-wrap: anywhere;
}

.name-text {
  display: inline-block;

  background: linear-gradient(
    110deg,
    #101012 0%,
    #101012 30%,
    var(--ink) 52%,
    #101012 74%,
    #101012 100%
  );

  background-size: 260% 100%;

  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;

  animation: nameFlow 12s ease-in-out infinite;
}

.profile h1.long {
  font-size: clamp(2.1rem, 8.7vw, 3.4rem);
  letter-spacing: -.065em;
}

.profile .hello {
  margin-top: 13px;

  color: var(--ink);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -.015em;
}

@keyframes nameFlow {
  0%, 100% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }
}

/* =========================================================
   PROFILE DETAILS
   ========================================================= */

.pills,
.socials {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
}

.pills {
  gap: 7px;
  padding: 0 18px;
  margin-top: 18px;
}

.profile .pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  background: #f3f4f5;
  color: #515158;

  padding: 8px 11px;

  border-radius: 11px;

  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;

  max-width: 100%;
}

.pill i {
  font-size: 11px;
}

.profile .role {
  color: var(--ink);
  background: var(--tone);
}

/* =========================================================
   CONTENT
   ========================================================= */

.content {
  min-width: 0;

  padding:
    0
    clamp(17px, 5vw, 36px)
    max(30px, env(safe-area-inset-bottom));
}

.profile .bio {
  margin: 23px auto 0;
  max-width: 40ch;

  color: #64646c;
  font-size: clamp(1rem, .94rem + .3vw, 1.12rem);
  line-height: 1.7;
  font-weight: 400;

  letter-spacing: -.015em;
  white-space: pre-line;
  text-wrap: pretty;
}

/* =========================================================
   SOCIAL ICONS
   ========================================================= */

.socials {
  gap: 9px;
  margin: 23px auto 0;
}

.soc {
  position: relative;

  width: 48px;
  height: 48px;

  display: grid;
  place-items: center;

  flex: none;

  border-radius: 16px;

  background: #f4f5f6;
  color: #242426;

  font-size: 20px;

  border: 1px solid #eceef0;
}

.soc i {
  transition: transform .4s var(--ease);
}

.socials:empty,
.links:empty {
  display: none;
}

/* =========================================================
   MAGIC — ANIMATED OPTICAL ILLUSION CARD
   ========================================================= */

.profile .magic {
  position: relative;
  isolation: isolate;

  display: flex;
  align-items: center;
  justify-content: space-between;

  min-height: 156px;

  margin-top: 25px;
  padding: 23px;

  border-radius: 23px;

  overflow: hidden;

  color: #fff;
  background: #15141b;

  text-align: left;

  box-shadow:
    0 8px 24px rgba(18,17,25,.09),
    inset 0 0 0 1px rgba(255,255,255,.1);
}

.magic-background {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.magic-orbit {
  position: absolute;

  width: 350px;
  height: 350px;

  right: -110px;
  top: -110px;

  border-radius: 50%;

  background: repeating-radial-gradient(
    ellipse at center,
    rgba(255,255,255,.8) 0px,
    rgba(255,255,255,.8) 1px,
    transparent 2px,
    transparent 11px
  );

  opacity: .32;

  animation:
    orbitFlow 9s ease-in-out infinite alternate;
}

.magic-orbit.second {
  width: 310px;
  height: 310px;

  top: auto;
  bottom: -190px;
  left: -100px;
  right: auto;

  opacity: .15;

  animation:
    orbitFlow 13s ease-in-out infinite alternate-reverse;
}

.magic-color {
  position: absolute;

  width: 260px;
  height: 240px;

  top: -65px;
  right: -60px;

  background: conic-gradient(
    from 30deg,
    #8874ff,
    #f1a3db,
    #6ec8ff,
    #af9bff,
    #8874ff
  );

  border-radius: 50%;

  filter: blur(55px);
  opacity: .46;

  animation: colorOrbit 12s linear infinite;
}

.magic-background:after {
  content: "";

  position: absolute;
  inset: 0;

  background: linear-gradient(
    90deg,
    rgba(16,15,23,.96) 0%,
    rgba(16,15,23,.75) 35%,
    rgba(16,15,23,.04) 100%
  );
}

.magic-sheen {
  position: absolute;
  inset: 0;

  z-index: 1;
  pointer-events: none;

  background: linear-gradient(
    110deg,
    transparent 25%,
    rgba(255,255,255,.08) 48%,
    transparent 70%
  );

  transform: translateX(-120%);

  animation: magicSheen 7s ease-in-out infinite;
}

.magic-copy {
  position: relative;
  z-index: 2;

  min-width: 0;
  flex: 1;
}

.magic-label {
  display: flex;
  align-items: center;
  gap: 7px;

  font-size: 9px;
  font-weight: 700;
  letter-spacing: .2em;

  color: #d0c9f3;
  text-transform: uppercase;
}

.magic-status {
  width: 6px;
  height: 6px;

  flex: none;
  border-radius: 50%;

  background: #c4b5ff;

  box-shadow: 0 0 12px #b8a6ff;

  animation: magicPulse 2.5s ease-in-out infinite;
}

.magic-title {
  display: block;

  margin-top: 10px;

  font-family: "Plus Jakarta Sans", sans-serif;

  font-size: clamp(1.55rem, 6.5vw, 2.1rem);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -.06em;

  text-wrap: balance;
}

.magic-title span {
  display: block;
  color: #e5ddff;
}

.magic-description {
  display: block;
  margin-top: 9px;

  font-size: 11px;
  font-weight: 500;

  color: rgba(255,255,255,.62);
}

.magic-symbol {
  position: relative;
  z-index: 2;

  display: grid;
  place-items: center;

  flex: none;

  width: 65px;
  height: 65px;

  margin-left: 12px;

  color: #fff;

  animation: magicFloat 4s ease-in-out infinite;
}

.magic-symbol svg {
  width: 58px;
  height: 58px;

  filter: drop-shadow(
    0 0 15px rgba(209,194,255,.5)
  );
}

@keyframes orbitFlow {
  from {
    transform:
      rotate(-20deg)
      scale(.92)
      skew(-10deg, 8deg);
  }

  to {
    transform:
      rotate(35deg)
      scale(1.2)
      skew(12deg, -8deg);
  }
}

@keyframes colorOrbit {
  from {
    transform: rotate(0deg) translateX(12px);
  }

  to {
    transform: rotate(360deg) translateX(12px);
  }
}

@keyframes magicFloat {
  0%, 100% {
    transform: translateY(0) rotate(-7deg);
  }

  50% {
    transform: translateY(-7px) rotate(7deg);
  }
}

@keyframes magicPulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }

  50% {
    opacity: .55;
    transform: scale(1.3);
  }
}

@keyframes magicSheen {
  0%, 20% {
    transform: translateX(-120%);
  }

  65%, 100% {
    transform: translateX(120%);
  }
}

/* =========================================================
   CUSTOM LINKS
   ========================================================= */

.links {
  display: grid;
  grid-template-columns: minmax(0, 1fr);

  gap: 10px;
  margin-top: 14px;
}

.profile .link {
  position: relative;

  display: flex;
  align-items: center;

  gap: 14px;

  width: 100%;
  min-height: 76px;

  padding: 13px 17px 13px 13px;

  background: #f5f6f7;

  border: 1px solid #eef0f1;
  border-radius: 21px;

  text-align: left;

  font-size: clamp(1rem, .95rem + .3vw, 1.12rem);
  font-weight: 650;
  letter-spacing: -.025em;

  overflow: hidden;
}

.ic {
  display: grid;
  place-items: center;

  width: 47px;
  height: 47px;

  flex: none;

  background: #fff;
  border-radius: 14px;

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
  flex: 1;
  min-width: 0;
}

.grow small {
  display: block;

  font-size: 12px;
  font-weight: 450;

  color: #777780;
  letter-spacing: 0;
}

/* =========================================================
   ALWAYS VISIBLE SPOTIFY PLAYER
   ========================================================= */

.song {
  position: relative;

  margin-top: 14px;
  padding: 14px;

  border-radius: 23px;

  background: #f5f6f7;
  border: 1px solid #eceef0;

  text-align: left;
  overflow: hidden;
}

.song-header {
  display: flex;
  align-items: center;

  gap: 12px;
  padding: 2px 2px 14px;
}

.song-artwork {
  width: 46px;
  height: 46px;

  flex: none;

  display: grid;
  place-items: center;

  border-radius: 12px;

  overflow: hidden;

  background: #e4f4e9;
  color: #168b44;

  font-size: 23px;
}

.song-artwork img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.song-label {
  display: block;

  margin-bottom: 4px;

  font-size: 9px;
  font-weight: 700;
  letter-spacing: .16em;

  color: #777;
}

.song-title {
  display: block;

  font-weight: 700;
  font-size: 14px;

  letter-spacing: -.025em;
}

.song-artist {
  display: block;

  color: #777;
  font-size: 12px;
}

.sound-wave {
  display: flex;
  align-items: center;

  gap: 3px;
  height: 24px;

  padding-right: 4px;
}

.sound-wave span {
  width: 3px;
  height: 15px;

  background: #278f52;
  border-radius: 4px;

  transform-origin: center;

  animation: soundWave 1.2s ease-in-out infinite;
}

.sound-wave span:nth-child(2) {
  animation-delay: -.3s;
}

.sound-wave span:nth-child(3) {
  animation-delay: -.6s;
}

.sound-wave span:nth-child(4) {
  animation-delay: -.9s;
}

@keyframes soundWave {
  0%, 100% {
    transform: scaleY(.4);
  }

  50% {
    transform: scaleY(1.2);
  }
}

.spotify-frame {
  display: block;

  width: 100%;
  height: 152px;

  border: 0;
  border-radius: 14px;

  background: #e9eaec;
}

/* =========================================================
   FOOTER
   ========================================================= */

.profile .foot {
  display: inline-block;

  margin-top: 25px;
  padding: 12px 0;

  font-size: 12px;
  font-weight: 500;

  color: #88888f;
}

.footer-brand {
  color: #262628;
  font-weight: 700;
}

/* =========================================================
   SHARE DIALOG
   ========================================================= */

.back {
  position: fixed;
  inset: 0;
  z-index: 100;

  display: flex;
  align-items: end;
  justify-content: center;

  background: rgba(15,16,20,.35);

  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);

  animation: fadeIn .3s ease both;
}

.sheet {
  width: min(100%, 490px);
  max-height: 88svh;

  overflow: auto;
  overscroll-behavior: contain;

  padding:
    13px
    20px
    max(26px, env(safe-area-inset-bottom));

  background: #fff;
  border-radius: 28px 28px 0 0;

  box-shadow: 0 -12px 80px rgba(0,0,0,.1);

  animation: sheetIn .55s var(--ease) both;
}

.handle {
  width: 33px;
  height: 4px;

  border-radius: 10px;
  background: #dedee2;

  margin: 0 auto 17px;
}

.head {
  display: flex;
  align-items: center;

  gap: 14px;

  text-align: left;

  padding: 8px 0 18px;

  border-bottom: 1px solid #eeeef0;
}

.head b {
  font-family: "Plus Jakarta Sans", sans-serif;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -.055em;
}

.head small {
  margin-top: 5px;

  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.profile .x {
  width: 44px;
  height: 44px;

  display: grid;
  place-items: center;

  flex: none;

  border-radius: 15px;
  background: #f3f4f5;
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));

  gap: 20px 8px;

  margin-top: 24px;
}

.profile .grid > * {
  display: grid;
  place-items: center;

  gap: 8px;

  width: 100%;
  min-width: 0;

  padding: 0;

  background: transparent;

  font-size: 11px;
  font-weight: 500;
}

.grid i {
  display: grid;
  place-items: center;

  width: 50px;
  height: 50px;

  border-radius: 16px;
  background: #f3f4f6;

  font-size: 21px;

  transition:
    transform .35s var(--ease),
    background .25s ease;
}

.sheet input {
  width: 100%;

  padding: 13px;
  margin-top: 16px;

  background: #f6f7f8;

  border: 1px solid #e7e7eb;
  border-radius: 12px;
}

.qr-area {
  margin-top: 24px;
  padding: 20px;

  background: #f6f7f8;
  border-radius: 18px;

  animation: enter .5s var(--ease) both;
}

/* =========================================================
   PAGE ANIMATIONS
   ========================================================= */

.ready .up {
  animation: enter .9s var(--ease) backwards;
  animation-delay: var(--delay, 0ms);
}

@keyframes enter {
  from {
    opacity: 0;
    translate: 0 24px;
  }

  to {
    opacity: 1;
    translate: 0 0;
  }
}

@keyframes fadeIn {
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
    transform: translateY(65px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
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
   HOVER AND TOUCH
   ========================================================= */

@media (hover: hover) {

  .profile .soc:hover {
    background: var(--tone);
    transform: translateY(-4px);
    border-color: transparent;
  }

  .profile .soc:hover i {
    transform: scale(1.1);
  }

  .profile .link:hover {
    transform: translateY(-3px);

    box-shadow:
      0 10px 25px rgba(0,0,0,.045);

    border-color: #dfe1e5;
  }

  .profile .link:hover .ic {
    transform: scale(1.06);
  }

  .profile .magic:hover {
    transform: translateY(-4px);

    box-shadow:
      0 14px 35px rgba(55,38,110,.18);
  }

  .profile .share:hover {
    background: #fff;
    transform: translateY(-2px);
  }

  .profile .grid > *:hover i {
    transform: translateY(-3px);
    background: var(--tone);
  }

  .profile .foot:hover {
    color: #111;
  }
}

.profile :is(
  .soc,
  .link,
  .share,
  .magic,
  .x,
  .grid > *,
  button.pill
):active {
  transform: scale(.97);
  transition-duration: .12s;
}

/* =========================================================
   SMALL MOBILE
   ========================================================= */

@media (max-width: 370px) {

  .profile h1 {
    font-size: 2.55rem;
  }

  .profile h1.long {
    font-size: 2rem;
  }

  .content {
    padding-left: 14px;
    padding-right: 14px;
  }

  .soc {
    width: 44px;
    height: 44px;
    font-size: 18px;
  }

  .socials {
    gap: 7px;
  }

  .profile .pill {
    font-size: 11px;
    padding: 6px 8px;
  }

  .profile .magic {
    min-height: 142px;
    padding: 18px;
  }

  .magic-symbol {
    width: 48px;
    height: 48px;
  }

  .magic-symbol svg {
    width: 45px;
    height: 45px;
  }

  .magic-title {
    font-size: 1.5rem;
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

    border-radius: 30px;
    overflow: hidden;

    border: 1px solid rgba(0,0,0,.035);

    box-shadow:
      0 20px 80px rgba(25,35,45,.05);
  }

  .back {
    align-items: center;
    padding: 24px;
  }

  .sheet {
    border-radius: 25px;
    padding: 25px;

    animation:
      desktopSheetIn .45s var(--ease) both;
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
    width: min(92vw, 1100px);
    max-width: none;

    display: grid;
    grid-template-columns: 47% 53%;

    align-items: center;
  }

  .identity {
    align-self: stretch;

    display: flex;
    flex-direction: column;

    padding-bottom: 40px;
  }

  .photo {
    flex: 1;

    min-height: 470px;
    max-height: 700px;

    border-radius: 0 24px 0 0;
  }

  .profile h1 {
    font-size: clamp(3rem, 4.6vw, 4.2rem);
  }

  .profile h1.long {
    font-size: clamp(2.3rem, 3.7vw, 3.4rem);
  }

  .content {
    padding: 42px clamp(30px, 4vw, 54px);
  }

  .profile .bio {
    margin-top: 0;
    font-size: 1.16rem;
  }

  .profile .magic {
    min-height: 164px;
  }
}

/* =========================================================
   PERFORMANCE AND ACCESSIBILITY
   ========================================================= */

.profile.is-hidden *,
.profile.is-hidden *:before,
.profile.is-hidden *:after {
  animation-play-state: paused !important;
}

@media (prefers-reduced-motion: reduce) {

  html {
    scroll-behavior: auto;
  }

  *,
  *:before,
  *:after {
    animation: none !important;
    transition: none !important;
  }
}

.not-found {
  min-height: 100svh;

  display: grid;
  place-content: center;

  padding: 25px;
  text-align: center;

  background: #fff;
}

.not-found h1 {
  font-family: "Plus Jakarta Sans", sans-serif;
  font-size: clamp(2rem, 7vw, 4rem);
  letter-spacing: -.06em;
}

.not-found p {
  color: #777;
}

.not-found a {
  display: inline-block;
  padding: 14px 20px;

  background: #111;
  color: #fff;

  border-radius: 14px;
}

`;

/* =========================================================
   INITIAL LOADING HOOK
   ========================================================= */

function useProfileLoading(avatar) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    let active = true;
    let finished = false;
    let revealTimer;

    const started = Date.now();

    setReady(false);
    setProgress(8);

    const timer = setInterval(() => {
      if (!active || finished) return;

      setProgress((current) =>
        Math.min(
          94,
          current + Math.max(1, (94 - current) * .08)
        )
      );
    }, 100);

    const pageLoaded = new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        window.addEventListener("load", resolve, {
          once: true,
        });
      }
    });

    const fontsLoaded =
      document.fonts?.ready || Promise.resolve();

    const imageLoaded = new Promise((resolve) => {
      if (!avatar) {
        resolve();
        return;
      }

      const img = new Image();

      img.onload = resolve;
      img.onerror = resolve;
      img.src = avatar;

      if (img.complete) resolve();
    });

    const finish = () => {
      if (!active || finished) return;

      finished = true;
      clearInterval(timer);
      clearTimeout(timeout);

      setProgress(100);

      const remaining = Math.max(
        180,
        650 - (Date.now() - started)
      );

      revealTimer = setTimeout(() => {
        if (active) {
          setReady(true);
        }
      }, remaining);
    };

    // Prevent slow third-party resources
    // from blocking the profile indefinitely.

    const timeout = setTimeout(finish, 4500);

    Promise.allSettled([
      pageLoaded,
      fontsLoaded,
      imageLoaded,
    ]).then(finish);

    return () => {
      active = false;
      clearInterval(timer);
      clearTimeout(timeout);
      clearTimeout(revealTimer);
    };
  }, [avatar]);

  return {
    ready,
    progress,
  };
}

/* =========================================================
   LOADING COMPONENT
   ========================================================= */

function LoadingScreen({ ready, progress }) {
  return (
    <div
      className={
        "loading-screen" +
        (ready ? " finished" : "")
      }
      aria-hidden={ready}
    >
      <div className="loading-content">
        <div className="loading-logo">
          linkitin<span>.</span>
        </div>

        <div
          className="loading-track"
          role="progressbar"
          aria-label="Loading profile"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className="loading-progress"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>

        <div className="loading-caption">
          {progress === 100
            ? "Ready"
            : "Preparing your experience"}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   MAGIC CARD COMPONENT
   ========================================================= */

function MagicCard({ name, username }) {
  const magicUrl =
    "https://linkitin.site/" +
    encodeURIComponent(username) +
    "/magic";

  return (
    <a
      href={magicUrl}
      className="magic up"
      style={delay(6)}
      aria-label={`Explore Magic ${name}`}
    >
      <div
        className="magic-background"
        aria-hidden="true"
      >
        <div className="magic-color" />

        <div className="magic-orbit" />

        <div className="magic-orbit second" />
      </div>

      <div
        className="magic-sheen"
        aria-hidden="true"
      />

      <div className="magic-copy">
        <div className="magic-label">
          <span className="magic-status" />

          Beyond the profile
        </div>

        <strong className="magic-title">
          Magic
          <span>{name}</span>
        </strong>

        <span className="magic-description">
          A little more than meets the eye.
        </span>
      </div>

      <div
        className="magic-symbol"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M40 4C42 25 55 38 76 40C55 42 42 55 40 76C38 55 25 42 4 40C25 38 38 25 40 4Z"
            fill="currentColor"
          />

          <path
            d="M65 4C66 11 70 15 77 16C70 17 66 21 65 28C64 21 60 17 53 16C60 15 64 11 65 4Z"
            fill="currentColor"
            opacity=".65"
          />

          <path
            d="M12 57C13 63 17 67 23 68C17 69 13 73 12 79C11 73 7 69 1 68C7 67 11 63 12 57Z"
            fill="currentColor"
            opacity=".5"
          />
        </svg>
      </div>
    </a>
  );
}

/* =========================================================
   SPOTIFY COMPONENT
   ========================================================= */

function SpotifyPlayer({ user }) {
  if (!user?.favSongTrackId) {
    return null;
  }

  const trackId = encodeURIComponent(
    user.favSongTrackId
  );

  return (
    <section
      className="song up"
      style={delay(8)}
      aria-label="Favourite music"
    >
      <div className="song-header">
        <div className="song-artwork">
          {user.favSongImage ? (
            <img
              src={user.favSongImage}
              alt=""
              decoding="async"
            />
          ) : (
            <i
              className="fab fa-spotify"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="grow">
          <span className="song-label">
            ON REPEAT
          </span>

          <strong className="song-title">
            {user.favSong || "My favourite song"}
          </strong>

          {user.favArtist && (
            <span className="song-artist">
              {user.favArtist}
            </span>
          )}
        </div>

        <div
          className="sound-wave"
          aria-hidden="true"
        >
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>

      <iframe
        className="spotify-frame"
        src={
          `https://open.spotify.com/embed/track/${trackId}` +
          "?utm_source=generator&theme=0"
        }
        width="100%"
        height="152"
        loading="eager"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        title={user.favSong || "Favourite song"}
      />
    </section>
  );
}

/* =========================================================
   MAIN PROFILE COMPONENT
   ========================================================= */

export default function ProfilePage({
  user,
  pageUrl,
}) {
  const [broken, setBroken] = useState(false);
  const [birthday, setBirthday] = useState(false);
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState(false);
  const [clock, setClock] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [manual, setManual] = useState(false);
  const [hidden, setHidden] = useState(false);

  const shareRef = useRef(null);
  const dialogRef = useRef(null);

  const { ready, progress } = useProfileLoading(
    user?.avatar
  );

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

  const [a, b, ink] =
    moods[user?.mood] || [
      "#e9effa",
      "#a8ccff",
      "#174987",
    ];

  const age = clock && calcAge(user?.dob);

  const socials = Object.entries(
    user?.socialProfiles || {}
  ).filter(
    ([k, v]) =>
      PLAT[k] &&
      typeof v === "string" &&
      v.trim()
  );

  /* -------------------------------------------------------
     ANALYTICS
     ------------------------------------------------------- */

  useEffect(() => {
    if (user?.username) {
      track(user.username, "view");
    }
  }, [user?.username]);

  /* -------------------------------------------------------
     RESET ON PROFILE CHANGE
     ------------------------------------------------------- */

  useEffect(() => {
    setBroken(false);
    setBirthday(false);
    setShare(false);
    setShowQR(false);
    setManual(false);
    setCopied(false);
  }, [user?.username]);

  /* -------------------------------------------------------
     DEVICE AND TIME
     ------------------------------------------------------- */

  useEffect(() => {
    const size = window.matchMedia(
      "(max-width:767px)"
    );

    const update = () => {
      setClock({
        date: new Date(),
        small: size.matches,
      });

      setHidden(document.hidden);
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
     COPY LINK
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

    document.body.style.overflow = "hidden";

    const key = (e) => {
      if (e.key === "Escape") {
        closeShare();
      }

      if (e.key === "Tab") {
        const elements =
          dialogRef.current?.querySelectorAll(
            'button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]'
          );

        if (!elements?.length) return;

        const first = elements[0];

        const last =
          elements[elements.length - 1];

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

      shareRef.current?.focus();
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
     STRUCTURED DATA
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
     RENDER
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

        {/* Typography */}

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
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />

        {/* Faster Spotify connection */}

        {user?.favSongTrackId && (
          <link
            rel="preconnect"
            href="https://open.spotify.com"
          />
        )}

        {/* Portrait preload */}

        {user?.avatar && (
          <link
            rel="preload"
            as="image"
            href={user.avatar}
          />
        )}

        {/* Social SEO */}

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

      {/* No-JavaScript fallback */}

      <noscript>
        <style>{`
          .loading-screen {
            display: none !important;
          }

          .profile.pending {
            opacity: 1 !important;
          }
        `}</style>
      </noscript>

      {/* Initial loader */}

      {user && (
        <LoadingScreen
          ready={ready}
          progress={progress}
        />
      )}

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
          className={[
            "profile",
            ready ? "ready" : "pending",
            hidden ? "is-hidden" : "",
          ].join(" ")}
          style={{
            "--a": a,
            "--b": b,
            "--ink": ink,
          }}
          aria-busy={!ready}
          aria-hidden={!ready}
          inert={!ready ? "" : undefined}
        >
          {/* ===============================================
              PORTRAIT AND IDENTITY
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
                  alt={name}
                  fetchPriority="high"
                  decoding="async"
                  onError={() => setBroken(true)}
                />
              ) : (
                name.charAt(0).toUpperCase()
              )}

              <button
                ref={shareRef}
                type="button"
                className="share"
                aria-label="Share profile"
                aria-haspopup="dialog"
                aria-expanded={share}
                onClick={() => {
                  setShare(true);

                  track(
                    user.username,
                    "share"
                  );
                }}
              >
                <svg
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

            {/* Animated bold name */}

            <h1
              className={
                name.length > 16
                  ? "up long"
                  : "up"
              }
              style={delay(1)}
            >
              <span className="name-text">
                {name}
              </span>
            </h1>

            {/* Greeting */}

            {user.greeting && clock && (
              <p
                className="hello up"
                style={delay(2)}
              >
                {hello}
              </p>
            )}

            {/* Metadata */}

            <div
              className="pills up"
              style={delay(3)}
            >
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
              PROFILE CONTENT
              =============================================== */}

          <div className="content">
            {/* Biography */}

            {bio && (
              <p
                className="bio up"
                style={delay(4)}
              >
                {bio}
              </p>
            )}

            {/* Social icons */}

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
                NEW MAGIC FEATURE
                Directly below social icons
                ============================================= */}

            <MagicCard
              name={name}
              username={user.username}
            />

            {/* =============================================
                CUSTOM LINKS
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
                      7 + Math.min(i, 4)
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
                          decoding="async"
                          loading="lazy"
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
                SPOTIFY — PRELOADED
                No click to reveal
                ============================================= */}

            <SpotifyPlayer user={user} />

            {/* Footer */}

            <a
              href="/"
              className="foot up"
              style={delay(10)}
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
                ref={dialogRef}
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
                    aria-label="Close"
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

                <div className="grid">
                  <button
                    type="button"
                    aria-expanded={showQR}
                    onClick={() =>
                      setShowQR(
                        (previous) => !previous
                      )
                    }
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
