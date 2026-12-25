import Head from "next/head";
import { useEffect, useRef, useState } from "react";

/* =========================================
   LINKITIN CONFIGURATION
========================================= */

const CONFIG = {
  name: "Linkitin",
  domain: "linkitin.site",
  url: "https://linkitin.site",
  developer: "Samartha GS",
  portfolio: "https://samarthags.in",

  // Replace with database value later.
  profileCount: 10032,

  // Keep enabled while using example data.
  demoMode: true,
};

const DESCRIPTION =
  "Create your personal Linkitin page with social links, photos, music, badges and analytics. Completely free. No login required.";

const SOCIALS = [
  {
    name: "Instagram",
    icon: "fab fa-instagram",
    color: "#ef3670",
  },
  {
    name: "YouTube",
    icon: "fab fa-youtube",
    color: "#ff2424",
  },
  {
    name: "Telegram",
    icon: "fab fa-telegram",
    color: "#209dd8",
  },
  {
    name: "GitHub",
    icon: "fab fa-github",
    color: "#171717",
  },
  {
    name: "Discord",
    icon: "fab fa-discord",
    color: "#5865f2",
  },
  {
    name: "LinkedIn",
    icon: "fab fa-linkedin-in",
    color: "#1476d2",
  },
];

const AVATARS = [
  ["S", "#e9ddff", "#763ec4"],
  ["A", "#ffdfd0", "#bc5836"],
  ["R", "#dbe9ff", "#3266c9"],
  ["K", "#ffdce9", "#bf386b"],
  ["M", "#fff0ca", "#a97611"],
];

const CHART_DATA = [
  27, 43, 34, 58, 42, 75, 61,
  81, 58, 92, 76, 88, 70, 100,
];

/* =========================================
   SCROLL ANIMATION
========================================= */

function Reveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      !("IntersectionObserver" in window) ||
      reducedMotion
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
        threshold: 0.06,
        rootMargin: "0px 0px -25px 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal reveal-${direction} ${className}`}
      style={{
        "--reveal-delay": `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* =========================================
   ANIMATED NUMBER COUNTER
========================================= */

function AnimatedNumber({
  value,
  duration = 1800,
}) {
  const ref = useRef(null);
  const [number, setNumber] = useState(value);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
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

        function animate(now) {
          const progress = Math.min(
            Math.max((now - start) / duration, 0),
            1
          );

          const eased =
            1 - Math.pow(1 - progress, 4);

          setNumber(Math.floor(value * eased));

          if (progress < 1) {
            frame = requestAnimationFrame(animate);
          }
        }

        frame = requestAnimationFrame(animate);
      },
      {
        threshold: 0.2,
      }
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
   ADVANCED BACKGROUND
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
      <div className="silk silk-three" />

      <div className="ambient-fade" />
    </div>
  );
}

/* =========================================
   ANIMATED LINKITIN TITLE
========================================= */

function AnimatedTitle() {
  return (
    <h1 className="hero-title" aria-label="Linkitin">
      {"Linkitin".split("").map((letter, index) => (
        <span
          key={index}
          aria-hidden="true"
          style={{
            "--letter-delay": `${index * 75}ms`,
          }}
        >
          {letter}
        </span>
      ))}
    </h1>
  );
}

/* =========================================
   COMMUNITY PROFILES
========================================= */

function Community() {
  return (
    <div className="community">
      <div className="avatar-stack" aria-hidden="true">
        {AVATARS.map(([letter, bg, color], index) => (
          <div
            key={letter}
            className="avatar"
            style={{
              backgroundColor: bg,
              color: color,
              zIndex: AVATARS.length - index,
              animationDelay: `${400 + index * 145}ms`,
            }}
          >
            {letter}
          </div>
        ))}
      </div>

      <div className="community-info">
        <div className="community-count">
          <strong>
            <AnimatedNumber
              value={CONFIG.profileCount}
              duration={2200}
            />
          </strong>

          {" "}profiles created
        </div>

        <div className="community-sub">
          and counting

          {CONFIG.demoMode && (
            <span className="demo-text">
              · Demo
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================
   CLAIM MY LINK
========================================= */

function Claim({ id }) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

  function handleRipple(event) {
    const button = event.currentTarget;

    const rect = button.getBoundingClientRect();

    button.style.setProperty(
      "--ripple-x",
      `${event.clientX - rect.left}px`
    );

    button.style.setProperty(
      "--ripple-y",
      `${event.clientY - rect.top}px`
    );
  }

  async function submit(e) {
    e.preventDefault();

    if (busy || requestRef.current) return;

    const name = username.trim();

    if (name && name.length < 3) {
      setError("Use at least 3 characters.");
      inputRef.current?.focus();
      return;
    }

    setBusy(true);
    setError("");

    const controller = new AbortController();

    requestRef.current = controller;

    const timeout = window.setTimeout(() => {
      controller.abort();
    }, 8000);

    const animationDelay = new Promise((resolve) => {
      setTimeout(resolve, 350);
    });

    try {
      if (name) {
        const response = await fetch(
          `/api/check-username?username=${encodeURIComponent(name)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Username check failed");
        }

        const data = await response.json();

        if (data.available === false) {
          setError(
            "That username is taken. Try another one."
          );

          return;
        }

        if (data.available !== true) {
          throw new Error("Invalid API response");
        }
      }

      await animationDelay;

      if (controller.signal.aborted) return;

      window.location.assign(
        name
          ? `/create?username=${encodeURIComponent(name)}`
          : "/create"
      );
    } catch {
      setError(
        "Couldn't check your username. Please try again."
      );
    } finally {
      clearTimeout(timeout);

      requestRef.current = null;

      setBusy(false);
    }
  }

  return (
    <div className="claim-wrapper">
      <form
        className={`claim-form ${error ? "form-error" : ""}`}
        onSubmit={submit}
      >
        <label className="input-wrapper" htmlFor={id}>
          <span className="domain">
            linkitin.site/
          </span>

          <input
            ref={inputRef}
            id={id}
            name="username"
            type="text"
            value={username}
            placeholder="yourname"
            maxLength={24}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            readOnly={busy}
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
          aria-busy={busy}
          onPointerDown={handleRipple}
          className={`primary-button ${busy ? "loading" : ""}`}
        >
          <span className="button-content">
            {busy ? (
              <>
                <i className="fas fa-spinner fa-spin" />

                {username ? "Checking..." : "Opening..."}
              </>
            ) : (
              <>
                Claim my link

                <span className="button-arrow">
                  <i className="fas fa-arrow-right" />
                </span>
              </>
            )}
          </span>
        </button>
      </form>

      <div
        className={`claim-status ${error ? "error" : ""}`}
        role="status"
        id={`${id}-status`}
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

            <span className="small-dot" />

            No login required
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================
   AUDIO WAVE ANIMATION
========================================= */

function AudioWave() {
  return (
    <div className="audio-wave" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          style={{
            animationDelay: `-${index * 0.19}s`,
          }}
        />
      ))}
    </div>
  );
}

/* =========================================
   LOOPING LINK MERGE ANIMATION

   Social icons
   Photo
   Raw bio data
   Favourite song
   Everything merges
   Personal link appears
   Repeats
========================================= */

