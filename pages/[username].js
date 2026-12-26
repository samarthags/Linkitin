import Head from "next/head";
import { useEffect, useId, useRef, useState } from "react";
import clientPromise from "../lib/mongodb";
import { publicUser } from "../lib/publicUser";
import ItinScoreBadge from "../components/ItinScoreBadge";
import QR from "../components/QR";
import {
  PLAT,
  socialUrl,
  roleInfo,
  moods,
  visibleLink,
} from "../lib/design";

/*
 * LINKITIN / Studio Profile
 * Drop-in replacement for the existing public Next.js Pages Router route.
 * Existing database, QR, score, visibility, mood and analytics APIs are reused.
 * No new npm packages required.
 */

const CSS = `
/* ── Foundation ─────────────────────────────────────────────── */
* {
  box-sizing: border-box;
}
html {
  min-height: 100%;
  color-scheme: light;
}
body {
  margin: 0;
  background: #eae9e5;
  color: #171819;
  font-family: "DM Sans", "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.lk {
  --paper: #fcfcfa;
  --ink: #171819;
  --muted: #686b65;
  --border: #e2e3de;
  --wash: #f3f4ef;
  --ease: cubic-bezier(.22, 1, .36, 1);
  --snappy: cubic-bezier(.2, .8, .2, 1);
  position: relative;
  isolation: isolate;
  min-height: 100vh;
  min-height: 100svh;
  padding: 28px 28px 36px;
  overflow: clip;
}
.lk button,
.lk input {
  font: inherit;
}
.lk button {
  cursor: pointer;
}
.lk a {
  color: inherit;
  text-decoration: none;
}
.lk :is(h1,h2,h3,p) {
  margin: 0;
}
.lk :is(a, button, input) {
  -webkit-tap-highlight-color: transparent;
}
.lk :is(a,button) {
  touch-action: manipulation;
}
.lk :is(a,button,input):focus-visible {
  outline: 2px solid #4866bc;
  outline-offset: 4px;
}
.lk svg {
  flex: none;
  display: block;
}
.lk img {
  display: block;
  max-width: 100%;
}
.lk .lk-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* ── Ambient image layer ─────────────────────────────────────── */
.lk-ambient {
  position: fixed;
  inset: 0;
  z-index: -2;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 15% 0%, var(--mood-a), transparent 70%),
    radial-gradient(ellipse at 95% 90%, var(--mood-b), transparent 70%),
    #d9dad4;
  pointer-events: none;
}
.lk-ambient img {
  position: absolute;
  inset: -12%;
  width: 124%;
  height: 124%;
  max-width: none;
  object-fit: cover;
  object-position: center 35%;
  filter: blur(58px) saturate(.74);
  opacity: .66;
  transform: scale(1.06);
  animation: lk-fade .9s both;
}
.lk-ambient::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 15%, #ffffff76, transparent 68%),
    linear-gradient(165deg, #f5f5f246, #dedfd7c9 100%);
}
.lk-shell {
  width: min(100%, 1060px);
  margin: 0 auto;
  position: relative;
}

/* ── Masthead ────────────────────────────────────────────────── */
.lk-masthead {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 0 20px;
  gap: 16px;
}
.lk-brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-family: "Syne", "DM Sans", Arial, sans-serif;
  font-size: 23px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -.09em;
  color: #1c1d19;
}
.lk-brand > span {
  font-size: 13px;
  letter-spacing: -.04em;
  display: grid;
  place-items: center;
  width: 25px;
  height: 25px;
  background: #1c1d19;
  color: #fff;
  font-family: "DM Sans", Arial, sans-serif;
  font-weight: 800;
}
.lk-masthead-link {
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  text-underline-offset: 4px;
}
.lk-masthead-link svg {
  width: 14px;
  height: 14px;
  transition: transform .28s var(--ease);
}

/* ── Main profile surface ────────────────────────────────────── */
.lk-panel {
  display: grid;
  grid-template-columns: minmax(0, 46%) minmax(0, 54%);
  align-items: stretch;
  background: var(--paper);
  border: 1px solid #ffffffad;
  border-radius: 0;
  box-shadow: 0 24px 90px #232a251d, 0 5px 18px #2025200b;
  overflow: hidden;
}
.lk-hero {
  min-width: 0;
  min-height: 635px;
  padding-top: 76px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  isolation: isolate;
  overflow: hidden;
  background: #313931;
  color: #fff;
}
.lk-portrait {
  position: absolute;
  z-index: -2;
  inset: 0;
  overflow: hidden;
  background:
    linear-gradient(145deg, var(--mood-a), var(--mood-b));
}
.lk-portrait img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 32%;
  animation: lk-photo 1.2s var(--ease) both;
}
.lk-portrait::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg,
      #111a1850 0%,
      transparent 21%,
      transparent 35%,
      #0a100e40 53%,
      #111714ad 77%,
      #101513f5 100%);
  pointer-events: none;
}
.lk-initial {
  display: grid;
  place-items: center;
  height: 100%;
  width: 100%;
  font-family: "Syne", "DM Sans", Arial, sans-serif;
  font-weight: 800;
  font-size: clamp(120px, 25vw, 300px);
  letter-spacing: -.1em;
  color: #18271e3d;
  padding-right: .08em;
  user-select: none;
}
.lk-hero-head {
  position: absolute;
  z-index: 2;
  top: 0;
  left: 0;
  right: 0;
  padding: 22px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.lk-share {
  min-height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 11px;
  padding: 0 16px;
  border: 1px solid #ffffff75;
  border-radius: 0;
  color: #fff;
  background: #12161452;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  font-size: 12px;
  font-weight: 700;
  transition: background .25s, border-color .25s,
    color .25s, transform .35s var(--ease);
}
.lk-share svg {
  width: 18px;
  height: 18px;
}
.lk-hero-text {
  position: relative;
  padding: 30px 31px 33px;
  min-width: 0;
}
.lk-greeting {
  font-size: 12px;
  line-height: 1.5;
  font-weight: 600;
  color: #ffffffdb;
  margin-bottom: 13px !important;
}
.lk-name {
  font-family: "Syne", "DM Sans", "Helvetica Neue", Arial, sans-serif;
  font-size: clamp(48px, 6vw, 83px);
  font-weight: 800;
  line-height: .98;
  letter-spacing: -.075em;
  overflow-wrap: anywhere;
  text-wrap: balance;
  text-shadow: 0 3px 30px #0003;
}
.lk-name.is-long {
  font-size: clamp(38px, 4.6vw, 62px);
}
.lk-handle {
  color: #ffffffc9;
  font-size: 15px;
  letter-spacing: -.025em;
  margin-top: 14px !important;
  overflow-wrap: anywhere;
}
.lk-id-line {
  height: 1px;
  margin: 22px 0 16px;
  background: #ffffff38;
}
.lk-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 11px;
}
.lk-meta-item {
  min-height: 31px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 9px;
  border: 1px solid #ffffff38;
  border-radius: 0;
  background: #ffffff12;
  color: #fff;
  font-size: 11px;
  line-height: 1.35;
  font-weight: 600;
  overflow-wrap: anywhere;
  max-width: 100%;
}
.lk-meta-item svg {
  width: 13px;
  height: 13px;
}
.lk-meta-item i {
  font-size: 11px;
}
button.lk-meta-item {
  transition: background .2s, border-color .2s;
}
.lk-score {
  display: inline-flex;
  min-width: 0;
  max-width: 100%;
  align-items: center;
}
.lk-score :is(button,a) {
  border-radius: 0 !important;
}

/* ── Content column ──────────────────────────────────────────── */
.lk-content {
  min-width: 0;
  padding: clamp(28px, 4vw, 58px);
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.lk-block + .lk-block {
  margin-top: 31px;
}
.lk-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 13px !important;
  font-size: 11px;
  line-height: 1.3;
  text-transform: uppercase;
  letter-spacing: .12em;
  font-weight: 700;
  color: #656760;
}
.lk-heading::after {
  content: "";
  flex: 1 1 24px;
  height: 1px;
  background: var(--border);
}
.lk-bio {
  color: var(--ink);
  white-space: pre-line;
  font-size: clamp(17px, 1.8vw, 21px);
  line-height: 1.61;
  letter-spacing: -.035em;
  overflow-wrap: anywhere;
}
.lk-socials {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.lk-social {
  display: grid;
  place-items: center;
  width: 47px;
  height: 47px;
  border: 1px solid var(--border);
  border-radius: 0;
  background: var(--paper);
  font-size: 18px;
  color: #222420;
  transition: color .22s, background .22s, border-color .22s,
    transform .35s var(--ease);
}
.lk-social i {
  line-height: 1;
}

/* ── Action link collection ──────────────────────────────────── */
.lk-links {
  display: grid;
  gap: 9px;
}
.lk-link {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  gap: 13px;
  min-height: 66px;
  min-width: 0;
  padding: 10px 15px 10px 10px;
  border: 1px solid var(--border);
  border-radius: 0;
  background: #fff;
  color: var(--ink);
  transition: color .25s, background .25s,
    border-color .25s, transform .32s var(--ease),
    box-shadow .32s var(--ease);
}
.lk-link:first-child {
  background: #1c1f1a;
  border-color: #1c1f1a;
  color: white;
}
.lk-link-art {
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 0;
  background: #f1f2ed;
  color: #353932;
  overflow: hidden;
  font-size: 16px;
}
.lk-link:first-child .lk-link-art {
  background: #ffffff17;
  color: #fff;
}
.lk-link-art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.lk-link-title {
  min-width: 0;
  flex: 1;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.42;
  letter-spacing: -.025em;
  overflow-wrap: anywhere;
}
.lk-link-domain {
  display: block;
  max-width: 100%;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: .01em;
  color: #666a62;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-top: 3px;
}
.lk-link:first-child .lk-link-domain {
  color: #ffffffad;
}
.lk-out {
  width: 18px;
  height: 18px;
  margin-left: auto;
  flex: 0 0 18px;
  transition: transform .33s var(--ease);
}

/* ── Compact music panel ─────────────────────────────────────── */
.lk-music {
  border: 1px solid var(--border);
  background: #f4f5f0;
  overflow: hidden;
}
.lk-track {
  display: flex;
  align-items: center;
  text-align: left;
  gap: 13px;
  width: 100%;
  min-height: 76px;
  padding: 11px;
  background: none;
  color: var(--ink);
  border: 0;
  border-radius: 0;
}
.lk-album {
  display: grid;
  place-items: center;
  width: 55px;
  height: 55px;
  background: #1b211a;
  color: #fff;
  font-size: 24px;
  overflow: hidden;
  flex: 0 0 55px;
}
.lk-album img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.lk-track-text {
  flex: 1;
  min-width: 0;
}
.lk-track-title {
  display: block;
  font-size: 14px;
  font-weight: 750;
  letter-spacing: -.025em;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.lk-track-artist {
  display: block;
  margin-top: 4px;
  color: #62655d;
  font-size: 11px;
  overflow-wrap: anywhere;
}
.lk-play {
  flex: 0 0 35px;
  width: 35px;
  height: 35px;
  display: grid;
  place-items: center;
  background: #1c1f1a;
  color: #fff;
  transition: transform .32s var(--ease), background .25s;
}
.lk-play svg {
  width: 15px;
  height: 15px;
}
.lk-player {
  padding: 0 11px 11px;
  animation: lk-rise .35s var(--ease) both;
}
.lk-player iframe {
  display: block;
  width: 100%;
  height: 152px;
  border: 0;
  border-radius: 0;
  background: #181818;
}

/* ── Footer ──────────────────────────────────────────────────── */
.lk-footer {
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding-top: 22px;
  font-size: 12px;
  font-weight: 600;
  color: #30342c;
}
.lk-footer a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-underline-offset: 4px;
}
.lk-footer svg {
  width: 13px;
  height: 13px;
  transition: transform .35s var(--ease);
}

/* ── Share dialog ────────────────────────────────────────────── */
.lk-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #1519146e;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  animation: lk-fade .24s ease both;
  overscroll-behavior: contain;
}
.lk-dialog {
  --paper: #fcfcfa;
  width: min(100%, 510px);
  max-height: min(850px, 90vh);
  max-height: min(850px, 90svh);
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--paper);
  border: 1px solid #ffffffa8;
  border-radius: 0;
  padding: 27px;
  box-shadow: 0 24px 90px #10141040;
  animation: lk-dialog-in .45s var(--ease) both;
}
.lk-overlay.is-closing {
  animation: lk-fade-out .24s ease both;
  pointer-events: none;
}
.lk-overlay.is-closing .lk-dialog {
  animation: lk-dialog-out .24s var(--snappy) both;
}
.lk-dialog-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
}
.lk-dialog-title {
  font: 800 34px/1.05 "Syne", "DM Sans", Arial, sans-serif;
  letter-spacing: -.065em;
}
.lk-close {
  display: grid;
  place-items: center;
  flex: 0 0 42px;
  height: 42px;
  width: 42px;
  padding: 0;
  background: transparent;
  color: var(--ink);
  border: 1px solid var(--border);
  border-radius: 0;
  transition: background .22s, color .22s, border-color .22s;
}
.lk-close svg {
  width: 18px;
  height: 18px;
}
.lk-share-preview {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 13px;
  border-block: 1px solid var(--border);
  padding: 14px 0;
  margin: 21px 0 21px;
}
.lk-share-avatar {
  flex: 0 0 53px;
  width: 53px;
  height: 53px;
  display: grid;
  place-items: center;
  background: var(--mood-b);
  color: #202720;
  font-size: 25px;
  font-weight: 800;
  overflow: hidden;
}
.lk-share-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.lk-share-person {
  flex: 1;
  min-width: 0;
}
.lk-share-name {
  font-weight: 750;
  letter-spacing: -.035em;
  font-size: 17px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.lk-share-handle {
  display: block;
  font-size: 12px;
  color: #6a6d65;
  margin-top: 3px;
  overflow-wrap: anywhere;
}
.lk-url-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 700;
  font-size: 11px;
  color: #64665f;
}
.lk-url {
  display: flex;
  border: 1px solid #d0d2cb;
  min-height: 49px;
  min-width: 0;
  background: #fff;
}
.lk-url input {
  flex: 1;
  width: 0;
  min-width: 0;
  padding: 11px;
  background: transparent;
  color: #33372f;
  border: 0;
  border-radius: 0;
  font-size: 13px;
}
.lk-url input:focus-visible {
  outline-offset: -3px;
}
.lk-copy {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 14px;
  min-width: 93px;
  border: 0;
  border-radius: 0;
  background: #1b1e19;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  transition: background .25s;
}
.lk-copy svg {
  width: 16px;
  height: 16px;
}
.lk-share-status {
  min-height: 18px;
  margin-top: 6px !important;
  font-size: 11px;
  color: #4b6750;
  line-height: 1.5;
}
.lk-share-tools {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 8px;
  margin: 13px 0 20px;
}
.lk-share-tool {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 46px;
  border: 1px solid var(--border);
  border-radius: 0;
  color: var(--ink);
  background: #f1f3ed;
  font-weight: 700;
  font-size: 12px;
  padding: 10px 12px;
  transition: background .22s, border-color .22s, transform .25s;
}
.lk-share-tool svg {
  width: 18px;
  height: 18px;
}
.lk-share-tool:only-child {
  grid-column: 1 / -1;
}
.lk-share-tool[aria-expanded="true"] {
  border-color: #22251f;
}
.lk-qr-panel {
  padding: 14px;
  margin: 0 0 18px;
  border: 1px solid var(--border);
  background: #fff;
  display: grid;
  justify-items: center;
  gap: 10px;
  animation: lk-rise .3s var(--ease) both;
}
.lk-qr-panel > p {
  text-align: center;
  color: var(--muted);
  font-size: 12px;
}
.lk-qr-panel canvas,
.lk-qr-panel img,
.lk-qr-panel svg {
  max-width: 100%;
}
.lk-share-grid {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 8px;
}
.lk-share-option {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  text-align: left;
  gap: 10px;
  min-height: 72px;
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--border);
  background: #fff;
  color: var(--ink);
  font-size: 11px;
  font-weight: 650;
  line-height: 1.25;
  overflow-wrap: anywhere;
  transition: background .22s, border-color .22s, transform .3s var(--ease);
}
.lk-share-option i {
  font-size: 20px;
  line-height: 1;
}
.lk-share-option-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 3px;
}
.lk-share-option-label svg {
  width: 11px;
  height: 11px;
  opacity: .6;
}

/* ── Empty and missing states ────────────────────────────────── */
.lk-empty {
  color: var(--muted);
  line-height: 1.6;
  font-size: 15px;
}
.lk-notfound {
  width: min(100%, 500px);
  margin: 12vh auto;
  background: var(--paper);
  padding: 36px;
  border: 1px solid var(--border);
}
.lk-notfound h1 {
  font: 800 40px/1.1 "Syne", "DM Sans", sans-serif;
  letter-spacing: -.065em;
}
.lk-notfound p {
  margin: 18px 0 !important;
  color: var(--muted);
}
.lk-notfound a {
  display: inline-flex;
  background: var(--ink);
  color: white;
  font-size: 13px;
  font-weight: 700;
  padding: 14px 18px;
}

/* ── Motion ──────────────────────────────────────────────────── */
.lk-enter {
  animation: lk-rise .68s var(--ease) both;
  animation-delay: var(--delay, 0ms);
}
@keyframes lk-rise {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes lk-photo {
  from { opacity: .72; transform: scale(1.045); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes lk-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes lk-fade-out {
  from { opacity: 1; }
  to { opacity: 0; }
}
@keyframes lk-dialog-in {
  from { opacity: 0; transform: translateY(22px) scale(.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes lk-dialog-out {
  from { opacity: 1; transform: translateY(0) scale(1); }
  to { opacity: 0; transform: translateY(16px) scale(.98); }
}
@keyframes lk-sheet-in {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
@keyframes lk-sheet-out {
  from { transform: translateY(0); }
  to { transform: translateY(100%); }
}

/* ── Pointer states ──────────────────────────────────────────── */
@media (hover: hover) and (pointer: fine) {
  .lk-share:hover {
    background: #fff;
    color: #171819;
    border-color: #fff;
    transform: translateY(-2px);
  }
  .lk-social:hover {
    background: var(--ink);
    color: #fff;
    border-color: var(--ink);
    transform: translateY(-3px);
  }
  .lk-link:hover {
    background: #eff1eb;
    border-color: #b9beb4;
    box-shadow: 0 5px 12px #21251e0b;
    transform: translateY(-2px);
  }
  .lk-link:first-child:hover {
    background: #363d32;
    border-color: #363d32;
  }
  .lk-link:hover .lk-out,
  .lk-footer a:hover svg,
  .lk-masthead-link:hover svg {
    transform: translate(3px,-3px);
  }
  .lk-meta-item:is(button):hover {
    background: #ffffff28;
    border-color: #ffffff84;
  }
  .lk-track:hover .lk-play {
    transform: scale(1.07);
    background: #424b3c;
  }
  .lk-close:hover {
    background: var(--ink);
    color: #fff;
    border-color: var(--ink);
  }
  .lk-share-option:hover,
  .lk-share-tool:hover {
    background: #e8ebe3;
    border-color: #b9c1b3;
    transform: translateY(-2px);
  }
  .lk-copy:hover {
    background: #424b3c;
  }
  .lk-masthead-link:hover,
  .lk-footer a:hover {
    text-decoration: underline;
  }
}
.lk :is(.lk-share,.lk-social,.lk-link,.lk-copy,.lk-close,
.lk-share-option,.lk-share-tool,.lk-track):active {
  transform: scale(.98);
}

/* ── Tablet and small laptop ─────────────────────────────────── */
@media (min-width: 761px) and (max-width: 960px) {
  .lk {
    padding: 24px 22px 30px;
  }
  .lk-panel {
    grid-template-columns: minmax(0, 45%) minmax(0, 55%);
  }
  .lk-hero-text {
    padding: 26px;
  }
  .lk-hero {
    min-height: 610px;
  }
  .lk-content {
    padding: 30px;
  }
  .lk-name {
    font-size: clamp(47px, 6.5vw, 67px);
  }
  .lk-name.is-long {
    font-size: clamp(37px, 5.5vw, 52px);
  }
}

/* ── Mobile ──────────────────────────────────────────────────── */
@media (max-width: 760px) {
  .lk {
    padding: max(16px, env(safe-area-inset-top)) 14px
      max(28px, env(safe-area-inset-bottom));
  }
  .lk-shell {
    max-width: 510px;
  }
  .lk-ambient img {
    filter: blur(36px) saturate(.74);
  }
  .lk-masthead {
    padding-bottom: 15px;
  }
  .lk-brand {
    font-size: 21px;
  }
  .lk-brand > span {
    width: 23px;
    height: 23px;
  }
  .lk-masthead-link {
    font-size: 11px;
  }
  .lk-panel {
    display: flex;
    flex-direction: column;
  }
  .lk-hero {
    min-height: clamp(410px, 118vw, 550px);
  }
  .lk-portrait img {
    object-position: 50% 27%;
  }
  .lk-hero-head {
    padding: 16px;
  }
  .lk-share {
    min-height: 44px;
    padding-inline: 13px;
    font-size: 12px;
  }
  .lk-hero-text {
    padding: 21px 22px 24px;
  }
  .lk-name {
    font-size: clamp(46px, 13.7vw, 75px);
    letter-spacing: -.07em;
  }
  .lk-name.is-long {
    font-size: clamp(36px, 10.5vw, 61px);
  }
  .lk-handle {
    font-size: 13px;
    margin-top: 11px !important;
  }
  .lk-id-line {
    margin: 18px 0 13px;
  }
  .lk-meta {
    gap: 7px;
  }
  .lk-meta-item {
    font-size: 10px;
    padding: 6px 8px;
  }
  .lk-content {
    padding: 26px 20px 30px;
  }
  .lk-block + .lk-block {
    margin-top: 26px;
  }
  .lk-bio {
    font-size: 18px;
    line-height: 1.58;
  }
  .lk-social {
    width: 44px;
    height: 44px;
  }
  .lk-socials {
    gap: 7px;
  }
  .lk-link {
    min-height: 64px;
    padding: 9px 12px 9px 9px;
    gap: 11px;
  }
  .lk-link-art {
    width: 43px;
    height: 43px;
    flex-basis: 43px;
  }
  .lk-footer {
    font-size: 11px;
    padding-top: 18px;
  }
  .lk-overlay {
    display: flex;
    align-items: end;
    justify-content: center;
    padding: 0;
  }
  .lk-dialog {
    width: min(100%, 510px);
    max-height: 92vh;
    max-height: 92svh;
    padding: 22px 20px max(23px,env(safe-area-inset-bottom));
    animation: lk-sheet-in .4s var(--ease) both;
  }
  .lk-overlay.is-closing .lk-dialog {
    animation: lk-sheet-out .24s var(--snappy) both;
  }
  .lk-dialog-title {
    font-size: 33px;
  }
  .lk-share-grid {
    gap: 7px;
  }
  .lk-share-option {
    padding: 10px;
    min-height: 68px;
  }
}
@media (max-width: 360px) {
  .lk {
    padding-inline: 8px;
  }
  .lk-hero-text {
    padding-inline: 17px;
  }
  .lk-content {
    padding-inline: 16px;
  }
  .lk-dialog {
    padding-inline: 15px;
  }
  .lk-share-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }
}
@media (prefers-reduced-motion: reduce) {
  .lk *,
  .lk *::before,
  .lk *::after {
    animation-duration: .01ms !important;
    animation-delay: 0ms !important;
    transition-duration: .01ms !important;
  }
}
`;

