import Head from "next/head";
import { useEffect, useRef, useState } from "react";

/* =========================================
   CONFIGURATION
========================================= */

const CONFIG = {
  name: "Linkitin",
  domain: "linkitin.site",
  url: "https://linkitin.site",
  developer: "Samartha GS",
  portfolio: "https://samarthags.in",

  // Example count until database integration.
  profileCount: 10032,
  demoMode: true,
};

const DESCRIPTION =
  "Introduce yourself to the world with one personal link. Share your photos, social accounts, skills, hobbies, favourite music and projects with Linkitin.";

const SOCIALS = [
  ["Instagram", "fab fa-instagram", "#ed336b"],
  ["GitHub", "fab fa-github", "#151515"],
  ["YouTube", "fab fa-youtube", "#f52222"],
  ["Telegram", "fab fa-telegram", "#229ed9"],
  ["Discord", "fab fa-discord", "#5865f2"],
  ["LinkedIn", "fab fa-linkedin-in", "#1877ce"],
];

const MERGE_ITEMS = [
  {
    icon: "far fa-image",
    text: "Samarth · Bengaluru",
    color: "#8254cc",
  },
  {
    icon: "fas fa-code",
    text: "Web developer · Photography",
    color: "#4276dc",
  },
  {
    icon: "fas fa-gamepad",
    text: "Favourite game · Chess",
    color: "#a44cdc",
  },
  {
    icon: "fab fa-spotify",
    text: "Stay · King",
    color: "#111111",
  },
  {
    icon: "fas fa-bullhorn",
    text: "My latest project",
    color: "#e37345",
  },
];

const CHART_DATA = [
  28, 43, 35, 58, 42, 74, 63,
  85, 67, 94, 78, 89, 73, 100,
];

/* =========================================
   SCROLL REVEAL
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
        threshold: 0.05,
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
   ANIMATED NUMBER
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

          setNumber(Math.round(value * eased));

          if (progress < 1) {
            frame = requestAnimationFrame(animate);
          }
        }

        frame = requestAnimationFrame(animate);
      },
      {
        threshold: 0.15,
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
   ANIMATED TITLE
========================================= */

function AnimatedTitle() {
  return (
    <h1
      className="hero-title"
      aria-label="Linkitin"
    >
      {"Linkitin".split("").map((letter, index) => (
        <span
          key={index}
          aria-hidden="true"
          style={{
            "--letter-delay": `${index * 85}ms`,
          }}
        >
          {letter}
        </span>
      ))}
    </h1>
  );
}

/* =========================================
   PROFILE COUNTER
========================================= */

function ProfileCounter() {
  return (
    <div className="profile-counter">
      <span className="counter-label">
        Profiles created
      </span>

      <strong className="counter-number">
        <AnimatedNumber
          value={CONFIG.profileCount}
          duration={2300}
        />
      </strong>

      <div className="counter-bottom">
        <span className="counter-pulse" />

        And counting

        {CONFIG.demoMode && (
          <span className="demo-label">
            · Demo
          </span>
        )}
      </div>
    </div>
  );
}

/* =========================================
   USERNAME CLAIM
========================================= */

function Claim({
  id,
  username,
  setUsername,
  user,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    setError("");
  }, [username]);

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

  async function submit(event) {
    event.preventDefault();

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

    const timer = window.setTimeout(() => {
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
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Username check failed");
        }

        const data = await response.json();

        if (data.available === false) {
          setError(
            "This username is taken. Try another one."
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
        "Couldn't check that name. Please try again."
      );
    } finally {
      clearTimeout(timer);

      requestRef.current = null;

      setBusy(false);
    }
  }

  if (user?.username) {
    return (
      <div className="owner-action">
        <a
          className="claim-button"
          href={`/${encodeURIComponent(user.username)}`}
        >
          <span>Open my page</span>

          <span className="claim-arrow">
            <i className="fas fa-arrow-up" />
          </span>
        </a>
      </div>
    );
  }

  return (
    <div className="claim-wrapper">
      <form
        className={`claim-form ${error ? "form-error" : ""}`}
        onSubmit={submit}
      >
        <label
          className="username-field"
          htmlFor={id}
        >
          <span className="domain-prefix">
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
            onChange={(event) => {
              const value = event.target.value
                .toLowerCase()
                .replace(/[^a-z0-9_-]/g, "");

              setUsername(value);
            }}
          />

          {username && !busy && (
            <span
              className="username-length"
              aria-hidden="true"
            >
              {username.length}/24
            </span>
          )}

          <span className="input-line" />
        </label>

        <button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          onPointerDown={handleRipple}
          className={`claim-button ${busy ? "loading" : ""}`}
        >
          <span className="claim-button-text">
            {busy
              ? username
                ? "Checking..."
                : "Opening..."
              : "Claim my link"}
          </span>

          <span className="claim-arrow">
            {busy ? (
              <i className="fas fa-spinner fa-spin" />
            ) : (
              <i className="fas fa-arrow-up" />
            )}
          </span>
        </button>
      </form>

      <div
        className={`claim-status ${error ? "error" : ""}`}
        id={`${id}-status`}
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

            Free to create

            <span className="small-dot" />

            No login needed
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================
   WHAT IS LINKITIN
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
        threshold: 0.1,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="how-it-works"
      className="how-section"
      ref={ref}
    >
      <Reveal className="how-copy">
        <h2 className="heading">
          What is Linkitin?
        </h2>

        <p className="description">
          Linkitin is your personal space on the
          internet. A place to introduce yourself,
          share your photo, show your skills and tell
          the world what makes you, you.
        </p>

        <p className="description">
          From your favourite games and music to
          your hobbies, projects and social accounts,
          bring everything together in one link.
          Connect with friends, share your work and
          help new people discover you.
        </p>
      </Reveal>

      <div
        className={`merge-stage ${active ? "running" : ""}`}
        aria-hidden="true"
      >
        <div className="merge-aura" />

        <div className="merge-socials">
          {SOCIALS.slice(0, 5).map(
            ([name, icon, color], index) => (
              <div
                className="merge-social"
                key={name}
                style={{
                  color,
                  "--position": index - 2,
                  "--item-delay": `${index * 130}ms`,
                }}
              >
                <i className={icon} />
              </div>
            )
          )}
        </div>

        {MERGE_ITEMS.map((item, index) => (
          <div
            key={item.text}
            className="merge-piece"
            style={{
              "--index": index,
              "--piece-delay": `${0.8 + index * 0.62}s`,
            }}
          >
            <i
              className={item.icon}
              style={{
                color: item.color,
              }}
            />

            <span>{item.text}</span>
          </div>
        ))}

        <div className="merge-core">
          <span className="core-ring ring-one" />

          <span className="core-ring ring-two" />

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

      <span className="sr-only">
        Your photo, skills, hobbies, social accounts
        and music combine into one personal link.
      </span>
    </section>
  );
}