function LinkMerge() {
  const ref = useRef(null);

  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      setActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setActive(entry.isIntersecting);
      },
      {
        threshold: 0.15,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="how-it-works"
      className="how-section"
    >
      <Reveal>
        <h2 className="heading">
          What is Linkitin?
        </h2>

        <p className="how-description">
          Linkitin brings your photo, bio, social
          accounts, projects and favourite music
          together on one personal page.
        </p>
      </Reveal>

      <div
        className={`merge-stage ${active ? "running" : ""}`}
        aria-hidden="true"
      >
        <div className="merge-aura" />

        {/* Social icons */}

        <div className="merge-socials">
          {SOCIALS.slice(0, 5).map((social, index) => (
            <div
              className="merge-social"
              key={social.name}
              style={{
                color: social.color,
                "--position": index - 2,
                "--item-delay": `${index * 120}ms`,
              }}
            >
              <i className={social.icon} />
            </div>
          ))}
        </div>

        {/* Photo and identity */}

        <div className="merge-identity">
          <div className="mini-avatar">
            <i className="fas fa-user" />
          </div>

          <div className="identity-info">
            <strong>Samarth</strong>

            <span>
              <i className="fas fa-bolt" />
              Coder
            </span>
          </div>
        </div>

        {/* Raw text */}

        <div className="merge-data">
          <div className="data-line">
            <span>bio</span>

            <b>:</b>

            <em>"Developer by night."</em>
          </div>

          <div className="data-line second-line">
            <span>web</span>

            <b>:</b>

            <em>"samarthags.in"</em>
          </div>
        </div>

        {/* Favourite song */}

        <div className="merge-music">
          <i className="fas fa-music" />

          <span>Stay · King</span>

          <AudioWave />
        </div>

        {/* Center conversion */}

        <div className="merge-core">
          <div className="core-ring core-ring-one" />

          <div className="core-ring core-ring-two" />

          <div className="core-ring core-ring-three" />

          <i className="fas fa-link" />
        </div>

        {/* Final generated link */}

        <div className="merge-result">
          <i className="fas fa-link" />

          <span>
            linkitin.site/<strong>samartha</strong>
          </span>
        </div>

        <div className="merge-caption">
          One link. All of you.
        </div>
      </div>

      <span className="sr-only">
        Your personal information, social accounts
        and music combine into a single Linkitin address.
      </span>
    </section>
  );
}

/* =========================================
   PERSONAL IDENTITY SECTION
========================================= */