/* ── URL, date and analytics helpers ──────────────────────────── */

function safeUrl(value) {
  const url = typeof value === "string" ? value.trim() : "";
  return /^(https?:|mailto:|tel:)/i.test(url) ? url : "#";
}

function imageUrl(value) {
  if (typeof value !== "string") return "";
  const url = value.trim();
  return /^(https?:\/\/|data:image\/|\/[^/])/i.test(url) ? url : "";
}

function getDomain(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "mailto:") return "Email";
    if (parsed.protocol === "tel:") return "Phone";
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function calcAge(dob, date = new Date()) {
  if (!dob || typeof dob !== "string") return null;
  const birth = new Date(dob + "T00:00:00");
  if (Number.isNaN(birth.getTime())) return null;
  let age = date.getFullYear() - birth.getFullYear();
  if (
    date.getMonth() < birth.getMonth() ||
    (date.getMonth() === birth.getMonth() &&
      date.getDate() < birth.getDate())
  ) {
    age--;
  }
  return age > 0 ? age : null;
}

function linkIcon(title = "") {
  if (/shop|store|buy/i.test(title)) return "fas fa-bag-shopping";
  if (/portfolio|work/i.test(title)) return "fas fa-briefcase";
  if (/video|watch/i.test(title)) return "fas fa-play";
  if (/contact|book/i.test(title)) return "fas fa-envelope";
  return "fas fa-link";
}

