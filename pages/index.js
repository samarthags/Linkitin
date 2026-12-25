import Head from "next/head";
import { useEffect, useState } from "react";

const DESC =
  "Create your personal Linkitin page with social links, photos, music, badges and analytics. Completely free. No login required.";

const FEATURES = [
  {
    icon: "fas fa-user",
    color: "#9340e8",
    bg: "#f5eeff",
    title: "Make it yours",
    description:
      "Add your photo, name, age, personal badge and bio. Let AI help you write something that feels like you.",
    type: "profile",
  },
  {
    icon: "fas fa-link",
    color: "#3278ee",
    bg: "#edf4ff",
    title: "All your links together",
    description:
      "Connect your Instagram, YouTube, GitHub, portfolio and everything else you want to share.",
    type: "social",
  },
  {
    icon: "fas fa-music",
    color: "#ed3974",
    bg: "#fff0f5",
    title: "Share your favourite song",
    description:
      "Add your favourite Spotify track and let visitors discover your music directly from your page.",
    type: "music",
  },
  {
    icon: "fas fa-qrcode",
    color: "#222",
    bg: "#f4f4f4",
    title: "Share it anywhere",
    description:
      "Copy your personal link, share it with friends or let people scan your QR code.",
    type: "share",
  },
  {
    icon: "fas fa-chart-simple",
    color: "#b77e00",
    bg: "#fff7df",
    title: "Understand your audience",
    description:
      "Track profile views, link clicks, song plays, shares and your Itin score with private analytics.",
    type: "analytics",
  },
];

const FAQS = [
  [
    "Is Linkitin completely free?",
    "Yes. You can create and share your personal Linkitin page for free.",
  ],
  [
    "Do I need to log in?",
    "No login, email or password is required. Your editing access is saved in the browser you use to create your page.",
  ],
  [
    "Can I edit my page later?",
    "Yes. Return using the same browser and device. Clearing your browser data removes your saved editing access.",
  ],
  [
    "Can I add my favourite song?",
    "Yes. You can add a Spotify song to your personal page.",
  ],
  [
    "Who can see my analytics?",
    "Only you, using the browser that holds your editing access.",
  ],
  [
    "Who created Linkitin?",
    "Linkitin is an independent project created by Samartha GS.",
  ],
];

const SOCIALS = [
  ["fab fa-instagram", "#ed3568", "Instagram"],
  ["fab fa-youtube", "#ff2525", "YouTube"],
  ["fab fa-telegram", "#259bd3", "Telegram"],
  ["fab fa-github", "#171717", "GitHub"],
  ["fab fa-linkedin-in", "#1674cf", "LinkedIn"],
];

