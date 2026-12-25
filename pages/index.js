import Head from "next/head";
import { useEffect, useRef, useState } from "react";

/* =========================================
   CONFIGURATION
========================================= */

const CONFIG = {
  name: "Linkitin",
  domain: "linkitin.site",
  url: "https://linkitin.site",
  creator: "Samartha GS",
  portfolio: "https://samarthags.in",

  // Connect your database endpoint later.
  profileCountAPI:
    process.env.NEXT_PUBLIC_PROFILE_COUNT_URL || "",

  // Sample count shown during development.
  demoProfiles: 1000,
};

const DESCRIPTION =
  "Create your personal Linkitin page with social links, photos, music, badges and private analytics. Free, with no login required.";

const SOCIALS = [
  {
    name: "Instagram",
    icon: "fab fa-instagram",
    color: "#f03673",
  },
  {
    name: "YouTube",
    icon: "fab fa-youtube",
    color: "#ff2525",
  },
  {
    name: "Telegram",
    icon: "fab fa-telegram",
    color: "#229ed9",
  },
  {
    name: "GitHub",
    icon: "fab fa-github",
    color: "#151515",
  },
  {
    name: "LinkedIn",
    icon: "fab fa-linkedin-in",
    color: "#1674d1",
  },
  {
    name: "Discord",
    icon: "fab fa-discord",
    color: "#5865f2",
  },
];

const MERGE_ICONS = [
  ["fas fa-image", "#4478ed", "Photo"],
  ["fab fa-instagram", "#ed3675", "Instagram"],
  ["fas fa-user", "#a344df", "Profile"],
  ["fab fa-github", "#151515", "GitHub"],
  ["fas fa-music", "#ed4769", "Music"],
];

const AVATARS = [
  ["S", "#e8dcff", "#7544bc"],
  ["A", "#ffe1d5", "#c56340"],
  ["K", "#dceaff", "#356ed4"],
  ["R", "#ffdeeb", "#c43874"],
  ["M", "#fff0cc", "#a87512"],
];

const BARS = [28, 42, 35, 61, 48, 73, 56, 85, 64, 92, 78, 100];

/* =========================================
   SCROLL REVEAL
========================================= */

function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      element.classList.add("visible");
      return;
    }

    element.classList.add("motion-ready");

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add("visible");
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={{ "--delay": `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* =========================================
   ANIMATED NUMBER
========================================= */

function AnimatedNumber({ value, duration = 1600 }) {
  const ref = useRef(null);
  const [number, setNumber] = useState(value);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setNumber(value);
      return;
    }

    let frame;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        observer.disconnect();

        const start = performance.now();

        function update(now) {
          const progress = Math.min(
            (now - start) / duration,
            1
          );

          const eased = 1 - Math.pow(1 - progress, 4);

          setNumber(Math.round(value * eased));

          if (progress < 1) {
            frame = requestAnimationFrame(update);
          }
        }

        frame = requestAnimationFrame(update);
      },
      { threshold: 0.3 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, duration]);

  return (
    <span ref={ref}>
      {number.toLocaleString("en-US")}
    </span>
  );
}

/* =========================================
   ANIMATED BACKGROUND
========================================= */

function Background() {
  return (
    <div className="ambient" aria-hidden="true">
      <div className="ambient-base" />

      <div className="orb orb-one" />
      <div className="orb orb-two" />
      <div className="orb orb-three" />
      <div className="orb orb-four" />

      <div className="silk silk-one" />
      <div className="silk silk-two" />

      <div className="ambient-fade" />
    </div>
  );
}

/* =========================================
   USERNAME CLAIM
========================================= */

function Claim({ id = "username" }) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef(null);

  async function submit(e) {
    e.preventDefault();

    if (busy) return;

    const name = username.trim();

    if (!name) {
      window.location.href = "/create";
      return;
    }

    if (name.length < 3) {
      setError("Use at least 3 characters.");
      inputRef.current?.focus();
      return;
    }

    setBusy(true);
    setError("");

    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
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
          setError("That username is already taken.");
          setBusy(false);
          return;
        }
      }
    } catch {
      // Preserve the existing creation flow.
      // Final availability must be checked by the backend.
    } finally {
      clearTimeout(timeout);
    }

    window.location.href =
      `/create?username=${encodeURIComponent(name)}`;
  }

  return (
    <div className="claim-wrapper">
      <form className="claim-form" onSubmit={submit}>
        <label className="input-wrapper" htmlFor={id}>
          <span className="domain">
            {CONFIG.domain}/
          </span>

          <input
            ref={inputRef}
            type="text"
            name="username"
            id={id}
            placeholder="yourname"
            value={username}
            maxLength={24}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
            aria-label="Choose your username"
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-status`}
            onChange={(e) => {
              const value = e.target.value
                .toLowerCase()
                .replace(/[^a-z0-9_-]/g, "");

              setUsername(value);
              setError("");
            }}
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="primary-button"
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
        id={`${id}-status`}
        className={`claim-status ${error ? "has-error" : ""}`}
        role="status"
        aria-live="polite"
      >
        {error ? (
          <>
            <i className="fas fa-circle-exclamation" />
            {error}
          </>
        ) : (
          <>
            <i className="fas fa-check" />
            Completely free

            <span className="separator" />

            No login required
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================
   PROFILE COMMUNITY COUNTER
========================================= */

function Community() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    if (!CONFIG.profileCountAPI) return;

    const controller = new AbortController();

    async function loadCount() {
      try {
        const response = await fetch(
          CONFIG.profileCountAPI,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) return;

        const data = await response.json();

        if (
          Number.isSafeInteger(data.count) &&
          data.count > 0
        ) {
          setCount(data.count);
        }
      } catch {
        // Keep the landing page usable if the API fails.
      }
    }

    loadCount();

    return () => controller.abort();
  }, []);

  const demo =
    count === null &&
    process.env.NODE_ENV === "development";

  if (!count && !demo) return null;

  const total = count ?? CONFIG.demoProfiles;

  return (
    <div className="community">
      <div className="avatar-stack" aria-hidden="true">
        {AVATARS.map(([letter, bg, color], i) => (
          <div
            className="avatar"
            key={letter}
            style={{
              background: bg,
              color,
              animationDelay: `${450 + i * 140}ms`,
              zIndex: AVATARS.length - i,
            }}
          >
            {letter}
          </div>
        ))}
      </div>

      <div className="community-text">
        <strong>
          <AnimatedNumber value={total} />
          {demo ? "+" : ""}
        </strong>

        {" "}profiles created

        <span className="counting">
          and counting
        </span>

        {demo && (
          <small className="demo-label">
            Demo count
          </small>
        )}
      </div>
    </div>
  );
}

/* =========================================
   EVERYTHING INTO ONE LINK
========================================= */

