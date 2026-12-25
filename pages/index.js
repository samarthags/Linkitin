import Head from "next/head";
import { useEffect, useRef, useState } from "react";

const SITE = "https://linkitin.site";

const DESC =
  "Create your personal Linkitin page. Share your socials, favourite music, skills, business and everything you love with one link.";

const PEOPLE = [
  ["S", "#eadfff", "#8053b7"],
  ["A", "#ffe2d5", "#b15d36"],
  ["R", "#deebff", "#4675ba"],
  ["K", "#ffdeeb", "#b84877"],
  ["M", "#fff0c9", "#a77b22"],
];

const SOCIALS = [
  ["instagram", "Instagram", "#d64979"],
  ["snapchat", "Snapchat", "#b58e00"],
  ["whatsapp", "WhatsApp", "#219d5b"],
  ["telegram", "Telegram", "#298fc6"],
  ["youtube", "YouTube", "#df3434"],
  ["spotify", "Spotify", "#199d50"],
  ["discord", "Discord", "#5865f2"],
  ["github", "GitHub", "#171717"],
  ["linkedin-in", "LinkedIn", "#1769aa"],
  ["x-twitter", "X", "#171717"],
  ["facebook", "Facebook", "#3577d2"],
  ["pinterest", "Pinterest", "#c62939"],
  ["threads", "Threads", "#171717"],
  ["tiktok", "TikTok", "#171717"],
];

const FLOW = [
  ["fas fa-user", "Samarth GS", "#8754ba"],
  ["fas fa-location-dot", "Sagara, India", "#bd6278"],
  ["fas fa-camera", "My photos", "#5277b9"],
  ["fab fa-instagram", "Instagram", "#d74979"],
  ["fab fa-snapchat", "Snapchat", "#b28d00"],
  ["fab fa-whatsapp", "WhatsApp", "#229e5a"],
  ["fab fa-telegram", "Telegram", "#278dc4"],
  ["fab fa-spotify", "Favourite song", "#199d50"],
  ["fas fa-cake-candles", "Birthday", "#bc537d"],
  ["fas fa-gamepad", "Gaming", "#6755b9"],
  ["fab fa-youtube", "Watch my video", "#dc3838"],
  ["fas fa-bag-shopping", "Shop now", "#aa6738"],
  ["fas fa-film", "Paid edits", "#8855b9"],
  ["fas fa-microphone-lines", "Concerts", "#5379bd"],
  ["fas fa-code", "My skills", "#4673b8"],
  ["fas fa-handshake", "Work with me", "#ad537d"],
];

const BADGES = [
  ["Developer", "code", "#8555b9", "#f1eafb"],
  ["Editor", "film", "#b64a7b", "#fcecf3"],
  ["Traveller", "plane", "#4273b8", "#edf4ff"],
  ["Creator", "video", "#b66338", "#fff0e6"],
  ["Gamer", "gamepad", "#6054ba", "#efedff"],
  ["Artist", "palette", "#ad5394", "#fcecf8"],
  ["Student", "graduation-cap", "#4b709c", "#eef4fb"],
  ["Photographer", "camera", "#895f38", "#f8efe5"],
];

const CREATORS = [
  ["bag-shopping", "Online store", "Shop my collection", "Shop now", "#ac6738"],
  ["film", "Video editor", "Make your videos stand out.", "Book an edit", "#8554b9"],
  ["video", "Content creator", "My latest video is live.", "Watch on YouTube", "#cf4848"],
  ["microphone-lines", "Musician", "See you at my next show.", "Book a concert", "#5078b8"],
  ["handshake", "Collaborations", "Let’s create together.", "Get in touch", "#af547e"],
];

const SEARCH = [
  "Google",
  "ChatGPT",
  "Gemini",
  "Perplexity",
  "Copilot",
  "Bing",
];

/* ========================================
   SERVER-SIDE MONGODB PROFILE COUNT
   ======================================== */

export async function getServerSideProps({ res }) {
  let profileCount = null;

  const uri = process.env.MONGODB_URI;
  const database = process.env.MONGODB_DB;
  const collection = process.env.MONGODB_COLLECTION;

  if (uri && database && collection) {
    try {
      const { MongoClient } = await import("mongodb");

      if (!globalThis.linkitinCountClient) {
        globalThis.linkitinCountClient = new MongoClient(uri, {
          maxPoolSize: 3,
          serverSelectionTimeoutMS: 3000,
        })
          .connect()
          .catch((error) => {
            delete globalThis.linkitinCountClient;
            throw error;
          });
      }

      const client = await globalThis.linkitinCountClient;

      profileCount = await client
        .db(database)
        .collection(collection)
        .countDocuments(
          { username: { $exists: true, $ne: "" } },
          { maxTimeMS: 3000 }
        );
    } catch {
      console.error("Linkitin profile count unavailable.");
    }
  }

  res.setHeader(
    "Cache-Control",
    "public, s-maxage=30, stale-while-revalidate=60"
  );

  return {
    props: { profileCount },
  };
}

/* ========================================
   HELPERS
   ======================================== */

function Icon({ name, brand = false }) {
  return (
    <i
      aria-hidden="true"
      className={`${brand ? "fab" : "fas"} fa-${name}`}
    />
  );
}

function useRotate(length, delay, paused) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      setIndex((old) => (old + 1) % length);
    }, delay);

    return () => clearInterval(timer);
  }, [length, delay, paused]);

  return [index, setIndex];
}

/* ========================================
   START ANIMATIONS ON SECTION ENTRY
   ======================================== */

