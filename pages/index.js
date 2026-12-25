import Head from "next/head";
import { useEffect, useRef, useState } from "react";

/* =========================================
   LINKITIN — HOMEPAGE
   ========================================= */

const SITE = "https://linkitin.site";

const DESCRIPTION =
  "Create your free Linkitin page. Share your personality, social profiles, favourite song, skills, business and everything you love through one memorable link.";

const DEMO_COUNT = 10032;

const PEOPLE = [
  ["S", "#e9ddff", "#7845c7", 12],
  ["A", "#ffdfd0", "#b75631", 47],
  ["R", "#dceaff", "#3768ba", 11],
  ["K", "#ffdeeb", "#ba407c", 44],
  ["M", "#fff0c6", "#987014", 60],
];

const SOCIALS = [
  ["instagram", "Instagram", "#d54879"],
  ["snapchat", "Snapchat", "#b18b00"],
  ["whatsapp", "WhatsApp", "#159d53"],
  ["telegram", "Telegram", "#278bc4"],
  ["youtube", "YouTube", "#e53535"],
  ["spotify", "Spotify", "#159b4b"],
  ["discord", "Discord", "#5865f2"],
  ["github", "GitHub", "#151515"],
  ["linkedin-in", "LinkedIn", "#1769aa"],
  ["x-twitter", "X", "#111111"],
  ["facebook", "Facebook", "#2871dc"],
  ["pinterest", "Pinterest", "#c72738"],
];

const BADGES = [
  ["Dev", "code", "#7950bd", "#f2eaff"],
  ["Editor", "film", "#ba4776", "#ffedf5"],
  ["Traveller", "plane", "#376ec1", "#eaf2ff"],
  ["Creator", "video", "#b65c29", "#fff0e7"],
  ["Artist", "palette", "#a34b93", "#fbebfa"],
  ["Gamer", "gamepad", "#5751bf", "#eeedff"],
  ["Student", "graduation-cap", "#42658d", "#edf4fb"],
  ["Photographer", "camera", "#765239", "#f9f0e6"],
];

const PROMOTIONS = [
  ["bag-shopping", "Shop my collection", "Shop now", "#fff0e4"],
  ["film", "Need a video edit?", "Book an edit", "#eee8ff"],
  ["video", "Watch my latest video", "YouTube", "#ffe8e8"],
  ["microphone-lines", "Live shows & concerts", "Bookings", "#e8f1ff"],
  ["handshake", "Brand collaborations", "Contact me", "#ffedf4"],
];

const FLOW_ITEMS = [
  ["fab fa-instagram", "Instagram", "#d54879"],
  ["fas fa-camera", "My photos", "#7152b2"],
  ["fab fa-spotify", "Favourite song", "#168b46"],
  ["fas fa-cake-candles", "Birthday", "#c65382"],
  ["fab fa-youtube", "Watch my video", "#d82c36"],
  ["fas fa-bag-shopping", "Shop now", "#975b32"],
  ["fab fa-snapchat", "Snapchat", "#a27e00"],
  ["fas fa-gamepad", "Favourite game", "#6750bb"],
  ["fas fa-code", "My skills", "#3869ac"],
  ["fab fa-whatsapp", "Connect", "#15944e"],
];

const BIOS = [
  {
    short: "Samarth, Sagara, full-stack developer",
    long: "Hi, I’m Samarth from Sagara. I’m a full-stack developer who loves turning ideas into websites and building things that make everyday life a little easier.",
  },
  {
    short: "Aisha, travel, photography",
    long: "Hey, I’m Aisha. I love exploring new places, meeting interesting people and capturing the little moments that make every trip special.",
  },
  {
    short: "Rohan, video editor, content creator",
    long: "I’m Rohan, a video editor and content creator. I turn everyday footage into stories people want to watch, share and remember.",
  },
];

const STATS = [
  ["Profile views", "2,840", 92],
  ["Link clicks", "1,265", 70],
  ["Song plays", "486", 47],
  ["Shares", "219", 29],
];

function Icon({ name, brand = false }) {
  return (
    <i
      aria-hidden="true"
      className={`${brand ? "fab" : "fas"} fa-${name}`}
    />
  );
}

/* =========================================
   SCROLL REVEAL
   ========================================= */

