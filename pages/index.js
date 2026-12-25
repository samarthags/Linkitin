import Head from "next/head";
import { useEffect, useRef, useState } from "react";

/* =========================================
   LINKITIN
   ========================================= */

const SITE = "https://linkitin.site";

const DEMO_COUNT = 10032;

const DESC =
  "Create your free Linkitin page. Share your social accounts, favourite music, skills, business and everything you love through one personal link.";

const PEOPLE = [
  ["S", "#ebdfff", "#8050bd"],
  ["A", "#ffe1d2", "#af5c34"],
  ["R", "#deebff", "#4270b8"],
  ["K", "#ffdfeb", "#ba4777"],
  ["M", "#fff0c9", "#a27820"],
];

const SOCIALS = [
  ["instagram", "Instagram", "#d74979"],
  ["snapchat", "Snapchat", "#b99200"],
  ["whatsapp", "WhatsApp", "#219e58"],
  ["telegram", "Telegram", "#278dc4"],
  ["youtube", "YouTube", "#df3434"],
  ["spotify", "Spotify", "#199d50"],
  ["discord", "Discord", "#5865f2"],
  ["github", "GitHub", "#171717"],
  ["linkedin-in", "LinkedIn", "#1769aa"],
  ["x-twitter", "X", "#151515"],
  ["facebook", "Facebook", "#3577d2"],
  ["pinterest", "Pinterest", "#c62939"],
  ["threads", "Threads", "#171717"],
  ["tiktok", "TikTok", "#171717"],
];

const FLOW = [
  ["fab fa-instagram", "Instagram", "#d74979", 15, 13],
  ["fab fa-snapchat", "Snapchat", "#b99200", 50, 6],
  ["fab fa-whatsapp", "WhatsApp", "#219e58", 85, 13],

  ["fas fa-camera", "My photos", "#8b58bd", 12, 31],
  ["fab fa-spotify", "My song", "#199d50", 88, 31],

  ["fas fa-cake-candles", "Birthday", "#bc537d", 12, 49],
  ["fas fa-gamepad", "Gaming", "#6557bd", 88, 49],

  ["fab fa-youtube", "Watch me", "#dc3737", 12, 67],
  ["fas fa-bag-shopping", "Shop now", "#a36b39", 88, 67],

  ["fab fa-telegram", "Telegram", "#278dc4", 15, 85],
  ["fas fa-code", "My skills", "#4b73bb", 50, 92],
  ["fas fa-handshake", "Work with me", "#ad537d", 85, 85],
];

const BADGES = [
  ["Developer", "code", "#8052b9", "#f1eafb"],
  ["Editor", "film", "#b94d7d", "#fcecf4"],
  ["Traveller", "plane", "#4173b8", "#edf4ff"],
  ["Creator", "video", "#af6036", "#fff0e6"],
  ["Gamer", "gamepad", "#6252ba", "#efedff"],
  ["Artist", "palette", "#ad5394", "#fcecf8"],
  ["Student", "graduation-cap", "#4c709c", "#eef4fb"],
  ["Photographer", "camera", "#8a633d", "#f8efe5"],
];

const BIOS = [
  [
    "Samarth, Sagara, full-stack developer",
    "Hi, I’m Samarth from Sagara. I’m a full-stack developer who loves building websites, exploring new technology and turning simple ideas into useful experiences.",
  ],
  [
    "Aisha, travelling, photography",
    "Hey, I’m Aisha. I love exploring new places, capturing everyday moments and sharing the stories behind my photographs.",
  ],
  [
    "Rohan, video editor, creator",
    "I’m Rohan, a video editor and content creator. I help people tell their stories through creative edits and memorable visuals.",
  ],
];

const PROMOTIONS = [
  {
    icon: "bag-shopping",
    category: "Online store",
    title: "My latest collection",
    description: "Explore new arrivals and discover your next favourite.",
    action: "Shop now",
    color: "#ae6b3c",
  },
  {
    icon: "film",
    category: "Video editor",
    title: "Need a creative edit?",
    description: "Reels, short films, YouTube videos and paid edits.",
    action: "Book an edit",
    color: "#8656bb",
  },
  {
    icon: "video",
    category: "Content creator",
    title: "My newest video is live.",
    description: "Watch, like, share and subscribe to my channel.",
    action: "Watch on YouTube",
    color: "#cf4949",
  },
  {
    icon: "microphone-lines",
    category: "Live performances",
    title: "See you at my next show.",
    description: "Concert dates, event enquiries and private bookings.",
    action: "View bookings",
    color: "#4e75b3",
  },
  {
    icon: "handshake",
    category: "Collaborations",
    title: "Let’s create together.",
    description: "Brand partnerships, promotions and creative projects.",
    action: "Get in touch",
    color: "#af537d",
  },
];

const SEARCHES = [
  "Google",
  "ChatGPT",
  "Gemini",
  "Perplexity",
  "Copilot",
  "Bing",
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
   ANIMATION HELPERS
   ========================================= */

function useRotate(length, delay, paused) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((old) => (old + 1) % length);
    }, delay);

    return () => window.clearInterval(timer);
  }, [length, delay, paused]);

  return [index, setIndex];
}