function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setActive(entry.isIntersecting);
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -5% 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className} ${active ? "entered" : ""}`}
    >
      {typeof children === "function"
        ? children(active)
        : children}
    </div>
  );
}

/* ========================================
   PROFILE COUNT
   ======================================== */

function Avatars() {
  return (
    <div className="avatars" aria-hidden="true">
      {PEOPLE.map(([letter, background, color], i) => (
        <span
          key={letter}
          style={{
            background,
            color,
            "--delay": `${i * 0.13}s`,
          }}
        >
          {letter}
        </span>
      ))}
    </div>
  );
}

function ProfileCount({ total, paused }) {
  const [number, setNumber] = useState(total);

  useEffect(() => {
    if (total == null) return;

    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setNumber(total);
      return;
    }

    const start = performance.now();
    let frame;

    function tick(now) {
      const progress = Math.min((now - start) / 1600, 1);

      setNumber(
        Math.round(total * (1 - Math.pow(1 - progress, 4)))
      );

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [total, paused]);

  if (total == null) return null;

  return (
    <div className="profile-count">
      <Avatars />

      <div>
        <strong>{number?.toLocaleString("en-US")}</strong>
        <span> profiles created</span>
      </div>

      <small>And counting</small>
    </div>
  );
}

/* ========================================
   CLAIM USERNAME
   ======================================== */

function Claim({ name, setName, me }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const input = useRef(null);

  async function submit(e) {
    e.preventDefault();

    if (busy) return;

    setError("");

    if (!/^[a-z0-9_-]{3,24}$/.test(name)) {
      setError("Choose a username with 3–24 characters.");
      input.current?.focus();
      return;
    }

    setBusy(true);

    const controller = new AbortController();

    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(
        `/api/check-username?username=${encodeURIComponent(name)}`,
        {
          cache: "no-store",
          signal: controller.signal,
        }
      );

      if (!response.ok) throw new Error();

      const result = await response.json();

      if (typeof result.available !== "boolean") {
        throw new Error();
      }

      if (!result.available) {
        setError("That username is taken. Try another.");
        return;
      }

      window.location.assign(
        `/create?username=${encodeURIComponent(name)}`
      );
    } catch {
      setError("Couldn’t check your username. Please try again.");
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  }

  if (me) {
    return (
      <div className="claim-wrap">
        <div className="owner-actions">
          <a className="dark-button" href="/create">
            <Icon name="pen-to-square" />
            Manage my page
          </a>

          <a href={`/${encodeURIComponent(me)}`}>
            View page
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="claim-wrap">
      <form className="claim-form" onSubmit={submit}>
        <label className="username">
          <span>linkitin.site/</span>

          <input
            ref={input}
            aria-label="Choose your username"
            value={name}
            readOnly={busy}
            placeholder="yourname"
            maxLength={24}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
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
          className="claim-button"
          disabled={busy}
          aria-label={busy ? "Checking username" : "Claim my link"}
        >
          <i
            className={
              busy
                ? "fas fa-circle-notch fa-spin"
                : "fas fa-fingerprint"
            }
          />

          <span>{busy ? "Checking" : "Claim"}</span>
        </button>
      </form>

      <p className={`claim-note ${error ? "error" : ""}`} role="status">
        {error || (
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

/* ========================================
   EVERYTHING TO ONE LINK
   ======================================== */

function LinkFlow() {
  return (
    <div
      className="link-flow"
      role="img"
      aria-label="Social accounts, personal information, music and promotions appear one by one, merge into one personal link and become a flying paper plane."
    >
      <div className="flow-grid">
        {FLOW.map(([icon, text, color], i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;

          return (
            <div
              key={text}
              className="flow-item"
              style={{
                "--delay": `${i * 0.17}s`,
                "--dx": `${(1.5 - col) * 100}%`,
                "--dy": `${(1.5 - row) * 100}%`,
              }}
            >
              <i className={icon} style={{ color }} />

              <span>{text}</span>
            </div>
          );
        })}
      </div>

      <div className="flow-intro">
        <strong>Samarth GS</strong>

        <p>
          Hi, I’m Samarth from Sagara. I’m a full-stack
          developer who loves turning ideas into websites.
        </p>
      </div>

      <div className="flow-merge">
        <Icon name="link" />
      </div>

      <div className="flow-address">
        <Icon name="link" />
        linkitin.site/samarth
      </div>

      <div className="flow-plane">
        <Icon name="paper-plane" />
      </div>
    </div>
  );
}

/* ========================================
   FEATURE LAYOUT
   ======================================== */

function Feature({
  id,
  icon,
  brand = false,
  label,
  title,
  text,
  reverse = false,
  color = "#8657b9",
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

        <p>{text}</p>
      </Reveal>

      <Reveal className="feature-art">
        {(active) => active ? children : null}
      </Reveal>
    </section>
  );
}

/* ========================================
   BIO DEMO
   ======================================== */

function BioDemo({ paused }) {
  const result =
    "Hi, I’m Samarth from Sagara. I’m a full-stack developer who enjoys building websites, discovering new technology and creating useful experiences.";

  const [length, setLength] = useState(0);

  useEffect(() => {
    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setLength(result.length);
      return;
    }

    let timer;
    let index = 0;

    function type() {
      index++;
      setLength(index);

      if (index < result.length) {
        timer = setTimeout(type, 28);
      } else {
        timer = setTimeout(() => {
          index = 0;
          setLength(0);
          type();
        }, 3500);
      }
    }

    timer = setTimeout(type, 700);

    return () => clearTimeout(timer);
  }, [paused]);

  return (
    <div className="bio-demo">
      <div className="example-input">
        <Icon name="pen" />
        Samarth, Sagara, full-stack developer
      </div>

      <div className="example-title">
        <Icon name="wand-magic-sparkles" />
        AI bio example
      </div>

      <p>
        {result.slice(0, length)}
        <span className="cursor" />
      </p>
    </div>
  );
}

/* ========================================
   BADGES
   ======================================== */

function BadgeDemo({ paused }) {
  const [manual, setManual] = useState(false);

  const [index, setIndex] = useRotate(
    BADGES.length,
    2500,
    paused || manual
  );

  const [name, icon, color, background] = BADGES[index];

  return (
    <div className="badge-demo">
      <div className="badge-stage">
        <span className="badge-line" />

        <div
          className="main-badge"
          key={name}
          style={{ color, background }}
        >
          <Icon name={icon} />
          {name}
        </div>

        <span className="badge-line" />
      </div>

      <div className="badge-options">
        {BADGES.map(([label, symbol, tint], i) => (
          <button
            key={label}
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              setManual(true);
            }}
          >
            <i className={`fas fa-${symbol}`} style={{ color: tint }} />
            {label}
          </button>
        ))}
      </div>

      <small>Tap a badge to try it.</small>
    </div>
  );
}

/* ========================================
   SOCIALS
   ======================================== */

function SocialDemo() {
  return (
    <div className="social-marquee">
      {[SOCIALS.slice(0, 7), SOCIALS.slice(7)].map((row, i) => (
        <div
          key={i}
          className={`social-track ${i ? "backward" : ""}`}
        >
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="social-group"
              aria-hidden={copy === 1}
            >
              {row.map(([icon, label, color]) => (
                <div key={label}>
                  <i className={`fab fa-${icon}`} style={{ color }} />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ========================================
   CREATOR SHOWCASE
   ======================================== */

function CreatorDemo({ paused }) {
  const [manual, setManual] = useState(false);

  const [index, setIndex] = useRotate(
    CREATORS.length,
    3800,
    paused || manual
  );

  const [icon, category, title, action, color] = CREATORS[index];

  return (
    <div className="creator-demo" style={{ "--creator": color }}>
      <div className="creator-tabs">
        {CREATORS.map(([symbol, label], i) => (
          <button
            key={label}
            aria-label={label}
            aria-pressed={index === i}
            onClick={() => {
              setManual(true);
              setIndex(i);
            }}
          >
            <Icon name={symbol} />
          </button>
        ))}
      </div>

      <div className="creator-example" key={category}>
        <Icon name={icon} />

        <small>{category}</small>

        <h3>{title}</h3>

        <div>
          {action}
          <Icon name="arrow-up-right-from-square" />
        </div>
      </div>

      <div className="creator-progress">
        {CREATORS.map((item, i) => (
          <span
            key={item[1]}
            className={index === i ? "active" : ""}
          />
        ))}
      </div>

      <small>Example promotions</small>
    </div>
  );
}

/* ========================================
   SONG
   ======================================== */

function SongDemo() {
  return (
    <div className="song-demo">
      <i className="fab fa-spotify" />

      <div>
        <small>FAVOURITE SONG</small>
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
  );
}

/* ========================================
   ADDRESS
   ======================================== */

function AddressDemo({ paused, username }) {
  const names = ["samarth", "aisha", "rohan", "yourname"];

  const [index] = useRotate(
    names.length,
    2600,
    paused || Boolean(username)
  );

  const current = username || names[index];

  return (
    <div className="address-demo">
      <div>
        linkitin.site/
        <strong key={current}>{current}</strong>
      </div>

      <div className="address-line" />

      <p>Instagram bio · Business card · Résumé</p>
    </div>
  );
}

/* ========================================
   SHARE
   ======================================== */

function ShareDemo({ me }) {
  const url = me ? `${SITE}/${me}` : SITE;

  const [note, setNote] = useState("");

  async function copy(platform = "") {
    try {
      await navigator.clipboard.writeText(url);

      setNote(
        platform
          ? `Copied. Paste it into your ${platform}.`
          : "Link copied."
      );
    } catch {
      setNote(`Copy manually — ${url}`);
    }
  }

  async function share() {
    if (!navigator.share) {
      await copy();
      return;
    }

    try {
      await navigator.share({ title: "Linkitin", url });
    } catch (error) {
      if (error.name !== "AbortError") await copy();
    }
  }

  return (
    <div className="share-demo">
      <div className="share-url">
        <Icon name="link" />

        <span>{url.replace("https://", "")}</span>

        <button onClick={() => copy()} aria-label="Copy link">
          <Icon name="copy" />
        </button>
      </div>

      <div className="share-options">
        <button onClick={() => copy("Instagram bio")}>
          <i className="fab fa-instagram" style={{ color: "#d74979" }} />
          Instagram
        </button>

        <a href={`https://wa.me/?text=${encodeURIComponent(url)}`}>
          <i className="fab fa-whatsapp" style={{ color: "#219d5b" }} />
          WhatsApp
        </a>

        <a href={`https://t.me/share/url?url=${encodeURIComponent(url)}`}>
          <i className="fab fa-telegram" style={{ color: "#298fc6" }} />
          Telegram
        </a>

        <button onClick={() => copy("Snapchat profile")}>
          <i className="fab fa-snapchat" style={{ color: "#b58e00" }} />
          Snapchat
        </button>

        <button onClick={share}>
          <Icon name="share-nodes" />
          More
        </button>
      </div>

      <p role="status">
        {note || (me ? "Share your profile." : "Try sharing Linkitin.")}
      </p>
    </div>
  );
}