function Reveal({ children, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;

    if (!el || !("IntersectionObserver" in window)) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    el.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      ([entry]) => {
        el.classList.toggle("visible", entry.isIntersecting);
      },
      {
        threshold: 0.08,
        rootMargin: "40px 0px",
      }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

/* =========================================
   PROFILE PICTURES
   ========================================= */

function Avatar({ person, index = 0 }) {
  const [failed, setFailed] = useState(false);
  const [initial, background, color, id] = person;

  return (
    <span
      className="avatar"
      style={{
        background,
        color,
        "--delay": `${index * 130}ms`,
      }}
    >
      {initial}

      {!failed && (
        <img
          src={`https://i.pravatar.cc/100?img=${id}`}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

function ProfileCount({ paused }) {
  const [count, setCount] = useState(DEMO_COUNT);

  useEffect(() => {
    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setCount(DEMO_COUNT);
      return;
    }

    let frame;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / 1800, 1);
      const eased = 1 - Math.pow(1 - progress, 4);

      setCount(Math.round(DEMO_COUNT * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [paused]);

  return (
    <div className="profile-count">
      <div className="avatar-stack" aria-hidden="true">
        {PEOPLE.map((person, index) => (
          <Avatar
            key={person[0]}
            person={person}
            index={index}
          />
        ))}
      </div>

      <span className="count-label">Profiles created</span>

      <strong className="count-number">
        {count.toLocaleString("en-US")}
      </strong>

      <span className="count-caption">
        And counting
        <span className="demo-label">Demo</span>
      </span>
    </div>
  );
}

/* =========================================
   USERNAME CLAIM
   ========================================= */

function Claim({ name, setName, me }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pressed, setPressed] = useState(false);

  async function submit(e) {
    e.preventDefault();

    if (busy) return;

    setError("");
    setPressed(true);

    window.setTimeout(() => setPressed(false), 500);

    if (!name) {
      window.location.assign("/create");
      return;
    }

    if (name.length < 3) {
      setError("Choose a username with at least 3 characters.");
      return;
    }

    setBusy(true);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);

    try {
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

      const result = await response.json();

      if (typeof result.available !== "boolean") {
        throw new Error("Invalid response");
      }

      if (!result.available) {
        setError("That username is taken. Try another one.");
        return;
      }

      window.location.assign(
        `/create?username=${encodeURIComponent(name)}`
      );
    } catch {
      setError("Couldn’t check your username. Please try again.");
    } finally {
      window.clearTimeout(timeout);
      setBusy(false);
    }
  }

  if (me) {
    return (
      <div className="claim-wrap">
        <a
          className="claim-button"
          href={`/${encodeURIComponent(me)}`}
        >
          <span>Open my page</span>
          <Icon name="arrow-right" />
        </a>

        <p className="claim-note">
          <Icon name="check" />
          linkitin.site/{me}
        </p>
      </div>
    );
  }

  return (
    <div className="claim-wrap">
      <form className="claim-form" onSubmit={submit}>
        <label className="username-field">
          <span>linkitin.site/</span>

          <input
            aria-label="Choose your username"
            value={name}
            placeholder="yourname"
            maxLength={24}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
            onChange={(e) => {
              setError("");

              setName(
                e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9_-]/g, "")
              );
            }}
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className={`claim-button ${pressed ? "pressed" : ""}`}
        >
          <span>{busy ? "Checking…" : "Claim my link"}</span>

          <i
            aria-hidden="true"
            className={
              busy
                ? "fas fa-circle-notch fa-spin"
                : "fas fa-arrow-right"
            }
          />
        </button>
      </form>

      <p
        className={`claim-note ${error ? "error" : ""}`}
        role="status"
      >
        {error ? (
          error
        ) : (
          <>
            <Icon name="check" />
            Completely free
            <span>·</span>
            No login required
          </>
        )}
      </p>
    </div>
  );
}

/* =========================================
   FEATURE SECTION
   ========================================= */

function Feature({
  id,
  icon,
  brand = false,
  label,
  title,
  description,
  color = "#8551c4",
  reverse = false,
  children,
}) {
  return (
    <section
      id={id}
      className={`feature ${reverse ? "reverse" : ""}`}
      style={{ "--accent": color }}
    >
      <Reveal className="feature-copy">
        <div className="eyebrow">
          <Icon name={icon} brand={brand} />
          {label}
        </div>

        <h2>{title}</h2>

        <p>{description}</p>
      </Reveal>

      <Reveal className="feature-art">{children}</Reveal>
    </section>
  );
}

/* =========================================
   WHAT IS LINKITIN
   ========================================= */

function LinkAnimation() {
  return (
    <div
      className="flow"
      role="img"
      aria-label="Photos, social accounts, birthday, music and promotional links come together in one Linkitin link."
    >
      <div className="flow-orbit orbit-one" />
      <div className="flow-orbit orbit-two" />

      {FLOW_ITEMS.map(([icon, label, color], i) => {
        const angle = (i / FLOW_ITEMS.length) * Math.PI * 2;

        return (
          <div
            key={label}
            className="flow-item"
            style={{
              "--x": `${Math.cos(angle) * 34}%`,
              "--y": `${Math.sin(angle) * 36}%`,
              "--delay": `${i * 0.16}s`,
            }}
          >
            <div className="flow-chip">
              <i className={icon} style={{ color }} />
              <span>{label}</span>
            </div>
          </div>
        );
      })}

      <div className="flow-center">
        <div className="flow-person">
          <Avatar person={PEOPLE[0]} />
        </div>

        <div className="flow-result">
          <Icon name="link" />
          linkitin.site/samarth
        </div>
      </div>
    </div>
  );
}

/* =========================================
   AI BIO DEMO
   ========================================= */

function BioDemo({ paused }) {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(BIOS[0].long.length);

  const bio = BIOS[index];

  useEffect(() => {
    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setLength(bio.long.length);
      return;
    }

    let timer;
    let current = 0;

    setLength(0);

    function type() {
      current += 1;
      setLength(current);

      if (current < bio.long.length) {
        timer = window.setTimeout(type, 26);
      } else {
        timer = window.setTimeout(() => {
          setIndex((old) => (old + 1) % BIOS.length);
        }, 3300);
      }
    }

    timer = window.setTimeout(type, 600);

    return () => window.clearTimeout(timer);
  }, [bio, paused]);

  return (
    <div className="bio-demo">
      <div className="bio-prompt">
        <Icon name="pen" />
        <span>{bio.short}</span>
      </div>

      <div className="bio-arrow">
        <Icon name="arrow-down" />
      </div>

      <div className="bio-output">
        <div className="bio-heading">
          <Icon name="wand-magic-sparkles" />
          AI bio example
        </div>

        <p aria-hidden="true">
          {bio.long.slice(0, length)}
          <span className="cursor" />
        </p>

        <span className="sr-only">{bio.long}</span>
      </div>

      <div className="demo-dots">
        {BIOS.map((item, i) => (
          <button
            key={item.short}
            aria-label={`Show bio example ${i + 1}`}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}

/* =========================================
   ABOUT ME
   ========================================= */

function AboutExample() {
  return (
    <div className="about-example">
      <Avatar person={PEOPLE[0]} />

      <h3>Samarth</h3>

      <span className="location">
        <Icon name="location-dot" />
        Sagara, Karnataka
      </span>

      <p>
        Hi, I’m Samarth. I build websites, experiment with new
        technology and occasionally stay up way too late fixing
        one tiny bug.
      </p>

      <div className="about-details">
        <span>
          <Icon name="cake-candles" />
          14 August
        </span>

        <span>
          <Icon name="gamepad" />
          Gaming
        </span>

        <span>
          <Icon name="camera" />
          Photography
        </span>
      </div>

      <small>Example profile</small>
    </div>
  );
}

/* =========================================
   INTERACTIVE BADGES
   ========================================= */

function BadgeDemo({ paused }) {
  const [selected, setSelected] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (
      manual ||
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setSelected((old) => (old + 1) % BADGES.length);
    }, 2500);

    return () => window.clearInterval(timer);
  }, [manual, paused]);

  const [name, icon, color, background] = BADGES[selected];

  return (
    <div className="badge-demo">
      <div className="badge-preview">
        <Avatar person={PEOPLE[0]} />

        <h3>Samarth</h3>

        <span
          key={name}
          className="profile-badge"
          style={{ color, background }}
        >
          <Icon name={icon} />
          {name}
        </span>
      </div>

      <div className="badge-options">
        {BADGES.map(([text, symbol, tint], index) => (
          <button
            key={text}
            aria-pressed={selected === index}
            onClick={() => {
              setManual(true);
              setSelected(index);
            }}
          >
            <i
              aria-hidden="true"
              className={`fas fa-${symbol}`}
              style={{ color: tint }}
            />
            {text}
          </button>
        ))}
      </div>

      <small>Choose a badge to see how it looks.</small>
    </div>
  );
}

/* =========================================
   SOCIAL ICONS
   ========================================= */

function SocialDemo() {
  return (
    <div className="social-grid">
      {SOCIALS.map(([icon, name, color], index) => (
        <div
          className="social-item"
          key={name}
          style={{
            "--delay": `${index * 0.15}s`,
          }}
        >
          <span style={{ color }}>
            <Icon name={icon} brand />
          </span>

          <small>{name}</small>
        </div>
      ))}
    </div>
  );
}

/* =========================================
   CREATOR PROMOTIONS
   ========================================= */

function PromotionDemo() {
  return (
    <div className="promotion-list">
      {PROMOTIONS.map(([icon, title, action, background], index) => (
        <div
          key={title}
          className="promotion-row"
          style={{ "--delay": `${index * 0.14}s` }}
        >
          <span className="promotion-icon" style={{ background }}>
            <Icon name={icon} />
          </span>

          <div>
            <strong>{title}</strong>
            <small>{action}</small>
          </div>

          <Icon name="arrow-up-right-from-square" />
        </div>
      ))}
    </div>
  );
}

/* =========================================
   SPOTIFY
   ========================================= */

function SpotifyDemo() {
  return (
    <div className="spotify-demo">
      <div className="spotify-brand">
        <Icon name="spotify" brand />
        Spotify
      </div>

      <div className="song-row">
        <div className="song-cover">
          <Icon name="spotify" brand />
        </div>

        <div className="song-info">
          <small>MY FAVOURITE SONG</small>
          <strong>Stay</strong>
          <span>King</span>
        </div>

        <a
          href="https://open.spotify.com/search/Stay%20King"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Find Stay by King on Spotify"
        >
          <Icon name="arrow-up-right-from-square" />
        </a>
      </div>

      <p>A little more about you, through music.</p>
    </div>
  );
}

/* =========================================
   EASY TO REMEMBER
   ========================================= */

function AddressDemo({ username, paused }) {
  const examples = ["samarth", "aisha", "rohan", "yourname"];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (
      username ||
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((old) => (old + 1) % 4);
    }, 2600);

    return () => window.clearInterval(timer);
  }, [username, paused]);

  const current = username || examples[index];

  return (
    <div className="address-demo">
      <div className="address-icon">
        <Icon name="link" />
      </div>

      <div className="address-text">
        linkitin.site/
        <strong key={current}>{current}</strong>
      </div>

      <p>Easy to say. Easy to remember.</p>
    </div>
  );
}

/* =========================================
   SHARE
   ========================================= */