function track(username, event) {
  if (!username) return;
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, event }),
    keepalive: true,
  }).catch(() => {});
}

function delay(value) {
  return { "--delay": value + "ms" };
}

function greeting(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getShares(url) {
  const u = encodeURIComponent(url || "");
  return [
    ["WhatsApp", "fab fa-whatsapp", "https://wa.me/?text=" + u],
    ["Snapchat", "fab fa-snapchat", "https://www.snapchat.com/scan?attachmentUrl=" + u],
    ["Telegram", "fab fa-telegram", "https://t.me/share/url?url=" + u],
    ["X / Twitter", "fab fa-x-twitter", "https://twitter.com/intent/tweet?url=" + u],
    ["Facebook", "fab fa-facebook-f", "https://facebook.com/sharer/sharer.php?u=" + u],
    ["LinkedIn", "fab fa-linkedin-in", "https://linkedin.com/sharing/share-offsite/?url=" + u],
    ["Reddit", "fab fa-reddit-alien", "https://reddit.com/submit?url=" + u],
    ["Email", "fas fa-envelope", "mailto:?body=" + u],
    ["SMS", "fas fa-comment-sms", "sms:?body=" + u],
  ];
}

/* ── Small, consistent line icons ─────────────────────────────── */

function Icon({ name, size = 20 }) {
  const paths = {
    arrow: <path d="M6 18 18 6M7 6h11v11" />,
    share: <path d="M12 15V3m-5 5 5-5 5 5M4 13v7h16v-7" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    copy: <><rect x="8" y="8" width="12" height="12" /><path d="M16 8V4H4v12h4" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    location: <><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    user: <><circle cx="12" cy="7" r="3.5" /><path d="M5 21v-3a7 7 0 0 1 14 0v3" /></>,
    down: <path d="m5 9 7 7 7-7" />,
    up: <path d="m5 15 7-7 7 7" />,
    play: <path d="M9 5v14l11-7L9 5Z" fill="currentColor" stroke="none" />,
    qr: <><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM17 17h4v4h-4zM14 19v2M20 13v2" /></>,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}

function Brand() {
  return (
    <a href="/" className="lk-brand" aria-label="Linkitin home">
      <span aria-hidden="true">li.</span>
      linkitin.
    </a>
  );
}

function Heading({ children, id }) {
  return (
    <h2 className="lk-heading" id={id}>
      {children}
    </h2>
  );
}

/* ── Client state / time-dependent visibility ────────────────── */

function useProfileClock() {
  const [clock, setClock] = useState(null);

  useEffect(() => {
    const query = window.matchMedia("(max-width:767px)");
    const update = () => {
      setClock({ date: new Date(), small: query.matches });
    };

    update();
    const timer = window.setInterval(update, 15000);
    if (query.addEventListener) {
      query.addEventListener("change", update);
    } else {
      query.addListener(update);
    }
    document.addEventListener("visibilitychange", update);

    return () => {
      window.clearInterval(timer);
      if (query.removeEventListener) {
        query.removeEventListener("change", update);
      } else {
        query.removeListener(update);
      }
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return clock;
}

/* ── Portrait & identity ─────────────────────────────────────── */

function Identity({
  user,
  name,
  avatar,
  onAvatarError,
  clock,
  role,
  roleIcon,
  onShare,
  triggerRef,
}) {
  const [birthday, setBirthday] = useState(false);
  const age = clock ? calcAge(user.dob, clock.date) : null;

  return (
    <section className="lk-hero" aria-labelledby="lk-profile-name">
      <div className="lk-portrait">
        {avatar ? (
          <img
            src={avatar}
            alt=""
            fetchPriority="high"
            onError={onAvatarError}
          />
        ) : (
          <div className="lk-initial" aria-hidden="true">
            {Array.from(name)[0]?.toUpperCase() || "L"}
          </div>
        )}
      </div>

      <div className="lk-hero-head">
        <button
          type="button"
          className="lk-share"
          onClick={onShare}
          ref={triggerRef}
          aria-haspopup="dialog"
        >
          <Icon name="share" />
          <span>Share profile</span>
        </button>
      </div>

      <div className="lk-hero-text lk-enter" style={delay(90)}>
        {user.greeting && clock && (
          <p className="lk-greeting">
            {greeting(clock.date.getHours())}
          </p>
        )}

        <h1
          id="lk-profile-name"
          className={"lk-name" + (name.length > 17 ? " is-long" : "")}
        >
          {name}
        </h1>

        <p className="lk-handle">@{user.username}</p>

        <div className="lk-id-line" />

        <div className="lk-meta">
          {user.location && (
            <span className="lk-meta-item">
              <Icon name="location" size={13} />
              {user.location}
            </span>
          )}

          {age !== null && (
            <button
              type="button"
              className="lk-meta-item"
              aria-pressed={birthday}
              title={birthday ? "Show age" : "Show birthday"}
              onClick={() => setBirthday((previous) => !previous)}
            >
              <Icon name="user" size={13} />
              {birthday
                ? new Date(user.dob + "T00:00:00").toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric", year: "numeric" },
                  )
                : age + " y/o"}
            </button>
          )}

          {role && (
            <span className="lk-meta-item">
              {roleIcon && (
                <i className={"fas fa-" + roleIcon} aria-hidden="true" />
              )}
              {role}
            </span>
          )}

          <span className="lk-score">
            <ItinScoreBadge username={user.username} />
          </span>
        </div>
      </div>
    </section>
  );
}

/* ── Public social / link cards ──────────────────────────────── */

function SocialLinks({ socials, username }) {
  if (!socials.length) return null;

  return (
    <section
      className="lk-block lk-enter"
      style={delay(175)}
      aria-label="Social profiles"
    >
      <Heading>Connect</Heading>

      <div className="lk-socials">
        {socials.map(([key, value]) => {
          const platform = PLAT[key];
          const label = platform[3] || key;
          const url = safeUrl(socialUrl(key, value));

          return (
            <a
              key={key}
              className="lk-social"
              href={url}
              aria-label={label}
              title={label}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track(username, "link_click")}
            >
              <i className={platform[0]} aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </section>
  );
}

function LinkCard({ link, username, index }) {
  const [broken, setBroken] = useState(false);
  const url = safeUrl(link.url);
  const title = link.title || "Visit link";
  const domain = getDomain(url);
  const picture = imageUrl(link.icon);
  const customIcon =
    /^fa[sb] /.test(link.icon || "") && link.icon !== "fas fa-link"
      ? link.icon
      : linkIcon(title);

  useEffect(() => setBroken(false), [picture]);

  return (
    <a
      className="lk-link lk-enter"
      style={delay(215 + Math.min(index, 5) * 55)}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track(username, "link_click")}
    >
      <span className="lk-link-art">
        {picture && !broken ? (
          <img
            src={picture}
            alt=""
            loading="lazy"
            onError={() => setBroken(true)}
          />
        ) : (
          <i className={customIcon} aria-hidden="true" />
        )}
      </span>

      <span className="lk-link-title">
        {title}
        {domain && <span className="lk-link-domain">{domain}</span>}
      </span>

      <span className="lk-out">
        <Icon name="arrow" size={18} />
      </span>
    </a>
  );
}

function Links({ links, username }) {
  if (!links.length) return null;

  return (
    <section className="lk-block" aria-label="Links">
      <Heading>Links</Heading>

      <div className="lk-links">
        {links.map((link, index) => (
          <LinkCard
            key={link.id || link.url + "-" + index}
            link={link}
            username={username}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}

/* ── Existing Spotify player, without a redundant external CTA ── */

function FavouriteSong({ user }) {
  const [playing, setPlaying] = useState(false);
  const [broken, setBroken] = useState(false);
  const playerId = useId();
  const art = imageUrl(user.favSongImage);
  const trackId = String(user.favSongTrackId || "");

  useEffect(() => {
    setPlaying(false);
    setBroken(false);
  }, [trackId, art]);

  if (!/^[A-Za-z0-9]+$/.test(trackId)) return null;

  return (
    <section
      className="lk-block lk-enter"
      aria-label="Favourite song"
      style={delay(300)}
    >
      <Heading>On repeat</Heading>

      <div className="lk-music">
        <button
          type="button"
          className="lk-track"
          aria-expanded={playing}
          aria-controls={playing ? playerId : undefined}
          aria-label={playing ? "Close music player" : "Open music player"}
          onClick={() => {
            if (!playing) track(user.username, "spotify_play");
            setPlaying((previous) => !previous);
          }}
        >
          <span className="lk-album">
            {art && !broken ? (
              <img
                src={art}
                alt=""
                loading="lazy"
                onError={() => setBroken(true)}
              />
            ) : (
              <i className="fab fa-spotify" aria-hidden="true" />
            )}
          </span>

          <span className="lk-track-text">
            <span className="lk-track-title">
              {user.favSong || "My favourite song"}
            </span>
            {user.favArtist && (
              <span className="lk-track-artist">{user.favArtist}</span>
            )}
          </span>

          <span className="lk-play" aria-hidden="true">
            <Icon name={playing ? "up" : "play"} size={15} />
          </span>
        </button>

        {playing && (
          <div className="lk-player" id={playerId}>
            <iframe
              src={"https://open.spotify.com/embed/track/" + trackId}
              title={user.favSong || "Favourite song"}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        )}
      </div>
    </section>
  );
}

/* ── Accessible, animated share experience ───────────────────── */

function ShareDialog({
  user,
  name,
  avatar,
  pageUrl,
  triggerRef,
  onDismiss,
}) {
  const [closing, setClosing] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const [hasNativeShare, setHasNativeShare] = useState(false);

  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const closeRef = useRef(null);
  const exitTimer = useRef(null);
  const statusTimer = useRef(null);
  const closeRequested = useRef(false);
  const labelId = useId();
  const urlId = useId();
  const qrId = useId();

  function requestClose() {
    if (closeRequested.current) return;
    closeRequested.current = true;
    setClosing(true);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    exitTimer.current = window.setTimeout(onDismiss, reduced ? 0 : 240);
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollWidth =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";

    if (scrollWidth > 0) {
      document.body.style.paddingRight = scrollWidth + "px";
    }

    setHasNativeShare(typeof navigator.share === "function");
    closeRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const nodes = Array.from(
        dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]',
        ),
      ).filter((node) => node.getClientRects().length > 0);

      if (!nodes.length) return;

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const inside = dialogRef.current.contains(document.activeElement);

      if (event.shiftKey && (!inside || document.activeElement === first)) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (!inside || document.activeElement === last)
      ) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      document.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(exitTimer.current);
      window.clearTimeout(statusTimer.current);
      triggerRef.current?.focus();
    };
  }, []);

  function success() {
    window.clearTimeout(statusTimer.current);
    setStatus("Link copied to clipboard.");
    setCopied(true);

    statusTimer.current = window.setTimeout(() => {
      setStatus("");
      setCopied(false);
    }, 2800);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(pageUrl);
      success();
    } catch {
      // Older mobile browsers may not expose Clipboard API.
      inputRef.current?.focus();
      inputRef.current?.select();
      try {
        if (document.execCommand("copy")) {
          success();
          return;
        }
      } catch {
        // The selected URL remains available for manual copying.
      }
      setCopied(false);
      setStatus("Select and copy the link manually.");
    }
  }

  async function nativeShare() {
    if (!navigator.share) {
      await copyLink();
      return;
    }

    try {
      await navigator.share({
        title: name + " | Linkitin",
        text: "Check out @" + user.username,
        url: pageUrl,
      });
      setStatus("Shared.");
    } catch (error) {
      if (error?.name !== "AbortError") {
        setStatus("Device sharing is unavailable. Try copying the link.");
      }
    }
  }

  return (
    <div
      className={"lk-overlay" + (closing ? " is-closing" : "")}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <section
        className="lk-dialog"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
      >
        <div className="lk-dialog-top">
          <h2 id={labelId} className="lk-dialog-title">
            Share profile
          </h2>

          <button
            type="button"
            className="lk-close"
            onClick={requestClose}
            ref={closeRef}
            aria-label="Close share dialog"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="lk-share-preview">
          <span className="lk-share-avatar">
            {avatar ? (
              <img src={avatar} alt="" />
            ) : (
              Array.from(name)[0]?.toUpperCase()
            )}
          </span>

          <div className="lk-share-person">
            <div className="lk-share-name">{name}</div>
            <span className="lk-share-handle">@{user.username}</span>
          </div>
        </div>

        <label className="lk-url-label" htmlFor={urlId}>
          Profile link
        </label>

        <div className="lk-url">
          <input
            id={urlId}
            ref={inputRef}
            value={pageUrl}
            readOnly
            spellCheck={false}
            onFocus={(event) => event.target.select()}
            onClick={(event) => event.target.select()}
          />

          <button type="button" className="lk-copy" onClick={copyLink}>
            <Icon name={copied ? "check" : "copy"} size={16} />
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <p className="lk-share-status" role="status" aria-live="polite">
          {status}
        </p>

        <div className="lk-share-tools">
          <button
            type="button"
            className="lk-share-tool"
            aria-expanded={showQR}
            aria-controls={showQR ? qrId : undefined}
            onClick={() => setShowQR((previous) => !previous)}
          >
            QR code
            <Icon name={showQR ? "up" : "qr"} />
          </button>

          {hasNativeShare && (
            <button
              type="button"
              className="lk-share-tool"
              onClick={nativeShare}
            >
              Device share
              <Icon name="share" />
            </button>
          )}
        </div>

        {showQR && (
          <div className="lk-qr-panel" id={qrId}>
            <QR url={pageUrl} mood={user.mood} />
            <p>Scan to open this profile.</p>
          </div>
        )}

        <div className="lk-share-grid" aria-label="Share destinations">
          {getShares(pageUrl).map(([label, icon, url]) => {
            const external = !/^(mailto:|sms:)/i.test(url);

            return (
              <a
                key={label}
                className="lk-share-option"
                href={url}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                <i className={icon} aria-hidden="true" />
                <span className="lk-share-option-label">
                  {label}
                  <Icon name="arrow" size={11} />
                </span>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ── Page SEO and structured metadata ────────────────────────── */

function PageHead({ user, name, bio, avatar, pageUrl, socials }) {
  const title = user
    ? name + " (@" + user.username + ") | Linkitin"
    : "Profile not found | Linkitin";

  const description = bio.slice(0, 150) || name + " on Linkitin";

  const schema = user
    ? {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url: pageUrl,
        mainEntity: {
          "@type": "Person",
          name,
          alternateName: "@" + user.username,
          description: bio,
          image: avatar || undefined,
          sameAs: socials
            .filter(([key]) => key !== "email" && key !== "whatsapp")
            .map(([key, value]) => safeUrl(socialUrl(key, value)))
            .filter((url) => /^https?:/i.test(url)),
        },
      }
    : null;

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta
        name="viewport"
        content="width=device-width,initial-scale=1,viewport-fit=cover"
      />
      <meta name="theme-color" content="#eae9e5" />
      <meta
        name="robots"
        content={user ? "index, follow" : "noindex"}
      />
      <link rel="canonical" href={pageUrl} />
      <link rel="icon" href="/icon.png" />

      <meta property="og:type" content="profile" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={pageUrl} />
      {avatar && <meta property="og:image" content={avatar} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {avatar && <meta name="twitter:image" content={avatar} />}

      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap"
        rel="stylesheet"
      />

      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </Head>
  );
}

/* ── Public profile page ──────────────────────────────────────── */

export default function ProfilePage({ user, pageUrl }) {
  const clock = useProfileClock();
  const [broken, setBroken] = useState(false);
  const [share, setShare] = useState(false);
  const triggerRef = useRef(null);

  const name = user?.name || user?.username || "Profile not found";
  const bio = user?.aboutme || user?.bio || "";
  const originalAvatar = imageUrl(user?.avatar);
  const avatar = broken ? "" : originalAvatar;

  const [moodA, moodB, moodInk] =
    moods[user?.mood] || ["#e9effa", "#a8ccff", "#174987"];

  const [, role, roleIcon] = roleInfo(user?.interests?.role);

  const socials = Object.entries(user?.socialProfiles || {}).filter(
    ([key, value]) =>
      PLAT[key] &&
      typeof value === "string" &&
      value.trim() &&
      safeUrl(socialUrl(key, value)) !== "#",
  );

  // Keep the original visibility helper, including scheduling/device filters.
  const links = (Array.isArray(user?.links) ? user.links : []).filter(
    (link) =>
      link &&
      safeUrl(link.url) !== "#" &&
      visibleLink(link, clock?.date, clock?.small),
  );

  useEffect(() => {
    if (user?.username) track(user.username, "view");
  }, [user?.username]);

  useEffect(() => {
    setBroken(false);
    setShare(false);
  }, [user?.username, originalAvatar]);

  function openShare() {
    setShare(true);
    track(user.username, "share");
  }

  const hasContent =
    bio || socials.length || links.length ||
    /^[A-Za-z0-9]+$/.test(String(user?.favSongTrackId || ""));

  return (
    <>
      <PageHead
        user={user}
        name={name}
        bio={bio}
        avatar={originalAvatar}
        pageUrl={pageUrl}
        socials={socials}
      />

      <main
        className="lk"
        style={{
          "--mood-a": moodA,
          "--mood-b": moodB,
          "--mood-ink": moodInk,
        }}
      >
        <div className="lk-ambient" aria-hidden="true">
          {avatar && (
            <img
              src={avatar}
              alt=""
              onError={() => setBroken(true)}
            />
          )}
        </div>

        {!user ? (
          <section className="lk-notfound">
            <h1>Profile not found</h1>
            <p>This username doesn&apos;t exist yet.</p>
            <a href="/create">Create your profile</a>
          </section>
        ) : (
          <>
            <div className="lk-shell">
              <header className="lk-masthead">
                <Brand />
                <a href="/create" className="lk-masthead-link">
                  Create your profile
                  <Icon name="arrow" size={14} />
                </a>
              </header>

              <div className="lk-panel">
                <Identity
                  key={user.username}
                  user={user}
                  name={name}
                  avatar={avatar}
                  onAvatarError={() => setBroken(true)}
                  clock={clock}
                  role={role}
                  roleIcon={roleIcon}
                  onShare={openShare}
                  triggerRef={triggerRef}
                />

                <div className="lk-content">
                  {bio && (
                    <section
                      className="lk-block lk-enter"
                      aria-label="About"
                      style={delay(150)}
                    >
                      <Heading>About</Heading>
                      <p className="lk-bio">{bio}</p>
                    </section>
                  )}

                  <SocialLinks socials={socials} username={user.username} />
                  <Links links={links} username={user.username} />
                  <FavouriteSong key={user.username} user={user} />

                  {!hasContent && (
                    <p className="lk-empty">
                      This profile hasn&apos;t added any links yet.
                    </p>
                  )}
                </div>
              </div>

              <footer className="lk-footer">
                <a href="/">
                  Powered by Linkitin
                  <Icon name="arrow" size={13} />
                </a>
              </footer>
            </div>

            {share && (
              <ShareDialog
                user={user}
                name={name}
                avatar={avatar}
                pageUrl={pageUrl}
                triggerRef={triggerRef}
                onDismiss={() => setShare(false)}
              />
            )}
          </>
        )}
      </main>
    </>
  );
}

/* ── Existing server-side data contract ───────────────────────── */

export async function getServerSideProps({ params }) {
  const username = String(params?.username || "").toLowerCase();

  if (!username) return { notFound: true };

  const base =
    process.env.NEXT_PUBLIC_BASE_URL || "https://linkitin.site";

  const pageUrl =
    base.replace(/\/$/, "") + "/" + encodeURIComponent(username);

  const db = (await clientPromise).db(process.env.DB_NAME);

  // Original public-field allowlist. No private fields are added.
  const fields =
    "username name location dob aboutme socialProfiles interests.role favSong favArtist favSongImage favSongTrackId links avatar greeting mood"
      .split(" ");

  const projection = {
    _id: 0,
    ...Object.fromEntries(fields.map((field) => [field, 1])),
  };

  const user = await db.collection("users").findOne(
    publicUser(username),
    { projection },
  );

  if (!user) {
    return { notFound: true };
  }

  user.interests = {
    role: user.interests?.role || "",
  };

  delete user.bio;

  return {
    props: {
      pageUrl,
      user: JSON.parse(JSON.stringify(user)),
    },
  };
}