function LinkMerge() {
  const ref = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPlaying(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  function replay() {
    setPlaying(true);
    setRun((previous) => previous + 1);
  }

  return (
    <section
      className="how-section"
      id="how-it-works"
      ref={ref}
    >
      <Reveal className="how-copy">
        <h2 className="heading">
          What is Linkitin?
        </h2>

        <p className="description">
          Linkitin turns your photos, social accounts,
          favourite music and personal links into one
          beautiful page you can share anywhere.
        </p>
      </Reveal>

      <div
        className={`merge-stage ${playing ? "playing" : ""}`}
        key={run}
        aria-hidden="true"
      >
        <div className="merge-glow" />

        <div className="merge-icons">
          {MERGE_ICONS.map(([icon, color, name], i) => (
            <div
              key={name}
              className="merge-icon"
              style={{
                "--position": i - 2,
                "--item-delay": `${i * 150}ms`,
                color,
              }}
            >
              <i className={icon} />
            </div>
          ))}
        </div>

        <div className="merge-center">
          <div className="pulse-ring ring-one" />
          <div className="pulse-ring ring-two" />

          <i className="fas fa-link" />
        </div>

        <div className="merged-result">
          <i className="fas fa-link" />

          <span>
            linkitin.site/<strong>samartha</strong>
          </span>
        </div>
      </div>

      <button
        className="replay-button"
        onClick={replay}
        type="button"
      >
        <i className="fas fa-rotate-right" />
        Replay animation
      </button>
    </section>
  );
}

/* =========================================
   PROFILE AND AI BIO
========================================= */

function ProfileFeature() {
  return (
    <Reveal className="feature-section profile-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="fas fa-user" />
          Your identity
        </span>

        <h2 className="heading">
          A little more
          <br />
          about you.
        </h2>

        <p className="description">
          Add your photo, name and personal badge.
          Tell your story in your own words or turn
          a simple idea into a bio with AI.
        </p>
      </div>

      <div className="feature-visual profile-visual">
        <div className="bio-example">
          <div className="bio-badges">
            <span className="badge">
              <i className="fas fa-user" />
              19 y/o
            </span>

            <span className="badge coder-badge">
              <i className="fas fa-bolt" />
              Coder
            </span>

            <span className="badge score-badge">
              <i className="fas fa-bolt" />
              8460
            </span>
          </div>

          <div className="bio-text">
            <p>
              Student by day, developer by night.
              Always building something new.
            </p>
          </div>

          <div className="ai-example">
            <i className="fas fa-wand-magic-sparkles" />
            AI-assisted bio
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   SOCIAL LINKS
========================================= */

function SocialFeature() {
  return (
    <Reveal className="feature-section reverse social-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="fas fa-link" />
          Social links
        </span>

        <h2 className="heading">
          Every platform.
          <br />
          One address.
        </h2>

        <p className="description">
          Give people one place to find your socials,
          portfolio, projects, videos and everything
          else you create.
        </p>
      </div>

      <div className="feature-visual social-visual">
        <div className="social-board">
          <div className="social-grid">
            {SOCIALS.map((social, i) => (
              <div
                key={social.name}
                className="social-item"
                style={{
                  "--item-delay": `${i * 110}ms`,
                }}
              >
                <div
                  className="social-symbol"
                  style={{ color: social.color }}
                >
                  <i className={social.icon} />
                </div>

                <span>{social.name}</span>
              </div>
            ))}
          </div>

          <div className="example-link">
            <span>
              <i className="fas fa-globe" />
              My portfolio
            </span>

            <i className="fas fa-arrow-up-right-from-square" />
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   SPOTIFY FEATURE
========================================= */

function MusicFeature() {
  return (
    <Reveal className="feature-section music-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="fab fa-spotify" />
          Spotify
        </span>

        <h2 className="heading">
          Let them hear
          <br />
          your vibe.
        </h2>

        <p className="description">
          Add the song you have on repeat.
          Visitors can discover your favourite
          Spotify track while exploring your page.
        </p>
      </div>

      <div className="feature-visual music-visual">
        <div className="music-board">
          <div className="vinyl">
            <div className="vinyl-disc">
              <div className="vinyl-label">
                <i className="fas fa-music" />
              </div>
            </div>
          </div>

          <div className="song-card">
            <div className="song-icon">
              <i className="fas fa-music" />
            </div>

            <div className="song-information">
              <small>FAVOURITE ONE</small>

              <strong>Stay</strong>

              <span>King</span>
            </div>

            <div className="equalizer" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, index) => (
                <span
                  key={index}
                  style={{
                    animationDelay: `-${index * 0.17}s`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   NATIVE SHARE
========================================= */

function ShareFeature({ username }) {
  const [message, setMessage] = useState("");

  const url = username
    ? `${CONFIG.url}/${encodeURIComponent(username)}`
    : CONFIG.url;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copied!");
    } catch {
      setMessage(url);
    }
  }

  async function share() {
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

    await copy();
  }

  return (
    <Reveal className="feature-section reverse share-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="fas fa-share-nodes" />
          Sharing
        </span>

        <h2 className="heading">
          Take your link
          <br />
          everywhere.
        </h2>

        <p className="description">
          Put it in your Instagram bio, send it to
          friends or share your profile QR code in
          person. One address works everywhere.
        </p>
      </div>

      <div className="feature-visual share-visual">
        <div className="share-board">
          <div className="share-url">
            <i className="fas fa-link" />

            <span>
              {url.replace("https://", "")}
            </span>

            <button
              onClick={copy}
              type="button"
              aria-label="Copy link"
            >
              <i className="far fa-copy" />
            </button>
          </div>

          <div className="share-options">
            <button
              type="button"
              onClick={copy}
            >
              <span>
                <i className="far fa-copy" />
              </span>

              Copy link
            </button>

            <button
              type="button"
              onClick={share}
            >
              <span>
                <i className="fas fa-share-nodes" />
              </span>

              Share
            </button>

            <div className="qr-example">
              <span>
                <i className="fas fa-qrcode" />
              </span>

              Profile QR
            </div>
          </div>

          <div className="share-feedback" role="status">
            {message}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   ANALYTICS
========================================= */

function AnalyticsFeature() {
  return (
    <Reveal className="feature-section analytics-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="fas fa-chart-simple" />
          Analytics
        </span>

        <h2 className="heading">
          See what
          <br />
          people love.
        </h2>

        <p className="description">
          Understand how people interact with your
          profile. Track views, link clicks, song
          plays, shares and your Itin score.
        </p>

        <div className="private-note">
          <i className="fas fa-lock" />
          Private to your editing access
        </div>
      </div>

      <div className="feature-visual analytics-visual">
        <div className="analytics-board">
          <div className="analytics-top">
            <strong>Overview</strong>

            <span>Example data</span>
          </div>

          <div className="stats">
            <div>
              <small>Views</small>

              <strong>
                <AnimatedNumber value={2480} />
              </strong>
            </div>

            <div>
              <small>Clicks</small>

              <strong>
                <AnimatedNumber value={846} />
              </strong>
            </div>

            <div>
              <small>Itin score</small>

              <strong>
                <AnimatedNumber value={8460} />
              </strong>
            </div>
          </div>

          <div className="chart" aria-hidden="true">
            {BARS.map((value, i) => (
              <div
                className="chart-bar"
                key={i}
                style={{
                  height: `${value}%`,
                  "--item-delay": `${i * 65}ms`,
                }}
              />
            ))}
          </div>

          <div className="chart-bottom">
            <span>
              <i className="fas fa-music" />
              Song plays
            </span>

            <span>
              <i className="fas fa-share-nodes" />
              Shares
            </span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   PRIVACY AND BENEFITS
========================================= */

function Benefits() {
  const items = [
    {
      icon: "fas fa-user-check",
      title: "No login",
      text: "Start creating without an email, password or sign-up form.",
      color: "#9342df",
      bg: "#f5edff",
    },
    {
      icon: "fas fa-ban",
      title: "No ads",
      text: "Keep the attention on your content with an ad-free profile.",
      color: "#e24b74",
      bg: "#fff0f4",
    },
    {
      icon: "fas fa-shield-halved",
      title: "Private editing",
      text: "Editing access stays in your browser. Your published profile is public.",
      color: "#426cdf",
      bg: "#edf3ff",
    },
    {
      icon: "fas fa-mobile-screen",
      title: "Made for mobile",
      text: "A clean personal page that adapts to phones, tablets and desktops.",
      color: "#bf741b",
      bg: "#fff4e5",
    },
    {
      icon: "fas fa-palette",
      title: "Your own style",
      text: "Express yourself with your photo, bio, music and personal badge.",
      color: "#ac44ba",
      bg: "#fceeff",
    },
    {
      icon: "fas fa-gift",
      title: "Free to use",
      text: "Create and share your personal Linkitin page without a subscription.",
      color: "#282828",
      bg: "#f2f2f2",
    },
  ];

  return (
    <section className="benefits">
      <Reveal className="benefits-heading">
        <h2 className="heading">
          Simple by design.
        </h2>

        <p className="description">
          Everything you need for your personal page.
        </p>
      </Reveal>

      <div className="benefits-grid">
        {items.map((item, index) => (
          <Reveal
            className="benefit"
            key={item.title}
            delay={(index % 3) * 100}
          >
            <div
              className="benefit-icon"
              style={{
                color: item.color,
                background: item.bg,
              }}
            >
              <i className={item.icon} />
            </div>

            <h3>{item.title}</h3>

            <p>{item.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* =========================================
   CSS
========================================= */

const CSS = `
*{
  margin:0;
  padding:0;
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  background:#fff;
  scroll-padding-top:30px;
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

button,
input{
  font:inherit;
  color:inherit;
}

button{
  cursor:pointer;
  border:0;
  -webkit-tap-highlight-color:transparent;
}

::selection{
  background:#e9d8ff;
  color:#111;
}

:focus-visible{
  outline:3px solid #ad65da;
  outline-offset:5px;
}

.home{
  --ink:#111;
  --muted:#636363;
  --border:#e8e8e8;
  --ease:cubic-bezier(.22,1,.36,1);

  position:relative;
  isolation:isolate;
  overflow:clip;
  width:100%;
}

.container{
  width:min(1120px,calc(100% - 100px));
  margin-inline:auto;
}

.heading,
.hero-title{
  font-family:"Bricolage Grotesque",sans-serif;
  font-weight:800;
}

.heading{
  font-size:clamp(43px,5vw,69px);
  line-height:1.06;
  letter-spacing:-.052em;
  text-wrap:balance;
}

.description{
  font-size:clamp(17px,1.45vw,20px);
  color:#626262;
  line-height:1.7;
  letter-spacing:-.018em;
}

/* -----------------------------
   AMBIENT BACKGROUND
----------------------------- */

.ambient{
  position:absolute;
  width:100%;
  height:850px;
  inset:0 0 auto;
  pointer-events:none;
  overflow:hidden;
  z-index:-1;
}

.ambient-base{
  position:absolute;
  inset:0;
  background:
    linear-gradient(
      110deg,
      #e0e7ff 0%,
      #f5eaff 38%,
      #ffe5ed 68%,
      #fff1df 100%
    );
}

.orb{
  position:absolute;
  border-radius:50%;
  filter:blur(95px);
  will-change:transform;
}

.orb-one{
  width:65%;
  height:550px;
  top:-350px;
  left:-15%;
  background:#aa92ed;
  opacity:.75;
  animation:orbOne 16s ease-in-out infinite alternate;
}

.orb-two{
  width:60%;
  height:480px;
  top:-270px;
  right:-10%;
  background:#ffadcc;
  opacity:.6;
  animation:orbTwo 18s ease-in-out infinite alternate;
}

.orb-three{
  width:45%;
  height:430px;
  top:-260px;
  left:38%;
  background:#ffd09a;
  opacity:.55;
  animation:orbThree 21s ease-in-out infinite alternate;
}

.orb-four{
  width:46%;
  height:320px;
  top:5%;
  left:5%;
  background:#c5d7ff;
  opacity:.35;
  animation:orbTwo 22s ease-in-out infinite alternate-reverse;
}

.silk{
  position:absolute;
  width:110%;
  height:500px;
  border-radius:50%;
  opacity:.5;
  filter:blur(15px);
}

.silk-one{
  top:-365px;
  left:-28%;
  transform:rotate(12deg);
  box-shadow:
    0 10px 20px #fff,
    0 25px 55px #c7a1ff,
    0 50px 110px #e3bbff;
  animation:silkMove 16s ease-in-out infinite alternate;
}

.silk-two{
  top:-320px;
  left:40%;
  transform:rotate(-16deg);
  box-shadow:
    0 8px 20px #fff,
    0 20px 50px #ffbda5,
    0 50px 100px #ffc4dc;
  animation:silkMove 19s ease-in-out infinite alternate-reverse;
}

.ambient-fade{
  position:absolute;
  inset:0;
  background:
    linear-gradient(
      to bottom,
      rgba(255,255,255,0) 0%,
      rgba(255,255,255,.32) 24%,
      rgba(255,255,255,.82) 52%,
      #fff 86%
    );
}

@keyframes orbOne{
  to{
    transform:translate3d(20%,20%,0) scale(1.18);
  }
}

@keyframes orbTwo{
  to{
    transform:translate3d(-18%,24%,0) scale(1.1);
  }
}

@keyframes orbThree{
  to{
    transform:translate3d(-22%,18%,0);
  }
}

@keyframes silkMove{
  to{
    translate:5% 10%;
    rotate:6deg;
  }
}

/* -----------------------------
   HERO
----------------------------- */

.hero{
  position:relative;
  min-height:100vh;
  min-height:100svh;
  display:flex;
  justify-content:center;
  align-items:center;
  flex-direction:column;
  padding:160px 24px 110px;
  text-align:center;
}

.hero-content{
  width:100%;
  max-width:900px;
  position:relative;
  margin-top:35px;
}

.hero-title{
  font-size:clamp(85px,12vw,170px);
  line-height:1;
  letter-spacing:-.065em;
  color:#101010;
  display:inline-block;
  padding-right:.055em;

  animation:
    titleEntrance 1.1s var(--ease) both,
    titleFloat 6s 1.1s ease-in-out infinite;
}

@keyframes titleEntrance{
  from{
    opacity:0;
    transform:translateY(35px) scale(.96);
    filter:blur(9px);
  }
  to{
    opacity:1;
    transform:translateY(0) scale(1);
    filter:blur(0);
  }
}

@keyframes titleFloat{
  0%,100%{
    transform:translateY(0);
  }
  50%{
    transform:translateY(-5px);
  }
}

.hero-description{
  max-width:565px;
  margin:27px auto 0;
  color:#525252;
  font-size:clamp(19px,2vw,26px);
  line-height:1.5;
  letter-spacing:-.03em;
  animation:fadeUp 1s .12s var(--ease) both;
}

@keyframes fadeUp{
  from{
    opacity:0;
    transform:translateY(22px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}

/* -----------------------------
   CLAIM FORM
----------------------------- */

.claim-wrapper{
  width:100%;
  max-width:555px;
  margin:36px auto 0;
  animation:fadeUp 1s .22s var(--ease) both;
}

.claim-form{
  display:flex;
  align-items:stretch;
  gap:7px;
  padding:6px;
  background:#fff;
  border:1px solid #e2e2e2;
  border-radius:22px;
  box-shadow:
    0 2px 5px rgba(0,0,0,.025),
    0 12px 40px rgba(0,0,0,.045);
  transition:
    box-shadow .25s ease,
    border-color .25s ease;
}

.claim-form:focus-within{
  border-color:#ba84df;
  box-shadow:
    0 0 0 4px rgba(173,95,215,.09),
    0 12px 40px rgba(0,0,0,.045);
}

.input-wrapper{
  display:flex;
  align-items:center;
  flex:1;
  min-width:0;
  padding:0 15px;
  cursor:text;
}

.domain{
  font-size:17px;
  color:#777;
  white-space:nowrap;
  letter-spacing:-.025em;
}

.input-wrapper input{
  width:100%;
  min-width:0;
  height:55px;
  border:none;
  background:transparent;
  color:#111;
  font-size:17px;
  font-weight:700;
  outline:0;
  letter-spacing:-.025em;
}

.input-wrapper input::placeholder{
  color:#aaa;
  font-weight:500;
}

.primary-button{
  background:#111;
  color:#fff;
  min-height:56px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:12px;
  padding:0 24px;
  border:0;
  border-radius:16px;
  font-size:16px;
  font-weight:700;
  white-space:nowrap;
  letter-spacing:-.015em;
  transition:
    transform .3s var(--ease),
    background .25s,
    box-shadow .25s;
}

.primary-button:hover{
  background:#272727;
  transform:translateY(-3px);
  box-shadow:0 10px 24px rgba(0,0,0,.13);
}

.primary-button:active{
  transform:scale(.97);
}

.primary-button:disabled{
  opacity:.6;
  cursor:wait;
  transform:none;
}

.primary-button i{
  font-size:14px;
  transition:transform .3s var(--ease);
}

.primary-button:hover .fa-arrow-right{
  transform:translateX(4px);
}

.claim-status{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:9px;
  min-height:23px;
  margin-top:16px;
  font-weight:500;
  font-size:14px;
  color:#707070;
}

.claim-status i{
  font-size:12px;
  color:#9a46d4;
}

.claim-status.has-error,
.claim-status.has-error i{
  color:#cf3248;
}

.separator{
  width:3px;
  height:3px;
  border-radius:50%;
  background:#999;
}

.owner-button{
  margin-top:35px;
  animation:fadeUp .9s .2s var(--ease) both;
}

/* -----------------------------
   COMMUNITY COUNTER
----------------------------- */

.community{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:15px;
  margin-top:35px;
  flex-wrap:wrap;
}

.avatar-stack{
  display:flex;
  align-items:center;
  padding-left:12px;
}

.avatar{
  position:relative;
  margin-left:-12px;
  width:39px;
  height:39px;
  border-radius:50%;
  border:2.5px solid #fff;
  display:grid;
  place-items:center;
  font-weight:800;
  font-size:14px;
  box-shadow:0 2px 5px #0000000b;
  animation:avatarJoin .8s var(--ease) both;
  transition:translate .3s var(--ease);
}

.avatar:hover{
  translate:0 -6px;
}

@keyframes avatarJoin{
  0%{
    opacity:0;
    transform:translateX(40px) scale(.6) rotate(12deg);
  }

  70%{
    opacity:1;
    transform:translateX(-3px) scale(1.06);
  }

  100%{
    opacity:1;
    transform:translateX(0) scale(1);
  }
}

.community-text{
  font-size:14px;
  color:#666;
  font-weight:500;
  text-align:left;
  line-height:1.45;
  animation:fadeUp .8s .65s var(--ease) both;
}

.community-text strong{
  color:#111;
  font-weight:800;
  font-size:15px;
  font-variant-numeric:tabular-nums;
}

.counting{
  display:block;
  color:#777;
  font-size:13px;
}

.demo-label{
  color:#888;
  font-size:11px;
  display:block;
}

.scroll-link{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:10px;
  position:absolute;
  bottom:36px;
  font-size:14px;
  font-weight:600;
  color:#707070;
  animation:fadeUp .9s .8s var(--ease) both;
  transition:color .25s;
}

.scroll-link:hover{
  color:#111;
}

.scroll-link i{
  font-size:12px;
  animation:bounce 2.5s ease-in-out infinite;
}

@keyframes bounce{
  0%,100%{transform:translateY(0)}
  50%{transform:translateY(5px)}
}

/* -----------------------------
   SCROLL REVEAL
----------------------------- */

.reveal{
  opacity:1;
  transform:none;
}

.reveal.motion-ready{
  opacity:0;
  transform:translateY(38px);
  transition:
    opacity .85s var(--ease) var(--delay),
    transform .85s var(--ease) var(--delay);
}

.reveal.motion-ready.visible{
  opacity:1;
  transform:translateY(0);
}

/* -----------------------------
   HOW LINKITIN WORKS
----------------------------- */

.how-section{
  text-align:center;
  padding:120px 20px 140px;
}

.how-copy .description{
  max-width:650px;
  margin:20px auto 0;
}

.merge-stage{
  --spacing:clamp(51px,13vw,110px);
  position:relative;
  height:295px;
  max-width:720px;
  margin:65px auto 0;
}

.merge-glow{
  position:absolute;
  width:60%;
  height:170px;
  top:20px;
  left:20%;
  border-radius:50%;
  background:radial-gradient(
    ellipse,
    #f4e8ff,
    transparent 72%
  );
  filter:blur(25px);
}

.merge-icons{
  position:absolute;
  inset:0;
}

.merge-icon{
  position:absolute;
  left:50%;
  top:0;
  width:clamp(45px,10vw,76px);
  aspect-ratio:1;
  display:grid;
  place-items:center;
  font-size:clamp(19px,4vw,30px);
  background:#fff;
  border-radius:24%;
  border:1px solid #e9e9e9;

  box-shadow:
    0 4px 9px #00000004,
    0 12px 35px #3e18550d;

  transform:
    translateX(
      calc(-50% + var(--position) * var(--spacing))
    );
}

.playing .merge-icon{
  animation:collect 2.8s var(--item-delay)
    cubic-bezier(.22,1,.36,1) both;
}

@keyframes collect{
  0%{
    opacity:0;
    translate:0 -30px;
    scale:.7;
  }

  25%{
    opacity:1;
    translate:0 0;
    scale:1;
  }

  52%{
    opacity:1;
    translate:0 -5px;
    scale:1;
  }

  85%{
    opacity:.8;
  }

  100%{
    opacity:0;
    scale:1;
    translate:0 0;

    transform:
      translate(-50%,120px)
      scale(.16);
  }
}

.merge-center{
  position:absolute;
  width:58px;
  height:58px;
  border-radius:50%;
  background:#111;
  color:#fff;
  top:118px;
  left:50%;
  transform:translateX(-50%);
  display:grid;
  place-items:center;
  font-size:21px;
}

.playing .merge-center{
  animation:mergeCenter 3.8s ease both;
}

@keyframes mergeCenter{
  0%,35%{
    opacity:0;
    transform:translateX(-50%) scale(.3);
  }

  60%,83%{
    opacity:1;
    transform:translateX(-50%) scale(1);
  }

  100%{
    opacity:0;
    transform:translateX(-50%) translateY(50px) scale(.45);
  }
}

.pulse-ring{
  position:absolute;
  inset:0;
  border-radius:50%;
  border:1px solid #b472e5;
  opacity:0;
}

.playing .pulse-ring{
  animation:pulse 1.4s 2s ease-out both;
}

.playing .ring-two{
  animation-delay:2.35s;
}

@keyframes pulse{
  0%{
    opacity:.7;
    transform:scale(1);
  }
  100%{
    opacity:0;
    transform:scale(2.7);
  }
}

.merged-result{
  position:absolute;
  top:210px;
  left:50%;
  transform:translateX(-50%);
  display:flex;
  justify-content:center;
  align-items:center;
  gap:12px;
  border-radius:19px;
  padding:18px 27px;
  background:#111;
  color:white;
  font-weight:500;
  font-size:18px;
  letter-spacing:-.025em;
  white-space:nowrap;
  box-shadow:0 14px 40px #00000018;
}

.merged-result i{
  font-size:16px;
}

.playing .merged-result{
  animation:mergeResult .8s 3.25s var(--ease) both;
}

@keyframes mergeResult{
  0%{
    opacity:0;
    transform:translate(-50%,-25px) scale(.65);
  }

  75%{
    transform:translate(-50%,0) scale(1.035);
  }

  100%{
    opacity:1;
    transform:translate(-50%,0) scale(1);
  }
}

.replay-button{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  min-height:44px;
  font-size:14px;
  background:none;
  color:#777;
  transition:color .25s;
}

.replay-button:hover{
  color:#111;
}

.replay-button i{
  transition:transform .5s var(--ease);
}

.replay-button:hover i{
  transform:rotate(-180deg);
}

/* -----------------------------
   FEATURE SECTIONS
----------------------------- */

.feature-section{
  display:grid;
  grid-template-columns:
    minmax(0,1fr)
    minmax(0,1fr);

  align-items:center;
  gap:80px;
  padding:100px 0;
}

.feature-section.reverse .feature-copy{
  order:2;
}

.feature-section.reverse .feature-visual{
  order:1;
}

.feature-copy{
  min-width:0;
}

.feature-label{
  display:inline-flex;
  align-items:center;
  gap:9px;
  margin-bottom:20px;
  color:#777;
  font-weight:600;
  font-size:15px;
}

.feature-label i{
  font-size:16px;
}

.feature-copy .description{
  margin-top:23px;
  max-width:470px;
}

.feature-visual{
  position:relative;
  isolation:isolate;
  display:flex;
  align-items:center;
  justify-content:center;
  min-height:420px;
  border-radius:32px;
  padding:35px;
  min-width:0;
  overflow:hidden;
}

.feature-visual::before{
  content:"";
  position:absolute;
  width:70%;
  aspect-ratio:1;
  border-radius:50%;
  background:rgba(255,255,255,.48);
  filter:blur(45px);
  z-index:-1;
}

.feature-visual>div{
  transition:transform .6s var(--ease);
}

@media(hover:hover){
  .feature-visual:hover>div{
    transform:translateY(-7px);
  }
}

/* -----------------------------
   BIO FEATURE
----------------------------- */

.profile-section .feature-label i{
  color:#a144dd;
}

.profile-visual{
  background:
    linear-gradient(140deg,#f5eaff,#f5f2ff);
}

.bio-example{
  width:100%;
  max-width:390px;
  padding:30px 23px;
  border-radius:24px;
  background:#fff;
  text-align:center;
  border:1px solid #eee8f3;
  box-shadow:0 18px 45px #3d1b590c;
}

.bio-badges{
  display:flex;
  justify-content:center;
  flex-wrap:wrap;
  gap:9px;
}

.badge{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  border-radius:50px;
  border:1.5px solid #e3e3e3;
  padding:6px 13px;
  color:#555;
  font-weight:700;
  font-size:14px;
}

.badge i{
  font-size:13px;
}

.coder-badge{
  border:1.5px solid transparent;
  color:#111;

  background:
    linear-gradient(#fff,#fff) padding-box,
    linear-gradient(110deg,#ac3fe4,#ff3687,#ff9200)
    border-box;
}

.coder-badge i{
  color:#ae38da;
}

.score-badge{
  border-color:#d6a000;
  color:#a37b03;
}

.bio-text{
  margin:24px auto 0;
  font-size:18px;
  font-weight:500;
  line-height:1.65;
  letter-spacing:-.02em;
  color:#4e4e4e;
}

.ai-example{
  margin-top:24px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  color:#9149d4;
  font-size:14px;
  font-weight:700;
}

.visible .bio-badges .badge{
  animation:fadeUp .7s var(--ease) both;
}

.visible .bio-badges .badge:nth-child(2){
  animation-delay:.13s;
}

.visible .bio-badges .badge:nth-child(3){
  animation-delay:.26s;
}

.visible .bio-text{
  animation:fadeUp .9s .38s var(--ease) both;
}

/* -----------------------------
   SOCIAL FEATURE
----------------------------- */

.social-section .feature-label i{
  color:#4778e6;
}

.social-visual{
  background:
    linear-gradient(145deg,#edf4ff,#e6edff);
}

.social-board{
  width:100%;
  max-width:370px;
}

.social-grid{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:13px;
}

.social-item{
  background:white;
  display:flex;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  gap:10px;
  min-height:104px;
  border:1px solid #e8ecf2;
  border-radius:19px;
  box-shadow:0 6px 18px #15234c08;
  transition:translate .3s var(--ease);
}

.visible .social-item{
  animation:socialEnter .75s var(--item-delay)
    var(--ease) both;
}

@keyframes socialEnter{
  from{
    opacity:0;
    transform:translateY(25px) scale(.8);
  }
  to{
    opacity:1;
    transform:translateY(0) scale(1);
  }
}

.social-item:hover{
  translate:0 -5px;
}

.social-symbol{
  font-size:27px;
}

.social-item span{
  font-size:13px;
  font-weight:600;
}

.example-link{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  background:#fff;
  margin-top:14px;
  padding:19px;
  border-radius:17px;
  border:1px solid #e8ecf2;
  font-weight:700;
  font-size:16px;
}

.example-link span{
  display:flex;
  align-items:center;
  gap:12px;
}

.example-link>i{
  color:#999;
  font-size:14px;
}

/* -----------------------------
   MUSIC FEATURE
----------------------------- */

.music-section .feature-label i{
  color:#111;
}

.music-visual{
  background:
    linear-gradient(145deg,#ffedf2,#ffe6f0);
}

.music-board{
  width:100%;
  max-width:370px;
  display:flex;
  flex-direction:column;
  align-items:center;
}

.vinyl{
  position:relative;
  margin-bottom:-35px;
  z-index:0;
}

.vinyl-disc{
  width:200px;
  height:200px;
  border-radius:50%;
  display:grid;
  place-items:center;

  background:
    repeating-radial-gradient(
      circle,
      #222 0,
      #222 3px,
      #303030 4px,
      #171717 5px
    );

  box-shadow:0 14px 35px #00000018;
}

.visible .vinyl-disc{
  animation:vinylSpin 14s linear infinite;
}

@keyframes vinylSpin{
  to{
    transform:rotate(360deg);
  }
}

.vinyl-label{
  width:77px;
  height:77px;
  border-radius:50%;
  background:
    linear-gradient(135deg,#ffa8ca,#b692f0);
  display:grid;
  place-items:center;
  color:#fff;
  font-size:25px;
}

.song-card{
  position:relative;
  z-index:1;
  width:100%;
  background:#fff;
  display:flex;
  align-items:center;
  gap:15px;
  padding:17px;
  border-radius:20px;
  border:1px solid #eee;
  box-shadow:0 15px 40px #6d204a10;
}

.song-icon{
  width:57px;
  height:57px;
  border:1px solid #e9e9e9;
  background:#f6f6f6;
  border-radius:14px;
  display:grid;
  place-items:center;
  font-size:23px;
  flex-shrink:0;
}

.song-information{
  display:flex;
  flex:1;
  flex-direction:column;
  gap:3px;
}

.song-information small{
  font-size:10px;
  color:#999;
  font-weight:800;
  letter-spacing:1.2px;
}

.song-information strong{
  font-size:18px;
  letter-spacing:-.035em;
}

.song-information span{
  font-size:14px;
  color:#777;
}

.equalizer{
  display:flex;
  align-items:center;
  gap:3px;
  height:28px;
  padding-right:6px;
}

.equalizer span{
  width:3px;
  height:24px;
  background:#111;
  border-radius:10px;
  transform:scaleY(.3);
}

.visible .equalizer span{
  animation:equalize .85s ease-in-out infinite alternate;
}

@keyframes equalize{
  from{transform:scaleY(.2)}
  to{transform:scaleY(1)}
}

/* -----------------------------
   SHARING FEATURE
----------------------------- */

.share-section .feature-label i{
  color:#d47c37;
}

.share-visual{
  background:
    linear-gradient(145deg,#fff4e7,#ffe9da);
}

.share-board{
  width:100%;
  max-width:390px;
  padding:24px;
  background:#fff;
  border-radius:23px;
  border:1px solid #eee6df;
  box-shadow:0 14px 40px #63370a0c;
}

.share-url{
  display:flex;
  align-items:center;
  gap:12px;
  min-width:0;
  border:1px solid #e9e9e9;
  background:#f8f8f8;
  border-radius:14px;
  padding:10px 13px;
}

.share-url>i{
  color:#777;
}

.share-url>span{
  flex:1;
  min-width:0;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-size:15px;
  font-weight:700;
}

.share-url button{
  display:grid;
  place-items:center;
  background:#fff;
  width:38px;
  height:38px;
  border-radius:10px;
  font-size:17px;
  border:1px solid #e7e7e7;
  flex-shrink:0;
}

.share-options{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:12px;
  margin-top:24px;
}

.share-options button,
.qr-example{
  background:none;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:9px;
  font-size:13px;
  font-weight:600;
}

.share-options span{
  width:53px;
  height:53px;
  background:#f5f5f5;
  border-radius:15px;
  display:grid;
  place-items:center;
  font-size:21px;
  transition:
    background .25s,
    transform .3s var(--ease);
}

.share-options button:hover span{
  background:#e9e9e9;
  transform:translateY(-4px);
}

.share-feedback{
  margin-top:15px;
  text-align:center;
  font-size:13px;
  color:#777;
  overflow-wrap:anywhere;
  min-height:18px;
}

/* -----------------------------
   ANALYTICS FEATURE
----------------------------- */

.analytics-section .feature-label i{
  color:#8054dc;
}

.analytics-visual{
  background:
    linear-gradient(145deg,#f6f2ff,#eae6ff);
}

.private-note{
  display:flex;
  align-items:center;
  gap:9px;
  margin-top:20px;
  font-size:14px;
  font-weight:600;
  color:#777;
}

.private-note i{
  font-size:13px;
}

.analytics-board{
  width:100%;
  max-width:415px;
  background:#fff;
  border-radius:23px;
  padding:24px;
  border:1px solid #ede9f5;
  box-shadow:0 14px 40px #39245e0c;
}

.analytics-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
}

.analytics-top strong{
  font-size:18px;
  letter-spacing:-.035em;
}

.analytics-top>span{
  font-size:12px;
  color:#888;
}

.stats{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:9px;
  margin-top:20px;
}

.stats>div{
  background:#fafafa;
  border:1px solid #eee;
  padding:13px 11px;
  min-width:0;
  border-radius:13px;
}

.stats small{
  color:#777;
  display:block;
  font-size:12px;
}

.stats strong{
  display:block;
  font-size:clamp(18px,2vw,26px);
  font-weight:800;
  margin-top:5px;
  line-height:1.2;
  letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;
}

.chart{
  display:flex;
  align-items:flex-end;
  gap:7px;
  height:120px;
  margin-top:25px;
  border-bottom:1px solid #eee;
  background:
    repeating-linear-gradient(
      to top,
      transparent 0,
      transparent 29px,
      #f2f2f2 30px
    );
}

.chart-bar{
  flex:1;
  background:#dcd1f8;
  border-radius:5px 5px 0 0;
  transform-origin:bottom;
}

.chart-bar:nth-last-child(1),
.chart-bar:nth-last-child(3){
  background:#9365e4;
}

.visible .chart-bar{
  animation:growBar .85s var(--item-delay)
    var(--ease) both;
}

@keyframes growBar{
  from{
    transform:scaleY(0);
    opacity:0;
  }

  to{
    transform:scaleY(1);
    opacity:1;
  }
}

.chart-bottom{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  margin-top:19px;
  font-size:12px;
  color:#777;
}

.chart-bottom i{
  margin-right:6px;
}

/* -----------------------------
   BENEFITS
----------------------------- */

.benefits{
  padding:120px 0;
}

.benefits-heading{
  text-align:center;
}

.benefits-heading .description{
  margin-top:18px;
}

.benefits-grid{
  margin-top:65px;
  display:grid;
  grid-template-columns:repeat(3,1fr);
  column-gap:55px;
  row-gap:55px;
}

.benefit{
  min-width:0;
}

.benefit-icon{
  width:49px;
  height:49px;
  border-radius:14px;
  display:grid;
  place-items:center;
  font-size:20px;
  margin-bottom:19px;
  transition:transform .35s var(--ease);
}

.benefit:hover .benefit-icon{
  transform:rotate(-7deg) scale(1.1);
}

.benefit h3{
  font-size:23px;
  font-weight:800;
  letter-spacing:-.04em;
}

.benefit p{
  color:#666;
  line-height:1.7;
  font-size:16px;
  margin-top:9px;
}

/* -----------------------------
   FINAL CTA
----------------------------- */

.final-section{
  position:relative;
  isolation:isolate;
  text-align:center;
  overflow:hidden;
  padding:145px 24px 105px;
}

.final-section::before{
  content:"";
  position:absolute;
  inset:0;
  z-index:-1;

  background:
    radial-gradient(
      ellipse at 20% 115%,
      #eadfff,
      transparent 63%
    ),
    radial-gradient(
      ellipse at 85% 115%,
      #ffe0ec,
      transparent 65%
    );
}

.final-content{
  max-width:850px;
  margin:auto;
}

.final-content h2{
  font-family:"Bricolage Grotesque",sans-serif;
  font-size:clamp(52px,8vw,110px);
  line-height:1;
  font-weight:800;
  letter-spacing:-.06em;
}

.final-content>p{
  color:#636363;
  font-size:20px;
  letter-spacing:-.02em;
  margin:24px 0;
}

.access-note{
  max-width:520px;
  margin:26px auto 0;
  font-size:13px;
  color:#737373;
  line-height:1.6;
}

.footer{
  display:flex;
  justify-content:center;
  align-items:center;
  flex-wrap:wrap;
  gap:9px;
  padding:30px 22px;
  color:#777;
  text-align:center;
  font-size:14px;
}

.footer a{
  color:#222;
  font-weight:700;
}

.footer a:hover{
  text-decoration:underline;
}

/* -----------------------------
   TABLET
----------------------------- */

@media(max-width:1000px){

  .container{
    width:calc(100% - 65px);
  }

  .feature-section{
    gap:40px;
    padding:75px 0;
  }

  .feature-visual{
    min-height:380px;
    padding:24px;
    border-radius:26px;
  }

  .heading{
    font-size:clamp(39px,5.5vw,55px);
  }

  .description{
    font-size:17px;
  }

  .bio-example{
    padding:24px 16px;
  }

  .badge{
    padding:6px 10px;
    font-size:13px;
  }

  .analytics-board{
    padding:17px;
  }

  .stats{
    gap:6px;
  }

  .stats>div{
    padding:11px 8px;
  }

  .benefits-grid{
    column-gap:30px;
  }
}

/* -----------------------------
   MOBILE
----------------------------- */

@media(max-width:760px){

  .container{
    width:calc(100% - 40px);
    max-width:550px;
  }

  .ambient{
    height:680px;
  }

  .orb{
    filter:blur(70px);
  }

  .orb-one{
    width:95%;
    top:-360px;
  }

  .orb-two{
    width:90%;
    top:-300px;
  }

  .orb-three{
    width:80%;
    top:-290px;
  }

  .silk{
    width:155%;
  }

  .hero{
    min-height:100svh;
    padding:145px 20px 105px;
  }

  .hero-content{
    margin-top:30px;
  }

  .hero-title{
    font-size:clamp(75px,20vw,118px);
    letter-spacing:-.06em;
  }

  .hero-description{
    font-size:19px;
    margin-top:22px;
    max-width:390px;
    line-height:1.55;
  }

  .claim-wrapper{
    margin-top:30px;
    max-width:410px;
  }

  .claim-form{
    flex-direction:column;
    padding:0;
    background:none;
    border:0;
    gap:11px;
    box-shadow:none;
  }

  .claim-form:focus-within{
    box-shadow:none;
  }

  .input-wrapper{
    background:#fff;
    border:1px solid #ddd;
    border-radius:17px;
    padding:0 17px;
    box-shadow:0 4px 16px #00000007;
  }

  .input-wrapper:focus-within{
    border-color:#b77adc;
    box-shadow:0 0 0 4px #ad65dc12;
  }

  .input-wrapper input{
    height:57px;
    font-size:16px;
  }

  .domain{
    font-size:16px;
  }

  .primary-button{
    min-height:56px;
    border-radius:17px;
    font-size:16px;
  }

  .claim-form .primary-button{
    width:100%;
  }

  .claim-status{
    font-size:13px;
    gap:8px;
  }

  .community{
    gap:12px;
    margin-top:28px;
  }

  .avatar{
    width:35px;
    height:35px;
    margin-left:-11px;
    font-size:12px;
  }

  .community-text{
    font-size:13px;
  }

  .community-text strong{
    font-size:14px;
  }

  .counting{
    font-size:12px;
  }

  .scroll-link{
    bottom:29px;
    font-size:13px;
  }

  .how-section{
    padding:88px 20px 90px;
  }

  .heading{
    font-size:clamp(37px,9.5vw,53px);
    letter-spacing:-.047em;
  }

  .description{
    font-size:17px;
    line-height:1.7;
  }

  .how-copy .description{
    margin-top:17px;
    max-width:430px;
  }

  .merge-stage{
    --spacing:clamp(48px,15vw,78px);
    margin-top:48px;
    height:270px;
  }

  .merge-icon{
    width:clamp(42px,12vw,62px);
    font-size:22px;
    border-radius:23%;
  }

  .merged-result{
    font-size:16px;
    padding:16px 22px;
    top:200px;
    border-radius:17px;
  }

  .merge-center{
    width:51px;
    height:51px;
    top:110px;
    font-size:18px;
  }

  .feature-section{
    grid-template-columns:1fr;
    gap:30px;
    padding:60px 0;
  }

  .feature-section.reverse .feature-copy{
    order:0;
  }

  .feature-section.reverse .feature-visual{
    order:1;
  }

  .feature-label{
    font-size:14px;
    margin-bottom:16px;
  }

  .feature-copy .description{
    margin-top:17px;
    max-width:100%;
  }

  .feature-visual{
    min-height:335px;
    padding:25px 20px;
    border-radius:25px;
  }

  .bio-example{
    padding:25px 17px;
    border-radius:20px;
  }

  .badge{
    font-size:13px;
    padding:6px 11px;
  }

  .bio-badges{
    gap:7px;
  }

  .bio-text{
    font-size:16px;
    margin-top:20px;
  }

  .ai-example{
    margin-top:20px;
    font-size:13px;
  }

  .social-grid{
    gap:10px;
  }

  .social-item{
    min-height:92px;
    border-radius:16px;
  }

  .social-symbol{
    font-size:24px;
  }

  .social-item span{
    font-size:12px;
  }

  .example-link{
    padding:16px;
    font-size:15px;
  }

  .vinyl-disc{
    width:173px;
    height:173px;
  }

  .vinyl-label{
    width:65px;
    height:65px;
  }

  .song-card{
    padding:14px;
    gap:12px;
    border-radius:17px;
  }

  .song-icon{
    width:52px;
    height:52px;
    font-size:21px;
  }

  .song-information strong{
    font-size:17px;
  }

  .share-board{
    padding:18px;
    border-radius:20px;
  }

  .share-options span{
    width:47px;
    height:47px;
    border-radius:13px;
    font-size:18px;
  }

  .share-options{
    gap:7px;
  }

  .analytics-board{
    padding:18px;
    border-radius:20px;
  }

  .stats>div{
    padding:12px 8px;
  }

  .stats small{
    font-size:11px;
  }

  .stats strong{
    font-size:21px;
  }

  .chart{
    height:105px;
    gap:6px;
  }

  .benefits{
    padding:90px 0;
  }

  .benefits-heading{
    text-align:left;
  }

  .benefits-grid{
    grid-template-columns:repeat(2,minmax(0,1fr));
    column-gap:23px;
    row-gap:38px;
    margin-top:45px;
  }

  .benefit-icon{
    width:44px;
    height:44px;
    font-size:18px;
    border-radius:13px;
    margin-bottom:14px;
  }

  .benefit h3{
    font-size:19px;
  }

  .benefit p{
    font-size:14px;
    line-height:1.65;
  }

  .final-section{
    padding:110px 20px 80px;
  }

  .final-content h2{
    font-size:clamp(50px,12vw,74px);
  }

  .final-content>p{
    font-size:17px;
    margin:20px 0;
  }

  .access-note{
    font-size:12px;
    margin-top:23px;
  }

  .footer{
    font-size:13px;
    padding:25px 15px;
  }
}

/* -----------------------------
   SMALL MOBILE
----------------------------- */

@media(max-width:360px){

  .container{
    width:calc(100% - 30px);
  }

  .hero{
    padding-inline:16px;
  }

  .hero-title{
    font-size:68px;
  }

  .hero-description{
    font-size:17px;
  }

  .domain{
    font-size:15px;
  }

  .heading{
    font-size:35px;
  }

  .feature-visual{
    padding:20px 13px;
    min-height:300px;
  }

  .badge{
    font-size:12px;
    padding:5px 9px;
  }

  .bio-badges{
    gap:5px;
  }

  .social-grid{
    gap:7px;
  }

  .social-item span{
    font-size:11px;
  }

  .analytics-board{
    padding:13px;
  }

  .stats strong{
    font-size:18px;
  }

  .stats small{
    font-size:10px;
  }

  .equalizer{
    gap:2px;
  }

  .equalizer span{
    width:2px;
  }

  .community-text{
    font-size:12px;
  }

  .benefits-grid{
    column-gap:16px;
  }

  .benefit h3{
    font-size:18px;
  }

  .benefit p{
    font-size:13px;
  }
}

/* -----------------------------
   SHORT SCREENS
----------------------------- */

@media(max-height:700px){

  .hero{
    padding-top:105px;
    padding-bottom:95px;
  }

  .hero-content{
    margin-top:10px;
  }

  .community{
    margin-top:22px;
  }
}

/* -----------------------------
   ACCESSIBILITY
----------------------------- */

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

  .replay-button,
  .pulse-ring{
    display:none;
  }

  .chart-bar{
    transform:none!important;
  }
}
`;

/* =========================================
   MAIN HOME PAGE
========================================= */

export default function Home() {
  const [me, setMe] = useState(null);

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
      // Browser storage may be unavailable.
    }
  }, []);

  const pageUrl = me?.username
    ? `/${encodeURIComponent(me.username)}`
    : "/create";

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: CONFIG.name,
    url: CONFIG.url,
    description: DESCRIPTION,
    applicationCategory: "SocialNetworkingApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    author: {
      "@type": "Person",
      name: CONFIG.creator,
      url: CONFIG.portfolio,
    },
  };

  return (
    <>
      <Head>
        <title>
          Linkitin — One link. Everything you.
        </title>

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
          name="robots"
          content="index, follow, max-image-preview:large"
        />

        <meta
          name="author"
          content={CONFIG.creator}
        />

        <link
          rel="canonical"
          href={CONFIG.url}
        />

        <link
          rel="icon"
          href="/icon.png"
        />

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
          content="Linkitin — One link. Everything you."
        />

        <meta
          property="og:description"
          content={DESCRIPTION}
        />

        <meta
          property="og:url"
          content={CONFIG.url}
        />

        <meta
          property="og:image"
          content={`${CONFIG.url}/og-image.png`}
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
          content={DESCRIPTION}
        />

        <meta
          name="twitter:image"
          content={`${CONFIG.url}/og-image.png`}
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
          rel="preconnect"
          href="https://cdnjs.cloudflare.com"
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

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />

        <style
          dangerouslySetInnerHTML={{
            __html: CSS,
          }}
        />
      </Head>

      <main className="home">
        <Background />

        {/* HERO */}

        <section className="hero">
          <div className="hero-content">
            <h1 className="hero-title">
              Linkitin
            </h1>

            <p className="hero-description">
              One link for your socials, your work
              and the song you have on repeat.
            </p>

            {me?.username ? (
              <div className="owner-button">
                <a
                  className="primary-button"
                  href={pageUrl}
                >
                  Open my page

                  <i className="fas fa-arrow-right" />
                </a>
              </div>
            ) : (
              <Claim id="hero-username" />
            )}

            <Community />
          </div>

          <a
            href="#how-it-works"
            className="scroll-link"
          >
            See how it works

            <i className="fas fa-arrow-down" />
          </a>
        </section>

        {/* EXPLAINER */}

        <LinkMerge />

        {/* FEATURES */}

        <div className="container">
          <ProfileFeature />

          <SocialFeature />

          <MusicFeature />

          <ShareFeature username={me?.username} />

          <AnalyticsFeature />

          <Benefits />
        </div>

        {/* FINAL CALL TO ACTION */}

        <section className="final-section">
          <Reveal className="final-content">
            <h2>
              Your link.
              <br />
              Your way.
            </h2>

            <p>
              Create your own corner of the internet.
            </p>

            {me?.username ? (
              <div className="owner-button">
                <a
                  className="primary-button"
                  href={pageUrl}
                >
                  Open my page

                  <i className="fas fa-arrow-right" />
                </a>
              </div>
            ) : (
              <Claim id="footer-username" />
            )}

            <div className="access-note">
              Your editing access is saved in this
              browser. Clearing browser data removes
              that access.
            </div>
          </Reveal>
        </section>

        {/* FOOTER */}

        <footer className="footer">
          <span>
            © {new Date().getFullYear()} Linkitin
          </span>

          <span className="separator" />

          <span>
            Built by{" "}
            <a
              href={CONFIG.portfolio}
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
