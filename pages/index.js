import Head from "next/head";
import { useEffect, useRef, useState } from "react";

const SITE = "https://linkitin.site";

const DESCRIPTION =
  "Create one personal page for your photos, interests, skills, social links, projects and favourite Spotify track. Free. No login required.";

const PROFILE_COUNT = 10032;

const SOCIALS = [
  ["Instagram", "fab fa-instagram", "#eb3671"],
  ["GitHub", "fab fa-github", "#151515"],
  ["YouTube", "fab fa-youtube", "#ed2525"],
  ["Telegram", "fab fa-telegram", "#239bd3"],
  ["Discord", "fab fa-discord", "#5865f2"],
];

const CHART = [
  23, 45, 35, 56, 48, 69,
  54, 85, 68, 92, 81, 100,
];

/* ========================================
   SCROLL ANIMATION
======================================== */

function Reveal({ children, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      element.classList.add("visible");
      return;
    }

    element.classList.add("motion-ready");

    const observer = new IntersectionObserver(
      ([entry]) => {
        element.classList.toggle(
          "visible",
          entry.isIntersecting
        );
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={`reveal ${className}`}
    >
      {children}
    </section>
  );
}

/* ========================================
   ANIMATED LINKITIN
======================================== */

function AnimatedTitle() {
  return (
    <h1 className="hero-title" aria-label="Linkitin">
      {"Linkitin".split("").map((letter, index) => (
        <span
          key={index}
          aria-hidden="true"
          style={{
            "--delay": `${index * 85}ms`,
          }}
        >
          {letter}
        </span>
      ))}
    </h1>
  );
}

/* ========================================
   ANIMATED COUNTER
======================================== */

function Counter() {
  const [count, setCount] = useState(PROFILE_COUNT);

  useEffect(() => {
    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const start = performance.now();

    let frame;

    function animate(now) {
      const progress = Math.min(
        Math.max((now - start) / 2000, 0),
        1
      );

      const eased =
        1 - Math.pow(1 - progress, 4);

      setCount(Math.round(PROFILE_COUNT * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="counter">
      <span className="counter-label">
        Profiles created
      </span>

      <strong>
        {count.toLocaleString("en-US")}
      </strong>

      <small>Demo count</small>
    </div>
  );
}

/* ========================================
   CLAIM USERNAME
======================================== */

function Claim({ username, setUsername, id }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef(null);
  const pending = useRef(null);

  useEffect(() => {
    return () => pending.current?.abort();
  }, []);

  async function submit(event) {
    event.preventDefault();

    if (busy || pending.current) return;

    const name = username.trim();

    if (name && name.length < 3) {
      setError("Use at least 3 characters.");
      inputRef.current?.focus();
      return;
    }

    const controller = new AbortController();

    pending.current = controller;

    setBusy(true);
    setError("");

    const timeout = setTimeout(() => {
      controller.abort();
    }, 8000);

    const animation = new Promise((resolve) => {
      setTimeout(resolve, 320);
    });

    try {
      if (name) {
        const response = await fetch(
          `/api/check-username?username=${encodeURIComponent(name)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Request failed");
        }

        const data = await response.json();

        if (data.available === false) {
          setError(
            "That username is already taken."
          );
          return;
        }

        if (data.available !== true) {
          throw new Error("Invalid response");
        }
      }

      await animation;

      if (controller.signal.aborted) return;

      window.location.assign(
        name
          ? `/create?username=${encodeURIComponent(name)}`
          : "/create"
      );
    } catch {
      setError(
        "Couldn't check that name. Please try again."
      );
    } finally {
      clearTimeout(timeout);
      pending.current = null;
      setBusy(false);
    }
  }

  return (
    <div className="claim">
      <form onSubmit={submit}>
        <label
          className="username-field"
          htmlFor={id}
        >
          <span>linkitin.site/</span>

          <input
            ref={inputRef}
            id={id}
            name="username"
            value={username}
            placeholder="yourname"
            maxLength={24}
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            readOnly={busy}
            aria-label="Choose your username"
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-status`}
            onChange={(event) => {
              setUsername(
                event.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9_-]/g, "")
              );

              setError("");
            }}
          />
        </label>

        <button
          type="submit"
          className="claim-button"
          disabled={busy}
          aria-busy={busy}
        >
          <span>
            {busy
              ? username
                ? "Checking..."
                : "Opening..."
              : "Claim my link"}
          </span>

          <b className="claim-arrow">
            {busy ? (
              <i className="fas fa-spinner fa-spin" />
            ) : (
              "↗"
            )}
          </b>
        </button>
      </form>

      <div
        id={`${id}-status`}
        className={`claim-status ${error ? "error" : ""}`}
        role="status"
      >
        {error || (
          <>
            <i className="fas fa-check" />

            Free to create

            <span className="dot" />

            No login needed
          </>
        )}
      </div>
    </div>
  );
}

/* ========================================
   WHAT IS LINKITIN
======================================== */

function LinkMerge() {
  return (
    <Reveal className="how-section">
      <div className="how-copy">
        <h2>What is Linkitin?</h2>

        <p>
          Linkitin gives you one personal page
          to show the world who you are.
        </p>

        <p>
          Share your name, photos, skills, hobbies,
          favourite games and the music you love.
          Bring your social accounts, projects and
          promotions together in one place.
        </p>

        <p>
          Whether you want to grow your audience,
          showcase your work or connect with friends,
          all it takes is one link.
        </p>
      </div>

      <div
        className="merge-stage"
        aria-hidden="true"
      >
        <div className="merge-socials">
          {SOCIALS.map(([name, icon, color], index) => (
            <div
              key={name}
              className="merge-social"
              style={{
                color,
                "--position": index - 2,
                "--delay": `${index * 120}ms`,
              }}
            >
              <i className={icon} />
            </div>
          ))}
        </div>

        <div
          className="merge-piece"
          style={{ "--i": 0 }}
        >
          <i className="far fa-image" />
          Samarth · Bengaluru
        </div>

        <div
          className="merge-piece"
          style={{ "--i": 1 }}
        >
          <i className="fas fa-code" />
          Full Stack Developer
        </div>

        <div
          className="merge-piece"
          style={{ "--i": 2 }}
        >
          <i className="fas fa-camera" />
          Photography · Travelling
        </div>

        <div
          className="merge-piece"
          style={{ "--i": 3 }}
        >
          <i className="fas fa-gamepad" />
          Favourite game · Chess
        </div>

        <div
          className="merge-piece spotify-piece"
          style={{ "--i": 4 }}
        >
          <i className="fab fa-spotify" />
          Stay · King
        </div>

        <div
          className="merge-piece"
          style={{ "--i": 5 }}
        >
          <i className="fas fa-bullhorn" />
          My latest project ↗
        </div>

        <div className="merge-core">
          <span className="pulse-ring" />

          <i className="fas fa-link" />
        </div>

        <div className="merge-result">
          <i className="fas fa-link" />

          <span>
            linkitin.site/<strong>samartha</strong>
          </span>
        </div>

        <div className="merge-caption">
          Everything about you. One link.
        </div>
      </div>
    </Reveal>
  );
}

/* ========================================
   MEMORABLE USERNAME
======================================== */

function UsernameSection({ username }) {
  return (
    <Reveal className="feature username-section">
      <div className="feature-copy">
        <span className="section-label">
          <i className="fas fa-at" />
          Your address
        </span>

        <h2>
          A name friends
          <br />
          remember.
        </h2>

        <p>
          Choose a username that feels like you.
          Something easy to say, easy to remember
          and easy to share.
        </p>

        <p>
          Use the same address in your Instagram
          bio, portfolio, résumé or group chat.
        </p>
      </div>

      <div className="feature-art">
        <a href="#top" className="username-example">
          <span>linkitin.site/</span>

          <strong>
            {username || "yourname"}
          </strong>

          <span className="typing-cursor" />
        </a>
      </div>
    </Reveal>
  );
}

/* ========================================
   IDENTITY
======================================== */

function IdentitySection() {
  return (
    <Reveal className="feature reverse identity-section">
      <div className="feature-copy">
        <span className="section-label">
          <i className="fas fa-user" />
          Your identity
        </span>

        <h2>
          More than
          <br />
          a username.
        </h2>

        <p>
          Let people meet the person behind your
          links. Add your photo, interests, skills
          and a few things that make you unique.
        </p>

        <p>
          Write your own introduction or start
          with an AI-assisted bio.
        </p>
      </div>

      <div className="feature-art">
        <div className="identity-example">
          <div className="identity-name">
            Samarth
          </div>

          <div className="identity-location">
            <i className="fas fa-location-dot" />
            Bengaluru, India
          </div>

          <blockquote>
            “I build websites, take photos on
            weekends and rarely turn down a
            game of chess.”
          </blockquote>

          <div className="identity-interests">
            <span>
              <i className="fas fa-code" />
              Coding
            </span>

            <span>
              <i className="fas fa-camera" />
              Photography
            </span>

            <span>
              <i className="fas fa-gamepad" />
              Gaming
            </span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ========================================
   SOCIAL LINKS AND PROMOTIONS
======================================== */

function SocialSection() {
  return (
    <Reveal className="feature social-section">
      <div className="feature-copy">
        <span className="section-label">
          <i className="fas fa-link" />
          Social links
        </span>

        <h2>
          Give your work
          <br />
          a home.
        </h2>

        <p>
          Bring your Instagram, YouTube, GitHub
          and other social accounts together.
        </p>

        <p>
          Promote a new project, share a video
          or help people discover your latest work.
        </p>
      </div>

      <div className="feature-art">
        <div className="social-example">
          <div className="social-icons">
            {SOCIALS.map(([name, icon, color], index) => (
              <span
                key={name}
                title={name}
                aria-label={name}
                role="img"
                style={{
                  color,
                  "--delay": `${index * 130}ms`,
                }}
              >
                <i className={icon} />
              </span>
            ))}
          </div>

          <a
            href={CONFIG.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="portfolio-link"
          >
            <span>
              <i className="fas fa-globe" />
              Samartha’s portfolio
            </span>

            <span>↗</span>
          </a>
        </div>
      </div>
    </Reveal>
  );
}

/* ========================================
   STATIC SPOTIFY SECTION
======================================== */

function SpotifySection() {
  return (
    <Reveal className="feature reverse spotify-section">
      <div className="feature-copy">
        <span className="section-label">
          <i className="fab fa-spotify" />
          Spotify
        </span>

        <h2>
          On repeat.
        </h2>

        <p>
          Some songs say more about you than
          a paragraph ever could.
        </p>

        <p>
          Add your favourite Spotify track and
          let friends discover what you have
          been listening to.
        </p>
      </div>

      <div className="feature-art">
        <div className="spotify-example">
          <i className="fab fa-spotify spotify-logo" />

          <div className="spotify-info">
            <small>Favourite Spotify track</small>

            <strong>Stay</strong>

            <span>King</span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ========================================
   SHARE SECTION
======================================== */

function ShareSection({ username }) {
  const [status, setStatus] = useState("");

  const url = username
    ? `${SITE}/${encodeURIComponent(username)}`
    : SITE;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);

      setStatus("Link copied!");
    } catch {
      setStatus(`Copy this address: ${url}`);
    }
  }

  async function shareLink() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Linkitin",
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
    <Reveal className="feature sharing-section">
      <div className="feature-copy">
        <span className="section-label">
          <i className="fas fa-share-nodes" />
          Sharing
        </span>

        <h2>
          One tap.
          <br />
          Any platform.
        </h2>

        <p>
          Send your link through your favourite
          app, add it to your social bio or let
          someone scan your profile QR code.
        </p>
      </div>

      <div className="feature-art">
        <div className="share-example">
          <div className="share-address">
            {url.replace("https://", "")}
          </div>

          <div className="share-actions">
            <button
              type="button"
              onClick={copyLink}
            >
              <i className="far fa-copy" />

              Copy link
            </button>

            <button
              type="button"
              onClick={shareLink}
            >
              <i className="fas fa-share-nodes" />

              Share
            </button>
          </div>

          <small role="status">{status}</small>
        </div>
      </div>
    </Reveal>
  );
}

/* ========================================
   ANALYTICS
======================================== */

function AnalyticsSection() {
  return (
    <Reveal className="feature reverse analytics-section">
      <div className="feature-copy">
        <span className="section-label">
          <i className="fas fa-chart-simple" />
          Analytics
        </span>

        <h2>
          See what
          <br />
          gets a click.
        </h2>

        <p>
          Understand how visitors interact with
          your page. Track profile visits, link
          clicks, song plays, shares and your
          Itin score.
        </p>

        <p>
          Your analytics are available through
          your editing browser.
        </p>
      </div>

      <div className="feature-art">
        <div className="analytics-example">
          <div className="chart-heading">
            <strong>Profile activity</strong>

            <small>Example data</small>
          </div>

          <div className="chart">
            {CHART.map((height, index) => (
              <div
                key={index}
                className="chart-bar"
                style={{
                  height: `${height}%`,
                  "--delay": `${index * 65}ms`,
                }}
              />
            ))}
          </div>

          <div className="chart-labels">
            <span>Mon</span>
            <span>Wed</span>
            <span>Fri</span>
            <span>Sun</span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ========================================
   BENEFITS
======================================== */

function Benefits() {
  const items = [
    {
      icon: "fas fa-user-check",
      title: "No login.",
      text: "Create your page without an email address or password.",
      color: "#9447d6",
    },
    {
      icon: "fas fa-ban",
      title: "No ads.",
      text: "Keep the attention on your content and the people visiting it.",
      color: "#e34c75",
    },
    {
      icon: "fas fa-shield-halved",
      title: "Private editing.",
      text: "Your editing access stays in your browser. Your published page is public.",
      color: "#4076df",
    },
    {
      icon: "fas fa-mobile-screen",
      title: "Every screen.",
      text: "Your page adapts to mobile phones, tablets and desktop screens.",
      color: "#bd751b",
    },
    {
      icon: "fas fa-wand-magic-sparkles",
      title: "AI-assisted bio.",
      text: "Turn a few words about yourself into a personal introduction.",
      color: "#ad46cb",
    },
    {
      icon: "fas fa-gift",
      title: "Free to use.",
      text: "Create and share your personal Linkitin page without a subscription.",
      color: "#171717",
    },
  ];

  return (
    <section className="benefits" id="privacy">
      <Reveal>
        <h2>
          Simple from
          <br />
          the start.
        </h2>
      </Reveal>

      <div className="benefits-grid">
        {items.map((item, index) => (
          <Reveal
            key={item.title}
            className="benefit"
            delay={(index % 3) * 90}
          >
            <i
              className={item.icon}
              style={{ color: item.color }}
            />

            <h3>{item.title}</h3>

            <p>{item.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const CONFIG = {
  portfolio: "https://samarthags.in",
};

/* ========================================
   COMPLETE STYLING
======================================== */

const CSS = `
*{
  margin:0;
  padding:0;
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  scroll-padding-top:24px;
  background:#fff;
}

body{
  background:#fff;
  color:#111;
  font-family:"DM Sans",sans-serif;
  -webkit-font-smoothing:antialiased;
  -moz-osx-font-smoothing:grayscale;
  text-rendering:optimizeLegibility;
}

a{
  color:inherit;
  text-decoration:none;
}

button,input{
  font:inherit;
  color:inherit;
}

button{
  cursor:pointer;
  border:0;
  background:none;
  -webkit-tap-highlight-color:transparent;
}

::selection{
  background:#e9dcff;
  color:#111;
}

:focus-visible{
  outline:3px solid #a459d8;
  outline-offset:5px;
}

.home{
  --ease:cubic-bezier(.22,1,.36,1);
  --heading:"Plus Jakarta Sans",sans-serif;
  --purple:#8041c5;
  --muted:#625f68;
  --border:#ecebef;

  width:100%;
  overflow:clip;
  isolation:isolate;
  position:relative;
}

.container{
  width:min(1080px,calc(100% - 100px));
  margin:auto;
}

.home h2{
  font-family:var(--heading);
  font-size:clamp(40px,5vw,67px);
  font-weight:800;
  line-height:1.1;
  letter-spacing:-.05em;
  text-wrap:balance;
}

.home p{
  color:var(--muted);
  font-size:clamp(17px,1.5vw,20px);
  line-height:1.75;
  letter-spacing:-.015em;
}

.home small{
  font-size:13px;
  color:#777;
}

/* HERO BACKGROUND */

.hero{
  min-height:100vh;
  min-height:100svh;
  position:relative;
  isolation:isolate;
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:center;
  text-align:center;
  padding:160px 24px 110px;
}

.hero-background{
  position:absolute;
  inset:0 0 15%;
  overflow:hidden;
  pointer-events:none;
  z-index:-1;

  background:linear-gradient(
    115deg,
    #d6d6ff 0%,
    #edd9f8 40%,
    #ffd6de 72%,
    #ffdfc5 100%
  );

  mask-image:linear-gradient(
    to bottom,
    black,
    transparent 92%
  );

  -webkit-mask-image:linear-gradient(
    to bottom,
    black,
    transparent 92%
  );
}

.light{
  position:absolute;
  border-radius:50%;
  filter:blur(92px);
  will-change:transform;
}

.light-one{
  width:70%;
  height:520px;
  left:-22%;
  top:-330px;
  background:#af93f4;
  opacity:.7;
  animation:lightOne 18s ease-in-out infinite alternate;
}

.light-two{
  width:65%;
  height:510px;
  right:-15%;
  top:-290px;
  background:#ffb4ca;
  opacity:.65;
  animation:lightTwo 22s ease-in-out infinite alternate;
}

.light-three{
  width:60%;
  height:470px;
  top:-300px;
  left:36%;
  background:#ffbf99;
  opacity:.65;
  animation:lightThree 19s ease-in-out infinite alternate;
}

.light-four{
  width:60%;
  height:380px;
  top:0;
  left:-15%;
  background:#c5d8ff;
  opacity:.45;
  animation:lightTwo 25s ease-in-out infinite alternate-reverse;
}

@keyframes lightOne{
  to{
    transform:translate3d(28%,20%,0) scale(1.15);
  }
}

@keyframes lightTwo{
  to{
    transform:translate3d(-24%,22%,0) scale(1.18);
  }
}

@keyframes lightThree{
  to{
    transform:translate3d(-18%,30%,0);
  }
}

/* TITLE */

.hero-title{
  font-family:var(--heading);
  font-size:clamp(85px,11vw,155px);
  font-weight:800;
  display:inline-flex;
  justify-content:center;
  align-items:baseline;
  line-height:1.13;
  letter-spacing:-.075em;
  padding-right:.07em;
  color:#101010;
}

.hero-title span{
  display:inline-block;
  transform-origin:center bottom;

  animation:
    letterEnter .85s var(--delay)
      var(--ease) both,

    letterWave 5.5s
      calc(1.2s + var(--delay))
      ease-in-out infinite;
}

@keyframes letterEnter{
  from{
    opacity:0;
    translate:0 32px;
    rotate:7deg;
    filter:blur(8px);
  }

  to{
    opacity:1;
    translate:0 0;
    rotate:0deg;
    filter:blur(0);
  }
}

@keyframes letterWave{
  0%,32%,100%{
    transform:translateY(0) rotate(0);
  }

  14%{
    transform:translateY(-.065em) rotate(-1.3deg);
  }
}

.hero .hero-description{
  max-width:550px;
  margin:28px auto 0;
  font-size:clamp(18px,2vw,25px);
  line-height:1.55;
  letter-spacing:-.025em;
  text-wrap:balance;
  color:#514e57;
  animation:fadeUp .9s .3s var(--ease) both;
}

@keyframes fadeUp{
  from{
    opacity:0;
    transform:translateY(24px);
  }

  to{
    opacity:1;
    transform:translateY(0);
  }
}

/* USERNAME FIELD */

.claim{
  width:100%;
  max-width:580px;
  margin:38px auto 0;
  animation:fadeUp .95s .42s var(--ease) both;
}

.claim form{
  display:flex;
  align-items:center;
  gap:20px;
}

.username-field{
  position:relative;
  display:flex;
  align-items:center;
  height:60px;
  flex:1;
  min-width:0;
  padding:0 5px;
  cursor:text;
}

.username-field::before{
  position:absolute;
  content:"";
  bottom:0;
  left:0;
  right:0;
  height:2px;
  border-radius:10px;

  background:linear-gradient(
    90deg,
    #9151da,
    #ed639d,
    #ff985c
  );

  transition:
    height .3s,
    box-shadow .3s;
}

.username-field:focus-within::before{
  height:3px;
  box-shadow:0 4px 14px #c46ce534;
}

.username-field>span{
  font-size:20px;
  letter-spacing:-.035em;
  white-space:nowrap;
  color:#686570;
}

.username-field input{
  width:100%;
  min-width:0;
  height:100%;
  padding:0;
  background:none;
  outline:0;
  border:0;
  color:#17131c;
  font-size:20px;
  font-weight:700;
  letter-spacing:-.035em;
}

.username-field input::placeholder{
  color:#8744cd;
  opacity:1;
  font-weight:700;
  transition:opacity .25s;
}

.username-field input:focus::placeholder{
  opacity:.35;
}

/* CLAIM BUTTON */

.claim-button{
  position:relative;
  overflow:hidden;
  display:inline-flex;
  align-items:center;
  justify-content:space-between;
  min-height:58px;
  min-width:205px;
  border-radius:50px;
  gap:25px;
  padding:7px 7px 7px 24px;
  background:#111014;
  color:white;
  font-size:16px;
  font-weight:700;
  transition:
    transform .3s var(--ease),
    box-shadow .3s,
    background .3s;
}

.claim-button:hover{
  transform:translateY(-3px);
  box-shadow:0 13px 28px #23143020;
  background:#211d26;
}

.claim-button:active{
  transform:scale(.965);
}

.claim-button:disabled{
  cursor:wait;
}

.claim-button>span{
  position:relative;
  z-index:2;
}

.claim-arrow{
  position:relative;
  overflow:hidden;
  display:grid;
  place-items:center;
  width:44px;
  height:44px;
  flex-shrink:0;
  border-radius:50%;
  background:#e8d9ff;
  color:#17111d;
  font-size:25px;
  line-height:1;

  transition:
    transform .45s var(--ease),
    background .3s;
}

.claim-button:hover .claim-arrow{
  transform:rotate(12deg);
  background:#d9baff;
}

.claim-button[aria-busy="true"] .claim-arrow{
  background:#fff;
}

.claim-arrow i{
  font-size:17px;
}

.claim-button::after{
  content:"";
  position:absolute;
  inset:0;
  pointer-events:none;

  background:linear-gradient(
    110deg,
    transparent 25%,
    rgba(255,255,255,.15) 50%,
    transparent 75%
  );

  transform:translateX(-120%);
  transition:transform .7s var(--ease);
}

.claim-button:hover::after{
  transform:translateX(120%);
}

.claim-status{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:9px;
  min-height:22px;
  margin-top:17px;
  color:#706d76;
  font-size:14px;
  font-weight:500;
}

.claim-status i{
  font-size:12px;
  color:#9448d0;
}

.claim-status.error{
  color:#c82c48;
}

.dot{
  width:3px;
  height:3px;
  border-radius:50%;
  background:#999;
}

.owner-action{
  margin-top:35px;
}

/* STACKED COUNTER */

.counter{
  margin-top:43px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:5px;
  animation:fadeUp .9s .65s var(--ease) both;
}

.counter-label{
  font-size:14px;
  font-weight:600;
  color:#686570;
}

.counter strong{
  font-family:var(--heading);
  font-size:39px;
  font-weight:800;
  letter-spacing:-.055em;
  line-height:1.15;
  font-variant-numeric:tabular-nums;
  color:#111;
}

.counter small{
  font-size:12px;
  color:#888;
}

.scroll-link{
  position:absolute;
  bottom:35px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:10px;
  color:#6c6972;
  font-size:14px;
  font-weight:600;
  animation:fadeUp .9s .9s var(--ease) both;
}

.scroll-link i{
  font-size:12px;
  animation:bounce 2.5s ease-in-out infinite;
}

@keyframes bounce{
  0%,100%{transform:translateY(0)}
  50%{transform:translateY(5px)}
}

/* SCROLL EFFECTS */

.reveal{
  opacity:1;
  transform:none;
}

.reveal.motion-ready{
  opacity:0;
  transform:translateY(35px);

  transition:
    opacity .75s var(--ease) var(--reveal-delay),
    transform .85s var(--ease) var(--reveal-delay);
}

.reveal.motion-ready.visible,
.reveal.motion-ready:focus-within{
  opacity:1;
  transform:translateY(0);
}

/* WHAT IS LINKITIN */

.how-section{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:8%;
  align-items:center;
  padding:120px 0;
}

.how-copy h2{
  margin-bottom:25px;
}

.how-copy p{
  margin-bottom:16px;
}

.merge-stage{
  --spacing:clamp(48px,6vw,85px);
  --loop:12s;

  position:relative;
  width:100%;
  max-width:540px;
  height:465px;
  margin:auto;
  isolation:isolate;
}

.merge-stage::before{
  content:"";
  position:absolute;
  inset:0;
  z-index:-1;

  background:radial-gradient(
    ellipse at center,
    #f8f0ff,
    transparent 68%
  );

  filter:blur(25px);
}

.merge-socials{
  position:absolute;
  inset:0;
}

.merge-social{
  position:absolute;
  left:50%;
  top:0;
  display:grid;
  place-items:center;
  font-size:32px;

  transform:translateX(
    calc(-50% + var(--position) * var(--spacing))
  );
}

.visible .merge-social{
  animation:
    mergeSocial var(--loop)
    var(--delay)
    ease-in-out infinite both;
}

@keyframes mergeSocial{
  0%{
    opacity:0;
    translate:0 -18px;
  }

  8%,43%{
    opacity:1;
    translate:0 0;
  }

  58%,100%{
    opacity:0;
    transform:translate(-50%,190px) scale(.1);
  }
}

.merge-piece{
  position:absolute;
  top:calc(65px + var(--i) * 43px);
  left:50%;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:11px;
  white-space:nowrap;
  font-size:16px;
  font-weight:600;
  color:#45414b;
  transform:translateX(-50%);
}

.merge-piece i{
  color:#9050d1;
  font-size:19px;
}

.merge-piece .fa-spotify{
  color:#111;
  font-size:23px;
}

.visible .merge-piece{
  animation:
    mergePiece var(--loop)
    calc(.7s + var(--i) * .55s)
    ease-in-out infinite both;
}

@keyframes mergePiece{
  0%{
    opacity:0;
    translate:0 13px;
    clip-path:inset(0 100% 0 0);
  }

  9%,32%{
    opacity:1;
    translate:0 0;
    clip-path:inset(0);
  }

  44%,100%{
    opacity:0;
    transform:
      translate(
        -50%,
        calc(130px - var(--i) * 43px)
      )
      scale(.12);
  }
}

.visible .spotify-piece{
  animation:spotifyFade var(--loop) infinite both;
}

@keyframes spotifyFade{
  0%,23%,65%,100%{
    opacity:0;
  }

  32%,55%{
    opacity:1;
  }
}

.merge-core{
  position:absolute;
  left:50%;
  top:325px;
  transform:translateX(-50%);
  width:52px;
  height:52px;
  border-radius:50%;
  background:#111;
  color:white;
  display:grid;
  place-items:center;
  font-size:21px;
}

.visible .merge-core{
  animation:
    coreAnimation var(--loop)
    ease-in-out infinite both;
}

@keyframes coreAnimation{
  0%,45%{
    opacity:0;
    transform:translate(-50%,-130px) scale(.2);
  }

  55%,67%{
    opacity:1;
    transform:translate(-50%,-130px) scale(1);
  }

  74%,100%{
    opacity:0;
    transform:translate(-50%,-130px) scale(.1);
  }
}

.pulse-ring{
  position:absolute;
  inset:0;
  border:1px solid #ac6adc;
  border-radius:50%;
  opacity:0;
}

.visible .pulse-ring{
  animation:pulse var(--loop) ease-out infinite;
}

@keyframes pulse{
  0%,54%{
    transform:scale(1);
    opacity:0;
  }

  57%{
    opacity:.8;
  }

  70%,100%{
    opacity:0;
    transform:scale(3.5);
  }
}

.merge-result{
  position:absolute;
  left:50%;
  top:388px;
  transform:translateX(-50%);
  white-space:nowrap;
  display:flex;
  justify-content:center;
  align-items:center;
  gap:12px;
  padding:17px 25px;
  border-radius:50px;
  background:#111;
  color:white;
  font-size:18px;
  letter-spacing:-.025em;
  box-shadow:0 12px 35px #00000014;
}

.visible .merge-result{
  animation:
    mergeResult var(--loop)
    var(--ease) infinite both;
}

@keyframes mergeResult{
  0%,68%{
    opacity:0;
    transform:translate(-50%,-185px) scale(.3);
  }

  76%{
    opacity:1;
    transform:translate(-50%,-185px) scale(1.07);
  }

  82%,94%{
    opacity:1;
    transform:translate(-50%,-185px) scale(1);
  }

  100%{
    opacity:0;
    transform:translate(-50%,-205px) scale(.95);
  }
}

.merge-caption{
  position:absolute;
  top:454px;
  left:50%;
  transform:translateX(-50%);
  color:#777;
  white-space:nowrap;
  font-size:15px;
}

.visible .merge-caption{
  animation:
    mergeCaption var(--loop)
    ease-in-out infinite both;
}

@keyframes mergeCaption{
  0%,74%{
    opacity:0;
    transform:translate(-50%,-155px);
  }

  81%,94%{
    opacity:1;
    transform:translate(-50%,-175px);
  }

  100%{
    opacity:0;
    transform:translate(-50%,-190px);
  }
}

/* FEATURE SECTIONS */

.feature{
  display:grid;
  grid-template-columns:
    minmax(0,1fr)
    minmax(0,1fr);
  align-items:center;
  gap:8%;
  padding:120px 0;
  border-top:1px solid var(--border);
}

.feature.reverse .feature-art{
  order:-1;
}

.feature-copy{
  min-width:0;
}

.section-label{
  display:flex;
  align-items:center;
  gap:10px;
  color:#777;
  font-size:15px;
  font-weight:600;
  margin-bottom:20px;
}

.section-label i{
  color:var(--purple);
  font-size:17px;
}

.feature-copy h2{
  margin-bottom:23px;
}

.feature-copy p+p{
  margin-top:15px;
}

.feature-art{
  min-width:0;
  display:flex;
  align-items:center;
  justify-content:center;
}

/* MEMORABLE USERNAME */

.username-example{
  display:flex;
  flex-wrap:wrap;
  align-items:baseline;
  justify-content:center;
  position:relative;
  max-width:100%;
  font-family:var(--heading);
  font-size:clamp(25px,3vw,41px);
  font-weight:700;
  line-height:1.35;
  letter-spacing:-.05em;
  text-align:center;
}

.username-example>span:first-child{
  color:#a09ba6;
}

.username-example strong{
  color:#8041c5;
  overflow-wrap:anywhere;
  max-width:100%;
}

.typing-cursor{
  display:inline-block;
  width:2px;
  height:1em;
  margin-left:4px;
  background:#a25ad8;
  animation:blink 1.1s steps(1) infinite;
}

@keyframes blink{
  50%{opacity:0}
}

/* IDENTITY */

.identity-example{
  width:100%;
  max-width:400px;
}

.identity-name{
  font-family:var(--heading);
  font-size:38px;
  font-weight:800;
  letter-spacing:-.05em;
}

.identity-location{
  display:flex;
  gap:8px;
  align-items:center;
  margin-top:9px;
  color:#777;
  font-size:15px;
}

.identity-example blockquote{
  margin-top:24px;
  font-size:23px;
  line-height:1.55;
  color:#353139;
  letter-spacing:-.025em;
  font-weight:500;
}

.identity-interests{
  display:flex;
  flex-wrap:wrap;
  gap:14px 20px;
  margin-top:25px;
}

.identity-interests span{
  display:inline-flex;
  gap:8px;
  align-items:center;
  color:#6c6574;
  font-size:14px;
  font-weight:600;
}

.identity-interests i{
  color:#9552d4;
}

.visible .identity-name{
  animation:fadeUp .8s var(--ease) both;
}

.visible .identity-example blockquote{
  animation:fadeUp .8s .15s var(--ease) both;
}

.visible .identity-interests{
  animation:fadeUp .8s .3s var(--ease) both;
}

/* SOCIAL LINKS */

.social-section .section-label i{
  color:#4476e1;
}

.social-example{
  max-width:430px;
  width:100%;
}

.social-icons{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:14px;
}

.social-icons>span{
  display:grid;
  place-items:center;
  font-size:clamp(30px,3.5vw,46px);
  transition:translate .3s var(--ease);
}

.social-icons>span:hover{
  translate:0 -7px;
}

.visible .social-icons>span{
  animation:
    socialEntry .8s var(--delay)
    var(--ease) both;
}

@keyframes socialEntry{
  from{
    opacity:0;
    transform:translateY(24px) scale(.7);
  }

  to{
    opacity:1;
    transform:translateY(0) scale(1);
  }
}

.portfolio-link{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:15px;
  padding:23px 0;
  margin-top:32px;
  border-top:1px solid #e5e5e5;
  border-bottom:1px solid #e5e5e5;
  font-size:18px;
  font-weight:700;
}

.portfolio-link>span:first-child{
  display:flex;
  align-items:center;
  gap:13px;
}

.portfolio-link>span:last-child{
  font-size:24px;
  transition:transform .3s var(--ease);
}

.portfolio-link:hover>span:last-child{
  transform:translate(4px,-4px);
}

/* SPOTIFY — STATIC */

.spotify-section .section-label i{
  color:#111;
}

.spotify-example{
  display:flex;
  align-items:center;
  gap:25px;
}

.spotify-logo{
  font-size:85px;
  color:#111;
}

.spotify-info{
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:5px;
}

.spotify-info small{
  font-size:14px;
  color:#777;
}

.spotify-info strong{
  font-family:var(--heading);
  font-size:43px;
  line-height:1.1;
  font-weight:800;
  letter-spacing:-.05em;
}

.spotify-info span{
  font-size:19px;
  color:#666;
}

/* SHARE */

.sharing-section .section-label i{
  color:#cb752d;
}

.share-example{
  width:100%;
  text-align:center;
}

.share-address{
  font-family:var(--heading);
  font-weight:800;
  font-size:clamp(22px,3vw,38px);
  letter-spacing:-.05em;
  overflow-wrap:anywhere;
}

.share-actions{
  display:flex;
  justify-content:center;
  gap:12px;
  margin-top:25px;
}

.share-actions button{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:10px;
  border:1px solid #e5e5e5;
  border-radius:50px;
  min-height:49px;
  padding:0 21px;
  font-size:15px;
  font-weight:700;
  transition:
    transform .3s var(--ease),
    background .25s;
}

.share-actions button:last-child{
  background:#111;
  color:white;
  border-color:#111;
}

.share-actions button:hover{
  transform:translateY(-3px);
}

.share-example small{
  display:block;
  min-height:20px;
  margin-top:16px;
  overflow-wrap:anywhere;
}

/* ANALYTICS */

.analytics-example{
  width:100%;
  max-width:430px;
}

.chart-heading{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
}

.chart-heading strong{
  font-size:18px;
  letter-spacing:-.025em;
}

.chart{
  height:180px;
  display:flex;
  align-items:flex-end;
  gap:9px;
  margin-top:25px;
  border-bottom:1px solid #e9e9e9;

  background:repeating-linear-gradient(
    to top,
    transparent 0,
    transparent 44px,
    #f3f3f3 45px
  );
}

.chart-bar{
  flex:1;
  border-radius:6px 6px 0 0;
  background:#e2d5fb;
  transform-origin:bottom;
}

.chart-bar:nth-child(4n),
.chart-bar:last-child{
  background:#a16be3;
}

.visible .chart-bar{
  animation:
    barGrow .85s var(--delay)
    var(--ease) both;
}

@keyframes barGrow{
  from{
    transform:scaleY(0);
    opacity:0;
  }

  to{
    transform:scaleY(1);
    opacity:1;
  }
}

.chart-labels{
  display:flex;
  justify-content:space-between;
  color:#888;
  margin-top:12px;
  font-size:13px;
}

/* BENEFITS */

.benefits{
  border-top:1px solid var(--border);
  padding:125px 0;
}

.benefits>section:first-child{
  text-align:center;
}

.benefits-grid{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:65px 55px;
  margin-top:80px;
}

.benefit>i{
  display:block;
  width:fit-content;
  font-size:28px;
  margin-bottom:20px;
  transition:transform .3s var(--ease);
}

.benefit:hover>i{
  transform:translateY(-5px) rotate(-6deg);
}

.benefit h3{
  font-family:var(--heading);
  font-size:24px;
  font-weight:800;
  letter-spacing:-.04em;
}

.benefit p{
  margin-top:12px;
  font-size:16px;
  line-height:1.7;
}

/* FINAL SECTION */

.final-section{
  position:relative;
  isolation:isolate;
  padding:145px 22px 115px;
  text-align:center;

  background:
    radial-gradient(
      ellipse at 15% 120%,
      #e9deff,
      transparent 62%
    ),
    radial-gradient(
      ellipse at 90% 120%,
      #ffdeeb,
      transparent 65%
    );
}

.final-section h2{
  font-size:clamp(50px,7.5vw,103px);
  letter-spacing:-.06em;
}

.final-section p{
  margin-top:20px;
}

.access-note{
  max-width:480px;
  margin:25px auto 0;
  color:#777;
  font-size:13px;
  line-height:1.65;
}

/* FOOTER */

.footer{
  max-width:1120px;
  width:calc(100% - 100px);
  margin:auto;
  padding:65px 0 35px;
}

.footer-top{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap:45px;
  flex-wrap:wrap;
}

.footer-brand{
  display:flex;
  flex-direction:column;
  gap:12px;
}

.footer-brand>a{
  font-family:var(--heading);
  font-size:35px;
  font-weight:800;
  letter-spacing:-.065em;
}

.footer-brand p{
  font-size:15px;
}

.footer-links{
  display:flex;
  gap:65px;
  flex-wrap:wrap;
}

.footer-column{
  display:flex;
  flex-direction:column;
  gap:13px;
}

.footer-column strong{
  font-size:15px;
  margin-bottom:5px;
}

.footer-column a{
  font-size:15px;
  color:#666;
  transition:color .25s;
}

.footer-column a:hover{
  color:#111;
}

.footer-bottom{
  margin-top:50px;
  padding-top:25px;
  border-top:1px solid #ececec;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:18px;
  flex-wrap:wrap;
  color:#777;
  font-size:14px;
}

.footer-bottom a{
  font-weight:700;
  color:#222;
}

.footer-bottom a:hover{
  text-decoration:underline;
}

/* MOTION CONTROL */

.motion-control{
  position:fixed;
  bottom:max(15px,env(safe-area-inset-bottom));
  right:15px;
  width:42px;
  height:42px;
  border:1px solid #e9e9e9;
  border-radius:50%;
  background:rgba(255,255,255,.9);
  backdrop-filter:blur(12px);
  display:grid;
  place-items:center;
  color:#777;
  font-size:13px;
  z-index:20;
}

.home.paused *,
.home.paused *::before,
.home.paused *::after{
  animation:none!important;
  transition:none!important;
}

.home.paused .reveal{
  opacity:1!important;
  transform:none!important;
}

/* TABLET */

@media(max-width:1050px){

  .container{
    width:calc(100% - 70px);
  }

  .feature{
    gap:45px;
    padding:90px 0;
  }

  .how-section{
    gap:40px;
    padding:90px 0;
  }

  .home h2{
    font-size:clamp(38px,5vw,55px);
  }

  .home p{
    font-size:17px;
  }

  .merge-stage{
    --spacing:clamp(48px,7vw,69px);
  }

  .benefits-grid{
    gap:45px 35px;
  }

  .footer{
    width:calc(100% - 70px);
  }
}

/* MOBILE */

@media(max-width:760px){

  .container{
    width:calc(100% - 40px);
    max-width:540px;
  }

  .hero{
    min-height:100vh;
    min-height:100svh;
    justify-content:flex-start;

    padding:
      clamp(120px,27svh,270px)
      20px
      100px;
  }

  .hero-background{
    bottom:20%;
  }

  .light{
    filter:blur(75px);
  }

  .light-one{
    width:95%;
    top:-350px;
  }

  .light-two{
    width:95%;
    top:-330px;
  }

  .light-three{
    width:85%;
    top:-300px;
  }

  .hero-title{
    font-size:clamp(65px,19vw,110px);
    letter-spacing:-.075em;
  }

  .hero .hero-description{
    font-size:17px;
    line-height:1.6;
    max-width:390px;
    margin-top:22px;
  }

  .claim{
    margin-top:30px;
    max-width:430px;
  }

  .claim form{
    display:grid;
    grid-template-columns:minmax(0,1fr);
    gap:17px;
  }

  .username-field{
    width:100%;
    height:55px;
    padding:0 4px;
  }

  .username-field>span{
    font-size:19px;
  }

  .username-field input{
    font-size:19px;
  }

  .claim-button{
    width:100%;
    min-height:57px;
    border-radius:50px;
    padding:7px 7px 7px 23px;
  }

  .claim-arrow{
    width:43px;
    height:43px;
  }

  .claim-status{
    font-size:13px;
    margin-top:15px;
  }

  .owner-action{
    width:100%;
    max-width:430px;
  }

  .counter{
    margin-top:35px;
    gap:4px;
  }

  .counter-label{
    font-size:14px;
  }

  .counter strong{
    font-size:36px;
  }

  .counter small{
    font-size:11px;
  }

  .scroll-link{
    bottom:27px;
    font-size:13px;
  }

  .home h2{
    font-size:clamp(36px,9vw,50px);
    letter-spacing:-.05em;
    line-height:1.13;
  }

  .home p{
    font-size:17px;
    line-height:1.7;
  }

  .how-section{
    display:block;
    padding:80px 0 65px;
  }

  .how-copy h2{
    margin-bottom:20px;
  }

  .how-copy p{
    margin-bottom:15px;
  }

  .merge-stage{
    --spacing:clamp(45px,15vw,74px);
    margin-top:50px;
    height:480px;
  }

  .merge-social{
    font-size:27px;
  }

  .merge-piece{
    font-size:15px;
    gap:9px;
  }

  .merge-result{
    font-size:16px;
    padding:16px 22px;
  }

  .merge-caption{
    font-size:14px;
  }

  .feature{
    display:flex;
    flex-direction:column;
    align-items:stretch;
    gap:42px;
    padding:75px 0;
  }

  .feature.reverse .feature-art{
    order:0;
  }

  .feature-art{
    justify-content:flex-start;
  }

  .section-label{
    margin-bottom:16px;
    font-size:14px;
  }

  .section-label i{
    font-size:16px;
  }

  .feature-copy h2{
    margin-bottom:19px;
  }

  .username-example{
    font-size:clamp(24px,7vw,34px);
    justify-content:flex-start;
    text-align:left;
  }

  .identity-name{
    font-size:32px;
  }

  .identity-example blockquote{
    font-size:21px;
  }

  .identity-interests{
    gap:13px;
  }

  .identity-interests span{
    font-size:13px;
  }

  .social-icons>span{
    font-size:31px;
  }

  .portfolio-link{
    font-size:16px;
    padding:19px 0;
  }

  .spotify-example{
    gap:19px;
  }

  .spotify-logo{
    font-size:69px;
  }

  .spotify-info strong{
    font-size:36px;
  }

  .spotify-info span{
    font-size:17px;
  }

  .share-example{
    text-align:left;
  }

  .share-address{
    font-size:27px;
  }

  .share-actions{
    justify-content:flex-start;
    gap:10px;
    margin-top:20px;
  }

  .share-actions button{
    font-size:14px;
    padding:0 17px;
  }

  .chart{
    height:140px;
    gap:7px;
  }

  .benefits{
    padding:85px 0;
  }

  .benefits>section:first-child{
    text-align:left;
  }

  .benefits-grid{
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:42px 25px;
    margin-top:50px;
  }

  .benefit>i{
    font-size:24px;
    margin-bottom:16px;
  }

  .benefit h3{
    font-size:20px;
  }

  .benefit p{
    font-size:14px;
    margin-top:9px;
    line-height:1.65;
  }

  .final-section{
    padding:105px 20px 85px;
  }

  .final-section h2{
    font-size:clamp(46px,11vw,68px);
  }

  .final-section p{
    font-size:17px;
  }

  .final-section .owner-action{
    margin-inline:auto;
  }

  .access-note{
    font-size:12px;
  }

  .footer{
    width:calc(100% - 40px);
    padding:50px 0 35px;
  }

  .footer-top{
    flex-direction:column;
    gap:35px;
  }

  .footer-brand>a{
    font-size:32px;
  }

  .footer-brand p{
    font-size:15px;
  }

  .footer-links{
    width:100%;
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:25px;
  }

  .footer-column a{
    font-size:14px;
  }

  .footer-bottom{
    margin-top:35px;
    padding-top:22px;
    padding-right:38px;
    font-size:13px;
    gap:10px;
  }

  .motion-control{
    width:39px;
    height:39px;
    right:12px;
    font-size:12px;
  }
}

/* SMALL PHONES */

@media(max-width:360px){

  .container{
    width:calc(100% - 32px);
  }

  .hero{
    padding-inline:16px;
  }

  .hero-title{
    font-size:63px;
  }

  .hero .hero-description{
    font-size:16px;
  }

  .username-field>span,
  .username-field input{
    font-size:17px;
  }

  .home h2{
    font-size:34px;
  }

  .home p{
    font-size:16px;
  }

  .merge-piece{
    font-size:14px;
  }

  .merge-social{
    font-size:24px;
  }

  .merge-result{
    font-size:15px;
  }

  .identity-interests{
    gap:12px;
  }

  .identity-interests span{
    font-size:12px;
  }

  .benefits-grid{
    gap:35px 17px;
  }

  .benefit h3{
    font-size:17px;
  }

  .benefit p{
    font-size:13px;
  }
}

/* SHORT MOBILE SCREENS */

@media(max-height:700px) and (max-width:760px){

  .hero{
    padding-top:17svh;
    padding-bottom:90px;
  }

  .hero .hero-description{
    margin-top:18px;
  }

  .claim{
    margin-top:24px;
  }

  .counter{
    margin-top:25px;
  }

  .counter strong{
    font-size:32px;
  }
}

/* REDUCED MOTION */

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

  .reveal,
  .reveal.motion-ready{
    opacity:1!important;
    transform:none!important;
  }

  .motion-control,
  .pulse-ring{
    display:none;
  }
}
`;

/* ========================================
   MAIN PAGE
======================================== */

export default function Home() {
  const [me, setMe] = useState(null);

  const [username, setUsername] = useState("");

  const [paused, setPaused] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(
        localStorage.getItem("mws_v6") || "null"
      );

      if (
        stored &&
        typeof stored.username === "string" &&
        /^[a-z0-9_-]{3,24}$/i.test(stored.username)
      ) {
        setMe(stored);
      }
    } catch {
      // Continue without saved browser data.
    }
  }, []);

  const pageUrl = me?.username
    ? `/${encodeURIComponent(me.username)}`
    : "/create";

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Linkitin",
    url: SITE,
    description: DESCRIPTION,
    operatingSystem: "Web",
    applicationCategory: "SocialNetworkingApplication",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    author: {
      "@type": "Person",
      name: "Samartha GS",
      url: "https://samarthags.in",
    },
  };

  function renderClaim(id) {
    if (me?.username) {
      return (
        <div className="owner-action">
          <a className="claim-button" href={pageUrl}>
            <span>Open my page</span>

            <b className="claim-arrow">↗</b>
          </a>
        </div>
      );
    }

    return (
      <Claim
        id={id}
        username={username}
        setUsername={setUsername}
      />
    );
  }

  return (
    <>
      <Head>
        <title>Linkitin — One link for who you are</title>

        <meta
          name="description"
          content={DESCRIPTION}
        />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />

        <meta
          name="theme-color"
          content="#ffffff"
        />

        <meta
          name="author"
          content="Samartha GS"
        />

        <meta
          name="robots"
          content="index, follow, max-image-preview:large"
        />

        <link rel="canonical" href={SITE} />

        <link rel="icon" href="/icon.png" />

        <link
          rel="apple-touch-icon"
          href="/icon.png"
        />

        <link
          rel="manifest"
          href="/manifest.json"
        />

        <meta
          property="og:type"
          content="website"
        />

        <meta
          property="og:site_name"
          content="Linkitin"
        />

        <meta
          property="og:title"
          content="Linkitin — One link for who you are"
        />

        <meta
          property="og:description"
          content={DESCRIPTION}
        />

        <meta property="og:url" content={SITE} />

        <meta
          property="og