/* ========================================
   ANALYTICS
   ======================================== */

function AnalyticsDemo() {
  return (
    <div className="analytics-demo">
      <small>PROFILE VIEWS · DEMO</small>

      <strong>2,840</strong>

      <svg viewBox="0 0 360 125" aria-label="Example profile activity">
        <path
          d="M0 25 H360 M0 65 H360 M0 105 H360"
          fill="none"
          stroke="#ededed"
          strokeDasharray="4 5"
        />

        <path
          className="chart-path"
          d="M2 104 C24 102 34 70 55 77 S88 96 110 67 S146 47 166 52 S201 80 222 46 S255 15 274 32 S308 49 330 22 L357 10"
          fill="none"
          stroke="#8c69b7"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      <div className="analytics-numbers">
        {[
          ["Link clicks", "1,265"],
          ["Song plays", "486"],
          ["Shares", "219"],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function DiscoverDemo({ paused }) {
  const [index] = useRotate(SEARCH.length, 2500, paused);

  return (
    <div className="discover-demo">
      <strong key={SEARCH[index]}>{SEARCH[index]}</strong>

      <div className="example-input">
        <Icon name="magnifying-glass" />
        Samarth developer Sagara
      </div>

      <small>linkitin.site/samarth</small>

      <h3>Samarth — Full-stack developer</h3>

      <p>Explore Samarth’s projects, social profiles and skills.</p>

      <small>Example result · Placement isn’t guaranteed</small>
    </div>
  );
}

/* ========================================
   HOME
   ======================================== */

export default function Home({ profileCount }) {
  const [name, setName] = useState("");
  const [me, setMe] = useState("");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mws_v6") || "null");

      if (/^[a-z0-9_-]{3,24}$/i.test(saved?.username || "")) {
        setMe(saved.username);
      }

      const params = new URLSearchParams(window.location.search);

      const value = params.get("username");

      if (value) {
        setName(
          value.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24)
        );
      }
    } catch {}

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
    }
  }, []);

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Linkitin",
    url: SITE,
    description: DESC,
    operatingSystem: "Any",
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

  return (
    <>
      <Head>
        <title>Linkitin — Everything you are, in one link</title>

        <meta name="description" content={DESC} />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="theme-color" content="#f5eef6" />
        <meta name="robots" content="index,follow,max-image-preview:large" />

        <link rel="canonical" href={SITE} />
        <link rel="icon" href="/icon.png" />
        <link rel="manifest" href="/manifest.json" />

        <meta property="og:title" content="Linkitin" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={SITE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:image" content={`${SITE}/og-image.png`} />
        <meta name="twitter:card" content="summary_large_image" />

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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <div className={`lk ${paused ? "paused" : ""}`}>
        <main>
          <section className="hero" id="home">
            <div className="hero-bg" />

            <div className="hero-main">
              <h1 aria-label="Linkitin">
                {"Linkitin".split("").map((letter, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    style={{ "--delay": `${i * 0.1}s` }}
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

              <ProfileCount total={profileCount} paused={paused} />
            </div>

            <a className="scroll-link" href="#how">
              See how it works
              <Icon name="chevron-down" />
            </a>
          </section>

          <section className="intro" id="how">
            <Reveal>
              <div className="eyebrow">
                <Icon name="link" />
                Meet Linkitin
              </div>

              <h2>What is Linkitin?</h2>

              <p>
                Linkitin is your personal page on the internet.
                Introduce yourself, share your photos, hobbies,
                favourite music and social accounts. Promote your
                business, showcase your skills and connect with
                people through one memorable link.
              </p>
            </Reveal>

            <Reveal className="flow-holder">
              {(active) => active ? <LinkFlow /> : null}
            </Reveal>
          </section>

          <div className="features">
            <Feature
              id="ai"
              icon="wand-magic-sparkles"
              label="AI-assisted bio"
              title="A few words are enough."
              text="Start with a little about yourself. Turn your interests, hometown and what you do into a personal introduction."
            >
              <BioDemo paused={paused} />
            </Feature>

            <Feature
              id="badges"
              icon="certificate"
              label="Personal badges"
              title="Claim your badge."
              text="A developer, editor, traveller or creator. Choose a badge that represents who you are."
              reverse
            >
              <BadgeDemo paused={paused} />
            </Feature>

            <Feature
              id="socials"
              icon="at"
              label="Social connections"
              title="Find you everywhere."
              text="Bring your Instagram, Snapchat, WhatsApp, Telegram, YouTube and other favourite platforms together."
              color="#517bb9"
            >
              <SocialDemo />
            </Feature>

            <Feature
              id="creators"
              icon="bullhorn"
              label="Creators and businesses"
              title="Turn attention into opportunity."
              text="Sell your products, book paid edits, promote a concert or introduce your audience to your next big idea."
              color="#ae6b3c"
              reverse
            >
              <CreatorDemo paused={paused} />
            </Feature>

            <Feature
              id="music"
              icon="spotify"
              brand
              label="Favourite song"
              title="What’s on repeat?"
              text="Share the Spotify song that says a little more about you."
              color="#258954"
            >
              <SongDemo />
            </Feature>

            <Feature
              id="address"
              icon="link"
              label="Your personal address"
              title="Easy to say. Easy to remember."
              text="Choose a username that feels like you. Add it to your Instagram bio, business card or résumé."
              reverse
            >
              <AddressDemo username={me || name} paused={paused} />
            </Feature>

            <Feature
              id="share"
              icon="share-nodes"
              label="Share anywhere"
              title="One link. Any conversation."
              text="Send your page through chats, copy it into your social bios or share it through your favourite apps."
              color="#507bb9"
            >
              <ShareDemo me={me} />
            </Feature>

            <Feature
              id="analytics"
              icon="chart-line"
              label="Your analytics"
              title="See what connects."
              text="Understand your profile views, link clicks, song plays and shares."
              reverse
            >
              <AnalyticsDemo />
            </Feature>

            <Feature
              id="discover"
              icon="magnifying-glass"
              label="Search and discovery"
              title="Help people find you."
              text="A clear public profile can help search engines understand who you are. Eligible pages may appear in Google or web-backed answers from ChatGPT, Gemini and other services."
              color="#507bb9"
            >
              <DiscoverDemo paused={paused} />
            </Feature>

            <Feature
              id="privacy"
              icon="shield-halved"
              label="Privacy and access"
              title="Share on your terms."
              text="Choose what you publish. Your editing access depends on your original browser, so avoid clearing its stored data."
              reverse
            >
              <div className="privacy-demo">
                {[
                  ["lock", "Personal editing access"],
                  ["eye", "Choose what you publish"],
                  ["chart-simple", "Owner analytics"],
                  ["rectangle-ad", "Ad-free profiles"],
                  ["user-check", "No sign-up form"],
                ].map(([icon, label]) => (
                  <div key={label}>
                    <Icon name={icon} />
                    <span>{label}</span>
                    <Icon name="check" />
                  </div>
                ))}
              </div>
            </Feature>
          </div>

          <section className="growth">
            <Reveal>
              <h2>Grow yourself.<br />Grow together.</h2>

              <p>
                Meet a collaborator, discover a creator or find
                your next customer.
              </p>

              <Avatars />
            </Reveal>
          </section>

          <section className="ending">
            <Reveal>
              <h2>Your link. Your world.</h2>

              <p>Make a little corner of the internet yours.</p>

              <Claim name={name} setName={setName} me={me} />
            </Reveal>
          </section>
        </main>

        <footer className="footer">
          <div className="footer-main">
            <div className="footer-brand">
              <a href="#home">Linkitin</a>
              <p>Everything you are, in one link.</p>
            </div>

            <div className="footer-links">
              <div>
                <strong>Explore</strong>
                <a href="#how">How it works</a>
                <a href="#badges">Badges</a>
                <a href="#socials">Socials</a>
                <a href="#music">Music</a>
              </div>

              <div>
                <strong>Features</strong>
                <a href="#ai">AI bio</a>
                <a href="#creators">Creators</a>
                <a href="#analytics">Analytics</a>
                <a href="#discover">Discovery</a>
              </div>

              <div>
                <strong>Linkitin</strong>
                <a href="#privacy">Privacy</a>
                <a href="#share">Share</a>
                <a href="https://samarthags.in">Developer</a>
                <a href={me ? "/create" : "#home"}>
                  {me ? "Manage page" : "Create page"}
                </a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Linkitin</span>

            <a href="https://samarthags.in">
              <Icon name="bug" /> Report a bug
            </a>

            <a href="https://samarthags.in">Samartha GS</a>
          </div>
        </footer>

        <button
          className="motion-toggle"
          aria-label={paused ? "Play animations" : "Pause animations"}
          onClick={() => setPaused((old) => !old)}
        >
          <Icon name={paused ? "play" : "pause"} />
        </button>
      </div>
    </>
  );
}

/* ========================================
   STYLES
   ======================================== */

const CSS = `
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:20px}
body{margin:0;background:#fff;color:#151515;-webkit-font-smoothing:antialiased}
.lk{font:400 17px/1.6 'DM Sans',sans-serif;overflow:clip;--heading:'Plus Jakarta Sans',sans-serif}
.lk h1,.lk h2,.lk h3,.lk p{margin:0}
.lk h1,.lk h2,.lk h3{font-family:var(--heading)}
.lk a{text-decoration:none;color:inherit}
.lk button,.lk input{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.lk button{background:none;border:0;padding:0;cursor:pointer}
.lk button:disabled{opacity:.6;cursor:wait}
.lk :focus-visible{outline:3px solid #aa8cca;outline-offset:4px}
.lk ::selection{background:#eadff7}
.lk small{font-size:13px;color:#888}

.hero{position:relative;isolation:isolate;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 22px}
.hero-bg{position:absolute;inset:0;z-index:-1;overflow:hidden;background:linear-gradient(180deg,#f6eff7,#fff 82%)}
.hero-bg:before{content:"";position:absolute;inset:-14%;background:radial-gradient(ellipse at 76% 14%,#f5d3c5,transparent 43%),radial-gradient(ellipse at 20% 15%,#e0d1ef,transparent 45%),radial-gradient(ellipse at 78% 38%,#f8e3ec,transparent 43%);mask-image:linear-gradient(#000 20%,transparent 75%);-webkit-mask-image:linear-gradient(#000 20%,transparent 75%);animation:sky 17s ease-in-out infinite alternate}
.hero-main{width:100%;max-width:750px;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:100px 0 48px}
.hero h1{font-size:clamp(80px,11vw,150px);font-weight:800;line-height:1.13;letter-spacing:-.089em;padding-right:.075em;color:#111}
.hero h1 span{display:inline-block;animation:wave 5.6s ease-in-out infinite;animation-delay:var(--delay)}
.hero-description{max-width:470px;margin:26px auto 30px!important;font-size:clamp(18px,2vw,22px);color:#555;letter-spacing:-.03em;line-height:1.55;text-wrap:balance}
.scroll-link{display:flex;align-items:center;gap:9px;color:#777!important;font-size:13px;font-weight:600;padding:12px 0 36px}
.scroll-link i{font-size:11px;animation:bounce 2.5s infinite}

.claim-wrap{width:100%;max-width:510px;margin-inline:auto}
.claim-form{width:100%;display:flex;gap:8px}
.username{flex:1;min-width:0;display:flex;align-items:center;padding:0 16px;background:#fff;border:1px solid #ddd;border-radius:15px;color:#777;font-size:16px;letter-spacing:-.025em;transition:.25s}
.username>span{white-space:nowrap}
.username input{width:100%;min-width:0;flex:1;height:52px;border:0;background:none;outline:0!important;padding:0;font-size:16px;font-weight:600;color:#151515}
.username input::placeholder{color:#aaa;font-weight:400}
.username:focus-within{border-color:#bca9d1;box-shadow:0 0 0 4px #f3edf8}
.claim-button,.dark-button{display:flex;align-items:center;justify-content:center;gap:9px;background:#151515!important;color:#fff!important;border-radius:15px;padding:0 21px!important;font-size:15px!important;font-weight:700!important;min-height:54px;white-space:nowrap;transition:transform .25s,background .25s}
.claim-button:hover,.dark-button:hover{transform:translateY(-2px);background:#292929!important}
.claim-button:active{transform:scale(.94)}
.claim-button .fa-fingerprint{font-size:20px;animation:fingerprint 4s infinite}
.claim-note{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:7px;color:#717171;font-size:13px;margin-top:13px!important}
.claim-note i{color:#9766bd;font-size:11px}
.claim-note.error{color:#b43848}
.owner-actions{display:flex;align-items:center;justify-content:center;gap:20px;font-size:14px}

.profile-count{display:flex;flex-direction:column;align-items:center;margin-top:34px;animation:fadeUp .8s .3s both}
.avatars{display:flex;justify-content:center}
.avatars span{width:30px;height:30px;border:2px solid #fff;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:800;box-shadow:0 3px 8px #00000008;animation:avatar .65s backwards;animation-delay:var(--delay)}
.avatars span+span{margin-left:-7px}
.profile-count>div:nth-child(2){margin-top:7px;font-size:12px;color:#666}
.profile-count strong{font-size:17px;font-weight:800;letter-spacing:-.04em;color:#151515;font-variant-numeric:tabular-nums}
.profile-count small{font-size:10px}

.lk h2{font-size:clamp(38px,5vw,64px);line-height:1.13;letter-spacing:-.062em;font-weight:800;text-wrap:balance}
.eyebrow{display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600;color:#777;margin-bottom:17px}
.eyebrow i{color:var(--accent,#8959b9)}

.intro{max-width:1000px;margin:auto;text-align:center;padding:105px 22px 75px}
.intro .eyebrow{justify-content:center}
.intro>.reveal>p{max-width:730px;margin:23px auto 0;font-size:clamp(17px,2vw,21px);color:#666;line-height:1.75;letter-spacing:-.025em}
.flow-holder{min-height:500px;margin-top:35px}
.link-flow{position:relative;height:500px;max-width:650px;margin:auto;overflow:hidden}
.flow-grid{position:absolute;inset:0 0 110px;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr)}
.flow-item{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:7px;font-size:13px;color:#555;font-weight:500;animation:collect 12s cubic-bezier(.45,0,.25,1) infinite both;animation-delay:var(--delay)}
.flow-item i{font-size:29px}
.flow-intro{position:absolute;bottom:10px;left:10%;width:80%;animation:textCollect 12s ease infinite both}
.flow-intro strong{font-size:21px;letter-spacing:-.045em}
.flow-intro p{font-size:15px;color:#666;line-height:1.6;margin-top:5px}
.flow-merge,.flow-address,.flow-plane{position:absolute;left:50%;top:39%;display:flex;align-items:center;justify-content:center}
.flow-merge{width:56px;height:56px;border-radius:50%;background:#151515;color:white;font-size:23px;animation:merge 12s ease infinite both}
.flow-address{white-space:nowrap;background:#151515;color:#fff;border-radius:16px;padding:15px 23px;gap:10px;font-size:17px;font-weight:600;animation:addressShow 12s ease infinite both}
.flow-plane{font-size:40px;color:#8358b2;animation:plane 12s ease infinite both}

.features{max-width:1120px;margin:auto;padding:0 32px}
.feature{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:clamp(45px,8vw,100px);padding:105px 0;border-top:1px solid #eee}
.feature.reverse .feature-copy{order:2}
.feature-copy>p{font-size:clamp(17px,1.7vw,20px);line-height:1.72;letter-spacing:-.022em;color:#666;margin-top:22px}
.feature-art{width:100%;max-width:470px;min-width:0;min-height:290px;display:flex;align-items:center;justify-content:center;margin:auto}
.feature-art>div{width:100%}
.reveal.entered{animation:fadeUp .75s cubic-bezier(.2,.7,.3,1) both}

.example-input{display:flex;align-items:center;gap:12px;padding:15px 0;border-bottom:1px solid #e8e8e8;font-size:16px;color:#555}
.example-input i{color:#9162bb}
.example-title{display:flex;align-items:center;gap:9px;margin:24px 0 12px;font-size:14px;font-weight:600;color:#8656b5}
.bio-demo>p{min-height:175px;font-size:19px;line-height:1.7;color:#444;letter-spacing:-.025em}
.cursor{display:inline-block;width:2px;height:1em;background:#9566bc;animation:blink 1s steps(1) infinite}

.badge-demo{text-align:center}
.badge-stage{display:flex;align-items:center;justify-content:center;gap:16px;min-height:110px}
.main-badge{display:inline-flex;align-items:center;gap:12px;border:1.5px solid currentColor;border-radius:50px;padding:14px 23px;font-size:22px;font-weight:700;animation:badge .5s ease both}
.badge-line{height:1px;width:30px;background:#e6deed}
.badge-options{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 18px;margin:20px 0}
.badge-options button{display:flex;align-items:center;gap:7px;font-size:14px;color:#777;padding:6px 0;border-bottom:1px solid transparent}
.badge-options button[aria-pressed=true]{color:#151515;border-color:#bda5d6;font-weight:700}

.social-marquee{overflow:hidden;padding:25px 0;display:flex;flex-direction:column;gap:44px;mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}
.social-track{display:flex;width:max-content;animation:marquee 28s linear infinite}
.social-track.backward{animation-direction:reverse}
.social-group{display:flex;flex-shrink:0}
.social-group>div{width:100px;display:flex;flex-direction:column;align-items:center;gap:10px;font-size:13px;color:#777}
.social-group i{font-size:35px}
.social-marquee:hover .social-track{animation-play-state:paused}

.creator-demo{text-align:center}
.creator-tabs{display:flex;justify-content:center;gap:20px;margin-bottom:25px}
.creator-tabs button{width:43px;height:43px;font-size:20px;color:#aaa;border-bottom:2px solid transparent;transition:.25s}
.creator-tabs button[aria-pressed=true]{border-color:var(--creator);color:var(--creator);transform:translateY(-4px)}
.creator-example{min-height:225px;display:flex;flex-direction:column;align-items:center;justify-content:center;animation:fadeUp .55s both}
.creator-example>i{font-size:32px;color:var(--creator);margin-bottom:15px}
.creator-example small{color:var(--creator);font-weight:600}
.creator-example h3{font-size:clamp(28px,3vw,38px);max-width:370px;line-height:1.18;letter-spacing:-.055em;margin:11px 0 20px}
.creator-example>div{display:flex;align-items:center;gap:10px;color:var(--creator);font-size:15px;font-weight:700}
.creator-progress{display:flex;justify-content:center;gap:6px;margin:20px 0 12px}
.creator-progress span{width:17px;height:3px;border-radius:10px;background:#e9e9e9;transition:.3s}
.creator-progress .active{width:35px;background:var(--creator)}

.song-demo{display:flex;align-items:center;gap:18px;border-block:1px solid #e8e8e8;padding:23px 4px}
.song-demo>i{font-size:45px;color:#199d50}
.song-demo>div{flex:1;display:flex;flex-direction:column}
.song-demo small{font-size:10px;letter-spacing:.09em;font-weight:700}
.song-demo strong{font-size:23px;letter-spacing:-.04em}
.song-demo span{font-size:15px;color:#777}
.song-demo a{padding:10px;color:#888}

.address-demo{text-align:center}
.address-demo>div:first-child{font-family:var(--heading);font-size:clamp(22px,2.7vw,34px);letter-spacing:-.055em;color:#999;overflow-wrap:anywhere}
.address-demo strong{display:inline-block;max-width:100%;color:#151515;animation:fadeUp .5s both}
.address-line{height:2px;width:80%;margin:15px auto 25px;background:#eaeaea}
.address-line:after{display:block;content:"";height:100%;background:#af91c8;transform-origin:left;animation:underline 2.6s infinite}
.address-demo p{font-size:13px;color:#777}

.share-url{display:flex;align-items:center;gap:13px;padding:14px 0;border-bottom:1px solid #e8e8e8}
.share-url>span{flex:1;overflow-wrap:anywhere}
.share-url>i{color:#8959b9}
.share-url button{padding:10px}
.share-options{display:flex;justify-content:space-between;gap:6px;margin-top:28px}
.share-options button,.share-options a{flex:1;display:flex;flex-direction:column;align-items:center;gap:10px;font-size:12px;color:#777}
.share-options i{font-size:28px}
.share-demo>p{text-align:center;color:#888;font-size:13px;margin-top:23px;overflow-wrap:anywhere}

.analytics-demo>strong{display:block;font-family:var(--heading);font-size:35px;letter-spacing:-.06em}
.analytics-demo svg{width:100%;display:block;margin:18px 0}
.chart-path{stroke-dasharray:600;stroke-dashoffset:600;animation:chartDraw 2.3s ease forwards}
.analytics-numbers{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #eee;padding-top:18px}
.analytics-numbers>div{display:flex;flex-direction:column}
.analytics-numbers span{font-size:13px;color:#777}
.analytics-numbers b{font-size:22px}

.discover-demo>strong{display:block;text-align:center;font-family:var(--heading);font-size:35px;letter-spacing:-.06em;animation:fadeUp .5s both}
.discover-demo .example-input{margin-bottom:20px}
.discover-demo h3{font-size:20px;letter-spacing:-.035em;color:#3e64a3;margin:5px 0}
.discover-demo p{font-size:15px;color:#666;margin-bottom:15px}

.privacy-demo>div{display:flex;align-items:center;gap:15px;padding:18px 0;border-bottom:1px solid #ededed}
.privacy-demo>div:first-child{border-top:1px solid #ededed}
.privacy-demo span{flex:1;font-size:16px}
.privacy-demo i{color:#895eb6;width:22px;text-align:center}
.privacy-demo i:last-child{font-size:12px}

.growth,.ending{max-width:1055px;margin:auto;text-align:center;border-top:1px solid #ededed;padding:100px 24px}
.growth p,.ending>.reveal>p{font-size:19px;line-height:1.65;color:#666;max-width:550px;margin:22px auto 28px}
.growth .avatars span{width:40px;height:40px;font-size:14px}
.ending{padding-bottom:75px}

.footer{max-width:1105px;margin:auto;padding:0 25px 30px}
.footer-main{display:flex;justify-content:space-between;align-items:flex-start;gap:35px;border-block:1px solid #e8e8e8;padding:30px 0}
.footer-brand>a{font-family:var(--heading);font-size:31px;font-weight:800;letter-spacing:-.08em}
.footer-brand p{font-size:14px;color:#777}
.footer-links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:42px}
.footer-links>div{display:flex;flex-direction:column;gap:7px}
.footer-links strong{font-size:14px;margin-bottom:3px}
.footer-links a{font-size:13px;color:#777}
.footer-bottom{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;color:#888;padding-top:18px}
.footer-bottom i{margin-right:4px}
.footer a:hover{color:#111}

.motion-toggle{position:fixed;z-index:10;right:15px;bottom:calc(15px + env(safe-area-inset-bottom));width:35px;height:35px;border-radius:50%;background:#fffffff2!important;border:1px solid #e7e7e7!important;font-size:11px!important;color:#888!important}
.paused *,.paused *:before,.paused *:after{animation-play-state:paused!important}
.paused .reveal,.paused .profile-count,.paused .avatars span,.paused .main-badge,.paused .creator-example,.paused .address-demo strong,.paused .discover-demo>strong{animation:none!important;opacity:1;transform:none}
.paused .flow-item,.paused .flow-intro{animation:none!important;opacity:1;transform:none}
.paused .flow-plane,.paused .flow-merge,.paused .flow-address{display:none}
.paused .chart-path{animation:none;stroke-dashoffset:0}

@keyframes sky{to{transform:translate3d(3%,2%,0) scale(1.07)}}
@keyframes wave{0%,55%,100%{transform:translateY(0)}65%{transform:translateY(-.055em)}75%{transform:translateY(.012em)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes avatar{from{opacity:0;transform:translateX(18px) scale(.7)}to{opacity:1;transform:none}}
@keyframes bounce{50%{transform:translateY(5px)}}
@keyframes fingerprint{0%,60%,100%{transform:scale(1)}72%{transform:scale(1.15)}84%{transform:scale(.95)}}
@keyframes collect{
  0%{opacity:0;transform:translateY(20px) scale(.55)}
  5%,35%{opacity:1;transform:translateY(0) scale(1)}
  48%{opacity:1;transform:translate(var(--dx),var(--dy)) scale(.2)}
  50%,100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(0)}
}
@keyframes textCollect{
  0%,18%{opacity:0;transform:translateY(20px)}
  25%,45%{opacity:1;transform:none}
  62%,100%{opacity:0;transform:translateY(-220px) scale(.1)}
}
@keyframes merge{
  0%,68%{opacity:0;transform:translate(-50%,-50%) scale(.2)}
  73%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}
  77%{opacity:1;transform:translate(-50%,-50%) scale(1)}
  80%,100%{opacity:0;transform:translate(-50%,-50%) scale(.7)}
}
@keyframes addressShow{
  0%,76%{opacity:0;transform:translate(-50%,-50%) scale(.6)}
  81%,90%{opacity:1;transform:translate(-50%,-50%) scale(1)}
  94%,100%{opacity:0;transform:translate(-50%,-50%) scale(.7)}
}
@keyframes plane{
  0%,90%{opacity:0;transform:translate(-50%,-50%) scale(.4)}
  94%{opacity:1;transform:translate(-50%,-50%) scale(1)}
  97%{opacity:1;transform:translate(65px,-85px) rotate(-8deg)}
  100%{opacity:0;transform:translate(155px,-180px) scale(.6)}
}
@keyframes badge{from{opacity:0;transform:scale(.8) rotate(-4deg)}to{opacity:1;transform:none}}
@keyframes blink{50%{opacity:0}}
@keyframes marquee{to{transform:translateX(-50%)}}
@keyframes chartDraw{to{stroke-dashoffset:0}}
@keyframes underline{0%{transform:scaleX(0)}65%{transform:scaleX(1)}100%{opacity:0}}

@media(max-width:900px){
  .features{max-width:670px;padding:0 25px}
  .feature{grid-template-columns:1fr;gap:35px;padding:78px 0}
  .feature.reverse .feature-copy{order:0}
  .footer-main{flex-direction:column;gap:23px}
  .footer-links{width:100%;gap:18px}
}

@media(max-width:600px){
  .hero{padding:0 21px}
  .hero-main{padding:clamp(100px,16svh,160px) 0 40px}
  .hero h1{font-size:clamp(68px,17.8vw,96px)}
  .hero-description{font-size:17px;max-width:305px;margin:24px auto 26px!important}
  .claim-wrap{max-width:355px}
  .username{padding:0 12px;border-radius:14px;font-size:15px}
  .username input{height:48px;font-size:16px}
  .claim-button{min-height:50px;padding:0 14px!important;font-size:14px!important;border-radius:14px;gap:7px}
  .claim-button .fa-fingerprint{font-size:17px}
  .claim-note{font-size:12px;margin-top:12px!important}
  .profile-count{margin-top:32px}
  .avatars span{width:28px;height:28px;font-size:10px}
  .profile-count strong{font-size:16px}
  .scroll-link{padding-bottom:calc(25px + env(safe-area-inset-bottom))}
  .intro{padding:85px 20px 65px}
  .intro>.reveal>p{font-size:17px}
  .lk h2{font-size:clamp(35px,9vw,46px)}
  .flow-holder{min-height:440px;margin-top:26px}
  .link-flow{height:440px}
  .flow-grid{inset:0 0 115px}
  .flow-item{gap:5px;font-size:10px;text-align:center}
  .flow-item i{font-size:23px}
  .flow-intro{width:95%;left:2.5%}
  .flow-intro p{font-size:14px}
  .flow-address{font-size:15px;padding:14px 18px}
  .features{padding:0 21px}
  .feature{padding:70px 0;gap:32px}
  .feature-copy>p{font-size:17px;margin-top:18px}
  .feature-art{min-height:240px}
  .eyebrow{font-size:14px}
  .bio-demo>p{font-size:17px}
  .main-badge{font-size:20px;padding:13px 20px}
  .badge-options{gap:7px 15px}
  .badge-options button{font-size:13px}
  .social-group>div{width:87px}
  .social-group i{font-size:31px}
  .creator-tabs{gap:14px}
  .creator-tabs button{width:39px}
  .creator-example{min-height:205px}
  .share-options button,.share-options a{font-size:10px}
  .share-options i{font-size:25px}
  .analytics-numbers span{font-size:12px}
  .growth{padding:80px 21px}
  .ending{padding:75px 21px 55px}
  .growth p,.ending>.reveal>p{font-size:17px;margin:20px auto 25px}
  .footer{padding:0 20px 58px}
  .footer-main{padding:22px 0;gap:19px}
  .footer-brand>a{font-size:28px}
  .footer-brand p{font-size:13px}
  .footer-links{gap:12px}
  .footer-links strong{font-size:13px}
  .footer-links a{font-size:12px}
  .footer-bottom{font-size:11px;gap:8px}
}

@media(max-width:360px){
  .hero{padding-inline:16px}
  .hero h1{font-size:65px}
  .claim-button{padding:0 11px!important}
  .claim-button .fa-fingerprint{display:none}
  .username{padding:0 10px}
  .flow-item{font-size:9px}
  .footer-links a{font-size:11px}
}

@media(prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .lk *,.lk *:before,.lk *:after{animation:none!important;transition:none!important}
  .flow-plane,.flow-merge,.flow-address,.motion-toggle{display:none}
  .chart-path{stroke-dashoffset:0}
  .social-track{width:100%}
  .social-group{width:100%;flex-wrap:wrap;gap:20px 0}
  .social-group>div{width:25%}
  .social-group[aria-hidden=true]{display:none}
  .social-marquee{mask-image:none;-webkit-mask-image:none}
}
`;