function IdentitySection() {
  return (
    <Reveal className="feature-section identity-section">
      <div className="feature-copy">
        <div className="feature-label">
          <i className="fas fa-user" />
          Your identity
        </div>

        <h2 className="heading">
          Make it
          <br />
          yours.
        </h2>

        <p className="description">
          Start with your photo, name and personal
          badge. Write your own story or let AI turn
          a simple idea into a bio that sounds like you.
        </p>
      </div>

      <div className="feature-visual identity-visual">
        <div className="identity-example">
          <div className="identity-badges">
            <span className="badge">
              <i className="fas fa-user" />
              19 y/o
            </span>

            <span className="badge coder">
              <i className="fas fa-bolt" />
              Coder
            </span>

            <span className="badge score">
              <i className="fas fa-bolt" />
              8460
            </span>
          </div>

          <div className="identity-quote">
            <span>Student by day,</span>

            <span>developer by night.</span>
          </div>

          <div className="identity-ai">
            <i className="fas fa-wand-magic-sparkles" />

            AI-assisted bio
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   SOCIAL PLATFORMS
========================================= */

function SocialSection() {
  return (
    <Reveal className="feature-section reverse social-section">
      <div className="feature-copy">
        <div className="feature-label">
          <i className="fas fa-link" />
          Social links
        </div>

        <h2 className="heading">
          Everywhere
          <br />
          you are.
        </h2>

        <p className="description">
          Give people one place to discover your
          Instagram, YouTube, GitHub, portfolio and
          everything else you create.
        </p>
      </div>

      <div className="feature-visual social-visual">
        <div className="social-orbit">
          <div className="orbit-line orbit-line-one" />

          <div className="orbit-line orbit-line-two" />

          <div className="orbit-center">
            <i className="fas fa-link" />
          </div>

          {SOCIALS.map((social, index) => {
            const angle = (index * 360) / SOCIALS.length;

            return (
              <div
                className="orbit-position"
                key={social.name}
                style={{
                  "--angle": `${angle}deg`,
                  "--negative-angle": `${-angle}deg`,
                  "--item-delay": `${index * 120}ms`,
                }}
              >
                <div
                  className="orbit-icon"
                  title={social.name}
                  style={{
                    color: social.color,
                  }}
                >
                  <i className={social.icon} />

                  <span className="sr-only">
                    {social.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   SPOTIFY SECTION
========================================= */

function MusicSection() {
  return (
    <Reveal className="feature-section music-section">
      <div className="feature-copy">
        <div className="feature-label">
          <i className="fab fa-spotify" />
          Spotify
        </div>

        <h2 className="heading">
          Your page
          <br />
          has a sound.
        </h2>

        <p className="description">
          Share the song you have on repeat.
          Let visitors discover your favourite
          music while exploring your page.
        </p>
      </div>

      <div className="feature-visual music-visual">
        <div className="music-example">
          <div className="vinyl-wrapper">
            <div className="vinyl-disc">
              <div className="vinyl-middle">
                <div className="vinyl-hole" />
              </div>
            </div>

            <div className="vinyl-shadow" />
          </div>

          <div className="music-information">
            <div className="music-top">
              <span>ON REPEAT</span>

              <AudioWave />
            </div>

            <strong>Stay</strong>

            <p>King</p>

            <div className="music-progress">
              <div className="music-progress-fill" />
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   SHARING SECTION
========================================= */

function ShareSection({ username }) {
  const [message, setMessage] = useState("");

  const link = username
    ? `${CONFIG.url}/${encodeURIComponent(username)}`
    : CONFIG.url;

  const timer = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  function showMessage(value) {
    clearTimeout(timer.current);

    setMessage(value);

    timer.current = setTimeout(() => {
      setMessage("");
    }, 3000);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);

      showMessage("Link copied!");
    } catch {
      setMessage(`Copy this address: ${link}`);
    }
  }

  async function shareLink() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Linkitin",
          text: "Check out Linkitin",
          url: link,
        });

        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    await copyLink();
  }

  return (
    <Reveal className="feature-section reverse share-section">
      <div className="feature-copy">
        <div className="feature-label">
          <i className="fas fa-share-nodes" />
          Sharing
        </div>

        <h2 className="heading">
          Send it
          <br />
          anywhere.
        </h2>

        <p className="description">
          Drop your link into a conversation, add
          it to your bio or share your profile QR
          code when you meet someone in person.
        </p>
      </div>

      <div className="feature-visual share-visual">
        <div className="share-example">
          <div className="share-symbol">
            <i className="fas fa-share-nodes" />
          </div>

          <div className="share-address">
            {link.replace("https://", "")}
          </div>

          <div className="share-buttons">
            <button
              onClick={copyLink}
              type="button"
            >
              <i className="far fa-copy" />

              Copy link
            </button>

            <button
              onClick={shareLink}
              type="button"
              className="share-main"
            >
              <i className="fas fa-share-nodes" />

              Share
            </button>
          </div>

          <div
            className="share-message"
            role="status"
          >
            {message}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   ANALYTICS SECTION
========================================= */

function AnalyticsSection() {
  return (
    <Reveal className="feature-section analytics-section">
      <div className="feature-copy">
        <div className="feature-label">
          <i className="fas fa-chart-simple" />
          Analytics
        </div>

        <h2 className="heading">
          Know what
          <br />
          clicks.
        </h2>

        <p className="description">
          Follow your profile views, link clicks,
          song plays and shares. Track your Itin
          score as your page grows.
        </p>

        <div className="privacy-note">
          <i className="fas fa-lock" />

          Private analytics for the profile owner
        </div>
      </div>

      <div className="feature-visual analytics-visual">
        <div className="analytics-example">
          <div className="analytics-heading">
            <span>Profile activity</span>

            <small>Example data</small>
          </div>

          <div className="analytics-stats">
            <div>
              <strong>
                <AnimatedNumber value={10248} />
              </strong>

              <span>Views</span>
            </div>

            <div>
              <strong>
                <AnimatedNumber value={2846} />
              </strong>

              <span>Clicks</span>
            </div>

            <div>
              <strong>
                <AnimatedNumber value={8460} />
              </strong>

              <span>Itin score</span>
            </div>
          </div>

          <div className="chart" aria-hidden="true">
            {CHART_DATA.map((height, index) => (
              <div
                key={index}
                className="chart-bar"
                style={{
                  height: `${height}%`,
                  "--bar-delay": `${index * 70}ms`,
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

/* =========================================
   BENEFITS
========================================= */

function Benefits() {
  const benefits = [
    {
      icon: "fas fa-user-check",
      title: "No login.",
      text: "Create a profile without entering your email or setting a password.",
      color: "#9a45dc",
    },
    {
      icon: "fas fa-ban",
      title: "No ads.",
      text: "A distraction-free page that keeps the focus on your content.",
      color: "#e4406d",
    },
    {
      icon: "fas fa-shield-halved",
      title: "Private editing.",
      text: "Your editing access stays in your browser. You choose what to publish.",
      color: "#4277de",
    },
    {
      icon: "fas fa-mobile-screen",
      title: "Every screen.",
      text: "A personal page that adapts to phones, tablets and desktops.",
      color: "#bf791b",
    },
    {
      icon: "fas fa-palette",
      title: "Your style.",
      text: "Make your page personal with photos, badges, music and your own bio.",
      color: "#b44abd",
    },
    {
      icon: "fas fa-gift",
      title: "Free to use.",
      text: "Create and share your Linkitin page without a subscription.",
      color: "#171717",
    },
  ];

  return (
    <section className="benefits-section">
      <Reveal className="benefits-heading">
        <h2 className="heading">
          The little things
          <br />
          that matter.
        </h2>
      </Reveal>

      <div className="benefits-grid">
        {benefits.map((item, index) => (
          <Reveal
            key={item.title}
            className="benefit"
            delay={(index % 3) * 100}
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

/* =========================================
   CSS
========================================= */

const CSS = \`
*{
  margin:0;
  padding:0;
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  scroll-padding-top:35px;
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

button,
input{
  font:inherit;
  color:inherit;
}

button{
  border:0;
  cursor:pointer;
  background:none;
  -webkit-tap-highlight-color:transparent;
}

a{
  color:inherit;
  text-decoration:none;
}

::selection{
  background:#ecdfff;
  color:#111;
}

:focus-visible{
  outline:3px solid #a456d8;
  outline-offset:5px;
}

.home{
  --ease:cubic-bezier(.22,1,.36,1);
  --ink:#111;
  --muted:#646464;
  --line:#ececec;

  width:100%;
  overflow:clip;
  position:relative;
  isolation:isolate;
}

.container{
  width:min(1120px,calc(100% - 110px));
  margin-inline:auto;
}

.sr-only{
  position:absolute;
  width:1px;
  height:1px;
  padding:0;
  overflow:hidden;
  clip-path:inset(50%);
  white-space:nowrap;
}

.heading{
  font-family:"Bricolage Grotesque",sans-serif;
  font-size:clamp(45px,5.4vw,76px);
  font-weight:800;
  line-height:1.04;
  color:#111;
  letter-spacing:-.048em;
  text-wrap:balance;
}

.description{
  font-size:clamp(17px,1.5vw,21px);
  color:#626262;
  line-height:1.7;
  letter-spacing:-.018em;
}

/* ----------------------------------
   BACKGROUND
---------------------------------- */

.ambient{
  position:absolute;
  inset:0 0 auto;
  width:100%;
  height:900px;
  overflow:hidden;
  pointer-events:none;
  z-index:-1;
}

.ambient-base{
  position:absolute;
  inset:0;

  background:linear-gradient(
    115deg,
    #d9e4ff 0%,
    #efddff 35%,
    #ffdce9 68%,
    #ffe6cf 100%
  );
}

.orb{
  position:absolute;
  border-radius:50%;
  filter:blur(100px);
  will-change:transform;
}

.orb-one{
  width:65%;
  height:570px;
  left:-15%;
  top:-330px;
  background:#a987ee;
  opacity:.68;
  animation:orbOne 16s ease-in-out infinite alternate;
}

.orb-two{
  width:65%;
  height:520px;
  right:-15%;
  top:-300px;
  background:#ffa7c6;
  opacity:.65;
  animation:orbTwo 21s ease-in-out infinite alternate;
}

.orb-three{
  width:50%;
  height:500px;
  top:-330px;
  left:40%;
  background:#ffc997;
  opacity:.65;
  animation:orbThree 19s ease-in-out infinite alternate;
}

.orb-four{
  width:60%;
  height:380px;
  top:0;
  left:-15%;
  background:#c7d9ff;
  opacity:.48;
  animation:orbTwo 25s ease-in-out infinite alternate-reverse;
}

.silk{
  position:absolute;
  width:125%;
  height:510px;
  border-radius:50%;
  filter:blur(19px);
  opacity:.45;
}

.silk-one{
  top:-390px;
  left:-38%;
  transform:rotate(13deg);

  box-shadow:
    0 8px 25px #fff,
    0 25px 55px #cc9eff,
    0 55px 110px #dfbdff;

  animation:silkMove 18s ease-in-out infinite alternate;
}

.silk-two{
  top:-355px;
  left:35%;
  transform:rotate(-18deg);

  box-shadow:
    0 8px 25px #fff,
    0 20px 50px #ffbdac,
    0 55px 100px #ffc1db;

  animation:silkMove 21s ease-in-out infinite alternate-reverse;
}

.silk-three{
  top:-440px;
  left:4%;
  transform:rotate(4deg);

  box-shadow:
    0 18px 40px #ffffff,
    0 45px 90px #c9c7ff;

  animation:silkMove 15s ease-in-out infinite alternate;
}

.ambient-fade{
  position:absolute;
  inset:0;

  background:linear-gradient(
    180deg,
    rgba(255,255,255,0) 0%,
    rgba(255,255,255,.25) 22%,
    rgba(255,255,255,.77) 49%,
    #fff 80%
  );
}

@keyframes orbOne{
  to{
    transform:translate3d(24%,20%,0) scale(1.18);
  }
}

@keyframes orbTwo{
  to{
    transform:translate3d(-22%,20%,0) scale(1.15);
  }
}

@keyframes orbThree{
  to{
    transform:translate3d(-18%,22%,0) scale(1.1);
  }
}

@keyframes silkMove{
  to{
    translate:6% 12%;
    rotate:7deg;
  }
}

/* ----------------------------------
   HERO
---------------------------------- */

.hero{
  position:relative;
  display:flex;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  min-height:100vh;
  min-height:100svh;
  padding:175px 24px 115px;
  text-align:center;
}

.hero-content{
  position:relative;
  width:100%;
  max-width:900px;
  margin-top:35px;
}

.hero-title{
  display:inline-flex;
  align-items:baseline;
  justify-content:center;
  font-family:"Bricolage Grotesque",sans-serif;
  font-size:clamp(82px,12.5vw,170px);
  line-height:1.08;
  font-weight:800;
  letter-spacing:-.06em;
  padding-right:.055em;
  color:#101010;
  cursor:default;
}

.hero-title>span{
  display:inline-block;

  animation:
    letterEnter .85s
      var(--letter-delay)
      var(--ease) both,

    letterWave 6.5s
      calc(1.2s + var(--letter-delay))
      ease-in-out infinite;
}

@keyframes letterEnter{
  0%{
    opacity:0;
    translate:0 35px;
    rotate:7deg;
    filter:blur(9px);
  }

  100%{
    opacity:1;
    translate:0 0;
    rotate:0deg;
    filter:blur(0);
  }
}

@keyframes letterWave{
  0%,28%,100%{
    transform:translateY(0);
  }

  12%{
    transform:translateY(-.055em);
  }
}

.hero-description{
  font-size:clamp(19px,2.1vw,26px);
  font-weight:400;
  letter-spacing:-.028em;
  line-height:1.5;
  color:#555;
  max-width:560px;
  margin:24px auto 0;
  text-wrap:balance;
  animation:fadeUp .9s .3s var(--ease) both;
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

/* ----------------------------------
   CLAIM FORM
---------------------------------- */

.claim-wrapper{
  margin:35px auto 0;
  width:100%;
  max-width:550px;
  animation:fadeUp 1s .4s var(--ease) both;
}

.claim-form{
  display:flex;
  gap:7px;
  align-items:stretch;
  padding:6px;
  border-radius:22px;
  border:1px solid #e1e1e1;
  background:#fff;

  box-shadow:
    0 3px 6px rgba(0,0,0,.025),
    0 14px 40px rgba(0,0,0,.048);

  transition:
    border-color .25s,
    box-shadow .25s,
    transform .3s var(--ease);
}

.claim-form:focus-within{
  border-color:#b977de;

  box-shadow:
    0 0 0 4px rgba(176,83,215,.09),
    0 14px 40px rgba(0,0,0,.045);
}

.input-wrapper{
  min-width:0;
  flex:1;
  display:flex;
  align-items:center;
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
  background:none;
  border:0;
  outline:0;
  width:100%;
  height:56px;
  min-width:0;
  color:#111;
  font-size:17px;
  font-weight:700;
  letter-spacing:-.025em;
}

.input-wrapper input::placeholder{
  color:#aaa;
  font-weight:500;
  transition:opacity .25s;
}

.input-wrapper input:focus::placeholder{
  opacity:.5;
}

.primary-button{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  position:relative;
  overflow:hidden;
  isolation:isolate;
  min-height:56px;
  padding:0 25px;
  color:#fff;
  background:#111;
  border-radius:16px;
  font-size:16px;
  font-weight:700;
  letter-spacing:-.015em;
  white-space:nowrap;

  transition:
    transform .3s var(--ease),
    background .3s,
    box-shadow .3s;
}

.button-content{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:13px;
  position:relative;
  z-index:2;
}

.primary-button::after{
  content:"";
  position:absolute;
  width:45%;
  top:-50%;
  height:200%;
  left:-80%;

  background:linear-gradient(
    90deg,
    transparent,
    rgba(255,255,255,.13),
    transparent
  );

  transform:rotate(22deg);
  pointer-events:none;
  transition:left .7s var(--ease);
}

.primary-button:hover::after{
  left:140%;
}

.primary-button:hover{
  background:#242424;
  transform:translateY(-3px);
  box-shadow:0 12px 25px #00000020;
}

.primary-button:active{
  transform:scale(.965);
}

.primary-button.loading::before{
  content:"";
  position:absolute;
  top:var(--ripple-y,50%);
  left:var(--ripple-x,50%);
  width:230%;
  aspect-ratio:1;
  background:rgba(193,147,255,.35);
  border-radius:50%;
  pointer-events:none;
  animation:ripple .65s ease-out both;
}

@keyframes ripple{
  from{
    transform:translate(-50%,-50%) scale(0);
    opacity:1;
  }

  to{
    transform:translate(-50%,-50%) scale(1);
    opacity:0;
  }
}

.primary-button:disabled{
  cursor:wait;
}

.button-arrow{
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:14px;
}

.primary-button:hover .button-arrow{
  animation:arrowMove .5s var(--ease);
}

@keyframes arrowMove{
  0%{
    transform:translateX(0);
    opacity:1;
  }

  40%{
    transform:translateX(18px);
    opacity:0;
  }

  41%{
    transform:translateX(-18px);
    opacity:0;
  }

  100%{
    transform:translateX(0);
    opacity:1;
  }
}

.claim-status{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:9px;
  min-height:22px;
  margin-top:16px;
  font-size:14px;
  font-weight:500;
  color:#737373;
}

.claim-status i{
  color:#a34bd6;
  font-size:12px;
}

.claim-status.error,
.claim-status.error i{
  color:#d33b50;
}

.claim-form.form-error{
  animation:shake .35s ease;
}

@keyframes shake{
  0%,100%{transform:translateX(0)}
  25%{transform:translateX(-5px)}
  50%{transform:translateX(5px)}
  75%{transform:translateX(-3px)}
}

.small-dot{
  width:3px;
  height:3px;
  border-radius:50%;
  background:#999;
}

.owner-action{
  margin-top:35px;
  animation:fadeUp 1s .4s var(--ease) both;
}

/* ----------------------------------
   PROFILE COUNTER
---------------------------------- */

.community{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:15px;
  margin-top:33px;
  flex-wrap:wrap;
}

.avatar-stack{
  display:flex;
  align-items:center;
  padding-left:12px;
}

.avatar{
  position:relative;
  display:grid;
  place-items:center;
  width:40px;
  height:40px;
  margin-left:-12px;
  border-radius:50%;
  border:2.5px solid #fff;
  font-size:14px;
  font-weight:800;
  box-shadow:0 3px 7px #0000000c;

  animation:avatarJoin .8s var(--ease) both;

  transition:translate .3s var(--ease);
}

.avatar:hover{
  translate:0 -7px;
}

@keyframes avatarJoin{
  0%{
    opacity:0;
    transform:translateX(50px) scale(.45) rotate(15deg);
  }

  75%{
    opacity:1;
    transform:translateX(-3px) scale(1.08);
  }

  100%{
    opacity:1;
    transform:translateX(0) scale(1);
  }
}

.community-info{
  text-align:left;
  animation:fadeUp .9s .6s var(--ease) both;
}

.community-count{
  font-size:14px;
  font-weight:500;
  color:#535353;
  line-height:1.4;
}

.community-count strong{
  color:#111;
  font-size:16px;
  font-weight:800;
  font-variant-numeric:tabular-nums;
}

.community-sub{
  font-size:13px;
  color:#777;
  line-height:1.4;
}

.demo-text{
  font-size:11px;
  color:#888;
  margin-left:5px;
}

.scroll-link{
  position:absolute;
  bottom:35px;
  display:flex;
  justify-content:center;
  align-items:center;
  gap:10px;
  color:#777;
  font-size:14px;
  font-weight:600;
  animation:fadeUp .9s .9s var(--ease) both;
  transition:color .25s;
}

.scroll-link:hover{
  color:#111;
}

.scroll-link i{
  font-size:12px;
  animation:scrollBounce 2.6s ease-in-out infinite;
}

@keyframes scrollBounce{
  0%,100%{transform:translateY(0)}
  50%{transform:translateY(5px)}
}

/* ----------------------------------
   REPEATING SCROLL ANIMATIONS
---------------------------------- */

.reveal{
  opacity:1;
  transform:none;
}

.reveal.motion-ready{
  opacity:0;

  transition:
    opacity .8s var(--ease) var(--reveal-delay),
    transform .9s var(--ease) var(--reveal-delay);
}

.reveal-up.motion-ready{
  transform:translateY(42px);
}

.reveal-left.motion-ready{
  transform:translateX(-45px);
}

.reveal-right.motion-ready{
  transform:translateX(45px);
}

.reveal.motion-ready.visible,
.reveal.motion-ready:focus-within{
  opacity:1;
  transform:translate(0,0);
}

/* ----------------------------------
   HOW IT WORKS
---------------------------------- */

.how-section{
  padding:125px 20px 100px;
  text-align:center;
}

.how-description{
  max-width:660px;
  margin:22px auto 0;
  color:#606060;
  line-height:1.7;
  font-size:clamp(17px,1.6vw,21px);
  letter-spacing:-.02em;
}

.merge-stage{
  --spacing:clamp(50px,13vw,105px);
  --loop:10s;

  position:relative;
  width:100%;
  max-width:740px;
  height:420px;
  margin:65px auto 0;
  isolation:isolate;
}

.merge-aura{
  position:absolute;
  inset:0;
  z-index:-1;

  background:
    radial-gradient(
      ellipse at center,
      #f7eeff 0%,
      transparent 65%
    );

  filter:blur(20px);
  opacity:.8;
}

.merge-socials{
  position:absolute;
  inset:0;
}

.merge-social{
  position:absolute;
  left:50%;
  top:0;
  font-size:clamp(26px,4vw,39px);

  transform:translateX(
    calc(-50% + var(--position) * var(--spacing))
  );
}

.running .merge-social{
  animation:
    mergeSocial
    var(--loop)
    var(--item-delay)
    ease-in-out
    infinite
    both;
}

@keyframes mergeSocial{
  0%{
    opacity:0;
    translate:0 -20px;
  }

  8%,40%{
    opacity:1;
    translate:0 0;
  }

  45%{
    opacity:1;
    translate:0 -5px;
  }

  59%,100%{
    opacity:0;
    translate:0 0;
    transform:translate(-50%,255px) scale(.15);
  }
}

.merge-identity{
  position:absolute;
  top:75px;
  left:50%;
  display:flex;
  align-items:center;
  gap:12px;
  transform:translateX(-50%);
}

.mini-avatar{
  width:46px;
  height:46px;
  display:grid;
  place-items:center;
  border-radius:50%;
  background:#ebdfff;
  color:#9446d9;
  font-size:19px;
}

.identity-info{
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:3px;
}

.identity-info strong{
  font-size:18px;
  font-weight:800;
  letter-spacing:-.04em;
}

.identity-info span{
  font-size:13px;
  color:#a144d5;
  font-weight:600;
}

.running .merge-identity{
  animation:
    mergeIdentity
    var(--loop)
    ease-in-out
    infinite
    both;
}

@keyframes mergeIdentity{
  0%,10%{
    opacity:0;
    transform:translate(-50%,20px) scale(.7);
  }

  18%,44%{
    opacity:1;
    transform:translate(-50%,0) scale(1);
  }

  61%,100%{
    opacity:0;
    transform:translate(-50%,185px) scale(.15);
  }
}

.merge-data{
  position:absolute;
  top:150px;
  left:50%;
  transform:translateX(-50%);
  font-family:"Courier New",monospace;
  font-size:15px;
  line-height:1.8;
  text-align:left;
  white-space:nowrap;
}

.data-line span{
  color:#9745ce;
  font-weight:700;
}

.data-line b{
  color:#999;
  margin:0 8px;
}

.data-line em{
  color:#454545;
  font-style:normal;
}

.running .merge-data{
  animation:
    mergeData
    var(--loop)
    ease-in-out
    infinite
    both;
}

.running .data-line{
  animation:
    typeData
    var(--loop)
    steps(25,end)
    infinite
    both;
}

.running .second-line{
  animation-delay:.55s;
}

@keyframes typeData{
  0%,18%{
    clip-path:inset(0 100% 0 0);
  }

  32%,100%{
    clip-path:inset(0 0 0 0);
  }
}

@keyframes mergeData{
  0%,15%{
    opacity:0;
  }

  20%,48%{
    opacity:1;
    transform:translate(-50%,0) scale(1);
  }

  63%,100%{
    opacity:0;
    transform:translate(-50%,110px) scale(.14);
  }
}

.merge-music{
  position:absolute;
  top:225px;
  left:50%;
  transform:translateX(-50%);
  display:flex;
  align-items:center;
  justify-content:center;
  gap:12px;
  font-size:17px;
  font-weight:700;
  white-space:nowrap;
}

.merge-music>i{
  color:#ec4375;
}

.running .merge-music{
  animation:
    mergeMusic
    var(--loop)
    ease-in-out
    infinite
    both;
}

@keyframes mergeMusic{
  0%,29%{
    opacity:0;
    transform:translate(-50%,15px);
  }

  37%,50%{
    opacity:1;
    transform:translate(-50%,0);
  }

  65%,100%{
    opacity:0;
    transform:translate(-50%,35px) scale(.15);
  }
}

.merge-core{
  width:60px;
  height:60px;
  position:absolute;
  z-index:3;
  left:50%;
  top:255px;
  transform:translateX(-50%);
  color:white;
  background:#111;
  border-radius:50%;
  display:grid;
  place-items:center;
  font-size:23px;
}

.running .merge-core{
  animation:
    mergeCore
    var(--loop)
    ease
    infinite
    both;
}

@keyframes mergeCore{
  0%,46%{
    opacity:0;
    transform:translateX(-50%) scale(.25);
  }

  54%,64%{
    opacity:1;
    transform:translateX(-50%) scale(1);
  }

  68%{
    opacity:1;
    transform:translateX(-50%) scale(1.15);
  }

  74%,100%{
    opacity:0;
    transform:translate(-50%,-60px) scale(.15);
  }
}

.core-ring{
  position:absolute;
  inset:0;
  border-radius:50%;
  border:1px solid #b776df;
  opacity:0;
}

.running .core-ring{
  animation:
    corePulse
    var(--loop)
    ease-out
    infinite;
}

.running .core-ring-two{
  animation-delay:.25s;
}

.running .core-ring-three{
  animation-delay:.5s;
}

@keyframes corePulse{
  0%,51%{
    opacity:0;
    transform:scale(1);
  }

  53%{
    opacity:.65;
  }

  67%,100%{
    opacity:0;
    transform:scale(3.3);
  }
}

.merge-result{
  position:absolute;
  top:335px;
  left:50%;
  transform:translateX(-50%);
  display:flex;
  align-items:center;
  justify-content:center;
  gap:13px;
  background:#111;
  color:#fff;
  padding:18px 28px;
  border-radius:19px;
  font-size:19px;
  white-space:nowrap;
  letter-spacing:-.025em;
  box-shadow:0 15px 40px #00000015;
}

.merge-result i{
  font-size:17px;
}

.running .merge-result{
  animation:
    mergeResult
    var(--loop)
    var(--ease)
    infinite
    both;
}

@keyframes mergeResult{
  0%,68%{
    opacity:0;
    transform:translate(-50%,-75px) scale(.3);
  }

  76%{
    opacity:1;
    transform:translate(-50%,-145px) scale(1.08);
  }

  81%,94%{
    opacity:1;
    transform:translate(-50%,-145px) scale(1);
  }

  100%{
    opacity:0;
    transform:translate(-50%,-165px) scale(.95);
  }
}

.merge-caption{
  position:absolute;
  top:410px;
  left:50%;
  transform:translateX(-50%);
  white-space:nowrap;
  font-size:16px;
  color:#777;
  font-weight:500;
}

.running .merge-caption{
  animation:
    mergeCaption
    var(--loop)
    ease
    infinite
    both;
}

@keyframes mergeCaption{
  0%,74%{
    opacity:0;
    transform:translate(-50%,-120px);
  }

  80%,94%{
    opacity:1;
    transform:translate(-50%,-140px);
  }

  100%{
    opacity:0;
    transform:translate(-50%,-150px);
  }
}

/* ----------------------------------
   AUDIO WAVE
---------------------------------- */

.audio-wave{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:3px;
  height:27px;
}

.audio-wave span{
  height:23px;
  width:3px;
  background:currentColor;
  border-radius:10px;
  animation:wave .85s ease-in-out infinite alternate;
}

@keyframes wave{
  from{transform:scaleY(.18)}
  to{transform:scaleY(1)}
}

/* ----------------------------------
   OPEN FEATURE SECTIONS
---------------------------------- */

.feature-section{
  display:grid;
  grid-template-columns:
    minmax(0,1fr)
    minmax(0,1fr);
  align-items:center;
  gap:75px;
  padding:125px 0;
  border-top:1px solid #ededed;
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
  display:flex;
  align-items:center;
  gap:10px;
  font-size:16px;
  color:#777;
  font-weight:600;
  margin-bottom:22px;
}

.feature-label i{
  font-size:17px;
}

.feature-copy .description{
  max-width:480px;
  margin-top:24px;
}

.feature-visual{
  display:flex;
  justify-content:center;
  align-items:center;
  position:relative;
  min-height:330px;
  min-width:0;
}

/* ----------------------------------
   IDENTITY FEATURE
---------------------------------- */

.identity-section .feature-label i{
  color:#9c46da;
}

.identity-example{
  text-align:center;
  position:relative;
}

.identity-badges{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:10px;
  flex-wrap:wrap;
}

.badge{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  padding:7px 15px;
  border-radius:50px;
  border:1.5px solid #e5e5e5;
  color:#555;
  font-size:15px;
  font-weight:700;
}

.badge i{
  font-size:13px;
}

.badge.coder{
  border:1.5px solid transparent;
  color:#111;

  background:
    linear-gradient(#fff,#fff) padding-box,
    linear-gradient(
      110deg,
      #a23ce2,
      #ff3387,
      #ff9700
    ) border-box;
}

.badge.coder i{
  color:#b537db;
}

.badge.score{
  border-color:#d7a000;
  color:#a77b00;
}

.identity-quote{
  display:flex;
  flex-direction:column;
  margin-top:30px;
  font-family:"Bricolage Grotesque",sans-serif;
  font-size:clamp(29px,3vw,43px);
  line-height:1.18;
  font-weight:700;
  letter-spacing:-.045em;
}

.identity-quote span:last-child{
  color:#a044d2;
}

.identity-ai{
  margin-top:24px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  color:#8f47ce;
  font-size:14px;
  font-weight:600;
}

.visible .identity-badges .badge{
  animation:badgeEnter .7s var(--ease) both;
}

.visible .identity-badges .badge:nth-child(2){
  animation-delay:.13s;
}

.visible .identity-badges .badge:nth-child(3){
  animation-delay:.26s;
}

@keyframes badgeEnter{
  from{
    opacity:0;
    transform:translateY(18px) scale(.8);
  }

  to{
    opacity:1;
    transform:translateY(0) scale(1);
  }
}

.visible .identity-quote span{
  animation:fadeUp .85s .3s var(--ease) both;
}

.visible .identity-quote span:last-child{
  animation-delay:.45s;
}

.visible .identity-ai{
  animation:fadeUp .85s .55s var(--ease) both;
}

/* ----------------------------------
   SOCIAL ORBIT
---------------------------------- */

.social-section .feature-label i{
  color:#4e76e5;
}

.social-orbit{
  --radius:135px;

  position:relative;
  width:340px;
  height:340px;
  display:flex;
  align-items:center;
  justify-content:center;
}

.orbit-line{
  position:absolute;
  border-radius:50%;
  border:1px dashed #e0dfe5;
}

.orbit-line-one{
  width:270px;
  height:270px;
}

.orbit-line-two{
  width:165px;
  height:165px;
  opacity:.7;
}

.orbit-center{
  display:grid;
  place-items:center;
  width:78px;
  height:78px;
  background:#111;
  color:white;
  font-size:28px;
  border-radius:24px;
  box-shadow:0 12px 28px #00000017;
}

.visible .orbit-center{
  animation:floatCenter 5s ease-in-out infinite;
}

@keyframes floatCenter{
  0%,100%{transform:translateY(0)}
  50%{transform:translateY(-6px)}
}

.orbit-position{
  position:absolute;
  left:50%;
  top:50%;
  width:60px;
  height:60px;
  margin-top:-30px;
  margin-left:-30px;

  transform:
    rotate(var(--angle))
    translateX(var(--radius))
    rotate(var(--negative-angle));
}

.visible .orbit-position{
  animation:
    orbitMove
    36s
    linear
    infinite;
}

@keyframes orbitMove{
  from{
    transform:
      rotate(var(--angle))
      translateX(var(--radius))
      rotate(var(--negative-angle));
  }

  to{
    transform:
      rotate(calc(var(--angle) + 360deg))
      translateX(var(--radius))
      rotate(calc(var(--negative-angle) - 360deg));
  }
}

.orbit-icon{
  width:60px;
  height:60px;
  display:grid;
  place-items:center;
  border-radius:50%;
  background:white;
  border:1px solid #eee;
  box-shadow:0 7px 22px #00000008;
  font-size:26px;
}

.visible .orbit-icon{
  animation:
    badgeEnter
    .8s
    var(--item-delay)
    var(--ease)
    both;
}

/* ----------------------------------
   MUSIC FEATURE
---------------------------------- */

.music-section .feature-label i{
  color:#151515;
}

.music-example{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:27px;
  width:100%;
  max-width:330px;
}

.vinyl-wrapper{
  position:relative;
}

.vinyl-disc{
  width:215px;
  height:215px;
  display:grid;
  place-items:center;
  border-radius:50%;

  background:
    conic-gradient(
      transparent,
      rgba(255,255,255,.08),
      transparent,
      rgba(255,255,255,.08),
      transparent
    ),
    repeating-radial-gradient(
      circle,
      #171717 0,
      #171717 3px,
      #303030 4px,
      #161616 5px
    );

  box-shadow:
    0 15px 35px #00000015,
    inset 0 0 0 3px #171717;
}

.visible .vinyl-disc{
  animation:spinVinyl 12s linear infinite;
}

@keyframes spinVinyl{
  to{
    transform:rotate(360deg);
  }
}

.vinyl-middle{
  width:82px;
  height:82px;
  border-radius:50%;
  display:grid;
  place-items:center;

  background:
    conic-gradient(
      #f5abc8,
      #d6acff,
      #ffca9b,
      #f5abc8
    );
}

.vinyl-hole{
  width:13px;
  height:13px;
  background:white;
  border-radius:50%;
  border:2px solid #00000025;
}

.vinyl-shadow{
  position:absolute;
  bottom:-15px;
  left:15%;
  height:15px;
  width:70%;
  background:#00000015;
  filter:blur(12px);
  border-radius:50%;
}

.music-information{
  width:100%;
}

.music-top{
  display:flex;
  justify-content:space-between;
  align-items:center;
  color:#dc447c;
}

.music-top>span{
  font-size:11px;
  letter-spacing:1.8px;
  font-weight:800;
}

.music-information>strong{
  font-family:"Bricolage Grotesque",sans-serif;
  display:block;
  font-size:37px;
  font-weight:800;
  letter-spacing:-.05em;
  margin-top:3px;
}

.music-information>p{
  font-size:17px;
  color:#777;
}

.music-progress{
  width:100%;
  height:4px;
  margin-top:18px;
  border-radius:10px;
  background:#eee;
  overflow:hidden;
}

.music-progress-fill{
  background:#111;
  height:100%;
  width:45%;
  border-radius:10px;
}

.visible .music-progress-fill{
  animation:musicProgress 10s linear infinite;
}

@keyframes musicProgress{
  0%{width:0}
  95%{width:100%}
  100%{width:100%}
}

/* ----------------------------------
   SHARING
---------------------------------- */

.share-section .feature-label i{
  color:#d7782a;
}

.share-example{
  display:flex;
  align-items:center;
  flex-direction:column;
  text-align:center;
  width:100%;
  min-width:0;
}

.share-symbol{
  font-size:53px;
  color:#131313;
  margin-bottom:25px;
}

.visible .share-symbol{
  animation:shareFloat 4s ease-in-out infinite;
}

@keyframes shareFloat{
  0%,100%{
    transform:translateY(0) rotate(0);
  }

  50%{
    transform:translateY(-8px) rotate(-6deg);
  }
}

.share-address{
  font-family:"Bricolage Grotesque",sans-serif;
  font-size:clamp(23px,3vw,40px);
  font-weight:800;
  letter-spacing:-.045em;
  overflow-wrap:anywhere;
  width:100%;
}

.share-buttons{
  display:flex;
  justify-content:center;
  gap:12px;
  margin-top:24px;
}

.share-buttons button{
  min-height:49px;
  padding:0 20px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:10px;
  border-radius:14px;
  border:1px solid #e6e6e6;
  background:#fff;
  font-size:15px;
  font-weight:700;

  transition:
    transform .3s var(--ease),
    box-shadow .25s;
}

.share-buttons button:hover{
  transform:translateY(-3px);
  box-shadow:0 8px 20px #0000000d;
}

.share-buttons button.share-main{
  background:#111;
  color:#fff;
  border-color:#111;
}

.share-message{
  margin-top:17px;
  font-size:14px;
  color:#777;
  min-height:21px;
  overflow-wrap:anywhere;
}

/* ----------------------------------
   ANALYTICS
---------------------------------- */

.analytics-section .feature-label i{
  color:#8150db;
}

.analytics-example{
  width:100%;
  max-width:435px;
}

.analytics-heading{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:15px;
}

.analytics-heading>span{
  font-size:17px;
  font-weight:700;
  letter-spacing:-.025em;
}

.analytics-heading small{
  color:#888;
  font-size:12px;
}

.analytics-stats{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:14px;
  margin-top:25px;
}

.analytics-stats>div{
  display:flex;
  flex-direction:column;
  gap:5px;
  min-width:0;
}

.analytics-stats strong{
  font-family:"Bricolage Grotesque",sans-serif;
  font-size:clamp(25px,3vw,37px);
  line-height:1;
  font-weight:800;
  letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;
}

.analytics-stats>div>span{
  font-size:14px;
  color:#777;
}

.chart{
  margin-top:30px;
  width:100%;
  height:150px;
  display:flex;
  align-items:flex-end;
  gap:9px;
  border-bottom:1px solid #eee;

  background:
    repeating-linear-gradient(
      to top,
      transparent 0,
      transparent 36px,
      #f4f4f4 37px
    );
}

.chart-bar{
  flex:1;
  background:#e2d5fc;
  border-radius:6px 6px 0 0;
  transform-origin:bottom;
  transition:background .25s;
}

.chart-bar:nth-child(4n),
.chart-bar:last-child{
  background:#a176eb;
}

.chart-bar:hover{
  background:#7e45d4;
}

.visible .chart-bar{
  animation:
    growBar .95s
    var(--bar-delay)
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

.chart-labels{
  display:flex;
  justify-content:space-between;
  margin-top:12px;
  color:#999;
  font-size:12px;
}

.privacy-note{
  display:flex;
  align-items:center;
  gap:9px;
  color:#777;
  font-size:14px;
  margin-top:20px;
  font-weight:500;
}

.privacy-note i{
  font-size:13px;
}

/* ----------------------------------
   BENEFITS SECTION
---------------------------------- */

.benefits-section{
  border-top:1px solid #eee;
  padding:125px 0;
}

.benefits-heading{
  text-align:center;
}

.benefits-grid{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  column-gap:65px;
  row-gap:70px;
  margin-top:85px;
}

.benefit>i{
  font-size:29px;
  margin-bottom:23px;
  transition:transform .35s var(--ease);
}

.benefit:hover>i{
  transform:translateY(-5px) rotate(-6deg);
}

.benefit h3{
  font-family:"Bricolage Grotesque",sans-serif;
  font-size:27px;
  font-weight:800;
  letter-spacing:-.04em;
  line-height:1.2;
}

.benefit p{
  font-size:16px;
  line-height:1.7;
  color:#686868;
  margin-top:12px;
}

/* ----------------------------------
   FINAL SECTION
---------------------------------- */

.final-section{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  padding:150px 24px 110px;
  text-align:center;
}

.final-section::before{
  content:"";
  position:absolute;
  inset:0;
  z-index:-1;

  background:
    radial-gradient(
      ellipse at 20% 120%,
      #e5d9ff,
      transparent 65%
    ),
    radial-gradient(
      ellipse at 85% 120%,
      #ffdae7,
      transparent 65%
    );
}

.final-content{
  max-width:900px;
  margin:auto;
}

.final-content h2{
  font-family:"Bricolage Grotesque",sans-serif;
  font-size:clamp(53px,8vw,115px);
  line-height:1;
  letter-spacing:-.055em;
  font-weight:800;
}

.final-content>p{
  font-size:20px;
  color:#666;
  margin-top:25px;
  letter-spacing:-.02em;
}

.access-note{
  max-width:470px;
  margin:25px auto 0;
  color:#777;
  font-size:13px;
  line-height:1.65;
}

.footer{
  padding:32px 55px;
  display:flex;
  justify-content:center;
  align-items:center;
  flex-wrap:wrap;
  gap:9px;
  text-align:center;
  color:#777;
  font-size:14px;
}

.footer a{
  color:#222;
  font-weight:700;
}

.footer a:hover{
  text-decoration:underline;
}

/* ----------------------------------
   MOTION CONTROL
---------------------------------- */

.motion-control{
  position:fixed;
  bottom:max(16px,env(safe-area-inset-bottom));
  right:16px;
  width:42px;
  height:42px;
  border:1px solid #e9e9e9;
  border-radius:50%;
  background:rgba(255,255,255,.88);
  backdrop-filter:blur(12px);
  display:grid;
  place-items:center;
  color:#777;
  font-size:13px;
  z-index:20;
  transition:background .2s,color .2s;
}

.motion-control:hover{
  color:#111;
  background:#fff;
}

.home.paused *,
.home.paused *::before,
.home.paused *::after{
  animation-play-state:paused!important;
}

.home.paused .merge-stage *,
.home.paused .hero-title span,
.home.paused .avatar,
.home.paused .claim-wrapper,
.home.paused .community-info,
.home.paused .hero-description,
.home.paused .chart-bar,
.home.paused .badge{
  animation:none!important;
}

.home.paused .reveal{
  opacity:1!important;
  transform:none!important;
  transition:none!important;
}

/* ----------------------------------
   TABLETS
---------------------------------- */

@media(max-width:1050px){

  .container{
    width:calc(100% - 70px);
  }

  .feature-section{
    gap:42px;
    padding:95px 0;
  }

  .heading{
    font-size:clamp(41px,5.5vw,60px);
  }

  .description{
    font-size:18px;
  }

  .social-orbit{
    --radius:112px;
    width:295px;
    height:295px;
  }

  .orbit-line-one{
    width:224px;
    height:224px;
  }

  .orbit-line-two{
    width:140px;
    height:140px;
  }

  .badge{
    padding:6px 11px;
    font-size:14px;
  }

  .benefits-grid{
    column-gap:35px;
  }
}

/* ----------------------------------
   MOBILE RESPONSIVE
---------------------------------- */

@media(max-width:760px){

  .container{
    width:calc(100% - 40px);
    max-width:560px;
  }

  .ambient{
    height:680px;
  }

  .orb{
    filter:blur(75px);
  }

  .orb-one{
    width:95%;
    top:-370px;
  }

  .orb-two{
    width:90%;
    top:-325px;
  }

  .orb-three{
    width:80%;
    top:-320px;
  }

  .orb-four{
    width:85%;
    top:-40px;
  }

  .silk{
    width:165%;
  }

  .hero{
    min-height:100vh;
    min-height:100svh;
    padding:155px 20px 105px;
  }

  .hero-content{
    margin-top:25px;
  }

  .hero-title{
    font-size:clamp(76px,20vw,120px);
    letter-spacing:-.055em;
  }

  .hero-description{
    font-size:18px;
    line-height:1.55;
    max-width:380px;
    margin-top:22px;
  }

  .claim-wrapper{
    margin-top:30px;
    max-width:420px;
  }

  .claim-form{
    background:none;
    padding:0;
    border:0;
    box-shadow:none;
    flex-direction:column;
    gap:11px;
  }

  .claim-form:focus-within{
    box-shadow:none;
  }

  .input-wrapper{
    border:1px solid #dedede;
    border-radius:17px;
    height:58px;
    background:white;
    padding:0 17px;
    box-shadow:0 4px 17px #00000005;
  }

  .input-wrapper:focus-within{
    border-color:#b677df;
    box-shadow:0 0 0 4px #b15ce112;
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
    font-size:16px;
    border-radius:17px;
  }

  .claim-form .primary-button{
    width:100%;
  }

  .claim-status{
    margin-top:16px;
    font-size:13px;
    gap:8px;
  }

  .community{
    gap:12px;
    margin-top:27px;
  }

  .avatar{
    width:35px;
    height:35px;
    margin-left:-11px;
    font-size:12px;
  }

  .community-count{
    font-size:13px;
  }

  .community-count strong{
    font-size:15px;
  }

  .community-sub{
    font-size:12px;
  }

  .scroll-link{
    bottom:28px;
    font-size:13px;
  }

  .heading{
    font-size:clamp(39px,10vw,57px);
    letter-spacing:-.045em;
  }

  .description{
    font-size:17px;
    line-height:1.7;
  }

  .how-section{
    padding:90px 20px 85px;
  }

  .how-description{
    margin-top:18px;
    line-height:1.7;
    font-size:17px;
  }

  .merge-stage{
    --spacing:clamp(47px,15vw,75px);
    margin-top:48px;
    height:425px;
  }

  .merge-social{
    font-size:28px;
  }

  .merge-identity{
    top:65px;
  }

  .merge-data{
    top:140px;
    font-size:14px;
  }

  .merge-music{
    top:215px;
    font-size:16px;
  }

  .merge-result{
    font-size:16px;
    padding:17px 22px;
    border-radius:17px;
  }

  .merge-core{
    width:53px;
    height:53px;
    font-size:20px;
  }

  .merge-caption{
    font-size:15px;
  }

  .feature-section{
    grid-template-columns:1fr;
    gap:42px;
    padding:75px 0;
  }

  .feature-section.reverse .feature-copy{
    order:0;
  }

  .feature-section.reverse .feature-visual{
    order:1;
  }

  .feature-label{
    font-size:15px;
    margin-bottom:18px;
  }

  .feature-label i{
    font-size:16px;
  }

  .feature-copy .description{
    margin-top:19px;
    max-width:100%;
  }

  .feature-visual{
    min-height:230px;
  }

  .identity-visual{
    min-height:205px;
  }

  .identity-badges{
    gap:8px;
  }

  .badge{
    padding:6px 12px;
    font-size:13px;
  }

  .badge i{
    font-size:12px;
  }

  .identity-quote{
    font-size:clamp(28px,7vw,37px);
    line-height:1.2;
    margin-top:24px;
  }

  .identity-ai{
    margin-top:20px;
    font-size:14px;
  }

  .social-orbit{
    --radius:116px;
    width:295px;
    height:295px;
  }

  .orbit-line-one{
    width:232px;
    height:232px;
  }

  .orbit-line-two{
    width:145px;
    height:145px;
  }

  .orbit-position{
    width:53px;
    height:53px;
    margin-left:-26.5px;
    margin-top:-26.5px;
  }

  .orbit-icon{
    width:53px;
    height:53px;
    font-size:23px;
  }

  .orbit-center{
    width:67px;
    height:67px;
    border-radius:20px;
    font-size:24px;
  }

  .vinyl-disc{
    width:190px;
    height:190px;
  }

  .vinyl-middle{
    width:74px;
    height:74px;
  }

  .music-example{
    max-width:300px;
  }

  .music-information>strong{
    font-size:34px;
  }

  .music-information>p{
    font-size:16px;
  }

  .share-symbol{
    font-size:45px;
    margin-bottom:20px;
  }

  .share-address{
    font-size:28px;
  }

  .share-buttons{
    margin-top:20px;
  }

  .share-buttons button{
    font-size:14px;
    padding:0 17px;
  }

  .analytics-example{
    width:100%;
  }

  .analytics-stats{
    gap:10px;
  }

  .analytics-stats strong{
    font-size:clamp(25px,7vw,31px);
  }

  .analytics-stats>div>span{
    font-size:13px;
  }

  .chart{
    height:130px;
    gap:7px;
  }

  .benefits-section{
    padding:90px 0;
  }

  .benefits-heading{
    text-align:left;
  }

  .benefits-grid{
    grid-template-columns:repeat(2,minmax(0,1fr));
    margin-top:55px;
    column-gap:25px;
    row-gap:48px;
  }

  .benefit>i{
    font-size:25px;
    margin-bottom:16px;
  }

  .benefit h3{
    font-size:22px;
  }

  .benefit p{
    font-size:14px;
    line-height:1.65;
    margin-top:9px;
  }

  .final-section{
    padding:110px 20px 80px;
  }

  .final-content h2{
    font-size:clamp(50px,13vw,78px);
  }

  .final-content>p{
    font-size:18px;
    margin-top:20px;
  }

  .access-note{
    font-size:12px;
    margin-top:22px;
  }

  .footer{
    font-size:13px;
    padding:28px 50px;
  }

  .motion-control{
    width:39px;
    height:39px;
    font-size:12px;
    right:12px;
  }
}

/* ----------------------------------
   SMALL PHONES
---------------------------------- */

@media(max-width:360px){

  .container{
    width:calc(100% - 32px);
  }

  .hero{
    padding-inline:16px;
  }

  .hero-title{
    font-size:67px;
  }

  .hero-description{
    font-size:17px;
  }

  .heading{
    font-size:35px;
  }

  .domain{
    font-size:15px;
  }

  .avatar{
    width:31px;
    height:31px;
    font-size:11px;
  }

  .community{
    gap:9px;
  }

  .community-count{
    font-size:12px;
  }

  .community-count strong{
    font-size:14px;
  }

  .badge{
    font-size:12px;
    padding:5px 9px;
    gap:5px;
  }

  .merge-data{
    font-size:13px;
  }

  .social-orbit{
    --radius:102px;
    width:265px;
    height:265px;
  }

  .orbit-line-one{
    width:204px;
    height:204px;
  }

  .orbit-line-two{
    width:125px;
    height:125px;
  }

  .analytics-stats strong{
    font-size:23px;
  }

  .benefits-grid{
    column-gap:18px;
  }

  .benefit h3{
    font-size:19px;
  }

  .benefit p{
    font-size:13px;
  }
}

/* ----------------------------------
   SHORT SCREENS
---------------------------------- */

@media(max-height:700px){

  .hero{
    padding-top:105px;
    padding-bottom:95px;
  }

  .hero-content{
    margin-top:10px;
  }

  .community{
    margin-top:21px;
  }
}

/* ----------------------------------
   REDUCED MOTION
---------------------------------- */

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
  .core-ring{
    display:none;
  }

  .chart-bar{
    transform:none!important;
  }
}
\`;

/* =========================================
   MAIN LANDING PAGE
========================================= */

export default function Home() {
  const [me, setMe] = useState(null);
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
      // Continue without saved profile data.
    }
  }, []);

  const pageUrl = me?.username
    ? `/${encodeURIComponent(me.username)}`
    : "/create";

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: CONFIG.name,
    url: CONFIG.url,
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
      name: CONFIG.developer,
      url: CONFIG.portfolio,
    },
  };

  return (
    <>
      <Head>
        <title>
          Linkitin — One Link. Everything You.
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
          content={CONFIG.developer}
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
          content="Linkitin — One Link. Everything You."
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
          content="Linkitin — One Link. Everything You."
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
            __html: JSON.stringify(schema),
          }}
        />

        <style
          dangerouslySetInnerHTML={{
            __html: CSS,
          }}
        />
      </Head>

      <main className={`home ${paused ? "paused" : ""}`}>
        <Background />

        {/* WELCOME SECTION */}

        <section className="hero">
          <div className="hero-content">
            <AnimatedTitle />

            <p className="hero-description">
              One link for your socials, your work
              and the song you have on repeat.
            </p>

            {me?.username ? (
              <div className="owner-action">
                <a
                  href={pageUrl}
                  className="primary-button"
                >
                  <span className="button-content">
                    Open my page

                    <span className="button-arrow">
                      <i className="fas fa-arrow-right" />
                    </span>
                  </span>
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

        {/* LOOPING ANIMATED EXPLANATION */}

        <LinkMerge />

        {/* INDIVIDUAL FEATURES */}

        <div className="container">
          <IdentitySection />

          <SocialSection />

          <MusicSection />

          <ShareSection username={me?.username} />

          <AnalyticsSection />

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
              Make your own little corner of the internet.
            </p>

            {me?.username ? (
              <div className="owner-action">
                <a
                  href={pageUrl}
                  className="primary-button"
                >
                  <span className="button-content">
                    Open my page

                    <span className="button-arrow">
                      <i className="fas fa-arrow-right" />
                    </span>
                  </span>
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

          <span className="small-dot" />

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

        {/* ANIMATION CONTROL */}

        <button
          type="button"
          className="motion-control"
          aria-label={
            paused
              ? "Play animations"
              : "Pause animations"
          }
          aria-pressed={paused}
          onClick={() => {
            setPaused((previous) => !previous);
          }}
        >
          <i
            className={
              paused
                ? "fas fa-play"
                : "fas fa-pause"
            }
          />
        </button>
      </main>
    </>
  );
}