function Reveal({ children, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;

    if (
      !element ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    element.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      ([entry]) => {
        element.classList.toggle("visible", entry.isIntersecting);
      },
      {
        threshold: 0.08,
        rootMargin: "30px 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

/* =========================================
   LETTER AVATARS
   ========================================= */

function Avatars() {
  return (
    <div className="avatars" aria-hidden="true">
      {PEOPLE.map(([letter, background, color], index) => (
        <span
          key={letter}
          style={{
            background,
            color,
            "--delay": `${index * 0.12}s`,
          }}
        >
          {letter}
        </span>
      ))}
    </div>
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

    const startTime = performance.now();

    function animate(time) {
      const progress = Math.min((time - startTime) / 1800, 1);

      const eased = 1 - Math.pow(1 - progress, 4);

      setCount(Math.round(DEMO_COUNT * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [paused]);

  return (
    <div className="profile-count">
      <Avatars />

      <div className="profile-count-text">
        <strong>{count.toLocaleString("en-US")}</strong>

        <span>profiles created</span>
      </div>

      <small>And counting · Demo</small>
    </div>
  );
}

/* =========================================
   CLAIM USERNAME
   ========================================= */

function Claim({ name, setName, me }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const input = useRef(null);

  async function submit(e) {
    e.preventDefault();

    if (busy) return;

    setError("");

    if (!name) {
      window.location.assign("/create");
      return;
    }

    if (name.length < 3) {
      setError("Use at least 3 characters.");
      input.current?.focus();
      return;
    }

    setBusy(true);

    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
      controller.abort();
    }, 10000);

    try {
      const response = await fetch(
        `/api/check-username?username=${encodeURIComponent(name)}`,
        {
          cache: "no-store",
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error("Unable to check username");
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
          className="my-page"
          href={`/${encodeURIComponent(me)}`}
        >
          <Icon name="link" />

          <span>Open my page</span>
        </a>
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
            value={name}
            aria-label="Choose your username"
            placeholder="yourname"
            maxLength={24}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            readOnly={busy}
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
          title="Claim my link"
        >
          {busy ? (
            <i className="fas fa-circle-notch fa-spin" />
          ) : (
            <Icon name="link" />
          )}

          <span>{busy ? "Checking…" : "Claim my link"}</span>
        </button>
      </form>

      <p
        role="status"
        className={`claim-note ${error ? "error" : ""}`}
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
  text,
  color = "#8556b8",
  reverse = false,
  children,
}) {
  return (
    <section
      className={`feature ${reverse ? "reverse" : ""}`}
      id={id}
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
        {children}
      </Reveal>
    </section>
  );
}

/* =========================================
   EVERYTHING INTO ONE LINK

   ALL DETAILS APPEAR TOGETHER
   ALL DETAILS MERGE TOGETHER
   ONE LINK APPEARS
   ========================================= */

function EverythingAnimation() {
  return (
    <div
      className="flow"
      role="img"
      aria-label="Social accounts, photos, music, birthday, skills, a personal introduction and business links fly together and become one Linkitin address."
    >
      <div className="flow-orbit orbit-a" />

      <div className="flow-orbit orbit-b" />

      {FLOW.map(([icon, text, color, x, y], index) => (
        <div
          className="flow-item"
          key={text}
          style={{
            "--x": `${x - 50}%`,
            "--y": `${y - 50}%`,
            "--delay": `${index * 0.045}s`,
            "--angle": `${index % 2 ? 8 : -8}deg`,
          }}
        >
          <div className="flow-content">
            <i className={icon} style={{ color }} />

            <span>{text}</span>
          </div>
        </div>
      ))}

      <div className="flow-center">
        <div className="flow-initial">S</div>

        <strong>Samarth</strong>

        <p>
          Hi, I’m Samarth from Sagara. I’m a full-stack
          developer who loves building things for the web.
        </p>

        <div className="flow-mini-links">
          <span>Portfolio</span>

          <span>Paid edits</span>

          <span>Bookings</span>
        </div>
      </div>

      <div className="merge-symbol">
        <Icon name="link" />
      </div>

      <div className="final-link">
        <Icon name="link" />

        <span>linkitin.site/samarth</span>
      </div>
    </div>
  );
}

/* =========================================
   AI BIO
   ========================================= */

function BioDemo({ paused }) {
  const [index, setIndex] = useState(0);

  const [length, setLength] = useState(BIOS[0][1].length);

  const [prompt, result] = BIOS[index];

  useEffect(() => {
    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setLength(result.length);
      return;
    }

    let timer;
    let current = 0;

    setLength(0);

    function type() {
      current += 1;

      setLength(current);

      if (current < result.length) {
        timer = window.setTimeout(type, 25);
      } else {
        timer = window.setTimeout(() => {
          setIndex((old) => (old + 1) % BIOS.length);
        }, 3200);
      }
    }

    timer = window.setTimeout(type, 650);

    return () => window.clearTimeout(timer);
  }, [result, paused]);

  return (
    <div className="bio-demo">
      <div className="bio-input">
        <Icon name="pen" />

        <span>{prompt}</span>
      </div>

      <div className="bio-separator">
        <Icon name="wand-magic-sparkles" />

        AI bio example
      </div>

      <div className="bio-output">
        <p aria-hidden="true">
          {result.slice(0, length)}

          <span className="cursor" />
        </p>

        <span className="sr-only">{result}</span>
      </div>

      <div className="dots">
        {BIOS.map(([text], i) => (
          <button
            type="button"
            key={text}
            aria-label={`Show example ${i + 1}`}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}

/* =========================================
   BADGES
   ========================================= */

function BadgeDemo({ paused }) {
  const [manual, setManual] = useState(false);

  const [index, setIndex] = useRotate(
    BADGES.length,
    2600,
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
          style={{ background, color }}
        >
          <Icon name={icon} />

          {name}
        </div>

        <span className="badge-line" />
      </div>

      <div className="badge-options">
        {BADGES.map(([title, symbol, tint], i) => (
          <button
            key={title}
            type="button"
            aria-pressed={index === i}
            onClick={() => {
              setManual(true);
              setIndex(i);
            }}
          >
            <i
              className={`fas fa-${symbol}`}
              style={{ color: tint }}
            />

            {title}
          </button>
        ))}
      </div>

      <small>Choose a badge to try it.</small>
    </div>
  );
}

/* =========================================
   SOCIAL ICONS
   ========================================= */

function SocialDemo() {
  const rows = [
    SOCIALS.slice(0, 7),
    SOCIALS.slice(7),
  ];

  return (
    <div className="social-marquee">
      {rows.map((row, index) => (
        <div
          key={index}
          className={`social-track ${index ? "backward" : ""}`}
        >
          {[0, 1].map((copy) => (
            <div
              className="social-group"
              key={copy}
              aria-hidden={copy === 1}
            >
              {row.map(([icon, name, color], i) => (
                <div
                  className="social-item"
                  key={name}
                  style={{ "--delay": `${i * 0.2}s` }}
                >
                  <i
                    className={`fab fa-${icon}`}
                    style={{ color }}
                  />

                  <span>{name}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* =========================================
   CREATOR SHOWCASE
   ========================================= */

function CreatorDemo({ paused }) {
  const [manual, setManual] = useState(false);

  const [index, setIndex] = useRotate(
    PROMOTIONS.length,
    4200,
    paused || manual
  );

  const item = PROMOTIONS[index];

  return (
    <div
      className="creator-demo"
      style={{ "--creator": item.color }}
    >
      <div className="creator-tabs">
        {PROMOTIONS.map((promotion, i) => (
          <button
            key={promotion.title}
            type="button"
            aria-label={promotion.category}
            aria-pressed={i === index}
            onClick={() => {
              setManual(true);
              setIndex(i);
            }}
          >
            <Icon name={promotion.icon} />
          </button>
        ))}
      </div>

      <div className="creator-example" key={item.title}>
        <small>{item.category}</small>

        <h3>{item.title}</h3>

        <p>{item.description}</p>

        <div className="creator-action">
          {item.action}

          <Icon name="arrow-up-right-from-square" />
        </div>
      </div>

      <div className="creator-progress">
        {PROMOTIONS.map((promotion, i) => (
          <span
            className={index === i ? "current" : ""}
            key={promotion.title}
          />
        ))}
      </div>

      <small className="creator-hint">
        Example links · Select a creator type above
      </small>
    </div>
  );
}

/* =========================================
   MUSIC
   ========================================= */

function MusicDemo() {
  return (
    <div className="music-demo">
      <div className="music-row">
        <i className="fab fa-spotify music-logo" />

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
    </div>
  );
}

/* =========================================
   ADDRESS
   ========================================= */

function AddressDemo({ username, paused }) {
  const names = [
    "samarth",
    "aisha",
    "rohan",
    "yourname",
  ];

  const [index] = useRotate(
    names.length,
    2600,
    paused || Boolean(username)
  );

  const current = username || names[index];

  return (
    <div className="address-demo">
      <div className="address-display">
        <span>linkitin.site/</span>

        <strong key={current}>{current}</strong>
      </div>

      <div className="address-line" />

      <div className="address-examples">
        <span>
          <Icon name="instagram" brand />
          Instagram
        </span>

        <span>
          <Icon name="id-card" />
          Business card
        </span>

        <span>
          <Icon name="file-lines" />
          Résumé
        </span>
      </div>
    </div>
  );
}

/* =========================================
   SHARING
   ========================================= */

function ShareDemo({ me }) {
  const [message, setMessage] = useState("");

  const url = me
    ? `${SITE}/${encodeURIComponent(me)}`
    : SITE;

  async function copy(platform = "") {
    try {
      await navigator.clipboard.writeText(url);

      setMessage(
        platform
          ? `Copied! Paste it into your ${platform}.`
          : "Link copied successfully."
      );
    } catch {
      setMessage(`Copy manually — ${url}`);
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
        text: me
          ? "Check out my Linkitin page"
          : "Discover Linkitin",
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
      <div className="share-url">
        <Icon name="link" />

        <span>{url.replace("https://", "")}</span>

        <button
          type="button"
          aria-label="Copy link"
          onClick={() => copy()}
        >
          <Icon name="copy" />
        </button>
      </div>

      <div className="share-options">
        <button
          type="button"
          onClick={() => copy("Instagram bio")}
        >
          <i
            className="fab fa-instagram"
            style={{ color: "#d74979" }}
          />

          Instagram
        </button>

        <a
          href={`https://wa.me/?text=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <i
            className="fab fa-whatsapp"
            style={{ color: "#219e58" }}
          />

          WhatsApp
        </a>

        <a
          href={`https://t.me/share/url?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <i
            className="fab fa-telegram"
            style={{ color: "#278dc4" }}
          />

          Telegram
        </a>

        <button
          type="button"
          onClick={() => copy("Snapchat profile")}
        >
          <i
            className="fab fa-snapchat"
            style={{ color: "#b99200" }}
          />

          Snapchat
        </button>

        <button type="button" onClick={share}>
          <Icon name="share-nodes" />

          More
        </button>
      </div>

      <p role="status" className="share-status">
        {message ||
          (me
            ? "Share your profile."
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
    <div className="analytics-demo">
      <div className="analytics-top">
        <div>
          <small>PROFILE VIEWS</small>

          <strong>2,840</strong>
        </div>

        <span>Demo · 7 days</span>
      </div>

      <svg
        className="chart"
        viewBox="0 0 360 125"
        role="img"
        aria-label="Example profile activity over seven days"
      >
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

        <circle cx="357" cy="10" r="3" fill="#8c69b7" />
      </svg>

      <div className="chart-days">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
          (day) => (
            <span key={day}>{day}</span>
          )
        )}
      </div>

      <div className="analytics-numbers">
        <div>
          <span>Link clicks</span>
          <strong>1,265</strong>
        </div>

        <div>
          <span>Song plays</span>
          <strong>486</strong>
        </div>

        <div>
          <span>Shares</span>
          <strong>219</strong>
        </div>
      </div>
    </div>
  );
}

/* =========================================
   SEARCH DISCOVERY
   ========================================= */

function DiscoverDemo({ paused }) {
  const [index] = useRotate(
    SEARCHES.length,
    2600,
    paused
  );

  return (
    <div className="discover-demo">
      <div className="search-platform">
        <span>Search discovery</span>

        <strong key={SEARCHES[index]}>
          {SEARCHES[index]}
        </strong>
      </div>

      <div className="search-query">
        <Icon name="magnifying-glass" />

        Samarth developer Sagara
      </div>

      <div className="search-result">
        <small>linkitin.site/samarth</small>

        <h3>Samarth — Full-stack developer</h3>

        <p>
          Discover Samarth’s latest work, social accounts,
          projects and favourite music.
        </p>
      </div>

      <small>Example result · Visibility isn’t guaranteed</small>
    </div>
  );
}

/* =========================================
   PRIVACY
   ========================================= */

function PrivacyDemo() {
  const items = [
    ["lock", "Private editing access"],
    ["eye", "Choose what you publish"],
    ["chart-simple", "Owner-only analytics"],
    ["rectangle-ad", "Ad-free profiles"],
    ["user-check", "No sign-up form"],
  ];

  return (
    <div className="privacy-demo">
      {items.map(([icon, text]) => (
        <div key={text}>
          <Icon name={icon} />

          <span>{text}</span>

          <Icon name="check" />
        </div>
      ))}
    </div>
  );
}

/* =========================================
   HOME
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
      // New visitor.
    }

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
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
        <title>
          Linkitin — Everything you are, in one link
        </title>

        <meta name="description" content={DESC} />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="theme-color" content="#f5eef6" />

        <meta
          name="robots"
          content="index,follow,max-image-preview:large"
        />

        <meta name="author" content="Samartha GS" />

        <link rel="canonical" href={SITE} />

        <link rel="icon" href="/icon.png" />

        <link rel="manifest" href="/manifest.json" />

        <meta property="og:type" content="website" />

        <meta property="og:url" content={SITE} />

        <meta property="og:site_name" content="Linkitin" />

        <meta
          property="og:title"
          content="Linkitin — Everything you are, in one link"
        />

        <meta property="og:description" content={DESC} />

        <meta
          property="og:image"
          content={`${SITE}/og-image.png`}
        />

        <meta
          name="twitter:card"
          content="summary_large_image"
        />

        <meta name="twitter:title" content="Linkitin" />

        <meta name="twitter:description" content={DESC} />

        <meta
          name="twitter:image"
          content={`${SITE}/og-image.png`}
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
          {/* WELCOME */}

          <section className="hero" id="home">
            <div className="hero-bg" aria-hidden="true" />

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

              <Claim
                name={name}
                setName={setName}
                me={me}
              />
            </div>

            <div className="hero-bottom">
              <ProfileCount paused={paused} />

              <a href="#how" className="scroll-link">
                See how it works

                <Icon name="chevron-down" />
              </a>
            </div>
          </section>

          {/* WHAT IS LINKITIN */}

          <section className="intro" id="how">
            <Reveal>
              <div className="eyebrow">
                <Icon name="link" />

                Meet Linkitin
              </div>

              <h2>What is Linkitin?</h2>

              <p className="intro-description">
                Linkitin is your personal page on the internet.
                Introduce yourself, share your favourite things,
                promote your work and connect with people.
                Everything you want the world to know about you,
                brought together in one link.
              </p>
            </Reveal>

            <Reveal>
              <EverythingAnimation />
            </Reveal>
          </section>

          <div className="features">
            <Feature
              id="ai"
              icon="wand-magic-sparkles"
              label="AI-assisted bio"
              title="Start with a few words."
              text="Tell us a little about yourself. Your name, interests and what you do. Turn those details into an introduction that feels personal."
            >
              <BioDemo paused={paused} />
            </Feature>

            <Feature
              id="badges"
              icon="certificate"
              label="Personal badges"
              title="Claim your badge."
              text="Developer, editor, traveller or creator. Pick a badge that tells people what you’re passionate about."
              color="#a35b91"
              reverse
            >
              <BadgeDemo paused={paused} />
            </Feature>

            <Feature
              id="socials"
              icon="at"
              label="Your social world"
              title="Find you everywhere."
              text="From Snapchat streaks to YouTube subscribers. Bring Instagram, WhatsApp, Telegram, Discord and your favourite platforms together."
              color="#517bb9"
            >
              <SocialDemo />
            </Feature>

            <Feature
              id="creators"
              icon="bullhorn"
              label="Creators and businesses"
              title="Make every visit count."
              text="Sell your products, take paid editing requests, promote your next concert or collaborate with brands. Give people a reason to take the next step."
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
              text="Share the Spotify track you can’t stop listening to. Sometimes a song says more about you than words can."
              color="#258954"
            >
              <MusicDemo />
            </Feature>

            <Feature
              id="address"
              icon="link"
              label="Your personal address"
              title="Easy to say. Easy to remember."
              text="Choose a username that feels like you. Add it to your Instagram bio, print it on a business card or simply tell a friend."
              reverse
            >
              <AddressDemo
                username={me || name}
                paused={paused}
              />
            </Feature>

            <Feature
              id="share"
              icon="share-nodes"
              label="Share anywhere"
              title="One link. Any conversation."
              text="Send your page through WhatsApp or Telegram, copy it into your Instagram bio or share it through your favourite apps."
              color="#547dbc"
            >
              <ShareDemo me={me} />
            </Feature>

            <Feature
              id="analytics"
              icon="chart-line"
              label="Your analytics"
              title="See what connects."
              text="Understand what people open, which links get attention and how often your page is shared."
              color="#a15684"
              reverse
            >
              <AnalyticsDemo />
            </Feature>

            <Feature
              id="discover"
              icon="magnifying-glass"
              label="Search and discovery"
              title="Make yourself easier to find."
              text="A clear public profile helps describe who you are and what you do. Eligible pages may appear in Google or web-backed answers from ChatGPT, Gemini, Perplexity and other search services."
              color="#507bb9"
            >
              <DiscoverDemo paused={paused} />
            </Feature>

            <Feature
              id="privacy"
              icon="shield-halved"
              label="Privacy and access"
              title="Share on your terms."
              text="Choose what you want to publish. Editing access is saved in your original browser, so keep it safe. Clearing browser data can remove your access."
              reverse
            >
              <PrivacyDemo />
            </Feature>
          </div>

          {/* GROWTH */}

          <section className="growth">
            <Reveal>
              <h2>
                Grow yourself.
                <br />
                Grow together.
              </h2>

              <p>
                Find your next customer, introduce a friend to
                your work or discover someone worth following.
              </p>

              <Avatars />
            </Reveal>
          </section>

          {/* FINAL CTA */}

          <section className="final-cta">
            <Reveal>
              <h2>Your link. Your world.</h2>

              <p>Make a little space on the internet yours.</p>

              <Claim
                name={name}
                setName={setName}
                me={me}
              />
            </Reveal>
          </section>
        </main>

        {/* COMPACT FOOTER */}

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

                <a
                  href="https://samarthags.in"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Developer
                </a>

                <a href={me ? `/${encodeURIComponent(me)}` : "/create"}>
                  {me ? "My page" : "Create page"}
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
              <Icon name="bug" />

              Report a bug
            </a>

            <a
              href="https://samarthags.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              Samartha GS
            </a>
          </div>
        </footer>

        <button
          type="button"
          className="motion-toggle"
          aria-label={
            paused ? "Play animations" : "Pause animations"
          }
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
   COMPLETE CSS
   ========================================= */

const CSS = `
*{
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  scroll-padding-top:24px;
}

body{
  margin:0;
  background:#fff;
  color:#151515;
  -webkit-font-smoothing:antialiased;
  -moz-osx-font-smoothing:grayscale;
}

.linkitin{
  --heading:'Plus Jakarta Sans',Arial,sans-serif;
  --body:'DM Sans',Arial,sans-serif;
  --line:#ededed;
  --muted:#696969;
  font-family:var(--body);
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
  -webkit-tap-highlight-color:transparent;
}

.linkitin button,
.linkitin input{
  color:inherit;
  font:inherit;
  -webkit-tap-highlight-color:transparent;
}

.linkitin button{
  padding:0;
  border:0;
  background:none;
  cursor:pointer;
}

.linkitin button:disabled{
  opacity:.7;
  cursor:wait;
}

.linkitin :focus-visible{
  outline:3px solid #a68ac7;
  outline-offset:4px;
}

.linkitin ::selection{
  background:#eaddf7;
  color:#151515;
}

.sr-only{
  position:absolute;
  width:1px;
  height:1px;
  overflow:hidden;
  clip-path:inset(50%);
  white-space:nowrap;
}

/* =========================================
   HERO
   ========================================= */

.hero{
  min-height:100vh;
  min-height:100svh;
  position:relative;
  isolation:isolate;
  display:flex;
  flex-direction:column;
  align-items:center;
  text-align:center;
  padding:0 24px;
}

.hero-bg{
  position:absolute;
  inset:0;
  overflow:hidden;
  z-index:-1;
  background:linear-gradient(
    180deg,
    #f5eef6 0%,
    #fcfafc 50%,
    #fff 83%
  );
}

.hero-bg:before{
  content:"";
  position:absolute;
  inset:-15%;
  background:
    radial-gradient(
      ellipse at 76% 15%,
      #f5d3c5 0%,
      transparent 42%
    ),
    radial-gradient(
      ellipse at 19% 17%,
      #e1d2f0 0%,
      transparent 44%
    ),
    radial-gradient(
      ellipse at 83% 38%,
      #f7e3eb 0%,
      transparent 42%
    ),
    radial-gradient(
      ellipse at 17% 40%,
      #efebfa 0%,
      transparent 43%
    );
  mask-image:linear-gradient(#000 0%,#000 24%,transparent 74%);
  -webkit-mask-image:linear-gradient(#000 0%,#000 24%,transparent 74%);
  animation:sky 17s ease-in-out infinite alternate;
}

.hero-main{
  width:100%;
  max-width:760px;
  flex:1;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding-top:clamp(100px,15svh,180px);
  padding-bottom:40px;
}

.hero h1{
  font-size:clamp(90px,11vw,150px);
  line-height:1.13;
  font-weight:800;
  letter-spacing:-.089em;
  padding-right:.075em;
  color:#111;
}

.hero h1 span{
  display:inline-block;
  transform-origin:center bottom;
  animation:letterWave 5.6s ease-in-out infinite;
  animation-delay:var(--delay);
}

.hero-description{
  max-width:480px;
  margin:27px auto 32px!important;
  font-size:clamp(18px,2vw,22px);
  color:#565656;
  line-height:1.58;
  letter-spacing:-.033em;
  text-wrap:balance;
  animation:fadeUp .8s .1s both;
}

.hero-bottom{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:38px;
  padding-bottom:36px;
}

.scroll-link{
  display:flex;
  align-items:center;
  gap:9px;
  color:#777!important;
  font-size:13px;
  font-weight:600;
  padding:8px 12px;
}

.scroll-link i{
  font-size:11px;
  animation:bounce 2.5s ease infinite;
}

/* =========================================
   CLAIM
   ========================================= */

.claim-wrap{
  max-width:530px;
  width:100%;
  margin-inline:auto;
  animation:fadeUp .85s .22s both;
}

.claim-form{
  display:flex;
  gap:9px;
  width:100%;
  align-items:stretch;
}

.username{
  display:flex;
  align-items:center;
  flex:1;
  min-width:0;
  padding:0 17px;
  background:#fff;
  border:1px solid #ddd;
  border-radius:16px;
  font-size:16px;
  letter-spacing:-.025em;
  color:#777;
  min-height:54px;
  transition:
    transform .25s,
    border-color .25s,
    box-shadow .25s;
}

.username>span{
  white-space:nowrap;
}

.username input{
  flex:1;
  width:100%;
  min-width:0;
  border:0;
  outline:0!important;
  border-radius:0;
  height:52px;
  background:none;
  padding:0;
  font-size:16px;
  color:#151515;
  font-weight:600;
  appearance:none;
}

.username input::placeholder{
  color:#aaa;
  font-weight:400;
}

.username:focus-within{
  border-color:#b9a5ce;
  box-shadow:0 0 0 4px #f2edf7;
  transform:translateY(-1px);
}

.claim-button,
.my-page{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:11px;
  position:relative;
  isolation:isolate;
  overflow:hidden;
  min-height:54px;
  border-radius:16px;
  background:#151515!important;
  color:#fff!important;
  padding:0 23px!important;
  font-weight:700!important;
  font-size:15px!important;
  white-space:nowrap;
  transition:transform .25s,box-shadow .25s,background .25s;
}

.claim-button:before{
  position:absolute;
  content:"";
  width:35%;
  height:250%;
  left:-65%;
  top:-75%;
  background:linear-gradient(
    90deg,
    transparent,
    #ffffff19,
    transparent
  );
  transform:rotate(23deg);
  animation:sweep 6s ease infinite;
}

.claim-button .fa-link{
  font-size:17px;
  animation:linkIcon 4.5s ease-in-out infinite;
}

.claim-button:hover,
.my-page:hover{
  transform:translateY(-3px);
  background:#262626!important;
  box-shadow:0 10px 22px -13px #0005;
}

.claim-button:active,
.my-page:active{
  transform:scale(.93);
}

.my-page{
  max-width:280px;
  margin:auto;
}

.claim-note{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  flex-wrap:wrap;
  color:#717171;
  font-size:13px;
  font-weight:500;
  margin-top:15px!important;
}

.claim-note i{
  font-size:11px;
  color:#9664bc;
}

.claim-note.error{
  color:#b63748;
}

/* =========================================
   PROFILE COUNT
   ========================================= */

.profile-count{
  display:flex;
  flex-direction:column;
  align-items:center;
  animation:fadeUp .8s .4s both;
}

.avatars{
  display:flex;
  justify-content:center;
  align-items:center;
}

.avatars>span{
  width:30px;
  height:30px;
  display:grid;
  place-items:center;
  border:2px solid #fff;
  border-radius:50%;
  font-size:11px;
  font-weight:800;
  box-shadow:0 3px 7px #00000008;
  animation:avatarEnter .6s cubic-bezier(.2,.8,.25,1.25) backwards;
  animation-delay:var(--delay);
  transition:transform .25s;
}

.avatars>span+span{
  margin-left:-7px;
}

.avatars>span:hover{
  transform:translateY(-4px);
  z-index:3;
}

.profile-count-text{
  display:flex;
  align-items:baseline;
  gap:5px;
  margin-top:7px;
}

.profile-count-text strong{
  font-size:17px;
  font-weight:800;
  letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;
}

.profile-count-text span{
  font-size:12px;
  color:#696969;
}

.profile-count small{
  color:#888;
  font-size:10px;
  margin-top:1px;
}

/* =========================================
   GENERAL HEADINGS
   ========================================= */

.linkitin h2{
  font-size:clamp(39px,5vw,65px);
  line-height:1.12;
  letter-spacing:-.062em;
  font-weight:800;
  color:#151515;
  text-wrap:balance;
}

.eyebrow{
  display:flex;
  align-items:center;
  gap:10px;
  color:#777;
  font-size:15px;
  font-weight:600;
  margin-bottom:18px;
}

.eyebrow i{
  font-size:17px;
  color:var(--accent,#8b59ba);
}

/* =========================================
   WHAT IS LINKITIN
   ========================================= */

.intro{
  max-width:1050px;
  padding:115px 24px 90px;
  margin:auto;
  text-align:center;
}

.intro .eyebrow{
  justify-content:center;
}

.intro-description{
  max-width:740px;
  margin:24px auto 0!important;
  font-size:clamp(17px,2vw,21px);
  line-height:1.75;
  color:#666;
  letter-spacing:-.025em;
}

.flow{
  width:100%;
  max-width:750px;
  height:555px;
  position:relative;
  margin:50px auto 0;
  isolation:isolate;
}

.flow-orbit{
  position:absolute;
  left:50%;
  top:50%;
  border:1px dashed #eae6ee;
  border-radius:50%;
  transform:translate(-50%,-50%);
  z-index:-1;
  animation:orbitFade 10s ease-in-out infinite;
}

.orbit-a{
  width:86%;
  height:87%;
}

.orbit-b{
  width:57%;
  height:64%;
}

.flow-item{
  position:absolute;
  inset:0;
  display:grid;
  place-items:center;
  pointer-events:none;
  animation:flyTogether 10s cubic-bezier(.42,0,.26,1) infinite both;
  animation-delay:var(--delay);
}

.flow-content{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:6px;
  color:#606060;
  font-size:13px;
  font-weight:600;
  white-space:nowrap;
}

.flow-content i{
  font-size:30px;
  background:#fff;
  padding:5px;
}

.flow-content>span{
  background:#fff;
  padding:0 5px;
}

.flow-center{
  position:absolute;
  top:50%;
  left:50%;
  width:48%;
  max-width:320px;
  text-align:center;
  animation:bioMerge 10s ease-in-out infinite both;
}

.flow-initial{
  width:53px;
  height:53px;
  display:grid;
  place-items:center;
  border-radius:50%;
  margin:0 auto 8px;
  background:#ede4f8;
  color:#8054af;
  font-size:22px;
  font-weight:800;
}

.flow-center>strong{
  display:block;
  font-size:24px;
  letter-spacing:-.055em;
  font-weight:800;
}

.flow-center>p{
  font-size:15px;
  line-height:1.6;
  color:#666;
  margin-top:8px;
}

.flow-mini-links{
  display:flex;
  justify-content:center;
  flex-wrap:wrap;
  gap:6px 12px;
  margin-top:15px;
}

.flow-mini-links span{
  font-size:12px;
  font-weight:600;
  color:#8458b2;
}

.merge-symbol{
  position:absolute;
  top:50%;
  left:50%;
  background:#151515;
  color:#fff;
  width:58px;
  height:58px;
  display:grid;
  place-items:center;
  border-radius:50%;
  font-size:23px;
  animation:mergeSymbol 10s ease infinite both;
}

.final-link{
  position:absolute;
  top:50%;
  left:50%;
  background:#151515;
  color:#fff;
  padding:16px 24px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:11px;
  font-size:17px;
  font-weight:700;
  white-space:nowrap;
  border-radius:18px;
  animation:linkFlight 10s ease-in-out infinite both;
}

/* =========================================
   FEATURES
   ========================================= */

.features{
  max-width:1120px;
  padding:0 32px;
  margin:auto;
}

.feature{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:center;
  gap:clamp(50px,8vw,100px);
  border-top:1px solid #eee;
  padding:110px 0;
}

.feature.reverse .feature-copy{
  order:2;
}

.feature-copy>p{
  margin-top:23px;
  font-size:clamp(17px,1.7vw,20px);
  line-height:1.72;
  color:#666;
  letter-spacing:-.022em;
}

.feature-art{
  width:100%;
  min-width:0;
  max-width:480px;
  margin:auto;
}

.feature-art small{
  color:#888;
  font-size:13px;
}

/* SCROLL */

.reveal-ready{
  opacity:0;
  transform:translateY(35px);
  transition:
    opacity .8s ease,
    transform .95s cubic-bezier(.2,.75,.25,1);
}

.reveal-ready.visible{
  opacity:1;
  transform:none;
}

.feature-art.reveal-ready{
  transition-delay:.1s;
}

/* =========================================
   AI
   ========================================= */

.bio-input{
  display:flex;
  align-items:center;
  gap:12px;
  font-size:16px;
  color:#555;
  padding:16px 0;
  border-bottom:1px solid #e8e8e8;
}

.bio-input i{
  color:#9161bb;
  font-size:14px;
}

.bio-separator{
  display:flex;
  align-items:center;
  gap:9px;
  margin:24px 0 12px;
  font-size:14px;
  font-weight:600;
  color:#8656b5;
}

.bio-output{
  min-height:175px;
}

.bio-output p{
  font-size:19px;
  line-height:1.7;
  color:#414141;
  letter-spacing:-.025em;
}

.cursor{
  display:inline-block;
  height:1em;
  width:2px;
  vertical-align:middle;
  margin-left:2px;
  background:#9464bd;
  animation:blink 1s steps(1) infinite;
}

.dots{
  display:flex;
  justify-content:center;
  gap:5px;
}

.dots button{
  display:grid;
  place-items:center;
  width:28px;
  height:32px;
}

.dots button:before{
  content:"";
  width:6px;
  height:6px;
  border-radius:20px;
  background:#ddd;
  transition:width .25s,background .25s;
}

.dots button[aria-pressed=true]:before{
  width:19px;
  background:#9975bf;
}

/* =========================================
   BADGES
   ========================================= */

.badge-demo{
  text-align:center;
}

.badge-stage{
  display:flex;
  align-items:center;
  justify-content:center;
  min-height:120px;
  gap:17px;
}

.main-badge{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:12px;
  border-radius:60px;
  border:1.5px solid currentColor;
  padding:15px 24px;
  font-size:23px;
  font-weight:700;
  letter-spacing:-.035em;
  animation:badgeEnter .55s cubic-bezier(.2,.8,.25,1.25) both;
}

.main-badge i{
  font-size:21px;
}

.badge-line{
  width:32px;
  height:1px;
  background:#e6deed;
  animation:badgeLine 2.6s infinite;
}

.badge-options{
  display:flex;
  justify-content:center;
  flex-wrap:wrap;
  gap:9px 18px;
  margin:22px auto 18px;
}

.badge-options button{
  display:inline-flex;
  align-items:center;
  gap:7px;
  padding:7px 0;
  border-bottom:1px solid transparent;
  font-size:14px;
  color:#777;
  font-weight:500;
  transition:color .25s,transform .25s;
}

.badge-options button[aria-pressed=true]{
  color:#151515;
  font-weight:700;
  border-color:#c2acd9;
}

.badge-options button:hover{
  transform:translateY(-3px);
}

/* =========================================
   SOCIALS
   ========================================= */

.social-marquee{
  width:100%;
  overflow:hidden;
  padding:25px 0;
  display:flex;
  flex-direction:column;
  gap:43px;
  mask-image:linear-gradient(
    90deg,
    transparent,
    #000 10%,
    #000 90%,
    transparent
  );
  -webkit-mask-image:linear-gradient(
    90deg,
    transparent,
    #000 10%,
    #000 90%,
    transparent
  );
}

.social-track{
  width:max-content;
  display:flex;
  animation:socialScroll 30s linear infinite;
}

.social-track.backward{
  animation-direction:reverse;
  animation-duration:27s;
}

.social-marquee:hover .social-track{
  animation-play-state:paused;
}

.social-group{
  display:flex;
  flex-shrink:0;
}

.social-item{
  display:flex;
  align-items:center;
  flex-direction:column;
  gap:11px;
  width:105px;
  flex-shrink:0;
}

.social-item i{
  font-size:37px;
  animation:socialFloat 5.5s ease-in-out infinite;
  animation-delay:var(--delay);
}

.social-item span{
  font-size:13px;
  color:#777;
}

/* =========================================
   CREATORS
   ========================================= */

.creator-demo{
  text-align:center;
}

.creator-tabs{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:24px;
  margin-bottom:32px;
}

.creator-tabs button{
  display:grid;
  place-items:center;
  width:43px;
  height:43px;
  font-size:20px;
  color:#aaa;
  border-bottom:2px solid transparent;
  transition:color .3s,transform .3s,border-color .3s;
}

.creator-tabs button[aria-pressed=true]{
  color:var(--creator);
  border-color:var(--creator);
  transform:translateY(-4px);
}

.creator-example{
  min-height:230px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  animation:creatorEnter .55s ease both;
}

.creator-example>small{
  color:var(--creator);
  font-weight:700;
  font-size:14px;
}

.creator-example h3{
  margin:12px auto 14px;
  max-width:375px;
  font-size:clamp(29px,3vw,39px);
  line-height:1.18;
  font-weight:800;
  letter-spacing:-.055em;
  text-wrap:balance;
}

.creator-example p{
  max-width:340px;
  font-size:16px;
  color:#707070;
  line-height:1.6;
}

.creator-action{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:9px;
  margin-top:22px;
  font-size:15px;
  color:var(--creator);
  font-weight:700;
}

.creator-action i{
  font-size:12px;
}

.creator-progress{
  display:flex;
  justify-content:center;
  gap:6px;
  margin:25px auto 13px;
}

.creator-progress span{
  width:17px;
  height:3px;
  background:#e9e9e9;
  border-radius:10px;
  transition:width .35s,background .35s;
}

.creator-progress .current{
  background:var(--creator);
  width:35px;
}

.creator-hint{
  font-size:12px!important;
}

/* =========================================
   MUSIC
   ========================================= */

.music-demo{
  max-width:420px;
  margin:auto;
}

.music-row{
  display:flex;
  align-items:center;
  gap:19px;
  padding:24px 4px;
  border-top:1px solid #e8e8e8;
  border-bottom:1px solid #e8e8e8;
}

.music-logo{
  color:#199d50;
  font-size:47px;
}

.music-row>div{
  flex:1;
  display:flex;
  flex-direction:column;
}

.music-row small{
  font-size:10px;
  font-weight:700;
  letter-spacing:.09em;
}

.music-row strong{
  font-size:23px;
  line-height:1.4;
  letter-spacing:-.04em;
}

.music-row span{
  color:#777;
  font-size:15px;
}

.music-row a{
  width:42px;
  height:42px;
  display:grid;
  place-items:center;
  color:#888;
  transition:transform .25s;
}

.music-row a:hover{
  transform:translate(3px,-3px);
}

/* =========================================
   ADDRESS
   ========================================= */

.address-demo{
  text-align:center;
}

.address-display{
  display:flex;
  align-items:baseline;
  justify-content:center;
  flex-wrap:wrap;
  font-family:var(--heading);
  font-size:clamp(23px,2.8vw,35px);
  letter-spacing:-.055em;
  color:#999;
}

.address-display strong{
  color:#151515;
  max-width:100%;
  overflow-wrap:anywhere;
  animation:fadeUp .5s ease both;
}

.address-line{
  width:80%;
  height:2px;
  margin:15px auto 28px;
  background:#ededed;
  overflow:hidden;
}

.address-line:after{
  display:block;
  content:"";
  width:100%;
  height:100%;
  background:#aa8ec5;
  transform-origin:left;
  animation:underline 2.6s infinite;
}

.address-examples{
  display:flex;
  justify-content:center;
  flex-wrap:wrap;
  gap:18px;
}

.address-examples span{
  display:flex;
  align-items:center;
  gap:7px;
  font-size:13px;
  color:#777;
}

/* =========================================
   SHARING
   ========================================= */

.share-url{
  display:flex;
  align-items:center;
  gap:14px;
  padding:13px 2px;
  border-bottom:1px solid #e6e6e6;
}

.share-url>i{
  color:#8857b9;
}

.share-url>span{
  flex:1;
  min-width:0;
  overflow-wrap:anywhere;
  font-size:17px;
  font-weight:600;
}

.share-url button{
  width:40px;
  height:40px;
  color:#666;
}

.share-options{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap:7px;
  margin-top:32px;
}

.share-options button,
.share-options a{
  flex:1;
  min-width:0;
  display:flex;
  align-items:center;
  flex-direction:column;
  gap:10px;
  font-size:12px;
  color:#777;
  transition:transform .25s;
}

.share-options i{
  font-size:29px;
}

.share-options button:hover,
.share-options a:hover{
  transform:translateY(-5px);
}

.share-status{
  margin-top:24px!important;
  text-align:center;
  font-size:13px;
  color:#888;
  overflow-wrap:anywhere;
}

/* =========================================
   ANALYTICS
   ========================================= */

.analytics-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
}

.analytics-top>div{
  display:flex;
  flex-direction:column;
}

.analytics-top small{
  font-size:10px;
  font-weight:700;
  letter-spacing:.12em;
}

.analytics-top strong{
  font-family:var(--heading);
  font-size:36px;
  letter-spacing:-.065em;
  font-weight:800;
}

.analytics-top>span{
  font-size:12px;
  color:#888;
}

.chart{
  display:block;
  width:100%;
  margin:20px 0 4px;
  overflow:visible;
}

.visible .chart-path{
  stroke-dasharray:600;
  stroke-dashoffset:600;
  animation:chartDraw 2.3s ease forwards;
}

.chart-days{
  display:flex;
  justify-content:space-between;
  font-size:11px;
  color:#919191;
}

.analytics-numbers{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  margin-top:25px;
  border-top:1px solid #ededed;
  padding-top:18px;
}

.analytics-numbers>div{
  display:flex;
  flex-direction:column;
}

.analytics-numbers>div+div{
  border-left:1px solid #ededed;
  padding-left:16px;
}

.analytics-numbers span{
  font-size:13px;
  color:#777;
}

.analytics-numbers strong{
  font-size:22px;
  letter-spacing:-.04em;
}

/* =========================================
   DISCOVERY
   ========================================= */

.search-platform{
  display:flex;
  flex-direction:column;
  align-items:center;
  margin-bottom:30px;
}

.search-platform>span{
  color:#888;
  font-size:13px;
}

.search-platform strong{
  font-family:var(--heading);
  font-weight:800;
  font-size:35px;
  letter-spacing:-.065em;
  animation:fadeUp .5s ease both;
}

.search-query{
  display:flex;
  align-items:center;
  gap:12px;
  font-size:15px;
  color:#555;
  border-bottom:1px solid #e6e6e6;
  padding:13px 2px;
}

.search-query i{
  color:#999;
}

.search-result{
  margin:22px 0 17px;
}

.search-result h3{
  font-size:20px;
  font-weight:600;
  letter-spacing:-.035em;
  margin:5px 0 8px;
  color:#3e64a3;
}

.search-result p{
  font-size:15px;
  line-height:1.6;
  color:#666;
}

/* =========================================
   PRIVACY
   ========================================= */

.privacy-demo>div{
  display:flex;
  align-items:center;
  gap:16px;
  padding:19px 0;
  border-bottom:1px solid #ededed;
}

.privacy-demo>div:first-child{
  border-top:1px solid #ededed;
}

.privacy-demo>div>i:first-child{
  width:23px;
  text-align:center;
  font-size:18px;
  color:#895eb6;
}

.privacy-demo>div>span{
  flex:1;
  font-size:16px;
  font-weight:500;
}

.privacy-demo>div>i:last-child{
  color:#a68ac2;
  font-size:13px;
}

/* =========================================
   GROWTH AND ENDING
   ========================================= */

.growth,
.final-cta{
  text-align:center;
  max-width:1055px;
  margin:auto;
  border-top:1px solid #ededed;
  background:#fff;
}

.growth{
  padding:115px 24px;
}

.growth h2{
  font-size:clamp(42px,7vw,85px);
}

.growth p{
  max-width:550px;
  margin:25px auto 32px;
  color:#666;
  font-size:19px;
  line-height:1.7;
}

.growth .avatars>span{
  width:41px;
  height:41px;
  font-size:14px;
}

.growth .avatars>span+span{
  margin-left:-10px;
}

.final-cta{
  padding:105px 24px 90px;
}

.final-cta h2{
  font-size:clamp(44px,6vw,75px);
}

.final-cta>.reveal>p{
  font-size:19px;
  color:#666;
  margin:20px auto 30px;
}

/* =========================================
   COMPACT FOOTER
   ========================================= */

.footer{
  max-width:1105px;
  margin:auto;
  padding:0 25px 28px;
  background:#fff;
}

.footer-main{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:40px;
  padding:35px 0;
  border-top:1px solid #e8e8e8;
  border-bottom:1px solid #e8e8e8;
}

.footer-brand>a{
  font-family:var(--heading);
  font-size:31px;
  font-weight:800;
  letter-spacing:-.08em;
}

.footer-brand p{
  font-size:14px;
  color:#777;
  margin-top:5px;
}

.footer-links{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:50px;
}

.footer-links>div{
  display:flex;
  flex-direction:column;
  gap:8px;
}

.footer-links strong{
  font-size:14px;
  margin-bottom:4px;
}

.footer-links a{
  font-size:13px;
  color:#747474;
  transition:color .25s;
}

.footer-links a:hover,
.footer-bottom a:hover{
  color:#111;
}

.footer-bottom{
  display:flex;
  align-items:center;
  justify-content:space-between;
  flex-wrap:wrap;
  gap:14px;
  padding-top:20px;
  font-size:12px;
  color:#888;
}

.footer-bottom a{
  display:flex;
  align-items:center;
  gap:6px;
}

.footer-bottom i{
  font-size:11px;
}

/* =========================================
   PAUSE
   ========================================= */

.motion-toggle{
  position:fixed;
  right:17px;
  bottom:calc(17px + env(safe-area-inset-bottom));
  z-index:20;
  width:37px;
  height:37px;
  display:grid;
  place-items:center;
  background:#fffffff2!important;
  border:1px solid #e7e7e7!important;
  border-radius:50%;
  color:#888!important;
  font-size:12px!important;
  transition:transform .25s;
}

.motion-toggle:hover{
  transform:scale(1.08);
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
.linkitin.paused .avatars>span,
.linkitin.paused .main-badge,
.linkitin.paused .creator-example,
.linkitin.paused .address-display strong,
.linkitin.paused .search-platform strong{
  animation:none!important;
  opacity:1;
  transform:none;
}

.linkitin.paused .flow-item{
  animation:none!important;
  opacity:1;
  transform:translate(var(--x),var(--y));
}

.linkitin.paused .flow-center,
.linkitin.paused .merge-symbol{
  display:none;
}

.linkitin.paused .final-link{
  animation:none!important;
  opacity:1;
  transform:translate(-50%,-50%);
}

.linkitin.paused .chart-path{
  animation:none!important;
  stroke-dashoffset:0;
}

/* =========================================
   ANIMATIONS
   ========================================= */

@keyframes sky{
  from{
    transform:translate3d(-2%,0,0) scale(1);
  }
  to{
    transform:translate3d(3%,2%,0) scale(1.06);
  }
}

@keyframes letterWave{
  0%,55%,100%{
    transform:translateY(0) rotate(0);
  }
  64%{
    transform:translateY(-.055em) rotate(-1deg);
  }
  73%{
    transform:translateY(.012em) rotate(.4deg);
  }
  82%{
    transform:translateY(0) rotate(0);
  }
}

@keyframes fadeUp{
  from{
    opacity:0;
    transform:translateY(16px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}

@keyframes avatarEnter{
  from{
    opacity:0;
    transform:translateX(20px) scale(.7);
  }
  to{
    opacity:1;
    transform:translateX(0) scale(1);
  }
}

@keyframes linkIcon{
  0%,60%,100%{
    transform:rotate(0) scale(1);
  }
  70%{
    transform:rotate(-14deg) scale(1.09);
  }
  80%{
    transform:rotate(8deg) scale(1.04);
  }
  90%{
    transform:rotate(0) scale(1);
  }
}

@keyframes sweep{
  0%,70%{
    left:-65%;
  }
  95%,100%{
    left:145%;
  }
}

@keyframes bounce{
  0%,100%{
    transform:translateY(0);
  }
  50%{
    transform:translateY(5px);
  }
}

/* EVERYTHING TO ONE LINK */

@keyframes flyTogether{
  0%{
    opacity:0;
    transform:
      translate(var(--x),var(--y))
      scale(.45)
      rotate(var(--angle));
  }
  9%{
    opacity:1;
    transform:
      translate(var(--x),var(--y))
      scale(1)
      rotate(0);
  }
  24%{
    opacity:1;
    transform:
      translate(var(--x),var(--y))
      translateY(-4px)
      scale(1);
  }
  42%{
    opacity:1;
    transform:
      translate(var(--x),var(--y))
      scale(1);
  }
  48%{
    opacity:1;
    transform:
      translate(var(--x),var(--y))
      scale(1.06);
  }
  61%{
    opacity:.9;
    transform:
      translate(0,0)
      scale(.24)
      rotate(var(--angle));
  }
  64%,100%{
    opacity:0;
    transform:translate(0,0) scale(0);
  }
}

@keyframes bioMerge{
  0%,5%{
    opacity:0;
    transform:translate(-50%,-45%) scale(.85);
  }
  14%,46%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1);
  }
  60%,100%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.2);
  }
}

@keyframes mergeSymbol{
  0%,60%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.2) rotate(-35deg);
  }
  66%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1.12) rotate(5deg);
  }
  70%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1) rotate(0);
  }
  74%,100%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.8);
  }
}

@keyframes linkFlight{
  0%,70%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.65);
  }
  76%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1.05);
  }
  81%,89%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1);
  }
  94%{
    opacity:1;
    transform:translate(-55%,-35%) scale(.98);
  }
  100%{
    opacity:0;
    transform:translate(-8%,-175%) scale(.72) rotate(-12deg);
  }
}

@keyframes orbitFade{
  0%,45%,100%{
    opacity:1;
  }
  65%,94%{
    opacity:.1;
  }
}

@keyframes blink{
  0%,49%{
    opacity:1;
  }
  50%,100%{
    opacity:0;
  }
}

@keyframes badgeEnter{
  from{
    opacity:0;
    transform:translateY(12px) scale(.8) rotate(-4deg);
  }
  to{
    opacity:1;
    transform:translateY(0) scale(1) rotate(0);
  }
}

@keyframes badgeLine{
  0%,100%{
    transform:scaleX(.6);
    opacity:.5;
  }
  50%{
    transform:scaleX(1);
    opacity:1;
  }
}

@keyframes socialScroll{
  from{
    transform:translateX(0);
  }
  to{
    transform:translateX(-50%);
  }
}

@keyframes socialFloat{
  0%,65%,100%{
    transform:translateY(0);
  }
  78%{
    transform:translateY(-6px);
  }
  90%{
    transform:translateY(0);
  }
}

@keyframes creatorEnter{
  from{
    opacity:0;
    transform:translateY(14px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}

@keyframes underline{
  0%{
    transform:scaleX(0);
  }
  65%{
    transform:scaleX(1);
  }
  100%{
    transform:scaleX(1);
    opacity:0;
  }
}

@keyframes chartDraw{
  to{
    stroke-dashoffset:0;
  }
}

/* =========================================
   TABLET
   ========================================= */

@media(max-width:900px){
  .features{
    max-width:690px;
    padding:0 28px;
  }

  .feature{
    grid-template-columns:1fr;
    gap:45px;
    padding:85px 0;
  }

  .feature.reverse .feature-copy{
    order:0;
  }

  .hero h1{
    font-size:clamp(90px,15vw,135px);
  }

  .footer-main{
    flex-direction:column;
    gap:28px;
  }

  .footer-links{
    width:100%;
    gap:25px;
  }
}

/* =========================================
   MOBILE
   ========================================= */

@media(max-width:600px){
  .hero{
    padding:0 22px;
    min-height:100svh;
  }

  .hero-main{
    padding-top:clamp(125px,19svh,190px);
    padding-bottom:30px;
  }

  .hero h1{
    font-size:clamp(68px,17.8vw,96px);
    letter-spacing:-.088em;
    line-height:1.15;
  }

  .hero-description{
    max-width:300px;
    margin:24px auto 27px!important;
    font-size:17px;
    line-height:1.58;
    letter-spacing:-.03em;
  }

  .hero-bottom{
    gap:30px;
    padding-bottom:calc(24px + env(safe-area-inset-bottom));
  }

  .claim-wrap{
    max-width:350px;
  }

  .claim-form{
    gap:8px;
    align-items:stretch;
  }

  .username{
    padding:0 14px;
    min-height:50px;
    font-size:16px;
    border-radius:15px;
  }

  .username input{
    height:48px;
    font-size:16px;
  }

  .claim-button{
    width:50px;
    height:50px;
    min-height:50px;
    padding:0!important;
    border-radius:15px;
    flex-shrink:0;
  }

  .claim-button>span{
    display:none;
  }

  .claim-button .fa-link{
    font-size:18px;
  }

  .claim-note{
    font-size:12px;
    gap:7px;
    margin-top:14px!important;
  }

  .avatars>span{
    width:28px;
    height:28px;
    font-size:10px;
  }

  .profile-count-text strong{
    font-size:16px;
  }

  .profile-count-text span{
    font-size:12px;
  }

  .profile-count small{
    font-size:10px;
  }

  .scroll-link{
    font-size:13px;
  }

  .intro{
    padding:85px 20px 70px;
  }

  .linkitin h2{
    font-size:clamp(35px,9vw,47px);
    line-height:1.13;
    letter-spacing:-.057em;
  }

  .intro-description{
    font-size:17px;
    line-height:1.72;
    margin-top:21px!important;
  }

  .eyebrow{
    font-size:14px;
    gap:9px;
    margin-bottom:16px;
  }

  .eyebrow i{
    font-size:16px;
  }

  .flow{
    height:475px;
    margin-top:30px;
  }

  .orbit-a{
    width:91%;
    height:88%;
  }

  .orbit-b{
    width:59%;
    height:62%;
  }

  .flow-content{
    gap:4px;
    font-size:10px;
  }

  .flow-content i{
    font-size:24px;
    padding:4px;
  }

  .flow-content>span{
    max-width:83px;
    font-size:10px;
    white-space:normal;
    line-height:1.2;
    padding:0 2px;
  }

  .flow-center{
    width:51%;
  }

  .flow-initial{
    width:45px;
    height:45px;
    font-size:19px;
    margin-bottom:6px;
  }

  .flow-center>strong{
    font-size:21px;
  }

  .flow-center>p{
    font-size:13px;
    line-height:1.5;
  }

  .flow-mini-links{
    gap:4px 8px;
    margin-top:11px;
  }

  .flow-mini-links span{
    font-size:10px;
  }

  .final-link{
    font-size:14px;
    padding:14px 18px;
    border-radius:15px;
  }

  .merge-symbol{
    width:51px;
    height:51px;
    font-size:20px;
  }

  .features{
    padding:0 21px;
  }

  .feature{
    padding:73px 0;
    gap:38px;
  }

  .feature-copy>p{
    font-size:17px;
    line-height:1.7;
    margin-top:19px;
  }

  .bio-output{
    min-height:190px;
  }

  .bio-output p{
    font-size:17px;
  }

  .bio-input{
    font-size:15px;
  }

  .badge-stage{
    min-height:105px;
  }

  .main-badge{
    font-size:21px;
    padding:14px 20px;
  }

  .main-badge i{
    font-size:19px;
  }

  .badge-line{
    width:23px;
  }

  .badge-options{
    gap:7px 16px;
  }

  .badge-options button{
    font-size:13px;
  }

  .social-marquee{
    padding:20px 0;
    gap:35px;
  }

  .social-item{
    width:90px;
  }

  .social-item i{
    font-size:32px;
  }

  .social-item span{
    font-size:12px;
  }

  .creator-tabs{
    gap:16px;
    margin-bottom:21px;
  }

  .creator-tabs button{
    width:40px;
    height:42px;
    font-size:19px;
  }

  .creator-example{
    min-height:215px;
  }

  .creator-example h3{
    font-size:31px;
  }

  .creator-example p{
    font-size:15px;
  }

  .creator-progress{
    margin-top:17px;
  }

  .music-row{
    padding:21px 3px;
    gap:16px;
  }

  .music-logo{
    font-size:42px;
  }

  .address-display{
    font-size:clamp(22px,6.6vw,31px);
  }

  .address-examples{
    gap:14px;
  }

  .address-examples span{
    font-size:12px;
  }

  .share-options{
    gap:5px;
  }

  .share-options i{
    font-size:26px;
  }

  .share-options button,
  .share-options a{
    font-size:10px;
  }

  .share-url>span{
    font-size:16px;
  }

  .analytics-top strong{
    font-size:33px;
  }

  .analytics-numbers span{
    font-size:12px;
  }

  .analytics-numbers strong{
    font-size:20px;
  }

  .analytics-numbers>div+div{
    padding-left:12px;
  }

  .search-platform strong{
    font-size:32px;
  }

  .search-result h3{
    font-size:19px;
  }

  .privacy-demo>div{
    padding:17px 0;
  }

  .privacy-demo>div>span{
    font-size:15px;
  }

  .growth{
    margin:0 21px;
    padding:85px 0;
  }

  .growth h2{
    font-size:clamp(39px,9.8vw,52px);
  }

  .growth p{
    font-size:17px;
    margin:22px auto 27px;
  }

  .growth .avatars>span{
    width:36px;
    height:36px;
    font-size:13px;
  }

  .final-cta{
    padding:80px 21px 60px;
  }

  .final-cta h2{
    font-size:clamp(40px,10vw,55px);
  }

  .final-cta>.reveal>p{
    margin:17px auto 26px;
    font-size:16px;
  }

  .footer{
    padding:0 20px 58px;
  }

  .footer-main{
    padding:23px 0;
    gap:21px;
  }

  .footer-brand>a{
    font-size:28px;
  }

  .footer-brand p{
    margin-top:2px;
    font-size:13px;
  }

  .footer-links{
    width:100%;
    gap:15px;
    grid-template-columns:repeat(3,minmax(0,1fr));
  }

  .footer-links>div{
    gap:7px;
  }

  .footer-links strong{
    font-size:13px;
    margin-bottom:3px;
  }

  .footer-links a{
    font-size:12px;
    line-height:1.55;
  }

  .footer-bottom{
    gap:8px;
    padding-top:17px;
    font-size:11px;
  }

  .footer-bottom i{
    font-size:10px;
  }

  .motion-toggle{
    width:34px;
    height:34px;
    right:12px;
    bottom:calc(12px + env(safe-area-inset-bottom));
    font-size:11px!important;
  }
}

/* SHORT PHONES */

@media(max-width:600px) and (max-height:740px){
  .hero-main{
    padding-top:clamp(75px,13svh,105px);
    padding-bottom:25px;
  }

  .hero-description{
    margin:21px auto 24px!important;
  }

  .hero-bottom{
    gap:24px;
  }
}

/* SMALL PHONES */

@media(max-width:360px){
  .hero{
    padding-inline:17px;
  }

  .hero h1{
    font-size:65px;
  }

  .hero-description{
    font-size:16px;
  }

  .username{
    padding:0 11px;
  }

  .claim-button{
    width:48px;
    height:50px;
  }

  .claim-note{
    font-size:11px;
  }

  .features{
    padding-inline:17px;
  }

  .flow{
    height:455px;
  }

  .flow-center>p{
    font-size:12px;
  }

  .flow-content i{
    font-size:22px;
  }

  .flow-content>span{
    font-size:9px;
    max-width:69px;
  }

  .creator-tabs{
    gap:12px;
  }

  .share-options button,
  .share-options a{
    font-size:9px;
  }

  .share-options i{
    font-size:24px;
  }

  .footer-links{
    gap:10px;
  }

  .footer-links a{
    font-size:11px;
  }
}

/* REDUCED MOTION */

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
    opacity:1;
    transform:translate(var(--x),var(--y));
  }

  .flow-center,
  .merge-symbol{
    display:none;
  }

  .final-link{
    opacity:1;
    transform:translate(-50%,-50%);
  }

  .chart-path{
    stroke-dashoffset:0!important;
  }

  .social-marquee{
    mask-image:none;
    -webkit-mask-image:none;
    overflow:visible;
  }

  .social-track{
    width:100%;
  }

  .social-group{
    width:100%;
    flex-wrap:wrap;
    justify-content:center;
    gap:20px 0;
  }

  .social-group[aria-hidden=true]{
    display:none;
  }

  .social-item{
    width:25%;
  }

  .motion-toggle{
    display:none;
  }
}
`;