const CSS = `
*{
  margin:0;
  padding:0;
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  background:#fff;
}

body{
  background:#fff;
  color:#111;
  font-family:'DM Sans',sans-serif;
  -webkit-font-smoothing:antialiased;
  overflow-x:hidden;
}

a{
  text-decoration:none;
  color:inherit;
}

button,input{
  font:inherit;
}

button{
  cursor:pointer;
  -webkit-tap-highlight-color:transparent;
}

::selection{
  background:#ead8ff;
  color:#111;
}

:focus-visible{
  outline:3px solid #a66ae8;
  outline-offset:5px;
}

.home{
  position:relative;
  isolation:isolate;
  overflow:hidden;
}

/* BACKGROUND */

.ambient{
  position:absolute;
  top:0;
  left:0;
  width:100%;
  height:760px;
  overflow:hidden;
  pointer-events:none;
  z-index:-1;

  background:
    linear-gradient(
      115deg,
      #e3e8ff 0%,
      #f1e5fc 40%,
      #ffe4e9 70%,
      #ffe9d7 100%
    );

  mask-image:linear-gradient(
    to bottom,
    black 0%,
    rgba(0,0,0,.75) 30%,
    transparent 92%
  );

  -webkit-mask-image:linear-gradient(
    to bottom,
    black 0%,
    rgba(0,0,0,.75) 30%,
    transparent 92%
  );
}

.blur{
  position:absolute;
  border-radius:50%;
  filter:blur(90px);
  will-change:transform;
}

.blur-one{
  width:55%;
  height:480px;
  background:#b9a3fa;
  top:-260px;
  left:-10%;
  opacity:.7;
  animation:driftOne 16s ease-in-out infinite alternate;
}

.blur-two{
  width:50%;
  height:430px;
  background:#ffafcb;
  top:-210px;
  right:-5%;
  opacity:.65;
  animation:driftTwo 19s ease-in-out infinite alternate;
}

.blur-three{
  width:40%;
  height:380px;
  background:#ffd2a3;
  top:-250px;
  left:40%;
  opacity:.7;
  animation:driftThree 14s ease-in-out infinite alternate;
}

.ambient::after{
  content:"";
  position:absolute;
  inset:0;
  background:linear-gradient(
    180deg,
    transparent,
    rgba(255,255,255,.35) 42%,
    white 100%
  );
}

@keyframes driftOne{
  from{
    transform:translate3d(0,0,0) scale(1);
  }
  to{
    transform:translate3d(20%,22%,0) scale(1.2);
  }
}

@keyframes driftTwo{
  from{
    transform:translate3d(0,0,0);
  }
  to{
    transform:translate3d(-25%,18%,0);
  }
}

@keyframes driftThree{
  from{
    transform:translate3d(0,0,0);
  }
  to{
    transform:translate3d(-20%,25%,0);
  }
}

/* HERO */

.hero{
  min-height:92vh;
  min-height:92svh;
  display:flex;
  justify-content:center;
  align-items:center;
  flex-direction:column;
  text-align:center;
  padding:100px 24px 110px;
  position:relative;
}

.hero-content{
  width:100%;
  max-width:850px;
}

.hero h1{
  font-family:'Bricolage Grotesque',sans-serif;
  font-size:clamp(76px,12vw,155px);
  line-height:.98;
  font-weight:800;
  letter-spacing:-.075em;
  color:#101010;
  animation:appear .85s cubic-bezier(.22,1,.36,1) both;
}

.hero-description{
  font-size:clamp(18px,2.1vw,25px);
  color:#545454;
  font-weight:400;
  line-height:1.55;
  max-width:540px;
  margin:28px auto 0;
  letter-spacing:-.025em;
  animation:appear .85s .1s cubic-bezier(.22,1,.36,1) both;
}

@keyframes appear{
  from{
    opacity:0;
    transform:translateY(24px);
    filter:blur(5px);
  }
  to{
    opacity:1;
    transform:translateY(0);
    filter:blur(0);
  }
}

/* USERNAME */

.claim-wrapper{
  width:100%;
  max-width:540px;
  margin:36px auto 0;
  animation:appear .85s .2s cubic-bezier(.22,1,.36,1) both;
}

.claim-form{
  display:flex;
  align-items:stretch;
  gap:6px;
  padding:6px;
  border-radius:22px;
  background:#fff;
  border:1px solid #e2e2e2;

  box-shadow:
    0 2px 4px rgba(0,0,0,.025),
    0 10px 35px rgba(0,0,0,.045);

  transition:
    border-color .25s,
    box-shadow .25s;
}

.claim-form:focus-within{
  border-color:#bb79de;
  box-shadow:
    0 0 0 4px rgba(184,100,220,.08),
    0 10px 35px rgba(0,0,0,.05);
}

.input-box{
  flex:1;
  min-width:0;
  display:flex;
  align-items:center;
  padding:0 16px;
  cursor:text;
}

.input-prefix{
  font-size:17px;
  color:#777;
  white-space:nowrap;
  letter-spacing:-.02em;
}

.input-box input{
  width:100%;
  min-width:0;
  outline:none;
  background:none;
  border:none;
  height:54px;
  color:#111;
  font-weight:700;
  font-size:17px;
  letter-spacing:-.025em;
}

.input-box input::placeholder{
  color:#aaa;
  font-weight:500;
}

.primary-button{
  min-height:55px;
  display:inline-flex;
  justify-content:center;
  align-items:center;
  gap:12px;
  padding:0 24px;
  border:none;
  border-radius:16px;
  background:#111;
  color:#fff;
  white-space:nowrap;
  font-weight:700;
  font-size:16px;
  transition:
    transform .25s,
    background .25s,
    box-shadow .25s;
}

.primary-button:hover{
  transform:translateY(-2px);
  background:#282828;
  box-shadow:0 8px 20px rgba(0,0,0,.12);
}

.primary-button:active{
  transform:scale(.97);
}

.primary-button:disabled{
  opacity:.6;
  cursor:wait;
}

.primary-button i{
  font-size:14px;
  transition:transform .25s;
}

.primary-button:hover i{
  transform:translateX(4px);
}

.form-status{
  margin-top:17px;
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:9px;
  color:#727272;
  font-size:14px;
  font-weight:500;
  min-height:22px;
}

.form-status i{
  color:#8c48d9;
  font-size:12px;
}

.small-dot{
  width:3px;
  height:3px;
  background:#999;
  border-radius:50%;
}

.error{
  color:#d53643;
}

.owner{
  display:flex;
  justify-content:center;
  margin-top:32px;
}

.scroll-link{
  position:absolute;
  bottom:35px;
  display:flex;
  gap:10px;
  align-items:center;
  color:#666;
  font-size:14px;
  font-weight:600;
  transition:color .2s;
}

.scroll-link:hover{
  color:#111;
}

.scroll-link i{
  animation:bounce 2.3s ease-in-out infinite;
  font-size:12px;
}

@keyframes bounce{
  0%,100%{
    transform:translateY(0);
  }
  50%{
    transform:translateY(5px);
  }
}

/* CONTENT */

.container{
  width:min(760px,calc(100% - 44px));
  margin:0 auto;
}

.section{
  padding:85px 0 25px;
  scroll-margin-top:15px;
}

.section-title{
  font-family:'Bricolage Grotesque',sans-serif;
  font-size:clamp(36px,5vw,58px);
  font-weight:800;
  line-height:1.1;
  letter-spacing:-.06em;
}

.section-description{
  color:#666;
  font-size:18px;
  line-height:1.6;
  margin-top:15px;
  max-width:540px;
}

.features-list{
  margin-top:38px;
  display:flex;
  flex-direction:column;
  gap:15px;
}

/* FEATURE ROWS */

.feature{
  border:1px solid #e7e7e7;
  background:#fff;
  border-radius:23px;
  overflow:hidden;
  box-shadow:0 4px 16px rgba(0,0,0,.035);
  transition:
    transform .3s,
    border-color .3s,
    box-shadow .3s;
}

.feature:hover{
  border-color:#d5d5d5;
  box-shadow:0 7px 24px rgba(0,0,0,.055);
}

.feature-button{
  width:100%;
  display:flex;
  align-items:center;
  text-align:left;
  gap:18px;
  background:transparent;
  border:0;
  padding:20px 22px;
  color:#111;
}

.feature-icon{
  width:54px;
  height:54px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  font-size:22px;
  border-radius:15px;
  transition:transform .3s;
}

.feature:hover .feature-icon{
  transform:rotate(-5deg) scale(1.05);
}

.feature-name{
  font-size:20px;
  font-weight:700;
  letter-spacing:-.035em;
  line-height:1.3;
  flex:1;
}

.feature-arrow{
  color:#999;
  font-size:16px;
  transition:transform .35s;
}

.feature.active .feature-arrow{
  transform:rotate(45deg);
  color:#111;
}

.feature-content{
  display:grid;
  grid-template-rows:0fr;
  transition:grid-template-rows .4s cubic-bezier(.22,1,.36,1);
}

.feature.active .feature-content{
  grid-template-rows:1fr;
}

.feature-inner{
  min-height:0;
  overflow:hidden;
}

.feature-details{
  padding:0 28px 28px 94px;
}

.feature-details>p{
  font-size:17px;
  line-height:1.7;
  color:#5a5a5a;
}

.feature-example{
  margin-top:22px;
}

/* BADGES */

.badges{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:10px;
}

.badge{
  display:inline-flex;
  align-items:center;
  gap:8px;
  padding:6px 16px;
  border-radius:50px;
  font-weight:700;
  font-size:14px;
  border:1px solid #ddd;
  color:#555;
}

.badge-coder{
  color:#111;
  border:1.5px solid transparent;

  background:
    linear-gradient(#fff,#fff) padding-box,
    linear-gradient(110deg,#ac39e8,#ff3988,#ff9400)
    border-box;
}

.badge-coder i{
  color:#ba36df;
}

.badge-score{
  color:#9f7500;
  border-color:#d9a000;
}

.bio-example{
  margin-top:15px;
  font-size:16px;
  line-height:1.65;
  color:#626262;
}

/* SOCIAL ICONS */

.socials{
  display:flex;
  flex-wrap:wrap;
  gap:12px;
}

.social-icon{
  width:49px;
  height:49px;
  display:grid;
  place-items:center;
  border:1px solid #e5e5e5;
  border-radius:14px;
  font-size:21px;
  background:#fff;
  transition:transform .25s;
}

.social-icon:hover{
  transform:translateY(-5px);
}

/* MUSIC */

.music-example{
  display:flex;
  align-items:center;
  gap:15px;
  padding:14px;
  background:#fafafa;
  border:1px solid #eaeaea;
  border-radius:17px;
}

.music-icon{
  width:54px;
  height:54px;
  display:grid;
  place-items:center;
  background:#efefef;
  color:#111;
  font-size:23px;
  border-radius:13px;
  flex-shrink:0;
}

.music-info{
  display:flex;
  flex-direction:column;
  gap:3px;
  flex:1;
}

.music-info small{
  font-size:10px;
  color:#888;
  font-weight:700;
  letter-spacing:1.3px;
}

.music-info strong{
  font-size:17px;
  letter-spacing:-.03em;
}

.music-info span{
  font-size:14px;
  color:#777;
}

.equalizer{
  display:flex;
  align-items:center;
  gap:3px;
  height:28px;
  padding-right:8px;
}

.equalizer span{
  width:3px;
  height:8px;
  background:#222;
  border-radius:8px;
  animation:equalize 1s ease-in-out infinite alternate;
}

.equalizer span:nth-child(2){
  animation-delay:-.4s;
}

.equalizer span:nth-child(3){
  animation-delay:-.7s;
}

.equalizer span:nth-child(4){
  animation-delay:-.2s;
}

@keyframes equalize{
  from{height:5px}
  to{height:23px}
}

/* SHARING */

.share-example{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding:13px 16px;
  border:1px solid #e6e6e6;
  border-radius:16px;
}

.share-example span{
  font-size:15px;
  font-weight:600;
  overflow-wrap:anywhere;
}

.share-actions{
  display:flex;
  gap:8px;
}

.share-actions button{
  border:0;
  background:#f2f2f2;
  width:43px;
  height:43px;
  display:grid;
  place-items:center;
  border-radius:12px;
  color:#111;
  font-size:17px;
  transition:background .2s;
}

.share-actions button:hover{
  background:#e5e5e5;
}

.share-message{
  font-size:13px;
  margin-top:9px;
  color:#666;
  overflow-wrap:anywhere;
}

/* ANALYTICS */

.analytics{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:10px;
}

.stat{
  padding:17px;
  border:1px solid #eaeaea;
  border-radius:16px;
  background:#fafafa;
}

.stat small{
  font-size:13px;
  color:#777;
}

.stat strong{
  display:block;
  font-size:26px;
  font-weight:800;
  letter-spacing:-.055em;
  margin-top:4px;
}

.example-label{
  display:block;
  margin-top:10px;
  color:#858585;
  font-size:12px;
}

/* FAQ */

.faq-list{
  margin-top:35px;
}

.faq-item{
  border-bottom:1px solid #e7e7e7;
}

.faq-button{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:20px;
  text-align:left;
  width:100%;
  padding:24px 0;
  border:0;
  background:none;
  font-size:19px;
  font-weight:700;
  color:#111;
  letter-spacing:-.03em;
}

.faq-button i{
  color:#888;
  font-size:15px;
  transition:transform .3s;
}

.faq-item.active .faq-button i{
  transform:rotate(45deg);
}

.faq-content{
  display:grid;
  grid-template-rows:0fr;
  transition:grid-template-rows .35s ease;
}

.faq-item.active .faq-content{
  grid-template-rows:1fr;
}

.faq-inner{
  min-height:0;
  overflow:hidden;
}

.faq-inner p{
  padding:0 25px 24px 0;
  line-height:1.75;
  color:#666;
  font-size:16px;
}

/* FINAL SECTION */

.final-section{
  position:relative;
  padding:130px 22px 100px;
  text-align:center;
  overflow:hidden;
  isolation:isolate;
}

.final-section::before{
  content:"";
  position:absolute;
  inset:0;
  z-index:-1;

  background:
    radial-gradient(
      ellipse at 20% 120%,
      #eee3ff,
      transparent 65%
    ),
    radial-gradient(
      ellipse at 85% 120%,
      #ffe3e7,
      transparent 65%
    );
}

.final-section h2{
  font-family:'Bricolage Grotesque',sans-serif;
  font-size:clamp(43px,7vw,85px);
  font-weight:800;
  line-height:1.06;
  letter-spacing:-.065em;
}

.final-section>p{
  color:#666;
  font-size:18px;
  line-height:1.6;
  margin:18px auto 30px;
}

.footer{
  padding:28px 22px;
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:center;
  gap:8px;
  text-align:center;
  font-size:14px;
  color:#777;
}

.footer a{
  color:#222;
  font-weight:700;
}

.footer a:hover{
  text-decoration:underline;
}

/* SCROLL ANIMATIONS */

.reveal{
  opacity:1;
  transform:none;
}

.motion-enabled .reveal:not(.visible){
  opacity:0;
  transform:translateY(30px);
}

.motion-enabled .reveal{
  transition:
    opacity .7s ease,
    transform .7s cubic-bezier(.22,1,.36,1);
}

/* MOBILE */

@media(max-width:640px){

  .ambient{
    height:600px;
  }

  .hero{
    min-height:90svh;
    padding:90px 20px 100px;
  }

  .hero h1{
    font-size:clamp(72px,20vw,105px);
  }

  .hero-description{
    font-size:18px;
    margin-top:21px;
    max-width:350px;
  }

  .claim-wrapper{
    margin-top:29px;
    max-width:400px;
  }

  .claim-form{
    flex-direction:column;
    padding:0;
    gap:11px;
    border:none;
    background:none;
    box-shadow:none;
  }

  .claim-form:focus-within{
    box-shadow:none;
  }

  .input-box{
    padding:0 18px;
    border:1px solid #dedede;
    background:#fff;
    border-radius:17px;
    box-shadow:0 4px 15px rgba(0,0,0,.035);
  }

  .input-box:focus-within{
    border-color:#b15ce1;
    box-shadow:0 0 0 4px #b15ce112;
  }

  .input-box input{
    height:57px;
    font-size:16px;
  }

  .input-prefix{
    font-size:16px;
  }

  .primary-button{
    min-height:56px;
    border-radius:17px;
  }

  .claim-form .primary-button{
    width:100%;
  }

  .form-status{
    font-size:13px;
    margin-top:16px;
  }

  .container{
    width:calc(100% - 34px);
  }

  .section{
    padding:60px 0 15px;
  }

  .section-title{
    font-size:38px;
  }

  .section-description{
    font-size:16px;
    margin-top:13px;
  }

  .features-list{
    margin-top:28px;
    gap:13px;
  }

  .feature{
    border-radius:19px;
  }

  .feature-button{
    padding:16px;
    gap:13px;
  }

  .feature-icon{
    width:46px;
    height:46px;
    border-radius:13px;
    font-size:19px;
  }

  .feature-name{
    font-size:17px;
  }

  .feature-arrow{
    font-size:14px;
  }

  .feature-details{
    padding:0 17px 21px;
  }

  .feature-details>p{
    font-size:15px;
  }

  .feature-example{
    margin-top:17px;
  }

  .badge{
    padding:5px 12px;
    font-size:13px;
  }

  .bio-example{
    font-size:15px;
  }

  .socials{
    gap:9px;
  }

  .social-icon{
    width:44px;
    height:44px;
    font-size:19px;
    border-radius:12px;
  }

  .analytics{
    gap:7px;
  }

  .stat{
    padding:12px 9px;
    border-radius:12px;
  }

  .stat strong{
    font-size:22px;
  }

  .stat small{
    font-size:11px;
  }

  .faq-button{
    font-size:17px;
    padding:21px 0;
  }

  .faq-inner p{
    font-size:15px;
  }

  .final-section{
    padding:95px 20px 75px;
  }

  .final-section>p{
    font-size:16px;
  }

  .footer{
    font-size:13px;
  }
}

@media(max-width:360px){

  .hero h1{
    font-size:67px;
  }

  .feature-button{
    gap:10px;
    padding:14px;
  }

  .feature-name{
    font-size:16px;
  }

  .feature-icon{
    width:40px;
    height:40px;
  }

  .section-title{
    font-size:34px;
  }

  .social-icon{
    width:40px;
    height:40px;
  }

}

@media(prefers-reduced-motion:reduce){

  html{
    scroll-behavior:auto;
  }

  *,
  *::before,
  *::after{
    animation:none!important;
    transition:none!important;
  }

  .motion-enabled .reveal{
    opacity:1!important;
    transform:none!important;
  }

}
`;