function ShareDemo({ me }) {
  const [message, setMessage] = useState("");

  const url = me
    ? `${SITE}/${encodeURIComponent(me)}`
    : SITE;

  async function copy(instagram = false) {
    try {
      await navigator.clipboard.writeText(url);

      setMessage(
        instagram
          ? "Copied! Paste it into your Instagram profile links."
          : "Link copied!"
      );
    } catch {
      setMessage(`Copy this link manually — ${url}`);
    }
  }

  async function share() {
    if (!navigator.share) {
      await copy();
      return;
    }

    try {
      await navigator.share({
        title: "Linkitin",
        text: me ? "Check out my Linkitin page" : "Discover Linkitin",
        url,
      });

      setMessage("Shared successfully.");
    } catch (error) {
      if (error.name !== "AbortError") {
        await copy();
      }
    }
  }

  return (
    <div className="share-demo">
      <div className="share-address">
        <Icon name="link" />
        <span>{url.replace("https://", "")}</span>

        <button
          onClick={() => copy()}
          aria-label="Copy link"
        >
          <Icon name="copy" />
        </button>
      </div>

      <div className="share-actions">
        <button onClick={() => copy(true)}>
          <i className="fab fa-instagram" style={{ color: "#d54879" }} />
          Instagram bio
        </button>

        <a
          href={`https://wa.me/?text=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <i className="fab fa-whatsapp" style={{ color: "#159d53" }} />
          WhatsApp
        </a>

        <a
          href={`https://t.me/share/url?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <i className="fab fa-telegram" style={{ color: "#278bc4" }} />
          Telegram
        </a>

        <button onClick={share}>
          <Icon name="share-nodes" />
          More apps
        </button>
      </div>

      <p className="share-status" role="status">
        {message ||
          (me
            ? "Share your Linkitin profile."
            : "Try sharing the Linkitin homepage.")}
      </p>
    </div>
  );
}

/* =========================================
   ANALYTICS
   ========================================= */

function AnalyticsDemo() {
  return (
    <div className="analytics">
      <div className="analytics-head">
        <strong>Your activity</strong>
        <small>Demo · 7 days</small>
      </div>

      {STATS.map(([label, number, width], index) => (
        <div key={label} className="analytics-item">
          <div>
            <span>{label}</span>
            <strong>{number}</strong>
          </div>

          <div className="bar">
            <span
              style={{
                width: `${width}%`,
                "--delay": `${index * 0.15}s`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* =========================================
   SEARCH DISCOVERY
   ========================================= */

function SearchDemo() {
  return (
    <div className="search-demo">
      <div className="search-box">
        <Icon name="magnifying-glass" />
        Samarth developer Sagara
      </div>

      <div className="search-result">
        <div className="search-site">
          <span>L</span>

          <div>
            <strong>Linkitin</strong>
            <small>linkitin.site/samarth</small>
          </div>
        </div>

        <h3>Samarth — Full-stack developer</h3>

        <p>
          Discover Samarth’s projects, social profiles, skills
          and favourite music in one place.
        </p>
      </div>

      <small>Illustrative search result</small>
    </div>
  );
}

/* =========================================
   PRIVACY
   ========================================= */

function PrivacyDemo() {
  const items = [
    ["lock", "Private editing access", "Keep your editing browser safe."],
    ["eye", "Public by choice", "Only share details you want people to see."],
    ["chart-simple", "Owner analytics", "View your page activity privately."],
    ["rectangle-ad", "Ad-free profiles", "Keep the focus on your content."],
  ];

  return (
    <div className="privacy-list">
      {items.map(([icon, title, description]) => (
        <div key={title}>
          <span>
            <Icon name={icon} />
          </span>

          <div>
            <strong>{title}</strong>
            <p>{description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* =========================================
   MAIN PAGE
   ========================================= */

export default function Home() {
  const [name, setName] = useState("");
  const [me, setMe] = useState("");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("mws_v6") || "null"
      );

      if (
        typeof saved?.username === "string" &&
        /^[a-z0-9_-]{3,24}$/i.test(saved.username)
      ) {
        setMe(saved.username);
      }
    } catch {
      // Continue as a new visitor.
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
    }
  }, []);

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Linkitin",
    url: SITE,
    description: DESCRIPTION,
    applicationCategory: "SocialNetworkingApplication",
    operatingSystem: "Any",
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

  return (
    <>
      <Head>
        <title>Linkitin — Everything you are, in one link</title>

        <meta name="description" content={DESCRIPTION} />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />

        <meta name="theme-color" content="#f4e9f7" />
        <meta name="robots" content="index,follow,max-image-preview:large" />
        <meta name="author" content="Samartha GS" />

        <link rel="canonical" href={SITE} />
        <link rel="icon" href="/icon.png" />
        <link rel="manifest" href="/manifest.json" />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Linkitin" />
        <meta property="og:url" content={SITE} />

        <meta
          property="og:title"
          content="Linkitin — Everything you are, in one link"
        />

        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={`${SITE}/og-image.png`} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Linkitin" />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={`${SITE}/og-image.png`} />

        <link rel="preconnect" href="https://fonts.googleapis.com" />

        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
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

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <div className={`linkitin ${paused ? "paused" : ""}`}>
        <main>
          {/* HERO */}

          <section className="hero" id="home">
            <div className="hero-sky" aria-hidden="true" />

            <div className="hero-content">
              <h1 aria-label="Linkitin">
                {"Linkitin".split("").map((letter, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    style={{ "--delay": `${index * 0.105}s` }}
                  >
                    {letter}
                  </span>
                ))}
              </h1>

              <p className="hero-description">
                One link for who you are, what you do and
                everything you love.
              </p>

              <Claim name={name} setName={setName} me={me} />

              <ProfileCount paused={paused} />
            </div>

            <a className="scroll-link" href="#about">
              See how it works
              <Icon name="arrow-down" />
            </a>
          </section>

          {/* INTRODUCTION */}

          <section className="intro" id="about">
            <Reveal>
              <div className="eyebrow">
                <Icon name="link" />
                Meet Linkitin
              </div>

              <h2>What is Linkitin?</h2>

              <p className="intro-text">
                Think of it as your own little corner of the
                internet. Introduce yourself, share your photos,
                hobbies, birthday, favourite games and music.
                Add your social accounts, promote your business
                and give people a way to reach you.
              </p>
            </Reveal>

            <Reveal>
              <LinkAnimation />
            </Reveal>

            <Reveal>
              <div className="intro-words">
                <span>Watch my YouTube</span>
                <span>Shop now</span>
                <span>Like & subscribe</span>
                <span>Book a concert</span>
                <span>Connect with me</span>
                <span>Contact for paid edits</span>
                <span>Follow my journey</span>
                <span>Work with me</span>
              </div>

              <p className="intro-ending">
                All of it. One link.
              </p>
            </Reveal>
          </section>

          <div className="features">
            {/* AI */}

            <Feature
              id="ai"
              icon="wand-magic-sparkles"
              label="AI-assisted bio"
              title="A few words are enough."
              description="Tell Linkitin a little about yourself. Turn a few simple details into a personal introduction, then make it sound like you."
            >
              <BioDemo paused={paused} />
            </Feature>

            {/* IDENTITY */}

            <Feature
              id="identity"
              icon="user"
              label="About you"
              title="More than a username."
              description="Your name, your photo, your story. Share where you’re from, what you enjoy, what you’re learning and the little things that make you who you are."
              color="#b35e82"
              reverse
            >
              <AboutExample />
            </Feature>

            {/* BADGES */}

            <Feature
              id="badges"
              icon="certificate"
              label="Personal badges"
              title="Claim your badge."
              description="A developer today, a traveller tomorrow. Pick a badge that tells visitors something about you before they even read your bio."
            >
              <BadgeDemo paused={paused} />
            </Feature>

            {/* SOCIAL */}

            <Feature
              id="socials"
              icon="at"
              label="Social connections"
              title="Find you everywhere."
              description="Instagram, Snapchat, WhatsApp, Telegram, YouTube, Discord and more. Give people the freedom to connect with you wherever they feel at home."
              color="#477bc2"
              reverse
            >
              <SocialDemo />
            </Feature>

            {/* PROMOTIONS */}

            <Feature
              id="promote"
              icon="bullhorn"
              label="For creators and businesses"
              title="Give your work an audience."
              description="Sell products, take paid editing requests, promote your next concert or invite brands to collaborate. Turn attention into opportunities."
              color="#b36a38"
            >
              <PromotionDemo />
            </Feature>

            {/* MUSIC */}

            <Feature
              id="music"
              icon="spotify"
              brand
              label="Favourite song"
              title="What’s on repeat?"
              description="Share the Spotify track you can’t stop listening to. Let visitors discover a little more about your taste in music."
              color="#16894c"
              reverse
            >
              <SpotifyDemo />
            </Feature>

            {/* ADDRESS */}

            <Feature
              id="address"
              icon="link"
              label="Your personal address"
              title="Easy to say. Hard to forget."
              description="Choose a username that feels like you. Put it on your Instagram bio, your résumé, your business card or simply tell a friend."
              color="#8551c4"
            >
              <AddressDemo
                username={me || name}
                paused={paused}
              />
            </Feature>

            {/* SHARING */}

            <Feature
              id="share"
              icon="share-nodes"
              label="Share anywhere"
              title="One tap away."
              description="Copy your link into your Instagram bio or Snapchat profile. Send it through WhatsApp, Telegram, messages and other apps using your phone’s share menu."
              color="#477bc2"
              reverse
            >
              <ShareDemo me={me} />
            </Feature>

            {/* ANALYTICS */}

            <Feature
              id="analytics"
              icon="chart-simple"
              label="Your analytics"
              title="See what connects."
              description="Understand which links people open, how often your page is shared and what your visitors enjoy. Use those insights to grow your audience."
              color="#a15882"
            >
              <AnalyticsDemo />
            </Feature>

            {/* SEARCH */}

            <Feature
              id="discover"
              icon="magnifying-glass"
              label="Search visibility"
              title="Make it easier to find you."
              description="A clear public profile with your name, skills and relevant links gives search engines more context about you. Eligible pages may appear in Google or ChatGPT search results. Visibility and verification are never guaranteed."
              color="#477bc2"
              reverse
            >
              <SearchDemo />
            </Feature>

            {/* PRIVACY */}

            <Feature
              id="privacy"
              icon="shield-halved"
              label="Privacy and access"
              title="Share on your terms."
              description="Choose what you want to make public. Your editing access is saved in your browser, so keep that browser safe. Clearing its data can remove your editing access."
              color="#7458ad"
            >
              <PrivacyDemo />
            </Feature>
          </div>

          {/* GROWTH */}

          <section className="growth">
            <Reveal>
              <div className="eyebrow">
                <Icon name="arrow-trend-up" />
                For everyone
              </div>

              <h2>
                Grow yourself.
                <br />
                Grow together.
              </h2>

              <p>
                Help a friend discover your work. Give a creator
                their next subscriber. Find your next customer,
                collaborator or community.
              </p>

              <div className="growth-icons" aria-hidden="true">
                {SOCIALS.slice(0, 7).map(([icon, name, color], i) => (
                  <span
                    key={name}
                    style={{
                      color,
                      "--delay": `${i * 0.2}s`,
                    }}
                  >
                    <Icon name={icon} brand />
                  </span>
                ))}
              </div>
            </Reveal>
          </section>

          {/* FINAL CTA */}

          <section className="final-cta">
            <Reveal>
              <h2>Your link is waiting.</h2>

              <p>
                Start with your name. Make it yours.
              </p>

              <Claim name={name} setName={setName} me={me} />
            </Reveal>
          </section>
        </main>

        {/* FOOTER */}

        <footer className="footer">
          <div className="footer-main">
            <div>
              <a href="#home" className="footer-logo">
                Linkitin
              </a>

              <p>Everything you are, in one link.</p>
            </div>

            <div className="footer-links">
              <div>
                <strong>Explore</strong>

                <a href="#about">How it works</a>
                <a href="#badges">Badges</a>
                <a href="#socials">Social links</a>
                <a href="#music">Music</a>
              </div>

              <div>
                <strong>Features</strong>

                <a href="#ai">AI bio</a>
                <a href="#promote">Promotions</a>
                <a href="#analytics">Analytics</a>
                <a href="#privacy">Privacy & access</a>
              </div>

              <div>
                <strong>Linkitin</strong>

                <a href={me ? `/${encodeURIComponent(me)}` : "/create"}>
                  {me ? "My page" : "Create a page"}
                </a>

                <a href="#share">Share</a>

                <a
                  href="https://samarthags.in"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Developer <Icon name="arrow-up-right-from-square" />
                </a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Linkitin</span>

            <a
              href="https://samarthags.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              Built by Samartha GS
            </a>
          </div>
        </footer>

        <button
          className="motion-toggle"
          aria-label={paused ? "Play animations" : "Pause animations"}
          aria-pressed={paused}
          onClick={() => setPaused((old) => !old)}
        >
          <Icon name={paused ? "play" : "pause"} />
        </button>
      </div>
    </>
  );
}

/* =========================================
   COMPLETE STYLES
   ========================================= */

const CSS = `
*{
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  scroll-padding-top:30px;
}

body{
  margin:0;
  background:#fff;
  color:#151515;
  -webkit-font-smoothing:antialiased;
  -moz-osx-font-smoothing:grayscale;
}

.linkitin{
  --ink:#141414;
  --muted:#626262;
  --purple:#8850c9;
  --line:#ededed;
  --heading:'Plus Jakarta Sans',Arial,sans-serif;
  font-family:'DM Sans',Arial,sans-serif;
  font-size:17px;
  line-height:1.6;
  overflow:clip;
}

.linkitin h1,
.linkitin h2,
.linkitin h3,
.linkitin p{
  margin:0;
}

.linkitin h1,
.linkitin h2,
.linkitin h3{
  font-family:var(--heading);
}

.linkitin a{
  color:inherit;
  text-decoration:none;
}

.linkitin button,
.linkitin input{
  font:inherit;
  color:inherit;
  -webkit-tap-highlight-color:transparent;
}

.linkitin button{
  cursor:pointer;
  border:0;
  background:none;
}

.linkitin button:disabled{
  cursor:wait;
  opacity:.75;
}

.linkitin :focus-visible{
  outline:3px solid #9167c5;
  outline-offset:5px;
}

.linkitin ::selection{
  background:#e9dafc;
  color:#111;
}

.linkitin .sr-only{
  position:absolute;
  width:1px;
  height:1px;
  overflow:hidden;
  clip-path:inset(50%);
  white-space:nowrap;
}

/* HERO */

.hero{
  position:relative;
  isolation:isolate;
  min-height:100vh;
  min-height:100svh;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:clamp(120px,18svh,220px) 22px 90px;
  text-align:center;
}

.hero-sky{
  position:absolute;
  z-index:-1;
  inset:0;
  overflow:hidden;
  background:linear-gradient(
    180deg,
    #f3e8f6 0%,
    #faf6fc 41%,
    #fff 78%
  );
}

.hero-sky:before{
  content:"";
  position:absolute;
  inset:-14%;
  background:
    radial-gradient(ellipse at 75% 12%,#f6bfad 0%,transparent 43%),
    radial-gradient(ellipse at 22% 13%,#d8c2ef 0%,transparent 44%),
    radial-gradient(ellipse at 83% 32%,#f9d8e6 0%,transparent 42%),
    radial-gradient(ellipse at 10% 42%,#e7e5fa 0%,transparent 46%);
  animation:skyDrift 16s ease-in-out infinite alternate;
  mask-image:linear-gradient(#000 0%,#000 22%,transparent 76%);
  -webkit-mask-image:linear-gradient(#000 0%,#000 22%,transparent 76%);
}

.hero-content{
  width:100%;
  max-width:780px;
  margin:auto 0;
  display:flex;
  flex-direction:column;
  align-items:center;
}

.hero h1{
  font-family:var(--heading);
  font-size:clamp(76px,12vw,158px);
  font-weight:800;
  letter-spacing:-.088em;
  line-height:1.12;
  padding-right:.08em;
  color:#111;
}

.hero h1 span{
  display:inline-block;
  animation:letterWave 5.8s ease-in-out infinite;
  animation-delay:var(--delay);
  transform-origin:center bottom;
}

.hero-description{
  max-width:500px;
  font-size:clamp(18px,2.1vw,23px);
  letter-spacing:-.035em;
  line-height:1.55;
  color:#535353;
  margin:28px auto 34px!important;
  animation:fadeUp .9s .15s both;
}

.claim-wrap{
  width:100%;
  max-width:570px;
  margin-inline:auto;
  animation:fadeUp .85s .25s both;
}

.claim-form{
  display:flex;
  gap:10px;
  width:100%;
}

.username-field{
  flex:1;
  min-width:0;
  min-height:59px;
  display:flex;
  align-items:center;
  background:#fff;
  border:1px solid #dadada;
  border-radius:17px;
  padding:0 18px;
  color:#797979;
  font-size:16px;
  letter-spacing:-.025em;
  box-shadow:0 3px 8px #15151503;
  transition:border-color .25s,box-shadow .25s,transform .25s;
}

.username-field:focus-within{
  border-color:#9d81bb;
  box-shadow:0 0 0 4px #eee7f6;
  transform:translateY(-1px);
}

.username-field input{
  min-width:0;
  flex:1;
  width:100%;
  color:#171717;
  border:0;
  outline:0!important;
  background:transparent;
  padding:0;
  height:56px;
  font-size:16px;
  font-weight:600;
  border-radius:0;
  appearance:none;
}

.username-field input::placeholder{
  font-weight:400;
  color:#aaa;
}

.claim-button{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:14px;
  min-height:59px;
  padding:0 28px;
  border-radius:17px;
  background:#131313!important;
  color:#fff!important;
  font-size:16px!important;
  font-weight:700!important;
  letter-spacing:-.025em;
  white-space:nowrap;
  transition:transform .25s,box-shadow .3s,background .3s;
}

.claim-button:before{
  position:absolute;
  content:"";
  width:30%;
  height:250%;
  left:-55%;
  top:-70%;
  background:linear-gradient(
    90deg,
    transparent,
    #ffffff18,
    transparent
  );
  transform:rotate(20deg);
  animation:buttonSweep 6s infinite;
  pointer-events:none;
}

.claim-button:hover{
  transform:translateY(-3px);
  box-shadow:0 10px 24px -10px #0005;
  background:#252525!important;
}

.claim-button:active{
  transform:scale(.975);
}

.claim-button .fa-arrow-right{
  font-size:14px;
  transition:transform .25s;
  animation:arrowMove 3s ease-in-out infinite;
}

.claim-button:hover .fa-arrow-right{
  animation:none;
  transform:translateX(5px);
}

.claim-button.pressed:after{
  content:"";
  position:absolute;
  width:28px;
  height:28px;
  border-radius:100%;
  background:#ffffff25;
  animation:ripple .5s ease-out forwards;
  pointer-events:none;
}

.claim-note{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:8px;
  font-size:13px;
  color:#696969;
  font-weight:500;
  margin-top:17px!important;
}

.claim-note i{
  font-size:12px;
  color:#9558c9;
}

.claim-note.error{
  color:#b43343;
}

/* PROFILE COUNT */

.profile-count{
  display:flex;
  flex-direction:column;
  align-items:center;
  margin-top:36px;
  animation:fadeUp .8s .45s both;
}

.avatar-stack{
  display:flex;
  align-items:center;
  justify-content:center;
  margin-bottom:10px;
}

.avatar{
  width:39px;
  height:39px;
  border-radius:50%;
  position:relative;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  overflow:hidden;
  flex-shrink:0;
  font-weight:800;
  font-size:13px;
  border:2.5px solid #fff;
}

.avatar img{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
}

.avatar-stack .avatar{
  box-shadow:0 4px 9px #2221;
  animation:avatarEnter .65s cubic-bezier(.2,.8,.25,1.25) both;
  animation-delay:var(--delay);
  transition:transform .25s;
}

.avatar-stack .avatar+.avatar{
  margin-left:-10px;
}

.avatar-stack .avatar:hover{
  z-index:4;
  transform:translateY(-5px);
}

.count-label{
  font-size:13px;
  font-weight:500;
  color:#717171;
}

.count-number{
  font-family:var(--heading);
  font-weight:800;
  font-size:30px;
  line-height:1.3;
  letter-spacing:-.055em;
  font-variant-numeric:tabular-nums;
}

.count-caption{
  display:flex;
  align-items:center;
  gap:7px;
  color:#777;
  font-size:12px;
  margin-top:3px;
}

.demo-label{
  padding:1px 6px;
  border-radius:6px;
  background:#f2f2f2;
  color:#777;
  font-size:10px;
}

.scroll-link{
  margin-top:48px;
  display:inline-flex;
  gap:10px;
  align-items:center;
  color:#707070!important;
  font-size:14px;
  font-weight:600;
}

.scroll-link i{
  animation:scrollArrow 2.4s infinite;
}

/* INTRO */

.intro{
  max-width:1050px;
  margin:auto;
  text-align:center;
  padding:120px 24px;
}

.eyebrow{
  display:flex;
  align-items:center;
  gap:10px;
  font-size:15px;
  font-weight:600;
  color:#757575;
  margin-bottom:18px;
}

.eyebrow i{
  color:var(--accent,#8952c8);
  font-size:17px;
}

.intro .eyebrow,
.growth .eyebrow{
  justify-content:center;
}

.linkitin h2{
  font-size:clamp(38px,5vw,65px);
  line-height:1.12;
  letter-spacing:-.063em;
  font-weight:800;
  color:#151515;
  text-wrap:balance;
}

.intro-text{
  max-width:750px;
  margin:25px auto 0!important;
  font-size:clamp(17px,2vw,21px);
  color:#646464;
  letter-spacing:-.02em;
  line-height:1.8;
}

.flow{
  position:relative;
  max-width:760px;
  width:100%;
  height:440px;
  margin:34px auto;
  isolation:isolate;
}

.flow-orbit{
  position:absolute;
  left:50%;
  top:50%;
  transform:translate(-50%,-50%);
  border:1px dashed #e5dfec;
  border-radius:50%;
  z-index:-1;
}

.orbit-one{
  width:74%;
  height:76%;
}

.orbit-two{
  width:48%;
  height:52%;
}

.flow-item{
  position:absolute;
  inset:0;
  display:grid;
  place-items:center;
  animation:mergeItem 8s ease-in-out infinite;
  animation-delay:var(--delay);
  pointer-events:none;
}

.flow-chip{
  display:flex;
  align-items:center;
  gap:8px;
  padding:11px 15px;
  font-size:13px;
  font-weight:600;
  white-space:nowrap;
  border:1px solid #ededed;
  border-radius:16px;
  background:#fff;
  box-shadow:0 6px 20px #2015300a;
}

.flow-chip i{
  font-size:19px;
}

.flow-center{
  position:absolute;
  top:50%;
  left:50%;
  transform:translate(-50%,-50%);
  display:grid;
  place-items:center;
}

.flow-person,
.flow-result{
  grid-area:1/1;
}

.flow-person{
  animation:flowPerson 8s ease-in-out infinite;
}

.flow-person .avatar{
  width:84px;
  height:84px;
  box-shadow:0 8px 30px #21163013;
  border:5px solid #fff;
}

.flow-result{
  display:flex;
  align-items:center;
  gap:10px;
  font-size:17px;
  padding:16px 24px;
  font-weight:700;
  border-radius:18px;
  white-space:nowrap;
  background:#171717;
  color:#fff;
  animation:flowResult 8s ease-in-out infinite;
}

.intro-words{
  display:flex;
  justify-content:center;
  flex-wrap:wrap;
  gap:9px;
  max-width:720px;
  margin:auto;
}

.intro-words span{
  font-size:14px;
  color:#5a5a5a;
  background:#f6f5f7;
  padding:8px 15px;
  border-radius:50px;
  transition:transform .25s,background .25s;
}

.intro-words span:hover{
  transform:translateY(-3px);
  background:#eee7f6;
}

.intro-ending{
  font-size:26px;
  font-weight:700;
  letter-spacing:-.045em;
  margin-top:32px!important;
}

/* FEATURE LAYOUT */

.features{
  max-width:1140px;
  padding:0 34px;
  margin:auto;
}

.feature{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:center;
  gap:clamp(45px,8vw,105px);
  padding:120px 0;
  border-top:1px solid var(--line);
}

.feature.reverse .feature-copy{
  order:2;
}

.feature-copy>p{
  font-size:clamp(17px,1.8vw,20px);
  line-height:1.75;
  color:#656565;
  letter-spacing:-.022em;
  margin-top:24px;
}

.feature-art{
  min-width:0;
  width:100%;
  max-width:490px;
  margin:auto;
}

.feature-art small{
  color:#777;
  font-size:13px;
}

/* SCROLL ANIMATION */

.reveal-ready{
  opacity:0;
  transform:translateY(35px);
  transition:
    opacity .8s ease,
    transform .9s cubic-bezier(.2,.75,.25,1);
}

.reveal-ready.visible{
  opacity:1;
  transform:none;
}

.feature-art.reveal-ready{
  transition-delay:.1s;
}

/* AI DEMO */

.bio-demo{
  max-width:440px;
  margin:auto;
}

.bio-prompt{
  display:flex;
  align-items:center;
  gap:12px;
  color:#666;
  font-size:15px;
  padding:17px 20px;
  background:#f6f5f7;
  border-radius:16px;
}

.bio-prompt i{
  color:#8760b0;
}

.bio-arrow{
  display:flex;
  justify-content:center;
  padding:18px;
  font-size:15px;
  color:#9160c7;
}

.bio-output{
  min-height:212px;
  padding:23px;
  border-left:3px solid #cbb1e9;
  background:linear-gradient(90deg,#f8f4fd,transparent);
}

.bio-heading{
  color:#8554b8;
  font-weight:700;
  font-size:14px;
  display:flex;
  align-items:center;
  gap:9px;
  margin-bottom:12px;
}

.bio-output p{
  font-size:17px;
  line-height:1.75;
  color:#444;
}

.cursor{
  display:inline-block;
  height:1em;
  width:2px;
  vertical-align:middle;
  background:#9464c9;
  animation:blink 1s steps(1) infinite;
}

.demo-dots{
  display:flex;
  justify-content:center;
  gap:6px;
  margin-top:17px;
}

.demo-dots button{
  width:26px;
  height:26px;
  display:grid;
  place-items:center;
  padding:0;
}

.demo-dots button:before{
  content:"";
  background:#ddd;
  height:7px;
  width:7px;
  border-radius:20px;
  transition:width .25s,background .25s;
}

.demo-dots button[aria-pressed=true]:before{
  background:#9061c5;
  width:20px;
}

/* ABOUT */

.about-example,
.badge-preview{
  display:flex;
  flex-direction:column;
  align-items:center;
  text-align:center;
}

.about-example>.avatar,
.badge-preview>.avatar{
  width:100px;
  height:100px;
  border:4px solid #fff;
  box-shadow:0 0 0 1px #eee,0 8px 20px #1212120b;
}

.about-example h3,
.badge-preview h3{
  font-size:31px;
  letter-spacing:-.055em;
  margin-top:13px;
}

.location{
  display:flex;
  align-items:center;
  gap:6px;
  color:#777;
  font-size:14px;
}

.about-example>p{
  margin:20px auto!important;
  color:#555;
  max-width:375px;
  line-height:1.7;
}

.about-details{
  display:flex;
  flex-wrap:wrap;
  justify-content:center;
  gap:8px;
}

.about-details span{
  font-size:13px;
  padding:7px 12px;
  background:#f7f7f7;
  border-radius:40px;
  color:#555;
}

.about-details i{
  margin-right:5px;
  color:#965f97;
}

.about-example>small{
  margin-top:18px;
}

/* BADGES */

.badge-demo{
  text-align:center;
}

.profile-badge{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:9px;
  padding:8px 17px;
  border-radius:12px;
  font-size:15px;
  font-weight:700;
  margin-top:10px;
  border:1px solid currentColor;
  animation:badgeEnter .45s cubic-bezier(.2,.8,.25,1.3) both;
}

.badge-options{
  display:flex;
  justify-content:center;
  flex-wrap:wrap;
  gap:8px;
  margin:33px auto 16px;
}

.badge-options button{
  display:flex;
  gap:7px;
  align-items:center;
  border:1px solid #e6e6e6;
  border-radius:12px;
  padding:10px 13px;
  font-size:13px;
  font-weight:600;
  transition:transform .2s,background .2s;
}

.badge-options button:hover{
  transform:translateY(-3px);
}

.badge-options button[aria-pressed=true]{
  border-color:#bba2db;
  background:#f8f3fc;
}

/* SOCIALS */

.social-grid{
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:24px 10px;
}

.social-item{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:8px;
}

.social-item>span{
  width:61px;
  height:61px;
  font-size:27px;
  display:grid;
  place-items:center;
  border-radius:19px;
  border:1px solid #e9e9e9;
  background:#fff;
  box-shadow:0 5px 16px #00000005;
  animation:socialLift 6s ease-in-out infinite;
  animation-delay:var(--delay);
}

.social-item small{
  font-size:12px;
  color:#666;
}

/* PROMOTIONS */

.promotion-list{
  display:flex;
  flex-direction:column;
  gap:12px;
}

.promotion-row{
  display:flex;
  align-items:center;
  gap:15px;
  padding:14px;
  border:1px solid #e8e8e8;
  border-radius:19px;
  box-shadow:0 4px 15px #19191905;
  transition:transform .25s;
}

.visible .promotion-row{
  animation:fadeUp .65s both;
  animation-delay:var(--delay);
}

.promotion-row:hover{
  transform:translateX(4px);
}

.promotion-icon{
  flex-shrink:0;
  width:49px;
  height:49px;
  border-radius:13px;
  display:grid;
  place-items:center;
  font-size:19px;
}

.promotion-row>div{
  flex:1;
  min-width:0;
  display:flex;
  flex-direction:column;
}

.promotion-row strong{
  font-size:15px;
  line-height:1.35;
}

.promotion-row>i{
  color:#aaa;
  font-size:13px;
  margin-right:5px;
}

/* SPOTIFY */

.spotify-demo{
  max-width:440px;
  margin:auto;
}

.spotify-brand{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  font-size:25px;
  font-weight:800;
  letter-spacing:-.055em;
  margin-bottom:25px;
}

.spotify-brand i{
  color:#159b4b;
  font-size:32px;
}

.song-row{
  display:flex;
  align-items:center;
  gap:16px;
  padding:17px;
  border:1px solid #e5e5e5;
  border-radius:21px;
  box-shadow:0 5px 20px #00000006;
}

.song-cover{
  display:grid;
  place-items:center;
  width:65px;
  height:65px;
  flex-shrink:0;
  border-radius:15px;
  background:#f4f4f4;
  color:#159b4b;
  font-size:32px;
}

.song-info{
  display:flex;
  flex-direction:column;
  flex:1;
  min-width:0;
  line-height:1.4;
}

.song-info small{
  font-size:10px;
  font-weight:700;
  letter-spacing:.08em;
}

.song-info strong{
  font-size:20px;
}

.song-info span{
  color:#777;
  font-size:14px;
}

.song-row>a{
  width:41px;
  height:41px;
  display:grid;
  place-items:center;
  border-radius:50%;
  background:#f5f5f5;
  font-size:14px;
}

.spotify-demo>p{
  margin-top:20px;
  text-align:center;
  color:#777;
  font-size:14px;
}

/* ADDRESS */

.address-demo{
  text-align:center;
}

.address-icon{
  display:grid;
  place-items:center;
  width:66px;
  height:66px;
  border-radius:22px;
  margin:0 auto 21px;
  color:#8551c4;
  background:#f1eafb;
  font-size:26px;
}

.address-text{
  font-family:var(--heading);
  font-size:clamp(23px,2.8vw,34px);
  letter-spacing:-.055em;
  color:#999;
  font-weight:600;
  overflow-wrap:anywhere;
}

.address-text strong{
  display:inline-block;
  color:#161616;
  max-width:100%;
  animation:addressEnter .55s ease both;
}

.address-demo p{
  margin-top:12px;
  font-size:15px;
  color:#777;
}

/* SHARE */

.share-address{
  display:flex;
  align-items:center;
  gap:13px;
  background:#f5f5f6;
  padding:13px 16px;
  border-radius:16px;
  font-size:15px;
}

.share-address>span{
  flex:1;
  overflow-wrap:anywhere;
}

.share-address>i{
  color:#8551c4;
}

.share-address button{
  padding:9px;
}

.share-actions{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:12px;
  margin:17px 0;
}

.share-actions button,
.share-actions a{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:9px;
  font-size:14px;
  font-weight:600;
  border:1px solid #e8e8e8;
  padding:20px 8px;
  border-radius:17px;
  transition:transform .25s,background .25s;
}

.share-actions i{
  font-size:26px;
}

.share-actions button:hover,
.share-actions a:hover{
  transform:translateY(-3px);
  background:#fafafa;
}

.share-status{
  font-size:13px;
  text-align:center;
  color:#777;
  overflow-wrap:anywhere;
}

/* ANALYTICS */

.analytics{
  padding:26px;
  border:1px solid #ebebeb;
  border-radius:24px;
}

.analytics-head,
.analytics-item>div:first-child{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:15px;
}

.analytics-head{
  margin-bottom:27px;
}

.analytics-head>strong{
  font-size:21px;
  letter-spacing:-.04em;
}

.analytics-item{
  margin-top:23px;
  font-size:15px;
}

.analytics-item span{
  color:#666;
}

.bar{
  background:#f2f2f2;
  height:8px;
  border-radius:20px;
  margin-top:8px;
  overflow:hidden;
}

.bar>span{
  display:block;
  height:100%;
  border-radius:20px;
  background:#b99adc;
  transform-origin:left;
}

.analytics-item:nth-child(3) .bar>span{
  background:#98b8e0;
}

.analytics-item:nth-child(4) .bar>span{
  background:#e0a5bd;
}

.analytics-item:nth-child(5) .bar>span{
  background:#d7b38e;
}

.visible .bar>span{
  animation:barGrow 1.2s ease both;
  animation-delay:var(--delay);
}

/* SEARCH */

.search-box{
  display:flex;
  gap:13px;
  align-items:center;
  padding:15px 21px;
  font-size:15px;
  color:#555;
  border:1px solid #e4e4e4;
  border-radius:60px;
  box-shadow:0 4px 12px #00000008;
}

.search-box i{
  color:#999;
}

.search-result{
  margin:25px 6px;
}

.search-site{
  display:flex;
  align-items:center;
  gap:11px;
}

.search-site>span{
  width:36px;
  height:36px;
  border-radius:50%;
  display:grid;
  place-items:center;
  background:#eee8f6;
  font-weight:800;
}

.search-site>div{
  display:flex;
  flex-direction:column;
  font-size:14px;
}

.search-result h3{
  margin:12px 0 5px;
  color:#315cad;
  font-size:21px;
  font-weight:600;
  letter-spacing:-.03em;
}

.search-result p{
  font-size:15px;
  color:#666;
  line-height:1.65;
}

/* PRIVACY */

.privacy-list{
  display:flex;
  flex-direction:column;
  gap:25px;
}

.privacy-list>div{
  display:flex;
  gap:17px;
  align-items:flex-start;
}

.privacy-list>div>span{
  width:48px;
  height:48px;
  display:grid;
  place-items:center;
  flex-shrink:0;
  color:#7952b1;
  background:#f3edf9;
  border-radius:15px;
  font-size:18px;
}

.privacy-list strong{
  font-size:17px;
}

.privacy-list p{
  color:#747474;
  font-size:15px;
  line-height:1.5;
  margin-top:3px;
}

/* GROWTH */

.growth{
  padding:150px 24px;
  text-align:center;
  background:#faf9fb;
}

.growth h2{
  font-size:clamp(43px,7vw,90px);
}

.growth p{
  margin:25px auto 38px;
  max-width:560px;
  color:#666;
  font-size:19px;
  line-height:1.7;
}

.growth-icons{
  display:flex;
  justify-content:center;
  flex-wrap:wrap;
  gap:13px;
}

.growth-icons span{
  display:grid;
  place-items:center;
  width:55px;
  height:55px;
  background:#fff;
  border:1px solid #eee;
  border-radius:17px;
  font-size:25px;
  animation:socialLift 5s ease-in-out infinite;
  animation-delay:var(--delay);
}

/* FINAL CTA */

.final-cta{
  padding:160px 24px;
  text-align:center;
  background:
    radial-gradient(ellipse at 20% 110%,#e7dcf4,transparent 65%),
    radial-gradient(ellipse at 85% 110%,#f8ded6,transparent 65%),
    #fff;
}

.final-cta h2{
  font-size:clamp(42px,6vw,76px);
}

.final-cta>.reveal>p{
  color:#666;
  margin:20px auto 35px;
  font-size:19px;
}

/* FOOTER */

.footer{
  max-width:1130px;
  padding:70px 28px 30px;
  margin:auto;
}

.footer-main{
  display:flex;
  justify-content:space-between;
  gap:50px;
}

.footer-logo{
  font-family:var(--heading);
  font-size:34px;
  font-weight:800;
  letter-spacing:-.075em;
}

.footer-main p{
  color:#777;
  font-size:15px;
  margin-top:6px;
}

.footer-links{
  display:flex;
  gap:65px;
}

.footer-links>div{
  display:flex;
  flex-direction:column;
  gap:10px;
}

.footer-links strong{
  font-size:15px;
  margin-bottom:5px;
}

.footer-links a{
  color:#747474;
  font-size:14px;
  transition:color .2s;
}

.footer-links a:hover,
.footer-bottom a:hover{
  color:#111;
}

.footer-links i{
  font-size:10px;
}

.footer-bottom{
  display:flex;
  justify-content:space-between;
  flex-wrap:wrap;
  gap:12px;
  margin-top:55px;
  padding-top:25px;
  border-top:1px solid #eee;
  font-size:13px;
  color:#777;
}

/* MOTION CONTROL */

.motion-toggle{
  position:fixed;
  z-index:20;
  right:18px;
  bottom:calc(18px + env(safe-area-inset-bottom));
  width:40px;
  height:40px;
  border-radius:50%;
  display:grid;
  place-items:center;
  border:1px solid #e4e4e4!important;
  background:#ffffffed!important;
  color:#777!important;
  font-size:13px!important;
  box-shadow:0 3px 12px #00000006;
}

.linkitin.paused *,
.linkitin.paused *:before,
.linkitin.paused *:after{
  animation-play-state:paused!important;
}

.linkitin.paused .reveal-ready{
  opacity:1;
  transform:none;
  transition:none;
}

.linkitin.paused .hero-description,
.linkitin.paused .claim-wrap,
.linkitin.paused .profile-count,
.linkitin.paused .avatar,
.linkitin.paused .promotion-row,
.linkitin.paused .profile-badge,
.linkitin.paused .address-text strong,
.linkitin.paused .bar>span{
  animation:none!important;
  opacity:1;
  transform:none;
}

.linkitin.paused .flow-item{
  animation:none!important;
  transform:translate(var(--x),var(--y));
}

.linkitin.paused .flow-person{
  display:none;
}

.linkitin.paused .flow-result{
  animation:none!important;
  opacity:1;
}

/* ANIMATIONS */

@keyframes skyDrift{
  from{transform:translate3d(-2%,0,0) scale(1)}
  to{transform:translate3d(4%,3%,0) scale(1.08)}
}

@keyframes letterWave{
  0%,55%,100%{transform:translateY(0) rotate(0)}
  63%{transform:translateY(-.055em) rotate(-1.2deg)}
  72%{transform:translateY(.012em) rotate(.4deg)}
  80%{transform:translateY(0) rotate(0)}
}

@keyframes fadeUp{
  from{opacity:0;transform:translateY(18px)}
  to{opacity:1;transform:translateY(0)}
}

@keyframes avatarEnter{
  from{opacity:0;transform:translateX(19px) scale(.7)}
  to{opacity:1;transform:translateX(0) scale(1)}
}

@keyframes buttonSweep{
  0%,70%{left:-55%}
  95%,100%{left:135%}
}

@keyframes arrowMove{
  0%,65%,100%{transform:translateX(0)}
  78%{transform:translateX(5px)}
  88%{transform:translateX(1px)}
}

@keyframes ripple{
  from{transform:scale(.2);opacity:1}
  to{transform:scale(25);opacity:0}
}

@keyframes scrollArrow{
  0%,100%{transform:translateY(0)}
  50%{transform:translateY(5px)}
}

@keyframes mergeItem{
  0%{
    opacity:0;
    transform:translate(var(--x),var(--y)) scale(.75);
  }
  10%,39%{
    opacity:1;
    transform:translate(var(--x),var(--y)) scale(1);
  }
  56%,100%{
    opacity:0;
    transform:translate(0,0) scale(.3);
  }
}

@keyframes flowPerson{
  0%,47%{opacity:1;transform:scale(1)}
  57%,92%{opacity:0;transform:scale(.55)}
  100%{opacity:1;transform:scale(1)}
}

@keyframes flowResult{
  0%,65%{opacity:0;transform:scale(.7)}
  73%{opacity:1;transform:scale(1.04)}
  78%,91%{opacity:1;transform:scale(1)}
  100%{opacity:0;transform:scale(.8)}
}

@keyframes blink{
  0%,49%{opacity:1}
  50%,100%{opacity:0}
}

@keyframes badgeEnter{
  from{opacity:0;transform:translateY(7px) scale(.85)}
  to{opacity:1;transform:translateY(0) scale(1)}
}

@keyframes socialLift{
  0%,60%,100%{transform:translateY(0)}
  73%{transform:translateY(-6px)}
  86%{transform:translateY(0)}
}

@keyframes addressEnter{
  from{opacity:0;transform:translateY(7px)}
  to{opacity:1;transform:translateY(0)}
}

@keyframes barGrow{
  from{transform:scaleX(0)}
  to{transform:scaleX(1)}
}

/* TABLET */

@media(max-width:900px){
  .features{
    max-width:680px;
    padding:0 28px;
  }

  .feature{
    grid-template-columns:1fr;
    gap:48px;
    padding:90px 0;
  }

  .feature.reverse .feature-copy{
    order:0;
  }

  .feature-copy{
    max-width:580px;
  }

  .feature-copy h2{
    max-width:530px;
  }

  .footer-main{
    flex-direction:column;
    gap:40px;
  }

  .footer-links{
    justify-content:space-between;
    gap:25px;
  }

  .hero h1{
    font-size:clamp(90px,15vw,135px);
  }
}

/* MOBILE */

@media(max-width:600px){
  .hero{
    justify-content:flex-start;
    padding:
      clamp(135px,22svh,230px)
      20px
      calc(28px + env(safe-area-inset-bottom));
  }

  .hero-content{
    margin:0 auto;
  }

  .hero h1{
    font-size:clamp(70px,17.8vw,100px);
    letter-spacing:-.085em;
  }

  .hero-description{
    font-size:17px;
    max-width:330px;
    line-height:1.6;
    margin:25px auto 29px!important;
    letter-spacing:-.025em;
    text-wrap:balance;
  }

  .claim-form{
    flex-direction:column;
    gap:11px;
  }

  .username-field{
    border-radius:17px;
    min-height:56px;
    padding:0 17px;
    font-size:16px;
  }

  .username-field input{
    height:54px;
  }

  .claim-button{
    width:100%;
    min-height:55px;
    border-radius:17px;
    font-size:16px!important;
    letter-spacing:-.02em;
  }

  .claim-note{
    font-size:13px;
    margin-top:17px!important;
    gap:7px;
  }

  .profile-count{
    margin-top:31px;
  }

  .avatar-stack .avatar{
    width:38px;
    height:38px;
  }

  .avatar-stack .avatar+.avatar{
    margin-left:-9px;
  }

  .count-number{
    font-size:29px;
  }

  .scroll-link{
    margin-top:auto;
    padding-top:48px;
    font-size:13px;
  }

  .intro{
    padding:105px 20px 85px;
  }

  .linkitin h2{
    font-size:clamp(35px,9.3vw,48px);
    line-height:1.12;
    letter-spacing:-.057em;
  }

  .intro-text{
    font-size:17px;
    line-height:1.75;
  }

  .flow{
    height:340px;
    margin:22px auto;
  }

  .flow-chip{
    padding:11px;
    width:50px;
    height:50px;
    justify-content:center;
    border-radius:16px;
  }

  .flow-chip i{
    font-size:23px;
  }

  .flow-chip span{
    display:none;
  }

  .flow-person .avatar{
    height:67px;
    width:67px;
    border-width:3px;
  }

  .flow-result{
    font-size:14px;
    padding:13px 16px;
    border-radius:15px;
  }

  .intro-words{
    gap:7px;
  }

  .intro-words span{
    font-size:12px;
    padding:7px 11px;
  }

  .intro-ending{
    font-size:23px;
  }

  .features{
    padding:0 21px;
  }

  .feature{
    padding:78px 0;
    gap:40px;
  }

  .eyebrow{
    font-size:15px;
    margin-bottom:17px;
  }

  .feature-copy>p{
    font-size:17px;
    line-height:1.7;
    margin-top:20px;
  }

  .bio-output{
    min-height:230px;
    padding:19px;
  }

  .bio-output p{
    font-size:16px;
  }

  .about-example>p{
    font-size:16px;
  }

  .about-details span{
    font-size:12px;
    padding:7px 10px;
  }

  .badge-options{
    gap:7px;
  }

  .badge-options button{
    padding:9px 11px;
    font-size:12px;
  }

  .social-grid{
    gap:22px 5px;
  }

  .social-item>span{
    height:53px;
    width:53px;
    border-radius:16px;
    font-size:24px;
  }

  .social-item small{
    font-size:11px;
  }

  .promotion-row{
    padding:12px;
    border-radius:17px;
    gap:12px;
  }

  .promotion-icon{
    width:45px;
    height:45px;
  }

  .promotion-row strong{
    font-size:14px;
  }

  .promotion-row small{
    font-size:12px;
  }

  .song-row{
    padding:14px;
    gap:13px;
  }

  .song-cover{
    width:55px;
    height:55px;
  }

  .address-text{
    font-size:clamp(22px,6.5vw,30px);
  }

  .analytics{
    padding:21px;
  }

  .growth{
    padding:100px 21px;
  }

  .growth h2{
    font-size:clamp(40px,10vw,54px);
  }

  .growth p{
    font-size:17px;
  }

  .growth-icons{
    gap:9px;
  }

  .growth-icons span{
    width:39px;
    height:39px;
    font-size:19px;
    border-radius:12px;
  }

  .final-cta{
    padding:110px 20px;
  }

  .final-cta>.reveal>p{
    font-size:17px;
    margin:17px auto 28px;
  }

  .footer{
    padding:52px 21px 75px;
  }

  .footer-links{
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:30px;
  }

  .footer-bottom{
    margin-top:38px;
    font-size:12px;
  }

  .motion-toggle{
    right:13px;
    bottom:calc(14px + env(safe-area-inset-bottom));
    width:37px;
    height:37px;
  }
}

/* SHORT MOBILE SCREENS */

@media(max-width:600px) and (max-height:740px){
  .hero{
    padding-top:clamp(80px,14svh,120px);
  }

  .hero-description{
    margin:20px auto 24px!important;
  }

  .profile-count{
    margin-top:25px;
  }

  .scroll-link{
    padding-top:32px;
  }
}

@media(max-width:360px){
  .hero{
    padding-inline:16px;
  }

  .hero h1{
    font-size:65px;
  }

  .hero-description{
    font-size:16px;
  }

  .claim-note{
    font-size:12px;
  }

  .features{
    padding-inline:17px;
  }

  .social-item>span{
    width:47px;
    height:47px;
  }

  .share-actions button,
  .share-actions a{
    font-size:13px;
  }
}

/* ACCESSIBILITY */

@media(prefers-reduced-motion:reduce){
  html{
    scroll-behavior:auto;
  }

  .linkitin *,
  .linkitin *:before,
  .linkitin *:after{
    animation:none!important;
    transition:none!important;
  }

  .reveal-ready{
    opacity:1;
    transform:none;
  }

  .flow-item{
    transform:translate(var(--x),var(--y));
  }

  .flow-person{
    display:none;
  }

  .flow-result{
    opacity:1;
  }

  .motion-toggle{
    display:none;
  }
}
`;