/* =========================================
   MEMORABLE USERNAME
========================================= */

function MemorableSection({
  username,
  user,
}) {
  const handle =
    user?.username || username || "yourname";

  return (
    <Reveal className="feature-section memorable-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="fas fa-link" />

          Your personal address
        </span>

        <h2 className="heading">
          Easy to say.
          <br />
          Easy to remember.
        </h2>

        <p className="description">
          Pick a username that feels like you.
          Give your friends one simple address
          they can remember without searching
          through different apps.
        </p>
      </div>

      <div className="feature-visual">
        <div className="memorable-example">
          <span className="memorable-domain">
            linkitin.site
          </span>

          <div className="memorable-name">
            <span>/</span>

            <strong key={handle}>
              {handle}
            </strong>
          </div>

          <a href="#welcome" className="choose-link">
            Choose your username

            <i className="fas fa-arrow-up" />
          </a>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   IDENTITY
========================================= */

function IdentitySection() {
  return (
    <Reveal className="feature-section reverse identity-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="far fa-user" />

          About you
        </span>

        <h2 className="heading">
          More than
          <br />
          a username.
        </h2>

        <p className="description">
          Introduce yourself with a photo and
          a few words. Talk about what you do,
          what you enjoy and what you are
          currently working on.
        </p>

        <p className="description">
          Need help getting started? Turn one
          simple sentence into a personal bio
          with AI.
        </p>
      </div>

      <div className="feature-visual">
        <div className="identity-example">
          <div className="identity-name">
            Samarth
          </div>

          <div className="identity-location">
            <i className="fas fa-location-dot" />

            Bengaluru, India
          </div>

          <blockquote>
            “I build web apps, explore new
            technology and rarely turn down
            a game of chess.”
          </blockquote>

          <div className="identity-interests">
            <span>
              <i className="fas fa-code" />

              Development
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

/* =========================================
   SOCIAL ACCOUNTS
========================================= */

function SocialSection() {
  return (
    <Reveal className="feature-section social-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="fas fa-share-nodes" />

          Social accounts
        </span>

        <h2 className="heading">
          Everywhere
          <br />
          you are.
        </h2>

        <p className="description">
          Give your friends one place to find
          your Instagram, YouTube, GitHub,
          Telegram and other social accounts.
        </p>
      </div>

      <div className="feature-visual social-visual">
        <div className="social-orbit">
          <div className="orbit-line orbit-outer" />

          <div className="orbit-line orbit-inner" />

          <div className="orbit-center">
            <i className="fas fa-link" />
          </div>

          {SOCIALS.map(
            ([name, icon, color], index) => {
              const angle =
                (index * 360) / SOCIALS.length;

              return (
                <div
                  className="orbit-position"
                  key={name}
                  style={{
                    "--angle": `${angle}deg`,
                    "--negative-angle": `${-angle}deg`,
                    "--item-delay": `${index * 110}ms`,
                  }}
                >
                  <div
                    className="orbit-icon"
                    title={name}
                    style={{ color }}
                  >
                    <i className={icon} />

                    <span className="sr-only">
                      {name}
                    </span>
                  </div>
                </div>
              );
            }
          )}
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   PROJECTS AND PROMOTIONS
========================================= */

function ProjectsSection() {
  const examples = [
    {
      icon: "fas fa-globe",
      title: "My portfolio",
      subtitle: "samarthags.in",
    },
    {
      icon: "fab fa-github",
      title: "Open-source projects",
      subtitle: "github.com/samarthags",
    },
    {
      icon: "fas fa-bullhorn",
      title: "Latest announcement",
      subtitle: "Share something new",
    },
  ];

  return (
    <Reveal className="feature-section reverse projects-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="fas fa-arrow-up-right-from-square" />

          Projects and promotions
        </span>

        <h2 className="heading">
          Show what
          <br />
          you create.
        </h2>

        <p className="description">
          Share your portfolio, promote a project,
          showcase your latest work or direct
          visitors to something you are proud of.
        </p>
      </div>

      <div className="feature-visual">
        <div className="project-examples">
          {examples.map((item, index) => (
            <div
              key={item.title}
              className="project-example"
              style={{
                "--item-delay": `${index * 140}ms`,
              }}
            >
              <i className={item.icon} />

              <div>
                <strong>{item.title}</strong>

                <span>{item.subtitle}</span>
              </div>

              <i className="fas fa-arrow-up-right-from-square project-arrow" />
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   SPOTIFY
========================================= */

function SpotifySection() {
  return (
    <Reveal className="feature-section spotify-section">
      <div className="feature-copy">
        <span className="feature-label">
          <i className="fab fa-spotify" />

          Spotify
        </span>

        <h2 className="heading">
          What’s on
          <br />
          repeat?
        </h2>

        <p className="description">
          Music says a lot about you. Add your
          favourite Spotify track and let friends
          discover what you have been listening to.
        </p>
      </div>

      <div className="feature-visual">
        <div className="spotify-example">
          <div className="spotify-brand">
            <i className="fab fa-spotify" />

            <span>Spotify</span>
          </div>

          <div className="spotify-track">
            <small>FAVOURITE TRACK</small>

            <strong>Stay</strong>

            <span>King</span>
          </div>

          <div className="spotify-note">
            Featured on your Linkitin page
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* =========================================
   NATIVE SHARING
========================================= */

function ShareSection({ user }) {
  const [message, setMessage] = useState("");

  const timer = useRef(null);

  const link = user?.username
    ? `${CONFIG.url}/${encodeURIComponent(user.username)}`
    : CONFIG.url;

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
        <span className="feature-label">
          <i className="fas fa-share-nodes" />

          Sharing
        </span>

        <h2 className="heading">
          One link.
          <br />
          Anywhere.
        </h2>

        <p className="description">
          Add it to your social bio, send it
          through a group chat or let someone
          scan your profile QR code when you
          meet in person.
        </p>
      </div>

      <div className="feature-visual">
        <div className="share-example">
          <div className="share-symbol">
            <i className="fas fa-share-nodes" />
          </div>

          <div className="share-address">
            {link.replace("https://", "")}
          </div>

          <div className="share-buttons">
            <button
              type="button"
              onClick={copyLink}
            >
              <i className="far fa-copy" />

              Copy link
            </button>

            <button
              type="button"
              className="share-main"
              onClick={shareLink}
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
   ANALYTICS
========================================= */

function AnalyticsSection() {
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
          gets noticed.
        </h2>

        <p className="description">
          Understand how people interact with
          your page. Track profile views, link
          clicks, shares, song plays and your
          Itin score.
        </p>

        <div className="privacy-note">
          <i className="fas fa-lock" />

          Private analytics for the profile owner
        </div>
      </div>

      <div className="feature-visual">
        <div className="analytics-example">
          <div className="analytics-heading">
            <strong>Profile activity</strong>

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
      title: "No login needed.",
      text: "Create a page without entering an email or remembering another password.",
      color: "#9343d8",
    },
    {
      icon: "fas fa-ban",
      title: "No advertisements.",
      text: "Keep the focus on your profile, your links and the things you share.",
      color: "#e34071",
    },
    {
      icon: "fas fa-shield-halved",
      title: "Private editing.",
      text: "Editing access stays in your browser. Your published profile is public.",
      color: "#4476df",
    },
    {
      icon: "fas fa-mobile-screen",
      title: "Every device.",
      text: "Your page adapts to mobile phones, tablets and desktop screens.",
      color: "#bf791b",
    },
    {
      icon: "fas fa-wand-magic-sparkles",
      title: "AI-assisted bios.",
      text: "Turn a few words about yourself into a personal introduction.",
      color: "#b041bc",
    },
    {
      icon: "fas fa-gift",
      title: "Free to create.",
      text: "Build your personal page and share it without a subscription.",
      color: "#171717",
    },
  ];

  return (
    <section
      className="benefits-section"
      id="benefits"
    >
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
            className="benefit"
            key={item.title}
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
   FOOTER
========================================= */

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <a
              className="footer-logo"
              href="#welcome"
            >
              Linkitin
            </a>

            <p>
              One link for who you are
              <br />
              and everything you share.
            </p>
          </div>

          <nav
            className="footer-nav"
            aria-label="Footer navigation"
          >
            <a href="#how-it-works">
              How it works
            </a>

            <a href="#features">
              Features
            </a>

            <a href="#benefits">
              Benefits
            </a>

            <a href="/create">
              Create a page
            </a>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Linkitin
          </span>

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

          <a
            href="#welcome"
            className="back-top"
          >
            Back to top

            <i className="fas fa-arrow-up" />
          </a>
        </div>
      </div>
    </footer>
  );
}

/* =========================================
   COMPLETE STYLES
========================================= */

const CSS = `
*{
  margin:0;
  padding:0;
  box-sizing:border-box;
}

html{
  background:#fff;
  scroll-behavior:smooth;
  scroll-padding-top:24px;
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
  background:none;
  -webkit-tap-highlight-color:transparent;
}

::selection{
  background:#e8d6ff;
  color:#111;
}

:focus-visible{
  outline:3px solid #a960dc;
  outline-offset:5px;
}

.home{
  --ease:cubic-bezier(.22,1,.36,1);
  --ink:#111014;
  --muted:#656565;
  --purple:#8740d1;
  --line:#eceaec;

  width:100%;
  position:relative;
  isolation:isolate;
  overflow:clip;
}

.container{
  width:min(1120px,calc(100% - 110px));
  margin-inline:auto;
}

.sr-only{
  position:absolute;
  width:1px;
  height:1px;
  clip-path:inset(50%);
  overflow:hidden;
  white-space:nowrap;
}

.heading{
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:clamp(43px,5vw,69px);
  font-weight:800;
  line-height:1.13;
  letter-spacing:-.055em;
  color:#121115;
  text-wrap:balance;
}

.description{
  font-size:clamp(17px,1.5vw,20px);
  line-height:1.75;
  color:#626262;
  letter-spacing:-.018em;
}

/* BACKGROUND */

.ambient{
  position:absolute;
  inset:0 0 auto;
  width:100%;
  height:880px;
  pointer-events:none;
  overflow:hidden;
  z-index:-1;
}

.ambient-base{
  position:absolute;
  inset:0;
  background:
    linear-gradient(
      115deg,
      #dedfff 0%,
      #efdfff 35%,
      #ffe0ea 65%,
      #ffe4d0 100%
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
  height:570px;
  top:-330px;
  left:-15%;
  opacity:.68;
  background:#ad95ee;
  animation:orbOne 17s ease-in-out infinite alternate;
}

.orb-two{
  width:65%;
  height:520px;
  right:-15%;
  top:-300px;
  opacity:.65;
  background:#ffb5ce;
  animation:orbTwo 21s ease-in-out infinite alternate;
}

.orb-three{
  width:50%;
  height:500px;
  top:-330px;
  left:40%;
  opacity:.65;
  background:#ffc997;
  animation:orbThree 19s ease-in-out infinite alternate;
}

.orb-four{
  width:60%;
  height:380px;
  left:-15%;
  top:0;
  background:#bdd3ff;
  opacity:.4;
  animation:orbTwo 25s ease-in-out infinite alternate-reverse;
}

.silk{
  position:absolute;
  width:125%;
  height:510px;
  border-radius:50%;
  filter:blur(20px);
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

.ambient-fade{
  position:absolute;
  inset:0;
  background:linear-gradient(
    180deg,
    rgba(255,255,255,0) 0%,
    rgba(255,255,255,.25) 22%,
    rgba(255,255,255,.74) 49%,
    #fff 83%
  );
}

@keyframes orbOne{
  to{
    transform:translate3d(22%,23%,0) scale(1.18);
  }
}

@keyframes orbTwo{
  to{
    transform:translate3d(-20%,22%,0) scale(1.14);
  }
}

@keyframes orbThree{
  to{
    transform:translate3d(-18%,25%,0) scale(1.1);
  }
}

@keyframes silkMove{
  to{
    translate:6% 12%;
    rotate:7deg;
  }
}

/* HERO */

.hero{
  position:relative;
  min-height:100vh;
  min-height:100svh;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:145px 24px 105px;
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
  font-family:"Plus Jakarta Sans",sans-serif;
  font-weight:800;
  font-size:clamp(85px,11.8vw,158px);
  line-height:1.13;
  letter-spacing:-.065em;
  padding-right:.055em;
  color:#101014;
  cursor:default;
}

.hero-title>span{
  display:inline-block;
  transform-origin:bottom center;

  animation:
    letterEnter .85s var(--letter-delay)
      var(--ease) both,
    letterWave 5s
      calc(1.2s + var(--letter-delay))
      ease-in-out infinite;
}

@keyframes letterEnter{
  0%{
    opacity:0;
    translate:0 35px;
    rotate:6deg;
    filter:blur(8px);
  }

  100%{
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

  13%{
    transform:translateY(-.06em) rotate(-1deg);
  }

  22%{
    transform:translateY(.012em) rotate(.5deg);
  }
}

.hero-description{
  max-width:560px;
  margin:28px auto 0;
  color:#524f56;
  font-size:clamp(19px,2vw,25px);
  font-weight:400;
  line-height:1.55;
  letter-spacing:-.028em;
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

/* USERNAME FIELD */

.claim-wrapper{
  max-width:590px;
  width:100%;
  margin:42px auto 0;
  animation:fadeUp 1s .4s var(--ease) both;
}

.claim-form{
  display:flex;
  align-items:center;
  gap:20px;
  width:100%;
}

.username-field{
  position:relative;
  display:flex;
  align-items:center;
  flex:1;
  min-width:0;
  min-height:60px;
  padding:0 4px;
  cursor:text;
}

.domain-prefix{
  font-family:"DM Sans",sans-serif;
  font-size:20px;
  color:#605e65;
  letter-spacing:-.035em;
  white-space:nowrap;
}

.username-field input{
  width:100%;
  min-width:0;
  height:58px;
  background:transparent;
  border:0;
  outline:none;
  font-size:20px;
  font-weight:700;
  letter-spacing:-.035em;
  color:#813cc8;
  caret-color:#813cc8;
}

.username-field input::placeholder{
  color:#8e45cf;
  opacity:1;
  transition:opacity .25s;
}

.username-field input:focus::placeholder{
  opacity:.4;
}

.username-length{
  font-size:11px;
  color:#999;
  white-space:nowrap;
  padding-left:6px;
}

.input-line{
  position:absolute;
  bottom:0;
  left:0;
  right:0;
  height:2px;
  border-radius:8px;
  background:
    linear-gradient(
      90deg,
      #8f41db,
      #ed55a1,
      #ffa258,
      #8f41db
    );
  background-size:220% 100%;
  animation:lineFlow 6s linear infinite;
  transition:
    height .25s,
    box-shadow .25s;
}

.username-field:focus-within .input-line{
  height:3px;
  box-shadow:0 3px 14px #b567e83b;
}

@keyframes lineFlow{
  to{
    background-position:220% 50%;
  }
}

/* CLAIM BUTTON */

.claim-button{
  position:relative;
  display:inline-flex;
  align-items:center;
  justify-content:space-between;
  overflow:hidden;
  isolation:isolate;
  gap:24px;
  min-height:60px;
  min-width:210px;
  padding:7px 7px 7px 25px;
  border-radius:60px;
  background:#111014;
  color:#fff;
  font-size:16px;
  font-weight:700;
  letter-spacing:-.02em;
  white-space:nowrap;

  transition:
    transform .3s var(--ease),
    background .3s,
    box-shadow .3s;
}

.claim-button-text{
  position:relative;
  z-index:2;
}

.claim-arrow{
  display:grid;
  place-items:center;
  flex-shrink:0;
  position:relative;
  z-index:2;
  width:46px;
  height:46px;
  background:#e8d9ff;
  border-radius:50%;
  color:#16121c;
  font-size:19px;

  transition:
    transform .45s var(--ease),
    background .3s;
}

.claim-arrow .fa-arrow-up{
  transform:rotate(45deg);
  transition:transform .4s var(--ease);
}

.claim-button:hover{
  transform:translateY(-3px);
  box-shadow:0 12px 30px #00000020;
}

.claim-button:hover .claim-arrow{
  transform:scale(1.04);
  background:#f2e9ff;
}

.claim-button:hover .fa-arrow-up{
  transform:rotate(90deg);
}

.claim-button:active{
  transform:scale(.965);
}

.claim-button::after{
  content:"";
  position:absolute;
  width:40%;
  height:200%;
  top:-50%;
  left:-70%;
  transform:rotate(25deg);

  background:
    linear-gradient(
      90deg,
      transparent,
      rgba(255,255,255,.14),
      transparent
    );

  transition:left .75s var(--ease);
}

.claim-button:hover::after{
  left:140%;
}

.claim-button.loading::before{
  content:"";
  position:absolute;
  top:var(--ripple-y,50%);
  left:var(--ripple-x,50%);
  width:230%;
  aspect-ratio:1;
  background:rgba(197,148,255,.38);
  border-radius:50%;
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

.claim-button:disabled{
  cursor:wait;
}

.claim-status{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:9px;
  min-height:22px;
  color:#727075;
  font-size:14px;
  font-weight:500;
  margin-top:18px;
}

.claim-status i{
  font-size:12px;
  color:#9e4bd7;
}

.claim-status.error,
.claim-status.error i{
  color:#d23b52;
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
  background:#999;
  border-radius:50%;
}

.owner-action{
  margin-top:35px;
  animation:fadeUp 1s .4s var(--ease) both;
}

/* PROFILE COUNTER */

.profile-counter{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  margin-top:48px;
  gap:4px;
  animation:fadeUp 1s .65s var(--ease) both;
}

.counter-label{
  font-size:14px;
  color:#66636b;
  font-weight:600;
  letter-spacing:-.015em;
}

.counter-number{
  font-family:"Plus Jakarta Sans",sans-serif;
  color:#151419;
  font-size:40px;
  line-height:1.25;
  font-weight:800;
  letter-spacing:-.055em;
  font-variant-numeric:tabular-nums;
}

.counter-bottom{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  font-size:13px;
  color:#77747c;
}

.counter-pulse{
  width:6px;
  height:6px;
  border-radius:50%;
  background:#a54cde;
  animation:counterPulse 2s infinite;
}

@keyframes counterPulse{
  0%,100%{
    box-shadow:0 0 0 0 #aa54dc35;
  }

  50%{
    box-shadow:0 0 0 5px #aa54dc00;
  }
}

.demo-label{
  font-size:11px;
  color:#888;
}

.scroll-link{
  position:absolute;
  bottom:34px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:10px;
  color:#6e6b73;
  font-size:14px;
  font-weight:600;
  animation:fadeUp .9s .9s var(--ease) both;
}

.scroll-link i{
  font-size:12px;
  animation:scrollBounce 2.5s ease-in-out infinite;
}

@keyframes scrollBounce{
  0%,100%{transform:translateY(0)}
  50%{transform:translateY(5px)}
}

/* SCROLL REVEAL */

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
  transform:translateX(-40px);
}

.reveal-right.motion-ready{
  transform:translateX(40px);
}

.reveal.motion-ready.visible,
.reveal.motion-ready:focus-within{
  opacity:1;
  transform:translate(0,0);
}

/* WHAT IS LINKITIN */

.how-section{
  width:min(1120px,calc(100% - 110px));
  margin:auto;
  padding:125px 0;
  display:grid;
  grid-template-columns:
    minmax(0,1fr)
    minmax(0,1fr);
  align-items:center;
  gap:75px;
}

.how-copy .description{
  margin-top:23px;
}

.merge-stage{
  --spacing:clamp(52px,6vw,85px);
  --loop:11s;
  position:relative;
  width:100%;
  height:420px;
  isolation:isolate;
}

.merge-aura{
  position:absolute;
  inset:0;
  z-index:-1;
  background:radial-gradient(
    ellipse at center,
    #f8efff,
    transparent 68%
  );
  filter:blur(22px);
  opacity:.8;
}

.merge-socials{
  position:absolute;
  inset:0;
}

.merge-social{
  position:absolute;
  top:0;
  left:50%;
  font-size:32px;

  transform:translateX(
    calc(-50% + var(--position) * var(--spacing))
  );
}

.running .merge-social{
  animation:
    mergeSocial var(--loop)
    var(--item-delay)
    ease-in-out infinite both;
}

@keyframes mergeSocial{
  0%{
    opacity:0;
    translate:0 -20px;
  }

  8%,42%{
    opacity:1;
    translate:0 0;
  }

  58%,100%{
    opacity:0;
    transform:translate(-50%,190px) scale(.12);
  }
}

.merge-piece{
  position:absolute;
  top:calc(67px + var(--index) * 47px);
  left:50%;
  transform:translateX(-50%);
  display:flex;
  align-items:center;
  justify-content:center;
  gap:12px;
  font-size:16px;
  font-weight:500;
  color:#49454f;
  white-space:nowrap;
}

.merge-piece i{
  font-size:19px;
}

.merge-piece .fa-spotify{
  font-size:23px;
}

.running .merge-piece{
  animation:
    pieceMerge var(--loop)
    var(--piece-delay)
    ease-in-out infinite both;
}

.running .merge-piece span{
  animation:
    typeContent var(--loop)
    var(--piece-delay)
    steps(24,end) infinite both;
}

@keyframes typeContent{
  0%{
    clip-path:inset(0 100% 0 0);
  }

  10%,100%{
    clip-path:inset(0 0 0 0);
  }
}

@keyframes pieceMerge{
  0%{
    opacity:0;
    translate:0 15px;
  }

  9%,31%{
    opacity:1;
    translate:0 0;
  }

  46%,100%{
    opacity:0;
    transform:
      translate(
        -50%,
        calc(128px - var(--index) * 47px)
      )
      scale(.1);
  }
}

.merge-core{
  position:absolute;
  width:58px;
  height:58px;
  top:295px;
  left:50%;
  transform:translateX(-50%);
  display:grid;
  place-items:center;
  background:#111;
  color:white;
  font-size:23px;
  border-radius:50%;
  z-index:3;
}

.running .merge-core{
  animation:
    coreAnimation var(--loop)
    ease infinite both;
}

@keyframes coreAnimation{
  0%,47%{
    opacity:0;
    transform:translate(-50%,-115px) scale(.2);
  }

  55%,70%{
    opacity:1;
    transform:translate(-50%,-115px) scale(1);
  }

  76%,100%{
    opacity:0;
    transform:translate(-50%,-115px) scale(.2);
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
  animation:corePulse var(--loop) ease-out infinite;
}

.running .ring-two{
  animation-delay:.4s;
}

@keyframes corePulse{
  0%,53%{
    opacity:0;
    transform:scale(1);
  }

  56%{
    opacity:.65;
  }

  70%,100%{
    opacity:0;
    transform:scale(3);
  }
}

.merge-result{
  position:absolute;
  top:365px;
  left:50%;
  transform:translateX(-50%);
  display:flex;
  justify-content:center;
  align-items:center;
  gap:13px;
  background:#111014;
  color:#fff;
  padding:17px 25px;
  border-radius:40px;
  font-size:18px;
  white-space:nowrap;
  box-shadow:0 15px 40px #00000015;
}

.running .merge-result{
  animation:
    finalMerge var(--loop)
    var(--ease) infinite both;
}

@keyframes finalMerge{
  0%,71%{
    opacity:0;
    transform:translate(-50%,-185px) scale(.25);
  }

  79%{
    opacity:1;
    transform:translate(-50%,-185px) scale(1.08);
  }

  84%,95%{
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
  top:436px;
  left:50%;
  transform:translateX(-50%);
  white-space:nowrap;
  color:#777;
  font-size:15px;
}

.running .merge-caption{
  animation:
    mergeCaption var(--loop)
    ease infinite both;
}

@keyframes mergeCaption{
  0%,77%{
    opacity:0;
    transform:translate(-50%,-165px);
  }

  84%,95%{
    opacity:1;
    transform:translate(-50%,-185px);
  }

  100%{
    opacity:0;
    transform:translate(-50%,-195px);
  }
}

/* FEATURE SECTIONS */

.feature-section{
  display:grid;
  grid-template-columns:
    minmax(0,1fr)
    minmax(0,1fr);
  align-items:center;
  gap:75px;
  padding:120px 0;
  border-top:1px solid var(--line);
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
  font-weight:600;
  color:#77747c;
  margin-bottom:22px;
}

.feature-label i{
  font-size:17px;
}

.feature-copy .description{
  margin-top:23px;
  max-width:480px;
}

.feature-visual{
  display:flex;
  align-items:center;
  justify-content:center;
  min-height:290px;
  min-width:0;
  position:relative;
}

/* MEMORABLE USERNAME */

.memorable-section .feature-label i{
  color:#8a48d4;
}

.memorable-example{
  text-align:center;
  max-width:100%;
}

.memorable-domain{
  display:block;
  font-size:clamp(23px,2.5vw,34px);
  color:#777;
  font-weight:500;
  letter-spacing:-.04em;
}

.memorable-name{
  margin-top:7px;
  display:flex;
  justify-content:center;
  align-items:baseline;
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:clamp(36px,4.5vw,65px);
  line-height:1.2;
  font-weight:800;
  letter-spacing:-.055em;
  max-width:100%;
}

.memorable-name>span{
  color:#bab7c0;
}

.memorable-name strong{
  min-width:0;
  overflow-wrap:anywhere;

  background:
    linear-gradient(
      100deg,
      #8037d5,
      #ce4eb6,
      #e58057,
      #8037d5
    );

  background-size:230% 100%;
  background-clip:text;
  -webkit-background-clip:text;
  color:transparent;

  animation:
    usernameFlow 7s linear infinite,
    fadeUp .55s var(--ease) both;
}

@keyframes usernameFlow{
  to{
    background-position:230% 50%;
  }
}

.choose-link{
  display:inline-flex;
  align-items:center;
  gap:9px;
  margin-top:25px;
  color:#6b6471;
  font-size:15px;
  font-weight:600;
}

.choose-link i{
  font-size:12px;
  transition:transform .3s;
}

.choose-link:hover i{
  transform:translateY(-4px);
}

/* PERSONAL IDENTITY */

.identity-section .feature-label i{
  color:#9c46da;
}

.identity-example{
  width:100%;
  max-width:420px;
}

.identity-name{
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:clamp(35px,4vw,53px);
  font-weight:800;
  letter-spacing:-.055em;
  line-height:1.2;
}

.identity-location{
  display:flex;
  align-items:center;
  gap:8px;
  font-size:15px;
  color:#777;
  margin-top:10px;
}

.identity-location i{
  font-size:13px;
  color:#a554db;
}

.identity-example blockquote{
  margin-top:25px;
  font-size:clamp(20px,2vw,25px);
  line-height:1.55;
  color:#414047;
  font-weight:500;
  letter-spacing:-.03em;
}

.identity-interests{
  display:flex;
  align-items:center;
  gap:20px;
  flex-wrap:wrap;
  margin-top:25px;
}

.identity-interests span{
  display:inline-flex;
  align-items:center;
  gap:7px;
  font-size:14px;
  color:#65616a;
  font-weight:500;
}

.identity-interests i{
  color:#9650ce;
}

.visible .identity-name{
  animation:fadeUp .7s var(--ease) both;
}

.visible .identity-location{
  animation:fadeUp .75s .12s var(--ease) both;
}

.visible .identity-example blockquote{
  animation:fadeUp .85s .22s var(--ease) both;
}

.visible .identity-interests{
  animation:fadeUp .9s .35s var(--ease) both;
}

/* SOCIAL ORBIT */

.social-section .feature-label i{
  color:#4c77df;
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
  border:1px dashed #dedbe5;
}

.orbit-outer{
  width:270px;
  height:270px;
}

.orbit-inner{
  width:165px;
  height:165px;
  opacity:.65;
}

.orbit-center{
  width:75px;
  height:75px;
  display:grid;
  place-items:center;
  background:#111014;
  color:white;
  border-radius:23px;
  font-size:27px;
  box-shadow:0 12px 28px #00000015;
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
  top:50%;
  left:50%;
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
  animation:orbitMove 40s linear infinite;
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
  display:grid;
  place-items:center;
  width:60px;
  height:60px;
  background:white;
  border:1px solid #eee;
  border-radius:50%;
  box-shadow:0 7px 22px #00000008;
  font-size:26px;
}

.visible .orbit-icon{
  animation:
    orbitEnter .8s var(--item-delay)
    var(--ease) both;
}

@keyframes orbitEnter{
  from{
    opacity:0;
    transform:scale(.4);
  }

  to{
    opacity:1;
    transform:scale(1);
  }
}

/* PROJECTS */

.projects-section .feature-label i{
  color:#d96e3b;
}

.project-examples{
  width:100%;
  max-width:430px;
}

.project-example{
  display:flex;
  align-items:center;
  gap:19px;
  padding:25px 0;
  border-bottom:1px solid #eceaec;
}

.project-example:first-child{
  border-top:1px solid #eceaec;
}

.project-example>i:first-child{
  width:30px;
  text-align:center;
  font-size:23px;
}

.project-example>div{
  flex:1;
  display:flex;
  flex-direction:column;
  gap:5px;
  min-width:0;
}

.project-example strong{
  font-size:18px;
  font-weight:700;
  letter-spacing:-.025em;
}

.project-example span{
  font-size:14px;
  color:#888;
  overflow-wrap:anywhere;
}

.project-arrow{
  font-size:14px;
  color:#999;
}

.visible .project-example{
  animation:
    projectEnter .8s
    var(--item-delay)
    var(--ease) both;
}

@keyframes projectEnter{
  from{
    opacity:0;
    transform:translateX(-25px);
  }

  to{
    opacity:1;
    transform:translateX(0);
  }
}

/* SPOTIFY STATIC FEATURE */

.spotify-section .feature-label i{
  color:#111;
  font-size:20px;
}

.spotify-example{
  width:100%;
  max-width:370px;
}

.spotify-brand{
  display:flex;
  align-items:center;
  gap:11px;
  color:#111;
}

.spotify-brand i{
  font-size:43px;
}

.spotify-brand span{
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:28px;
  font-weight:800;
  letter-spacing:-.045em;
}

.spotify-track{
  margin-top:30px;
  padding:25px 0;
  border-top:1px solid #e9e9e9;
  border-bottom:1px solid #e9e9e9;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
}

.spotify-track small{
  font-size:11px;
  color:#888;
  font-weight:700;
  letter-spacing:1.6px;
}

.spotify-track strong{
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:44px;
  font-weight:800;
  line-height:1.2;
  letter-spacing:-.05em;
  margin-top:10px;
}

.spotify-track>span{
  color:#777;
  font-size:18px;
  margin-top:6px;
}

.spotify-note{
  margin-top:17px;
  font-size:14px;
  color:#777;
}

/* SHARING */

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
  font-size:49px;
  color:#151515;
  margin-bottom:24px;
}

.visible .share-symbol{
  animation:shareFloat 5s ease-in-out infinite;
}

@keyframes shareFloat{
  0%,100%{
    transform:translateY(0) rotate(0);
  }

  50%{
    transform:translateY(-7px) rotate(-5deg);
  }
}

.share-address{
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:clamp(23px,2.7vw,36px);
  font-weight:800;
  letter-spacing:-.045em;
  overflow-wrap:anywhere;
  width:100%;
}

.share-buttons{
  display:flex;
  justify-content:center;
  gap:12px;
  margin-top:25px;
}

.share-buttons button{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:10px;
  min-height:50px;
  border:1px solid #e5e5e5;
  background:white;
  border-radius:40px;
  padding:0 22px;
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
  color:white;
  border-color:#111;
}

.share-message{
  min-height:22px;
  margin-top:16px;
  font-size:14px;
  color:#777;
  overflow-wrap:anywhere;
}

/* ANALYTICS */

.analytics-section .feature-label i{
  color:#8051d7;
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

.analytics-heading strong{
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
  gap:6px;
  min-width:0;
}

.analytics-stats strong{
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:clamp(24px,2.8vw,35px);
  line-height:1.2;
  font-weight:800;
  letter-spacing:-.05em;
  font-variant-numeric:tabular-nums;
}

.analytics-stats>div>span{
  font-size:14px;
  color:#777;
}

.chart{
  margin-top:30px;
  display:flex;
  align-items:flex-end;
  gap:9px;
  width:100%;
  height:150px;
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
  border-radius:6px 6px 0 0;
  background:#e2d5fc;
  transform-origin:bottom;
  transition:background .25s;
}

.chart-bar:nth-child(4n),
.chart-bar:last-child{
  background:#a176eb;
}

.chart-bar:hover{
  background:#8049d7;
}

.visible .chart-bar{
  animation:
    growBar .95s
    var(--bar-delay)
    var(--ease) both;
}

@keyframes growBar{
  from{
    opacity:0;
    transform:scaleY(0);
  }

  to{
    opacity:1;
    transform:scaleY(1);
  }
}

.chart-labels{
  display:flex;
  align-items:center;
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

/* BENEFITS */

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
  column-gap:60px;
  row-gap:70px;
  margin-top:85px;
}

.benefit>i{
  font-size:29px;
  margin-bottom:22px;
  transition:transform .35s var(--ease);
}

.benefit:hover>i{
  transform:translateY(-5px) rotate(-6deg);
}

.benefit h3{
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:25px;
  font-weight:800;
  letter-spacing:-.04em;
  line-height:1.25;
}

.benefit p{
  margin-top:12px;
  font-size:16px;
  line-height:1.7;
  color:#686868;
}

/* FINAL SECTION */

.final-section{
  position:relative;
  text-align:center;
  isolation:isolate;
  overflow:hidden;
  padding:150px 24px 120px;
}

.final-section::before{
  content:"";
  position:absolute;
  inset:0;
  z-index:-1;

  background:
    radial-gradient(
      ellipse at 20% 120%,
      #e8dcff,
      transparent 65%
    ),
    radial-gradient(
      ellipse at 85% 120%,
      #ffdee9,
      transparent 65%
    );
}

.final-content{
  max-width:900px;
  margin:auto;
}

.final-content h2{
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:clamp(53px,7.5vw,102px);
  line-height:1.08;
  letter-spacing:-.06em;
  font-weight:800;
}

.final-content>p{
  color:#666;
  font-size:20px;
  margin-top:25px;
  letter-spacing:-.02em;
}

.access-note{
  max-width:470px;
  margin:25px auto 0;
  font-size:13px;
  line-height:1.65;
  color:#777;
}

/* FOOTER */

.footer{
  background:white;
  padding:70px 0 32px;
}

.footer-container{
  width:min(1120px,calc(100% - 110px));
  margin:auto;
}

.footer-top{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap:45px;
  padding-bottom:45px;
}

.footer-logo{
  display:inline-block;
  font-family:"Plus Jakarta Sans",sans-serif;
  font-size:35px;
  font-weight:800;
  letter-spacing:-.065em;
}

.footer-brand p{
  margin-top:15px;
  font-size:16px;
  color:#777;
  line-height:1.65;
}

.footer-nav{
  display:grid;
  grid-template-columns:repeat(2,1fr);
  gap:22px 55px;
}

.footer-nav a{
  font-size:15px;
  font-weight:600;
  color:#545158;
  transition:color .25s;
}

.footer-nav a:hover{
  color:#8a45cf;
}

.footer-bottom{
  border-top:1px solid #eaeaea;
  padding-top:25px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:20px;
  color:#777;
  font-size:14px;
}

.footer-bottom a{
  color:#222;
  font-weight:700;
}

.back-top{
  display:inline-flex;
  align-items:center;
  gap:8px;
}

.back-top i{
  font-size:12px;
  transition:transform .3s;
}

.back-top:hover i{
  transform:translateY(-4px);
}

/* MOTION CONTROL */

.motion-control{
  position:fixed;
  bottom:max(15px,env(safe-area-inset-bottom));
  right:15px;
  width:42px;
  height:42px;
  background:rgba(255,255,255,.9);
  backdrop-filter:blur(14px);
  border:1px solid #e9e7eb;
  border-radius:50%;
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

.home.paused .merge-stage{
  height:480px;
}

/* TABLET */

@media(max-width:1050px){

  .container,
  .how-section,
  .footer-container{
    width:calc(100% - 70px);
  }

  .feature-section,
  .how-section{
    gap:42px;
    padding:95px 0;
  }

  .heading{
    font-size:clamp(40px,5.1vw,57px);
  }

  .description{
    font-size:18px;
  }

  .social-orbit{
    --radius:112px;
    width:295px;
    height:295px;
  }

  .orbit-outer{
    width:224px;
    height:224px;
  }

  .orbit-inner{
    width:140px;
    height:140px;
  }

  .benefits-grid{
    column-gap:35px;
  }

  .merge-stage{
    --spacing:60px;
  }
}

/* MOBILE */

@media(max-width:760px){

  .container,
  .how-section,
  .footer-container{
    width:calc(100% - 40px);
    max-width:550px;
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
    justify-content:flex-start;
    padding:190px 20px 105px;
    padding-top:clamp(145px,27svh,270px);
  }

  .hero-content{
    margin-top:0;
  }

  .hero-title{
    font-size:clamp(65px,19vw,112px);
    line-height:1.15;
    letter-spacing:-.065em;
  }

  .hero-description{
    font-size:18px;
    line-height:1.55;
    max-width:360px;
    margin:24px auto 0;
  }

  .claim-wrapper{
    max-width:410px;
    margin-top:32px;
  }

  .claim-form{
    display:flex;
    flex-direction:column;
    align-items:stretch;
    gap:17px;
    width:100%;
  }

  .username-field{
    min-height:56px;
    width:100%;
    padding:0 3px;
  }

  .domain-prefix{
    font-size:19px;
  }

  .username-field input{
    font-size:19px;
    height:55px;
  }

  .username-length{
    font-size:10px;
  }

  .claim-button{
    min-height:59px;
    width:100%;
    font-size:16px;
    padding:7px 7px 7px 24px;
  }

  .claim-arrow{
    height:45px;
    width:45px;
    font-size:18px;
  }

  .claim-status{
    font-size:13px;
    margin-top:17px;
    gap:8px;
  }

  .owner-action{
    max-width:380px;
    margin:30px auto 0;
  }

  .profile-counter{
    margin-top:39px;
    gap:3px;
  }

  .counter-label{
    font-size:14px;
  }

  .counter-number{
    font-size:36px;
  }

  .counter-bottom{
    font-size:12px;
  }

  .scroll-link{
    bottom:29px;
    font-size:13px;
  }

  .heading{
    font-size:clamp(36px,9vw,51px);
    letter-spacing:-.05em;
    line-height:1.15;
  }

  .description{
    font-size:17px;
    line-height:1.75;
  }

  .how-section{
    grid-template-columns:1fr;
    gap:30px;
    padding:90px 0 55px;
  }

  .how-copy .description{
    margin-top:19px;
  }

  .merge-stage{
    --spacing:clamp(48px,15vw,75px);
    margin-top:20px;
    height:420px;
  }

  .merge-social{
    font-size:28px;
  }

  .merge-piece{
    font-size:15px;
    gap:10px;
  }

  .merge-piece i{
    font-size:17px;
  }

  .merge-result{
    font-size:16px;
    padding:16px 22px;
  }

  .merge-caption{
    font-size:14px;
  }

  .feature-section{
    grid-template-columns:1fr;
    gap:42px;
    padding:78px 0;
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
    margin-top:18px;
    max-width:100%;
  }

  .feature-visual{
    min-height:200px;
  }

  .memorable-domain{
    font-size:24px;
  }

  .memorable-name{
    font-size:clamp(35px,10vw,53px);
  }

  .choose-link{
    font-size:14px;
    margin-top:20px;
  }

  .identity-name{
    font-size:37px;
  }

  .identity-location{
    font-size:14px;
  }

  .identity-example blockquote{
    font-size:21px;
    margin-top:22px;
  }

  .identity-interests{
    gap:15px;
  }

  .identity-interests span{
    font-size:13px;
  }

  .social-orbit{
    --radius:116px;
    width:295px;
    height:295px;
  }

  .orbit-outer{
    width:232px;
    height:232px;
  }

  .orbit-inner{
    width:145px;
    height:145px;
  }

  .orbit-position{
    width:53px;
    height:53px;
    margin-top:-26.5px;
    margin-left:-26.5px;
  }

  .orbit-icon{
    width:53px;
    height:53px;
    font-size:23px;
  }

  .orbit-center{
    width:67px;
    height:67px;
    font-size:24px;
    border-radius:20px;
  }

  .project-example{
    padding:21px 0;
    gap:14px;
  }

  .project-example strong{
    font-size:16px;
  }

  .project-example span{
    font-size:13px;
  }

  .project-example>i:first-child{
    font-size:21px;
  }

  .spotify-example{
    max-width:100%;
  }

  .spotify-brand i{
    font-size:38px;
  }

  .spotify-brand span{
    font-size:25px;
  }

  .spotify-track{
    margin-top:25px;
    padding:23px 0;
  }

  .spotify-track strong{
    font-size:39px;
  }

  .spotify-track>span{
    font-size:17px;
  }

  .share-symbol{
    font-size:44px;
    margin-bottom:20px;
  }

  .share-address{
    font-size:27px;
  }

  .share-buttons{
    margin-top:20px;
  }

  .share-buttons button{
    padding:0 18px;
    font-size:14px;
  }

  .analytics-example{
    width:100%;
  }

  .analytics-stats{
    gap:10px;
  }

  .analytics-stats strong{
    font-size:clamp(23px,6.6vw,30px);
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
    column-gap:24px;
    row-gap:48px;
  }

  .benefit>i{
    font-size:24px;
    margin-bottom:17px;
  }

  .benefit h3{
    font-size:20px;
    line-height:1.3;
  }

  .benefit p{
    font-size:14px;
    line-height:1.7;
    margin-top:10px;
  }

  .final-section{
    padding:110px 20px 85px;
  }

  .final-content h2{
    font-size:clamp(48px,12vw,72px);
  }

  .final-content>p{
    margin-top:20px;
    font-size:17px;
  }

  .access-note{
    font-size:12px;
    margin-top:22px;
  }

  .footer{
    padding:55px 0 35px;
  }

  .footer-top{
    flex-direction:column;
    gap:35px;
    padding-bottom:35px;
  }

  .footer-logo{
    font-size:32px;
  }

  .footer-brand p{
    font-size:15px;
  }

  .footer-nav{
    width:100%;
    gap:20px 25px;
  }

  .footer-nav a{
    font-size:14px;
  }

  .footer-bottom{
    flex-wrap:wrap;
    justify-content:flex-start;
    gap:15px 22px;
    font-size:13px;
    padding-right:35px;
  }

  .motion-control{
    right:12px;
    width:39px;
    height:39px;
    font-size:12px;
  }
}

/* SMALL MOBILE */

@media(max-width:360px){

  .container,
  .how-section,
  .footer-container{
    width:calc(100% - 32px);
  }

  .hero{
    padding-inline:16px;
  }

  .hero-title{
    font-size:62px;
  }

  .hero-description{
    font-size:16px;
  }

  .heading{
    font-size:34px;
  }

  .domain-prefix,
  .username-field input{
    font-size:17px;
  }

  .claim-button{
    min-height:55px;
  }

  .claim-arrow{
    width:41px;
    height:41px;
  }

  .claim-status{
    font-size:12px;
  }

  .counter-number{
    font-size:33px;
  }

  .merge-piece{
    font-size:13px;
  }

  .merge-stage{
    --spacing:48px;
  }

  .social-orbit{
    --radius:102px;
    width:265px;
    height:265px;
  }

  .orbit-outer{
    width:204px;
    height:204px;
  }

  .orbit-inner{
    width:125px;
    height:125px;
  }

  .analytics-stats strong{
    font-size:21px;
  }

  .benefits-grid{
    column-gap:18px;
  }

  .benefit h3{
    font-size:18px;
  }

  .benefit p{
    font-size:13px;
  }

  .identity-interests{
    gap:12px;
  }
}

/* SHORT MOBILE SCREENS */

@media(max-height:700px) and (max-width:760px){

  .hero{
    padding-top:110px;
    padding-top:17svh;
    padding-bottom:95px;
  }

  .hero-description{
    margin-top:18px;
  }

  .claim-wrapper{
    margin-top:25px;
  }

  .profile-counter{
    margin-top:29px;
  }

  .scroll-link{
    bottom:25px;
  }
}

/* ACCESSIBILITY */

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

  .merge-stage{
    height:480px;
  }

  .chart-bar{
    transform:none!important;
  }
}
`;

/* =========================================
   MAIN LANDING PAGE
========================================= */

export default function Home() {
  const [user, setUser] = useState(null);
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
        setUser(stored);
      }
    } catch {
      // Continue without saved profile data.
    }
  }, []);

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
          Linkitin — One Link for Who You Are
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
          content="Linkitin — One Link for Who You Are"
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
          content="Linkitin — One Link for Who You Are"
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
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700;800&display=swap"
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

        {/* WELCOME */}

        <section className="hero" id="welcome">
          <div className="hero-content">
            <AnimatedTitle />

            <p className="hero-description">
              A page for who you are, what you make
              and how friends can find you.
            </p>

            <Claim
              id="hero-username"
              username={username}
              setUsername={setUsername}
              user={user}
            />

            <ProfileCounter />
          </div>

          <a
            href="#how-it-works"
            className="scroll-link"
          >
            See how it works

            <i className="fas fa-arrow-down" />
          </a>
        </section>

        {/* WHAT IS LINKITIN */}

        <LinkMerge />

        {/* ALL FEATURES */}

        <div className="container" id="features">
          <MemorableSection
            username={username}
            user={user}
          />

          <IdentitySection />

          <SocialSection />

          <ProjectsSection />

          <SpotifySection />

          <ShareSection user={user} />

          <AnalyticsSection />

          <Benefits />
        </div>

        {/* FINAL CTA */}

        <section className="final-section">
          <Reveal className="final-content">
            <h2>
              Your name.
              <br />
              Your link.
            </h2>

            <p>
              Make your own little corner of the internet.
            </p>

            <Claim
              id="footer-username"
              username={username}
              setUsername={setUsername}
              user={user}
            />

            <div className="access-note">
              Your editing access is saved in this
              browser. Clearing browser data removes
              that access.
            </div>
          </Reveal>
        </section>

        {/* FOOTER */}

        <Footer />

        {/* ACCESSIBLE MOTION CONTROL */}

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