function Claim() {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();

    if (busy) return;

    const name = username.trim();

    if (!name) {
      window.location.href = "/create";
      return;
    }

    if (name.length < 3) {
      setError("Username must contain at least 3 characters.");
      return;
    }

    setBusy(true);
    setError("");

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 8000);

    try {
      const response = await fetch(
        `/api/check-username?username=${encodeURIComponent(name)}`,
        {
          cache: "no-store",
          signal: controller.signal,
        }
      );

      if (response.ok) {
        const data = await response.json();

        if (data.available === false) {
          setError("This username is taken. Try another one.");
          setBusy(false);
          return;
        }
      }
    } catch {
      // Continue to the creation page for final validation.
    } finally {
      clearTimeout(timeout);
    }

    window.location.href =
      `/create?username=${encodeURIComponent(name)}`;
  }

  return (
    <div className="claim-wrapper">
      <form className="claim-form" onSubmit={submit}>
        <label className="input-box">
          <span className="input-prefix">
            linkitin.site/
          </span>

          <input
            type="text"
            name="username"
            value={username}
            placeholder="yourname"
            maxLength={24}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={busy}
            aria-label="Choose your username"
            aria-invalid={Boolean(error)}
            aria-describedby="username-status"
            onChange={(e) => {
              setUsername(
                e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9_-]/g, "")
              );

              setError("");
            }}
          />
        </label>

        <button
          className="primary-button"
          disabled={busy}
          type="submit"
        >
          {busy ? (
            <>
              <i className="fas fa-spinner fa-spin" />
              Checking
            </>
          ) : (
            <>
              Claim my link
              <i className="fas fa-arrow-right" />
            </>
          )}
        </button>
      </form>

      <div
        id="username-status"
        className={`form-status ${error ? "error" : ""}`}
        role="status"
        aria-live="polite"
      >
        {error || (
          <>
            <i className="fas fa-check" />
            Completely free
            <span className="small-dot" />
            No login required
          </>
        )}
      </div>
    </div>
  );
}

function ShareExample({ username }) {
  const [message, setMessage] = useState("");

  const url = username
    ? `https://linkitin.site/${encodeURIComponent(username)}`
    : "https://linkitin.site";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copied!");
    } catch {
      setMessage(url);
    }
  }

  async function shareLink() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Linkitin",
          text: "Check out Linkitin",
          url,
        });

        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    await copyLink();
  }

  return (
    <>
      <div className="share-example">
        <span>
          {url.replace("https://", "")}
        </span>

        <div className="share-actions">
          <button
            type="button"
            onClick={copyLink}
            aria-label="Copy link"
          >
            <i className="far fa-copy" />
          </button>

          <button
            type="button"
            onClick={shareLink}
            aria-label="Share link"
          >
            <i className="fas fa-share-nodes" />
          </button>
        </div>
      </div>

      <p className="share-message" role="status">
        {message}
      </p>
    </>
  );
}

function FeatureExample({ type, username }) {
  if (type === "profile") {
    return (
      <>
        <div className="badges">
          <span className="badge">
            <i className="fas fa-user" />
            19 y/o
          </span>

          <span className="badge badge-coder">
            <i className="fas fa-bolt" />
            Coder
          </span>

          <span className="badge badge-score">
            <i className="fas fa-bolt" />
            8460
          </span>
        </div>

        <p className="bio-example">
          Student by day, developer by night.
          Always building something new.
        </p>
      </>
    );
  }

  if (type === "social") {
    return (
      <div className="socials">
        {SOCIALS.map(([icon, color, name]) => (
          <span
            key={name}
            className="social-icon"
            style={{ color }}
            role="img"
            aria-label={name}
            title={name}
          >
            <i className={icon} />
          </span>
        ))}
      </div>
    );
  }

  if (type === "music") {
    return (
      <div className="music-example">
        <div className="music-icon">
          <i className="fas fa-music" />
        </div>

        <div className="music-info">
          <small>FAVOURITE ONE</small>
          <strong>Stay</strong>
          <span>King</span>
        </div>

        <div className="equalizer" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  }

  if (type === "share") {
    return <ShareExample username={username} />;
  }

  if (type === "analytics") {
    return (
      <>
        <div className="analytics">
          <div className="stat">
            <small>Views</small>
            <strong>2,480</strong>
          </div>

          <div className="stat">
            <small>Clicks</small>
            <strong>864</strong>
          </div>

          <div className="stat">
            <small>Itin score</small>
            <strong>8460</strong>
          </div>
        </div>

        <small className="example-label">
          Example analytics
        </small>
      </>
    );
  }

  return null;
}

function FeatureList({ username }) {
  const [active, setActive] = useState(0);

  return (
    <div className="features-list">
      {FEATURES.map((feature, index) => {
        const opened = active === index;

        return (
          <article
            className={`feature ${opened ? "active" : ""}`}
            key={feature.title}
          >
            <button
              type="button"
              className="feature-button"
              aria-expanded={opened}
              aria-controls={`feature-${index}`}
              onClick={() => {
                setActive(opened ? -1 : index);
              }}
            >
              <span
                className="feature-icon"
                style={{
                  background: feature.bg,
                  color: feature.color,
                }}
              >
                <i className={feature.icon} />
              </span>

              <span className="feature-name">
                {feature.title}
              </span>

              <i className="fas fa-plus feature-arrow" />
            </button>

            <div
              id={`feature-${index}`}
              className="feature-content"
              aria-hidden={!opened}
              {...(!opened ? { inert: "" } : {})}
            >
              <div className="feature-inner">
                <div className="feature-details">
                  <p>{feature.description}</p>

                  <div className="feature-example">
                    <FeatureExample
                      type={feature.type}
                      username={username}
                    />
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function FAQ() {
  const [active, setActive] = useState(-1);

  return (
    <div className="faq-list">
      {FAQS.map(([question, answer], index) => {
        const opened = active === index;

        return (
          <div
            className={`faq-item ${opened ? "active" : ""}`}
            key={question}
          >
            <button
              type="button"
              className="faq-button"
              aria-expanded={opened}
              aria-controls={`faq-${index}`}
              onClick={() => {
                setActive(opened ? -1 : index);
              }}
            >
              {question}
              <i className="fas fa-plus" />
            </button>

            <div
              id={`faq-${index}`}
              className="faq-content"
              aria-hidden={!opened}
            >
              <div className="faq-inner">
                <p>{answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  const [me, setMe] = useState(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem("mws_v6") || "null"
      );

      if (
        stored?.username &&
        typeof stored.username === "string" &&
        /^[a-z0-9_-]{3,24}$/i.test(stored.username)
      ) {
        setMe(stored);
      }
    } catch {
      // Local storage unavailable.
    }
  }, []);

  useEffect(() => {
    const home = document.querySelector(".home");

    if (
      !home ||
      !("IntersectionObserver" in window) ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const elements = home.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -25px 0px",
      }
    );

    home.classList.add("motion-enabled");

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
      home.classList.remove("motion-enabled");
    };
  }, []);

  const pageUrl = me?.username
    ? `/${encodeURIComponent(me.username)}`
    : "/create";

  return (
    <>
      <Head>
        <title>
          Linkitin — One link. Everything you.
        </title>

        <meta name="description" content={DESC} />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />

        <meta name="theme-color" content="#ffffff" />

        <meta name="robots" content="index, follow" />

        <link
          rel="canonical"
          href="https://linkitin.site"
        />

        <link rel="icon" href="/icon.png" />

        <link
          rel="apple-touch-icon"
          href="/icon.png"
        />

        <link
          rel="manifest"
          href="/manifest.json"
        />

        <meta property="og:type" content="website" />

        <meta
          property="og:title"
          content="Linkitin — One link. Everything you."
        />

        <meta
          property="og:description"
          content={DESC}
        />

        <meta
          property="og:url"
          content="https://linkitin.site"
        />

        <meta
          property="og:image"
          content="https://linkitin.site/og-image.png"
        />

        <meta
          name="twitter:card"
          content="summary_large_image"
        />

        <meta
          name="twitter:title"
          content="Linkitin — One link. Everything you."
        />

        <meta
          name="twitter:description"
          content={DESC}
        />

        <meta
          name="twitter:image"
          content="https://linkitin.site/og-image.png"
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
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700;800&display=swap"
        />

        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />

        <style
          dangerouslySetInnerHTML={{ __html: CSS }}
        />
      </Head>

      <main className="home">
        <div className="ambient" aria-hidden="true">
          <div className="blur blur-one" />
          <div className="blur blur-two" />
          <div className="blur blur-three" />
        </div>

        <section className="hero">
          <div className="hero-content">
            <h1>Linkitin</h1>

            <p className="hero-description">
              One link for your socials, your work
              and the song you have on repeat.
            </p>

            {me?.username ? (
              <div className="owner">
                <a
                  className="primary-button"
                  href={pageUrl}
                >
                  Open my page
                  <i className="fas fa-arrow-right" />
                </a>
              </div>
            ) : (
              <Claim />
            )}
          </div>

          <a href="#features" className="scroll-link">
            Explore features
            <i className="fas fa-arrow-down" />
          </a>
        </section>

        <div className="container">
          <section
            className="section reveal"
            id="features"
          >
            <h2 className="section-title">
              More than a link.
            </h2>

            <p className="section-description">
              Everything that makes your page yours.
              Tap a feature to explore it.
            </p>

            <FeatureList username={me?.username} />
          </section>

          <section
            className="section reveal"
            id="faq"
          >
            <h2 className="section-title">
              Good to know.
            </h2>

            <p className="section-description">
              A few answers before you get started.
            </p>

            <FAQ />
          </section>
        </div>

        <section className="final-section reveal">
          <h2>
            Your link.
            <br />
            Your way.
          </h2>

          <p>
            Free to create. No account needed.
          </p>

          <a
            href={pageUrl}
            className="primary-button"
          >
            {me?.username
              ? "Open my page"
              : "Create your profile"}

            <i className="fas fa-arrow-right" />
          </a>
        </section>

        <footer className="footer">
          <span>
            © {new Date().getFullYear()} Linkitin
          </span>

          <span>·</span>

          <span>
            Built by{" "}
            <a
              href="https://samarthags.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              Samartha GS
            </a>
          </span>
        </footer>
      </main>
    </>
  );
}
