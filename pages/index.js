import Head from "next/head";
import { useEffect, useRef, useState } from "react";

/* =========================================
   LINKITIN
   ========================================= */

const SITE = "https://linkitin.site";

const DEMO_COUNT = 10032;

const DESCRIPTION =
  "Create your free personal Linkitin page. Share your social accounts, favourite song, business, skills and everything you love through one memorable link.";

const AVATARS = [
  ["S", "#e9deff", "#8050bc"],
  ["A", "#ffe3d5", "#b65d36"],
  ["R", "#dceaff", "#4671ba"],
  ["K", "#ffdfeb", "#b84776"],
  ["M", "#fff0c9", "#a77b22"],
];

const SOCIALS = [
  ["instagram", "Instagram", "#d74979"],
  ["snapchat", "Snapchat", "#bc9400"],
  ["whatsapp", "WhatsApp", "#24a461"],
  ["telegram", "Telegram", "#278fc8"],
  ["youtube", "YouTube", "#df3434"],
  ["spotify", "Spotify", "#199d50"],
  ["discord", "Discord", "#5865f2"],
  ["github", "GitHub", "#191919"],
  ["linkedin-in", "LinkedIn", "#1769aa"],
  ["x-twitter", "X", "#171717"],
  ["facebook", "Facebook", "#3577d2"],
  ["pinterest", "Pinterest", "#c62939"],
  ["tiktok", "TikTok", "#191919"],
  ["threads", "Threads", "#171717"],
  ["reddit-alien", "Reddit", "#dc5628"],
];

const BADGES = [
  ["Developer", "code", "#7750af", "#f2ebfb"],
  ["Editor", "film", "#b94977", "#fcecf3"],
  ["Traveller", "plane", "#4273b4", "#edf4ff"],
  ["Creator", "video", "#bb6437", "#fff1e8"],
  ["Gamer", "gamepad", "#6357bb", "#efedff"],
  ["Artist", "palette", "#ae5497", "#fbeef8"],
  ["Student", "graduation-cap", "#4b7099", "#edf4fa"],
  ["Photographer", "camera", "#8b6540", "#f8efe6"],
  ["Entrepreneur", "briefcase", "#83652d", "#fcf3df"],
];

const FLOW_GROUPS = [
  [
    ["fab fa-instagram", "Instagram", "#d74979"],
    ["fab fa-snapchat", "Snapchat", "#b28d00"],
    ["fab fa-whatsapp", "WhatsApp", "#269c5d"],
    ["fab fa-telegram", "Telegram", "#268dc9"],
    ["fab fa-youtube", "YouTube", "#db3434"],
    ["fab fa-spotify", "Favourite song", "#199d50"],
  ],
  [
    ["fas fa-user", "Samarth GS", "#8754ba"],
    ["fas fa-location-dot", "Sagara, India", "#c35c71"],
    ["fas fa-cake-candles", "My birthday", "#b24c80"],
    ["fas fa-camera", "My photos", "#5578b7"],
    ["fas fa-gamepad", "Favourite game", "#6752b4"],
    ["fas fa-code", "My skills", "#4672b8"],
  ],
  [
    ["fas fa-bag-shopping", "Shop now", "#aa653c"],
    ["fas fa-film", "Paid video edits", "#8651b9"],
    ["fab fa-youtube", "Watch my video", "#d73c3c"],
    ["fas fa-microphone", "Book a concert", "#5578bd"],
    ["fas fa-handshake", "Work with me", "#ab537b"],
    ["fas fa-heart", "Like & subscribe", "#d34d70"],
  ],
];

const BIOS = [
  [
    "Samarth, Sagara, full-stack developer",
    "Hi, I’m Samarth from Sagara. I’m a full-stack developer who enjoys turning ideas into websites, experimenting with technology and building useful things for people.",
  ],
  [
    "Aisha, travel, photography",
    "Hey, I’m Aisha. I love exploring new places, meeting interesting people and capturing everyday moments through my camera.",
  ],
  [
    "Rohan, editor, content creator",
    "I’m Rohan, a video editor and content creator. I turn raw footage into stories that people enjoy watching and sharing.",
  ],
];

const PROMOTIONS = [
  {
    icon: "bag-shopping",
    title: "Shop my collection",
    action: "Shop now",
    color: "#a5683c",
  },
  {
    icon: "film",
    title: "Professional video edits",
    action: "Book an edit",
    color: "#8555bd",
  },
  {
    icon: "video",
    title: "Watch my latest video",
    action: "Watch now",
    color: "#d14e50",
  },
  {
    icon: "microphone-lines",
    title: "Live shows & concerts",
    action: "Bookings",
    color: "#4678bd",
  },
  {
    icon: "handshake",
    title: "Brand collaborations",
    action: "Contact me",
    color: "#b04f7c",
  },
];

const STATS = [
  ["Profile views", "2,840", 92],
  ["Link clicks", "1,265", 70],
  ["Song plays", "486", 47],
  ["Shares", "219", 29],
];

const SEARCH_NAMES = [
  "Google",
  "ChatGPT",
  "Gemini",
  "Perplexity",
  "Bing",
  "Copilot",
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
   ANIMATED SCROLL REVEAL
   ========================================= */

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
        rootMargin: "40px 0px",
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
   ROTATING DEMO VALUES
   ========================================= */

function useRotation(length, delay, paused) {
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

/* =========================================
   LETTER PROFILE AVATARS
   ========================================= */

function AvatarStack() {
  return (
    <div className="avatar-stack" aria-hidden="true">
      {AVATARS.map(([letter, background, color], index) => (
        <span
          key={letter}
          style={{
            background,
            color,
            "--delay": `${index * 0.13}s`,
          }}
        >
          {letter}
        </span>
      ))}
    </div>
  );
}

/* =========================================
   ANIMATED PROFILE COUNT
   ========================================= */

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

    function animate(now) {
      const progress = Math.min((now - start) / 1900, 1);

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
      <AvatarStack />

      <div className="count-copy">
        <strong>{count.toLocaleString("en-US")}</strong>

        <span>profiles created</span>
      </div>

      <small>And counting · Demo</small>
    </div>
  );
}

/* =========================================
   COMPACT USERNAME CLAIM
   ========================================= */

function Claim({ name, setName, me }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef(null);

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

      inputRef.current?.focus();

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

      const data = await response.json();

      if (typeof data.available !== "boolean") {
        throw new Error("Invalid response");
      }

      if (!data.available) {
        setError("That username is taken. Try another.");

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
          href={`/${encodeURIComponent(me)}`}
          className="my-page"
        >
          <span>linkitin.site/{me}</span>

          <Icon name="arrow-right" />
        </a>
      </div>
    );
  }

  return (
    <div className="claim-wrap">
      <form className="claim-form" onSubmit={submit}>
        <label className="username-field">
          <span>linkitin.site/</span>

          <input
            ref={inputRef}
            value={name}
            placeholder="yourname"
            aria-label="Choose your username"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={24}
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
          className="claim-button"
          type="submit"
          disabled={busy}
          aria-label={busy ? "Checking username" : "Claim my link"}
          title="Claim my link"
        >
          <span className="desktop-claim">
            {busy ? "Checking" : "Claim my link"}
          </span>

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
        role="status"
        className={`claim-note ${error ? "error" : ""}`}
      >
        {error ? (
          error
        ) : (
          <>
            <Icon name="check" />

            <span>Completely free</span>

            <span className="middle-dot">·</span>

            <span>No login required</span>
          </>
        )}
      </p>
    </div>
  );
}

/* =========================================
   FEATURE LAYOUT
   ========================================= */

function Feature({
  id,
  icon,
  brand = false,
  label,
  title,
  text,
  reverse = false,
  color = "#8554b8",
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

      <Reveal className="feature-visual">
        {children}
      </Reveal>
    </section>
  );
}

/* =========================================
   EVERYTHING INTO ONE LINK
   ========================================= */

function EverythingAnimation({ paused }) {
  const [group] = useRotation(FLOW_GROUPS.length, 8500, paused);

  const items = FLOW_GROUPS[group];

  const paragraphs = [
    "Follow me on Instagram, watch my videos and discover the song I have on repeat.",
    "Hi, I’m Samarth from Sagara. I build websites and love experimenting with new technology.",
    "Shop my collection, book a concert, contact me for paid edits or collaborate with me.",
  ];

  return (
    <div
      className="everything"
      role="img"
      aria-label="Your social accounts, personal details, bio, music and promotions combine into one Linkitin address."
    >
      <div className="flow-stage" key={group}>
        <div className="flow-ring flow-ring-one" />

        <div className="flow-ring flow-ring-two" />

        {items.map(([icon, label, color], index) => (
          <div
            className={`flow-node flow-node-${index}`}
            key={label}
            style={{
              "--delay": `${index * 0.13}s`,
            }}
          >
            <div className="flow-node-inner">
              <i className={icon} style={{ color }} />

              <span>{label}</span>
            </div>
          </div>
        ))}

        <div className="flow-bio">
          {paragraphs[group]}
        </div>

        <div className="flow-result">
          <Icon name="link" />

          <span>linkitin.site/samarth</span>
        </div>
      </div>
    </div>
  );
}

/* =========================================
   AI BIO EXAMPLE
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
        }, 3500);
      }
    }

    timer = window.setTimeout(type, 600);

    return () => window.clearTimeout(timer);
  }, [result, paused]);

  return (
    <div className="bio-demo">
      <small className="example-label">
        A little about you
      </small>

      <div className="bio-prompt">
        <Icon name="pen" />

        <span>{prompt}</span>
      </div>

      <div className="bio-transition">
        <span />

        <Icon name="arrow-down" />

        <span />
      </div>

      <div className="bio-generated">
        <div className="bio-heading">
          <Icon name="wand-magic-sparkles" />

          AI bio example
        </div>

        <p aria-hidden="true">
          {result.slice(0, length)}

          <span className="typing-cursor" />
        </p>

        <span className="sr-only">{result}</span>
      </div>

      <div className="example-dots">
        {BIOS.map(([text], i) => (
          <button
            key={text}
            type="button"
            aria-label={`Show example ${i + 1}`}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}

/* =========================================
   BADGE SHOWCASE
   ========================================= */

function BadgeDemo({ paused }) {
  const [manual, setManual] = useState(false);

  const [index, setIndex] = useRotation(
    BADGES.length,
    2500,
    paused || manual
  );

  const [name, icon, color, background] = BADGES[index];

  return (
    <div className="badge-demo">
      <div className="badge-display">
        <div className="badge-decoration left-decoration" />

        <div
          className="main-badge"
          key={name}
          style={{
            color,
            background,
            "--badge-color": color,
          }}
        >
          <Icon name={icon} />

          <span>{name}</span>
        </div>

        <div className="badge-decoration right-decoration" />
      </div>

      <div className="badge-options">
        {BADGES.map(([label, symbol, tint], i) => (
          <button
            key={label}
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

            {label}
          </button>
        ))}
      </div>

      <small>Tap a badge to try it.</small>
    </div>
  );
}

/* =========================================
   FLOATING SOCIAL ICONS
   ========================================= */

function SocialAnimation() {
  const first = SOCIALS.slice(0, 8);

  const second = SOCIALS.slice(8);

  return (
    <div className="social-animation">
      {[first, second].map((row, rowIndex) => (
        <div
          className={`social-track ${
            rowIndex === 1 ? "backward" : ""
          }`}
          key={rowIndex}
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
                  style={{
                    "--delay": `${i * 0.25}s`,
                  }}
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
   CREATOR PROMOTIONS
   ========================================= */

function PromotionDemo({ paused }) {
  const [index] = useRotation(
    PROMOTIONS.length,
    2600,
    paused
  );

  return (
    <div className="promotion-demo">
      {PROMOTIONS.map((item, i) => (
        <div
          className={`promotion-row ${
            index === i ? "active" : ""
          }`}
          key={item.title}
          style={{ "--promo-color": item.color }}
        >
          <div className="promotion-symbol">
            <Icon name={item.icon} />
          </div>

          <div className="promotion-copy">
            <strong>{item.title}</strong>

            <span>{item.action}</span>
          </div>

          <Icon name="arrow-up-right-from-square" />
        </div>
      ))}
    </div>
  );
}

/* =========================================
   FAVOURITE SONG
   ========================================= */

function SongDemo() {
  return (
    <div className="song-demo">
      <div className="song-content">
        <div className="song-icon">
          <Icon name="spotify" brand />
        </div>

        <div className="song-info">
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

      <div className="song-caption">
        Discover it on Spotify
      </div>
    </div>
  );
}

/* =========================================
   MEMORABLE ADDRESS
   ========================================= */

function AddressDemo({ username, paused }) {
  const examples = [
    "samarth",
    "aisha",
    "rohan",
    "yourname",
  ];

  const [index] = useRotation(
    examples.length,
    2500,
    paused || Boolean(username)
  );

  const current = username || examples[index];

  return (
    <div className="address-demo">
      <div className="address-text">
        <span>linkitin.site/</span>

        <strong key={current}>{current}</strong>
      </div>

      <div className="address-underline" />

      <div className="address-examples">
        <span>
          <Icon name="instagram" brand />
          Bio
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
   SHARE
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
      setMessage(`Copy this link — ${url}`);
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
      <div className="share-link">
        <Icon name="link" />

        <span>{url.replace("https://", "")}</span>

        <button
          type="button"
          onClick={() => copy()}
          aria-label="Copy link"
        >
          <Icon name="copy" />
        </button>
      </div>

      <div className="share-icons">
        <button
          type="button"
          onClick={() => copy("Instagram bio")}
        >
          <i
            className="fab fa-instagram"
            style={{ color: "#d74979" }}
          />

          <span>Instagram</span>
        </button>

        <a
          href={`https://wa.me/?text=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <i
            className="fab fa-whatsapp"
            style={{ color: "#24a461" }}
          />

          <span>WhatsApp</span>
        </a>

        <a
          href={`https://t.me/share/url?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <i
            className="fab fa-telegram"
            style={{ color: "#278fc8" }}
          />

          <span>Telegram</span>
        </a>

        <button
          type="button"
          onClick={() => copy("Snapchat profile")}
        >
          <i
            className="fab fa-snapchat"
            style={{ color: "#b38b00" }}
          />

          <span>Snapchat</span>
        </button>

        <button type="button" onClick={share}>
          <Icon name="share-nodes" />

          <span>More</span>
        </button>
      </div>

      <p className="share-status" role="status">
        {message ||
          (me
            ? "Share your personal page."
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
      <div className="analytics-heading">
        <div>
          <small>PROFILE VIEWS</small>

          <strong>2,840</strong>
        </div>

        <span>Demo · 7 days</span>
      </div>

      <svg
        className="analytics-chart"
        viewBox="0 0 360 125"
        role="img"
        aria-label="Example profile views increasing over seven days"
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
          stroke="#8b68b5"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <circle
          cx="357"
          cy="10"
          r="3"
          fill="#8b68b5"
        />
      </svg>

      <div className="chart-days">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
          (day) => (
            <span key={day}>{day}</span>
          )
        )}
      </div>

      <div className="analytics-list">
        {STATS.slice(1).map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>

            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================
   SEARCH DISCOVERY
   ========================================= */

function SearchDemo({ paused }) {
  const [index] = useRotation(
    SEARCH_NAMES.length,
    2500,
    paused
  );

  return (
    <div className="search-demo">
      <div className="search-platform">
        <span>Discoverable through</span>

        <strong key={SEARCH_NAMES[index]}>
          {SEARCH_NAMES[index]}
        </strong>
      </div>

      <div className="search-query">
        <Icon name="magnifying-glass" />

        <span>Samarth developer Sagara</span>
      </div>

      <div className="search-result">
        <small>linkitin.site/samarth</small>

        <h3>Samarth — Full-stack developer</h3>

        <p>
          Explore Samarth’s projects, skills, social profiles
          and favourite music.
        </p>
      </div>

      <small className="search-example">
        Example result · Placement isn’t guaranteed
      </small>
    </div>
  );
}

/* =========================================
   PRIVACY
   ========================================= */

function PrivacyDemo() {
  const items = [
    [
      "lock",
      "Personal editing access",
      "Keep control through your original browser.",
    ],
    [
      "eye",
      "Choose what’s public",
      "Share only the information you’re comfortable publishing.",
    ],
    [
      "chart-simple",
      "Private analytics",
      "Keep your page insights for yourself.",
    ],
    [
      "rectangle-ad",
      "No distracting ads",
      "Keep visitors focused on your content.",
    ],
  ];

  return (
    <div className="privacy-demo">
      {items.map(([icon, title, text]) => (
        <div className="privacy-row" key={title}>
          <Icon name={icon} />

          <div>
            <strong>{title}</strong>

            <p>{text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* =========================================
   MAIN HOME PAGE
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
        <title>
          Linkitin — Everything you are, in one link
        </title>

        <meta
          name="description"
          content={DESCRIPTION}
        />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="theme-color" content="#f5edf6" />

        <meta
          name="robots"
          content="index,follow,max-image-preview:large"
        />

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

        <meta
          property="og:description"
          content={DESCRIPTION}
        />

        <meta
          property="og:image"
          content={`${SITE}/og-image.png`}
        />

        <meta
          name="twitter:card"
          content="summary_large_image"
        />

        <meta name="twitter:title" content="Linkitin" />

        <meta
          name="twitter:description"
          content={DESCRIPTION}
        />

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
            <div className="hero-background" aria-hidden="true" />

            <div className="hero-content">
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

              <ProfileCount paused={paused} />
            </div>

            <a className="scroll-link" href="#how">
              See how it works

              <Icon name="arrow-down" />
            </a>
          </section>

          {/* HOW IT WORKS */}

          <section className="intro" id="how">
            <Reveal>
              <div className="eyebrow">
                <Icon name="link" />
                Meet Linkitin
              </div>

              <h2>What is Linkitin?</h2>

              <p className="intro-text">
                Your own little corner of the internet. Share
                who you are, what you love and what you do.
                Bring your photos, birthday, hobbies, favourite
                games, music and social accounts together.
                Promote your work, connect with friends and
                grow your audience through one simple link.
              </p>
            </Reveal>

            <Reveal>
              <EverythingAnimation paused={paused} />
            </Reveal>
          </section>

          <div className="features">
            {/* AI BIO */}

            <Feature
              id="ai"
              icon="wand-magic-sparkles"
              label="AI-assisted bio"
              title="A few words are enough."
              text="Struggling to introduce yourself? Start with your name, interests and what you do. Turn those little details into a personal introduction you can make your own."
            >
              <BioDemo paused={paused} />
            </Feature>

            {/* BADGES */}

            <Feature
              id="badges"
              icon="certificate"
              label="Personal badges"
              title="Claim your badge."
              text="Developer, editor, traveller or something entirely different. Choose a badge that represents who you are and display it beside your name."
              color="#985b9e"
              reverse
            >
              <BadgeDemo paused={paused} />
            </Feature>

            {/* SOCIAL LINKS */}

            <Feature
              id="socials"
              icon="at"
              label="Social connections"
              title="Find you everywhere."
              text="From Snapchat streaks to YouTube subscribers. Bring Instagram, WhatsApp, Telegram, Discord and your other favourite platforms together."
              color="#507bb9"
            >
              <SocialAnimation />
            </Feature>

            {/* PROMOTIONS */}

            <Feature
              id="promote"
              icon="bullhorn"
              label="Creators and businesses"
              title="Turn visits into opportunities."
              text="Sell your products, take paid editing requests, promote your next concert or find your next brand collaboration. Give your audience a clear way to take the next step."
              color="#aa683d"
              reverse
            >
              <PromotionDemo paused={paused} />
            </Feature>

            {/* FAVOURITE SONG */}

            <Feature
              id="music"
              icon="spotify"
              brand
              label="Favourite song"
              title="What’s on repeat?"
              text="Share the Spotify song you can’t stop listening to. Sometimes one track says more about you than a whole paragraph."
              color="#238951"
            >
              <SongDemo />
            </Feature>

            {/* PERSONAL LINK */}

            <Feature
              id="address"
              icon="link"
              label="Your personal address"
              title="Easy to say. Easy to remember."
              text="Choose a username that feels like you. Put your link in your Instagram bio, print it on a business card or simply tell a friend."
              color="#8053b2"
              reverse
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
              title="Send it your way."
              text="Copy your link into your Instagram bio, add it to Snapchat or send it directly through WhatsApp, Telegram and your favourite chat apps."
              color="#507bb9"
            >
              <ShareDemo me={me} />
            </Feature>

            {/* ANALYTICS */}

            <Feature
              id="analytics"
              icon="chart-line"
              label="Your analytics"
              title="Know what people love."
              text="See how many people visit your page, which links they open and how often they share it. Understand your audience and make your next move."
              color="#9c5481"
              reverse
            >
              <AnalyticsDemo />
            </Feature>

            {/* SEARCH */}

            <Feature
              id="discover"
              icon="magnifying-glass"
              label="Search and discovery"
              title="Give people a way to find you."
              text="A clear public profile can help search engines understand who you are. Your page may also appear in web-backed answers from ChatGPT, Gemini, Perplexity, Copilot and other search services."
              color="#507bb9"
            >
              <SearchDemo paused={paused} />
            </Feature>

            {/* PRIVACY */}

            <Feature
              id="privacy"
              icon="shield-halved"
              label="Privacy and access"
              title="You choose what to share."
              text="Decide what belongs on your public profile. Your editing access stays in the browser you used to create your page. Clearing its data can remove that access."
              color="#8053b2"
              reverse
            >
              <PrivacyDemo />
            </Feature>
          </div>

          {/* GROW TOGETHER */}

          <section className="growth">
            <Reveal>
              <div className="eyebrow">
                <Icon name="arrow-trend-up" />
                Made for everyone
              </div>

              <h2>
                Grow yourself.
                <br />
                Grow together.
              </h2>

              <p>
                Help someone discover your work. Give a creator
                their next subscriber. Find a customer, meet a
                collaborator or reconnect with an old friend.
              </p>

              <div className="growth-people">
                <AvatarStack />
              </div>
            </Reveal>
          </section>

          {/* FINAL CLAIM */}

          <section className="final-cta">
            <Reveal>
              <h2>
                Your name.
                <br />
                Your link.
              </h2>

              <p>
                Make a little space on the internet yours.
              </p>

              <Claim
                name={name}
                setName={setName}
                me={me}
              />
            </Reveal>
          </section>
        </main>

        {/* FOOTER */}

        <footer className="footer">
          <div className="footer-top">
            <a className="footer-logo" href="#home">
              Linkitin
            </a>

            <span>Everything you are, in one link.</span>
          </div>

          <div className="footer-table">
            <div className="footer-row">
              <strong>Explore</strong>

              <a href="#how">How it works</a>

              <a href="#badges">Badges</a>

              <a href="#socials">Social links</a>
            </div>

            <div className="footer-row">
              <strong>Features</strong>

              <a href="#ai">AI bio</a>

              <a href="#music">Music</a>

              <a href="#analytics">Analytics</a>
            </div>

            <div className="footer-row">
              <strong>Resources</strong>

              <a href="#privacy">Privacy</a>

              <a href="#share">Share</a>

              <a href="#discover">Discovery</a>
            </div>

            <div className="footer-row">
              <strong>Connect</strong>

              <a
                href="https://samarthags.in"
                target="_blank"
                rel="noopener noreferrer"
              >
                Developer
              </a>

              <a
                href="https://samarthags.in"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="bug" /> Report a bug
              </a>

              <a href={me ? `/${encodeURIComponent(me)}` : "/create"}>
                {me ? "My page" : "Create page"}
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} Linkitin
            </span>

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
          type="button"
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
   FULL CSS
   ========================================= */

const CSS = `
*{
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  scroll-padding-top:25px;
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
  --ink:#151515;
  --muted:#686868;
  --line:#ededed;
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
  font:inherit;
  color:inherit;
  -webkit-tap-highlight-color:transparent;
}

.linkitin button{
  cursor:pointer;
  background:none;
  border:0;
  padding:0;
}

.linkitin button:disabled{
  opacity:.72;
  cursor:wait;
}

.linkitin :focus-visible{
  outline:3px solid #9973c0;
  outline-offset:4px;
}

.linkitin ::selection{
  background:#e8dcf6;
  color:#111;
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
   WELCOME
   ========================================= */

.hero{
  position:relative;
  isolation:isolate;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  text-align:center;
  min-height:100vh;
  min-height:100svh;
  padding:145px 24px 45px;
}

.hero-background{
  position:absolute;
  z-index:-1;
  inset:0;
  overflow:hidden;
  background:linear-gradient(
    180deg,
    #f6eff7 0%,
    #fcf9fc 46%,
    #fff 83%
  );
}

.hero-background:before{
  content:"";
  position:absolute;
  inset:-12%;
  background:
    radial-gradient(
      ellipse at 75% 12%,
      #f5d3c6 0%,
      transparent 42%
    ),
    radial-gradient(
      ellipse at 22% 12%,
      #e0d2f0 0%,
      transparent 45%
    ),
    radial-gradient(
      ellipse at 75% 37%,
      #f6e2ea 0%,
      transparent 46%
    ),
    radial-gradient(
      ellipse at 14% 42%,
      #eeebfa 0%,
      transparent 48%
    );
  mask-image:linear-gradient(
    #000 0%,
    #000 22%,
    transparent 76%
  );
  -webkit-mask-image:linear-gradient(
    #000 0%,
    #000 22%,
    transparent 76%
  );
  animation:softBackground 18s ease-in-out infinite alternate;
}

.hero-content{
  width:100%;
  max-width:760px;
  display:flex;
  flex-direction:column;
  align-items:center;
  margin:auto 0;
}

.hero h1{
  font-family:var(--heading);
  font-size:clamp(90px,11vw,150px);
  font-weight:800;
  color:#111;
  letter-spacing:-.09em;
  line-height:1.15;
  padding-right:.08em;
}

.hero h1 span{
  display:inline-block;
  transform-origin:center bottom;
  animation:letterWave 5.6s ease-in-out infinite;
  animation-delay:var(--delay);
}

.hero-description{
  max-width:490px;
  margin:28px auto 35px!important;
  font-size:clamp(18px,2vw,22px);
  color:#575757;
  letter-spacing:-.032em;
  line-height:1.55;
  text-wrap:balance;
  animation:fadeUp .85s .1s both;
}

/* =========================================
   USERNAME CLAIM
   ========================================= */

.claim-wrap{
  width:100%;
  max-width:550px;
  margin-inline:auto;
  animation:fadeUp .85s .2s both;
}

.claim-form{
  display:flex;
  align-items:stretch;
  width:100%;
  gap:10px;
}

.username-field{
  flex:1;
  min-width:0;
  display:flex;
  align-items:center;
  padding:0 18px;
  min-height:56px;
  border:1px solid #dedede;
  border-radius:17px;
  background:#fff;
  color:#777;
  font-size:16px;
  letter-spacing:-.025em;
  transition:
    border-color .25s,
    box-shadow .25s,
    transform .25s;
}

.username-field>span{
  white-space:nowrap;
}

.username-field:focus-within{
  border-color:#b7a5ca;
  box-shadow:0 0 0 4px #f2edf7;
  transform:translateY(-1px);
}

.username-field input{
  width:100%;
  min-width:0;
  flex:1;
  border:0;
  outline:0!important;
  padding:0;
  border-radius:0;
  background:none;
  height:54px;
  color:#171717;
  font-size:16px;
  font-weight:600;
  appearance:none;
}

.username-field input::placeholder{
  color:#aaa;
  font-weight:400;
}

.claim-button,
.my-page{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:14px;
  position:relative;
  overflow:hidden;
  min-height:56px;
  padding:0 25px!important;
  background:#151515!important;
  color:#fff!important;
  border-radius:17px;
  white-space:nowrap;
  font-weight:700!important;
  font-size:15px!important;
  transition:
    transform .24s,
    background .24s,
    box-shadow .24s;
}

.claim-button:before{
  position:absolute;
  content:"";
  top:-75%;
  left:-65%;
  width:35%;
  height:260%;
  transform:rotate(25deg);
  background:linear-gradient(
    90deg,
    transparent,
    #ffffff17,
    transparent
  );
  animation:buttonSweep 6s ease infinite;
}

.claim-button:hover,
.my-page:hover{
  transform:translateY(-3px);
  box-shadow:0 10px 22px -12px #0005;
  background:#252525!important;
}

.claim-button:active,
.my-page:active{
  transform:scale(.94);
}

.claim-button .fa-arrow-right{
  font-size:15px;
  animation:arrowMove 3.5s ease infinite;
}

.claim-button:hover .fa-arrow-right{
  animation:none;
  transform:translateX(3px);
}

.my-page{
  max-width:360px;
  margin:auto;
  justify-content:space-between;
}

.my-page span{
  overflow:hidden;
  text-overflow:ellipsis;
}

.claim-note{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:8px;
  font-size:13px;
  font-weight:500;
  color:#737373;
  margin-top:16px!important;
}

.claim-note i{
  color:#9464bd;
  font-size:12px;
}

.middle-dot{
  color:#999;
}

.claim-note.error{
  color:#b63748;
}

/* =========================================
   SMALL PROFILE COUNT
   ========================================= */

.profile-count{
  display:flex;
  flex-direction:column;
  align-items:center;
  margin-top:45px;
  animation:fadeUp .8s .45s both;
}

.avatar-stack{
  display:flex;
  align-items:center;
  justify-content:center;
}

.avatar-stack>span{
  display:flex;
  justify-content:center;
  align-items:center;
  width:31px;
  height:31px;
  border-radius:50%;
  border:2px solid white;
  font-size:11px;
  font-weight:800;
  box-shadow:0 3px 8px #00000008;
  animation:avatarEnter .65s cubic-bezier(.2,.8,.25,1.25) backwards;
  animation-delay:var(--delay);
  transition:transform .25s;
}

.avatar-stack>span+span{
  margin-left:-7px;
}

.avatar-stack>span:hover{
  transform:translateY(-5px);
  z-index:3;
}

.count-copy{
  display:flex;
  align-items:baseline;
  gap:5px;
  margin-top:9px;
}

.count-copy strong{
  font-size:18px;
  letter-spacing:-.045em;
  line-height:1.3;
  font-weight:800;
  font-variant-numeric:tabular-nums;
}

.count-copy>span{
  font-size:13px;
  color:#636363;
}

.profile-count>small{
  font-size:11px;
  color:#888;
  margin-top:2px;
}

.scroll-link{
  margin-top:55px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:9px;
  font-size:14px;
  font-weight:600;
  color:#777!important;
  padding:10px;
}

.scroll-link i{
  font-size:13px;
  animation:scrollArrow 2.5s infinite;
}

/* =========================================
   INTRODUCTION
   ========================================= */

.intro{
  max-width:1050px;
  margin:auto;
  text-align:center;
  padding:120px 24px 85px;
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

.intro .eyebrow,
.growth .eyebrow{
  justify-content:center;
}

.linkitin h2{
  font-size:clamp(39px,5vw,65px);
  line-height:1.12;
  letter-spacing:-.062em;
  font-weight:800;
  color:#151515;
  text-wrap:balance;
}

.intro-text{
  max-width:740px;
  margin:25px auto 0!important;
  font-size:clamp(17px,2vw,21px);
  color:#656565;
  line-height:1.8;
  letter-spacing:-.025em;
}

/* =========================================
   EVERYTHING ANIMATION
   ========================================= */

.everything{
  position:relative;
  max-width:760px;
  margin:40px auto 0;
  width:100%;
}

.flow-stage{
  position:relative;
  height:445px;
  isolation:isolate;
}

.flow-ring{
  position:absolute;
  top:50%;
  left:50%;
  transform:translate(-50%,-50%);
  border:1px dashed #e9e4ed;
  border-radius:50%;
  z-index:-1;
  animation:ringFade 8.5s ease-in-out infinite;
}

.flow-ring-one{
  width:80%;
  height:80%;
}

.flow-ring-two{
  width:54%;
  height:55%;
}

.flow-node{
  position:absolute;
  inset:0;
  display:grid;
  place-items:center;
  pointer-events:none;
  animation:mergeItem 8.5s ease-in-out infinite both;
  animation-delay:var(--delay);
}

.flow-node-0{
  --x:0%;
  --y:-39%;
}

.flow-node-1{
  --x:35%;
  --y:-22%;
}

.flow-node-2{
  --x:35%;
  --y:23%;
}

.flow-node-3{
  --x:0%;
  --y:39%;
}

.flow-node-4{
  --x:-35%;
  --y:23%;
}

.flow-node-5{
  --x:-35%;
  --y:-22%;
}

.flow-node-inner{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:7px;
  font-size:13px;
  color:#606060;
  font-weight:600;
}

.flow-node-inner i{
  background:#fff;
  padding:6px;
  font-size:31px;
}

.flow-node-inner span{
  white-space:nowrap;
  background:#fff;
  padding:0 4px;
}

.flow-bio{
  position:absolute;
  top:50%;
  left:50%;
  width:43%;
  max-width:290px;
  font-size:16px;
  line-height:1.6;
  color:#555;
  font-weight:500;
  animation:mergeText 8.5s ease-in-out infinite both;
}

.flow-result{
  position:absolute;
  top:50%;
  left:50%;
  display:flex;
  align-items:center;
  gap:10px;
  white-space:nowrap;
  background:#171717;
  color:#fff;
  font-size:17px;
  font-weight:700;
  border-radius:17px;
  padding:15px 24px;
  animation:flowResult 8.5s ease-in-out infinite both;
}

/* =========================================
   SECTIONS
   ========================================= */

.features{
  max-width:1130px;
  margin:auto;
  padding:0 35px;
}

.feature{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  gap:clamp(50px,9vw,110px);
  align-items:center;
  padding:125px 0;
  border-top:1px solid #eeeeee;
}

.feature.reverse .feature-copy{
  order:2;
}

.feature-copy>p{
  margin-top:23px;
  font-size:clamp(17px,1.7vw,20px);
  line-height:1.75;
  color:#666;
  letter-spacing:-.022em;
}

.feature-visual{
  width:100%;
  min-width:0;
  max-width:490px;
  margin:auto;
}

.feature-visual small{
  font-size:13px;
  color:#777;
}

/* SCROLL REVEAL */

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

.feature-visual.reveal-ready{
  transition-delay:.12s;
}

/* =========================================
   AI BIO
   ========================================= */

.bio-demo{
  max-width:435px;
  margin:auto;
}

.example-label{
  display:block;
  font-weight:600;
  margin-bottom:14px;
}

.bio-prompt{
  padding:0 0 17px;
  border-bottom:1px solid #e6e6e6;
  display:flex;
  align-items:center;
  gap:13px;
  color:#363636;
  font-size:16px;
}

.bio-prompt i{
  font-size:14px;
  color:#8b5cb5;
}

.bio-transition{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:12px;
  padding:23px 0;
  color:#9c79bf;
}

.bio-transition span{
  height:1px;
  width:26px;
  background:#e8deef;
}

.bio-transition i{
  font-size:13px;
  animation:scrollArrow 2.7s infinite;
}

.bio-generated{
  min-height:186px;
}

.bio-heading{
  font-size:14px;
  display:flex;
  align-items:center;
  gap:9px;
  font-weight:700;
  color:#8656b4;
  margin-bottom:12px;
}

.bio-generated p{
  font-size:19px;
  line-height:1.7;
  color:#444;
  letter-spacing:-.025em;
}

.typing-cursor{
  display:inline-block;
  height:1em;
  width:2px;
  margin-left:2px;
  vertical-align:middle;
  background:#9265bd;
  animation:blink 1s steps(1) infinite;
}

.example-dots{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:4px;
}

.example-dots button{
  width:28px;
  height:32px;
  display:grid;
  place-items:center;
}

.example-dots button:before{
  content:"";
  width:6px;
  height:6px;
  border-radius:20px;
  background:#ddd;
  transition:background .25s,width .25s;
}

.example-dots button[aria-pressed=true]:before{
  width:19px;
  background:#9870bd;
}

/* =========================================
   BADGES
   ========================================= */

.badge-demo{
  text-align:center;
}

.badge-display{
  min-height:135px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:18px;
}

.main-badge{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:13px;
  position:relative;
  padding:16px 25px;
  border-radius:50px;
  border:1.5px solid currentColor;
  font-size:23px;
  line-height:1.3;
  font-weight:700;
  letter-spacing:-.035em;
  animation:badgeEnter .55s cubic-bezier(.2,.8,.25,1.2) both;
}

.main-badge i{
  font-size:22px;
}

.badge-decoration{
  width:32px;
  height:1px;
  background:#e5ddec;
  animation:badgeLine 2.5s ease-in-out infinite;
}

.badge-options{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:center;
  gap:10px 19px;
  margin:25px auto 21px;
}

.badge-options button{
  display:inline-flex;
  align-items:center;
  gap:7px;
  color:#777;
  font-size:14px;
  padding:6px 0;
  font-weight:500;
  border-bottom:1px solid transparent;
  transition:transform .25s,color .25s;
}

.badge-options button:hover{
  transform:translateY(-3px);
  color:#111;
}

.badge-options button[aria-pressed=true]{
  color:#171717;
  font-weight:700;
  border-color:#b8a5ce;
}

/* =========================================
   SOCIAL ICONS
   ========================================= */

.social-animation{
  width:100%;
  overflow:hidden;
  padding:30px 0;
  display:flex;
  flex-direction:column;
  gap:48px;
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
  display:flex;
  width:max-content;
  animation:socialScroll 32s linear infinite;
}

.social-track.backward{
  animation-direction:reverse;
  animation-duration:29s;
}

.social-animation:hover .social-track{
  animation-play-state:paused;
}

.social-group{
  display:flex;
  align-items:center;
  flex-shrink:0;
}

.social-item{
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:center;
  width:105px;
  flex-shrink:0;
  gap:12px;
}

.social-item i{
  font-size:37px;
  animation:socialFloat 5.5s ease-in-out infinite;
  animation-delay:var(--delay);
}

.social-item span{
  font-size:13px;
  color:#777;
  font-weight:500;
}

/* =========================================
   PROMOTIONS
   ========================================= */

.promotion-demo{
  display:flex;
  flex-direction:column;
}

.promotion-row{
  display:flex;
  align-items:center;
  gap:18px;
  padding:19px 4px;
  border-bottom:1px solid #ececec;
  transition:transform .35s;
}

.promotion-row:first-child{
  border-top:1px solid #ececec;
}

.promotion-symbol{
  font-size:21px;
  color:var(--promo-color);
  min-width:30px;
  text-align:center;
}

.promotion-copy{
  flex:1;
  display:flex;
  flex-direction:column;
  gap:3px;
}

.promotion-copy strong{
  font-size:16px;
  font-weight:600;
  letter-spacing:-.025em;
}

.promotion-copy span{
  font-size:13px;
  color:#888;
}

.promotion-row>i{
  color:#aaa;
  font-size:13px;
  transition:transform .35s,color .35s;
}

.promotion-row.active{
  transform:translateX(7px);
}

.promotion-row.active>i{
  color:var(--promo-color);
  transform:translate(2px,-2px);
}

.promotion-row.active .promotion-copy span{
  color:var(--promo-color);
}

/* =========================================
   MUSIC
   ========================================= */

.song-demo{
  max-width:420px;
  margin:auto;
}

.song-content{
  display:flex;
  gap:20px;
  align-items:center;
  border-top:1px solid #e8e8e8;
  border-bottom:1px solid #e8e8e8;
  padding:24px 4px;
}

.song-icon{
  font-size:48px;
  color:#199d50;
  line-height:1;
}

.song-info{
  display:flex;
  flex-direction:column;
  flex:1;
  gap:2px;
}

.song-info small{
  font-size:10px;
  font-weight:700;
  letter-spacing:.09em;
  color:#929292;
}

.song-info strong{
  font-size:24px;
  line-height:1.3;
  letter-spacing:-.04em;
}

.song-info span{
  font-size:15px;
  color:#777;
}

.song-content>a{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  font-size:16px;
  color:#777;
  transition:transform .25s;
}

.song-content>a:hover{
  transform:translate(3px,-3px);
}

.song-caption{
  text-align:center;
  margin-top:18px;
  font-size:13px;
  color:#888;
}

/* =========================================
   ADDRESS
   ========================================= */

.address-demo{
  text-align:center;
}

.address-text{
  display:flex;
  align-items:baseline;
  justify-content:center;
  flex-wrap:wrap;
  font-family:var(--heading);
  font-size:clamp(23px,2.8vw,35px);
  letter-spacing:-.055em;
  font-weight:600;
  color:#999;
}

.address-text strong{
  color:#171717;
  max-width:100%;
  overflow-wrap:anywhere;
  animation:addressChange .5s ease both;
}

.address-underline{
  height:2px;
  width:80%;
  margin:15px auto 30px;
  background:#e8e8e8;
  overflow:hidden;
}

.address-underline:after{
  display:block;
  content:"";
  height:100%;
  width:100%;
  background:#a587c0;
  transform-origin:left;
  animation:underlineMove 2.5s ease infinite;
}

.address-examples{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:22px;
}

.address-examples span{
  display:flex;
  align-items:center;
  gap:7px;
  font-size:13px;
  color:#777;
}

.address-examples i{
  font-size:15px;
}

/* =========================================
   SHARING
   ========================================= */

.share-link{
  display:flex;
  align-items:center;
  gap:14px;
  padding:15px 3px;
  border-bottom:1px solid #e6e6e6;
}

.share-link>i{
  color:#8554b8;
}

.share-link>span{
  flex:1;
  min-width:0;
  font-size:17px;
  font-weight:600;
  overflow-wrap:anywhere;
}

.share-link button{
  width:40px;
  height:40px;
  display:grid;
  place-items:center;
  color:#666;
}

.share-icons{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap:9px;
  margin-top:33px;
}

.share-icons button,
.share-icons a{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:11px;
  min-width:0;
  flex:1;
  transition:transform .25s;
}

.share-icons button:hover,
.share-icons a:hover{
  transform:translateY(-5px);
}

.share-icons i{
  font-size:29px;
}

.share-icons span{
  font-size:12px;
  color:#777;
}

.share-status{
  text-align:center;
  color:#888;
  font-size:13px;
  margin-top:25px!important;
  overflow-wrap:anywhere;
}

/* =========================================
   ANALYTICS
   ========================================= */

.analytics{
  width:100%;
}

.analytics-heading{
  display:flex;
  justify-content:space-between;
  align-items:center;
}

.analytics-heading>div{
  display:flex;
  flex-direction:column;
}

.analytics-heading small{
  font-size:10px;
  letter-spacing:.12em;
  font-weight:700;
}

.analytics-heading strong{
  font-family:var(--heading);
  font-size:37px;
  font-weight:800;
  letter-spacing:-.065em;
}

.analytics-heading>span{
  font-size:12px;
  color:#888;
}

.analytics-chart{
  display:block;
  width:100%;
  overflow:visible;
  margin:20px 0 3px;
}

.visible .chart-path{
  stroke-dasharray:600;
  stroke-dashoffset:600;
  animation:chartDraw 2.3s ease forwards;
}

.chart-days{
  display:flex;
  justify-content:space-between;
  color:#919191;
  font-size:11px;
}

.analytics-list{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  margin-top:28px;
  border-top:1px solid #eaeaea;
  padding-top:20px;
}

.analytics-list>div{
  display:flex;
  flex-direction:column;
  gap:3px;
}

.analytics-list>div+div{
  padding-left:17px;
  border-left:1px solid #e9e9e9;
}

.analytics-list span{
  font-size:13px;
  color:#777;
}

.analytics-list strong{
  font-size:22px;
  font-weight:700;
  letter-spacing:-.04em;
}

/* =========================================
   SEARCH
   ========================================= */

.search-platform{
  display:flex;
  flex-direction:column;
  text-align:center;
  margin-bottom:33px;
}

.search-platform>span{
  font-size:13px;
  color:#888;
}

.search-platform strong{
  font-family:var(--heading);
  font-size:34px;
  font-weight:800;
  letter-spacing:-.06em;
  animation:addressChange .5s ease both;
}

.search-query{
  display:flex;
  align-items:center;
  gap:12px;
  font-size:15px;
  padding:13px 2px;
  border-bottom:1px solid #e6e6e6;
  color:#555;
}

.search-query i{
  color:#999;
}

.search-result{
  margin-top:23px;
  margin-bottom:18px;
}

.search-result h3{
  font-size:20px;
  font-weight:600;
  color:#3d64a4;
  margin:5px 0 8px;
  letter-spacing:-.035em;
}

.search-result p{
  font-size:15px;
  color:#666;
  line-height:1.65;
}

.search-example{
  font-size:12px!important;
  color:#888!important;
}

/* =========================================
   PRIVACY
   ========================================= */

.privacy-demo{
  display:flex;
  flex-direction:column;
}

.privacy-row{
  padding:20px 0;
  display:flex;
  align-items:flex-start;
  gap:18px;
  border-bottom:1px solid #ededed;
}

.privacy-row:first-child{
  border-top:1px solid #ededed;
}

.privacy-row>i{
  margin-top:5px;
  width:24px;
  flex-shrink:0;
  color:#8a62b4;
  font-size:19px;
}

.privacy-row strong{
  font-size:17px;
  font-weight:600;
  letter-spacing:-.02em;
}

.privacy-row p{
  color:#777;
  font-size:15px;
  margin-top:4px;
  line-height:1.55;
}

/* =========================================
   ENDING
   ========================================= */

.growth{
  text-align:center;
  background:#fff;
  max-width:1060px;
  padding:140px 24px;
  margin:auto;
  border-top:1px solid #ededed;
}

.growth h2{
  font-size:clamp(43px,7vw,88px);
}

.growth p{
  max-width:560px;
  margin:28px auto 35px;
  color:#666;
  font-size:19px;
  line-height:1.7;
}

.growth-people .avatar-stack>span{
  width:43px;
  height:43px;
  font-size:15px;
}

.growth-people .avatar-stack>span+span{
  margin-left:-10px;
}

.final-cta{
  max-width:1060px;
  margin:auto;
  text-align:center;
  padding:135px 24px;
  border-top:1px solid #ededed;
  background:#fff;
}

.final-cta h2{
  font-size:clamp(50px,7vw,90px);
  letter-spacing:-.075em;
}

.final-cta>.reveal>p{
  font-size:19px;
  color:#666;
  margin:25px auto 35px;
}

/* =========================================
   FOOTER
   ========================================= */

.footer{
  max-width:1110px;
  margin:auto;
  padding:0 25px 40px;
  background:#fff;
}

.footer-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:15px;
  border-top:1px solid #e8e8e8;
  padding:30px 0;
}

.footer-logo{
  font-family:var(--heading);
  font-size:33px;
  font-weight:800;
  letter-spacing:-.08em;
}

.footer-top>span{
  font-size:14px;
  color:#777;
}

.footer-table{
  border-top:1px solid #e8e8e8;
}

.footer-row{
  display:grid;
  grid-template-columns:1.2fr 1fr 1fr 1fr;
  gap:20px;
  padding:20px 0;
  border-bottom:1px solid #eaeaea;
  align-items:center;
}

.footer-row strong{
  font-size:14px;
  font-weight:700;
}

.footer-row a{
  font-size:14px;
  color:#777;
  transition:color .25s;
}

.footer-row a:hover,
.footer-bottom a:hover{
  color:#151515;
}

.footer-row i{
  font-size:12px;
  margin-right:4px;
}

.footer-bottom{
  display:flex;
  justify-content:space-between;
  gap:15px;
  flex-wrap:wrap;
  padding-top:28px;
  font-size:13px;
  color:#888;
}

/* =========================================
   ANIMATION CONTROL
   ========================================= */

.motion-toggle{
  position:fixed;
  right:18px;
  bottom:calc(18px + env(safe-area-inset-bottom));
  width:38px;
  height:38px;
  z-index:20;
  display:grid;
  place-items:center;
  border-radius:50%;
  background:#fffffff2!important;
  border:1px solid #e7e7e7!important;
  color:#818181!important;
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
.linkitin.paused .avatar-stack>span,
.linkitin.paused .main-badge,
.linkitin.paused .address-text strong,
.linkitin.paused .search-platform strong{
  animation:none!important;
  opacity:1;
  transform:none;
}

.linkitin.paused .flow-node{
  animation:none!important;
  opacity:1;
  transform:translate(var(--x),var(--y));
}

.linkitin.paused .flow-bio{
  display:none;
}

.linkitin.paused .flow-result{
  animation:none!important;
  transform:translate(-50%,-50%);
  opacity:1;
}

.linkitin.paused .chart-path{
  animation:none!important;
  stroke-dashoffset:0;
}

/* =========================================
   KEYFRAME ANIMATIONS
   ========================================= */

@keyframes softBackground{
  from{
    transform:translate3d(-2%,0,0) scale(1);
  }
  to{
    transform:translate3d(3%,2%,0) scale(1.06);
  }
}

@keyframes letterWave{
  0%,54%,100%{
    transform:translateY(0) rotate(0);
  }
  63%{
    transform:translateY(-.052em) rotate(-1deg);
  }
  72%{
    transform:translateY(.012em) rotate(.4deg);
  }
  80%{
    transform:translateY(0) rotate(0);
  }
}

@keyframes fadeUp{
  from{
    opacity:0;
    transform:translateY(18px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}

@keyframes avatarEnter{
  from{
    opacity:0;
    transform:translateX(19px) scale(.72);
  }
  to{
    opacity:1;
    transform:translateX(0) scale(1);
  }
}

@keyframes buttonSweep{
  0%,70%{
    left:-65%;
  }
  95%,100%{
    left:145%;
  }
}

@keyframes arrowMove{
  0%,60%,100%{
    transform:translateX(0);
  }
  74%{
    transform:translateX(4px);
  }
  88%{
    transform:translateX(0);
  }
}

@keyframes scrollArrow{
  0%,100%{
    transform:translateY(0);
  }
  50%{
    transform:translateY(5px);
  }
}

@keyframes mergeItem{
  0%{
    opacity:0;
    transform:translate(var(--x),var(--y)) scale(.65);
  }
  9%{
    opacity:1;
    transform:translate(var(--x),var(--y)) scale(1);
  }
  43%{
    opacity:1;
    transform:translate(var(--x),var(--y)) scale(1);
  }
  60%{
    opacity:0;
    transform:translate(0,0) scale(.25);
  }
  100%{
    opacity:0;
    transform:translate(0,0) scale(.25);
  }
}

@keyframes mergeText{
  0%,8%{
    opacity:0;
    transform:translate(-50%,-40%) scale(.9);
  }
  17%,44%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1);
  }
  60%,100%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.4);
  }
}

@keyframes flowResult{
  0%,65%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.65);
  }
  73%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1.045);
  }
  78%,92%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1);
  }
  100%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.85);
  }
}

@keyframes ringFade{
  0%,55%{
    opacity:1;
  }
  68%,94%{
    opacity:.15;
  }
  100%{
    opacity:1;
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
    transform:translateY(12px) scale(.8) rotate(-3deg);
  }
  to{
    opacity:1;
    transform:translateY(0) scale(1) rotate(0);
  }
}

@keyframes badgeLine{
  0%,100%{
    transform:scaleX(.65);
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
  77%{
    transform:translateY(-6px);
  }
  88%{
    transform:translateY(0);
  }
}

@keyframes addressChange{
  from{
    opacity:0;
    transform:translateY(8px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}

@keyframes underlineMove{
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
    max-width:680px;
    padding:0 28px;
  }

  .feature{
    grid-template-columns:1fr;
    gap:50px;
    padding:95px 0;
  }

  .feature.reverse .feature-copy{
    order:0;
  }

  .hero h1{
    font-size:clamp(90px,15vw,135px);
  }

  .feature-copy{
    max-width:580px;
  }
}

/* =========================================
   MOBILE
   ========================================= */

@media(max-width:600px){
  .hero{
    min-height:100svh;
    justify-content:flex-start;
    padding:
      clamp(145px,25svh,235px)
      20px
      calc(24px + env(safe-area-inset-bottom));
  }

  .hero-content{
    margin:0 auto;
  }

  .hero h1{
    font-size:clamp(68px,17.8vw,96px);
    letter-spacing:-.087em;
    line-height:1.15;
  }

  .hero-description{
    max-width:320px;
    font-size:17px;
    line-height:1.6;
    letter-spacing:-.027em;
    margin:25px auto 28px!important;
  }

  .claim-wrap{
    max-width:390px;
  }

  .claim-form{
    flex-direction:row;
    gap:9px;
    align-items:stretch;
  }

  .username-field{
    min-height:53px;
    border-radius:16px;
    padding:0 15px;
    font-size:16px;
  }

  .username-field input{
    height:51px;
    font-size:16px;
  }

  .claim-button{
    width:53px;
    height:53px;
    min-height:53px;
    flex-shrink:0;
    border-radius:16px;
    padding:0!important;
  }

  .desktop-claim{
    display:none;
  }

  .claim-button .fa-arrow-right{
    font-size:18px;
  }

  .claim-note{
    font-size:12px;
    margin-top:15px!important;
    gap:7px;
  }

  .claim-note i{
    font-size:11px;
  }

  .profile-count{
    margin-top:43px;
  }

  .avatar-stack>span{
    width:29px;
    height:29px;
    font-size:10px;
    border-width:2px;
  }

  .avatar-stack>span+span{
    margin-left:-7px;
  }

  .count-copy{
    margin-top:8px;
    gap:5px;
  }

  .count-copy strong{
    font-size:17px;
  }

  .count-copy>span{
    font-size:12px;
  }

  .profile-count>small{
    font-size:10px;
  }

  .scroll-link{
    margin-top:auto;
    padding-top:60px;
    font-size:13px;
  }

  .scroll-link i{
    font-size:12px;
  }

  .intro{
    padding:95px 20px 75px;
  }

  .linkitin h2{
    font-size:clamp(35px,9vw,47px);
    line-height:1.13;
    letter-spacing:-.057em;
  }

  .intro-text{
    margin-top:21px!important;
    font-size:17px;
    line-height:1.75;
  }

  .everything{
    margin-top:28px;
  }

  .flow-stage{
    height:380px;
  }

  .flow-ring-one{
    width:88%;
    height:80%;
  }

  .flow-ring-two{
    width:59%;
    height:55%;
  }

  .flow-node-0{
    --x:0%;
    --y:-39%;
  }

  .flow-node-1{
    --x:34%;
    --y:-23%;
  }

  .flow-node-2{
    --x:34%;
    --y:23%;
  }

  .flow-node-3{
    --x:0%;
    --y:39%;
  }

  .flow-node-4{
    --x:-34%;
    --y:23%;
  }

  .flow-node-5{
    --x:-34%;
    --y:-23%;
  }

  .flow-node-inner{
    font-size:11px;
    gap:5px;
  }

  .flow-node-inner i{
    font-size:25px;
    padding:5px;
  }

  .flow-node-inner span{
    max-width:105px;
    white-space:normal;
    line-height:1.25;
  }

  .flow-bio{
    width:54%;
    font-size:13px;
    line-height:1.55;
  }

  .flow-result{
    font-size:14px;
    padding:14px 18px;
    border-radius:15px;
  }

  .features{
    padding:0 21px;
  }

  .feature{
    padding:82px 0;
    gap:44px;
  }

  .eyebrow{
    font-size:14px;
    margin-bottom:17px;
    gap:9px;
  }

  .eyebrow i{
    font-size:16px;
  }

  .feature-copy>p{
    font-size:17px;
    line-height:1.72;
    margin-top:20px;
  }

  .bio-prompt{
    font-size:15px;
  }

  .bio-generated{
    min-height:210px;
  }

  .bio-generated p{
    font-size:17px;
  }

  .badge-display{
    min-height:115px;
  }

  .main-badge{
    font-size:21px;
    padding:14px 22px;
  }

  .main-badge i{
    font-size:19px;
  }

  .badge-decoration{
    width:23px;
  }

  .badge-options{
    gap:8px 16px;
    margin:20px auto;
  }

  .badge-options button{
    font-size:13px;
  }

  .social-animation{
    gap:38px;
    padding:22px 0;
  }

  .social-item{
    width:90px;
    gap:10px;
  }

  .social-item i{
    font-size:32px;
  }

  .social-item span{
    font-size:12px;
  }

  .promotion-row{
    gap:14px;
    padding:17px 3px;
  }

  .promotion-symbol{
    font-size:19px;
    min-width:25px;
  }

  .promotion-copy strong{
    font-size:15px;
  }

  .promotion-copy span{
    font-size:12px;
  }

  .song-content{
    padding:21px 3px;
    gap:17px;
  }

  .song-icon{
    font-size:43px;
  }

  .song-info strong{
    font-size:22px;
  }

  .address-text{
    font-size:clamp(22px,6.7vw,31px);
  }

  .address-examples{
    gap:15px;
  }

  .address-examples span{
    font-size:12px;
  }

  .share-icons{
    gap:5px;
  }

  .share-icons i{
    font-size:26px;
  }

  .share-icons span{
    font-size:10px;
  }

  .share-link>span{
    font-size:16px;
  }

  .analytics-heading strong{
    font-size:33px;
  }

  .analytics-list span{
    font-size:12px;
  }

  .analytics-list strong{
    font-size:20px;
  }

  .analytics-list>div+div{
    padding-left:12px;
  }

  .search-platform strong{
    font-size:31px;
  }

  .search-result h3{
    font-size:19px;
  }

  .privacy-row{
    gap:15px;
  }

  .privacy-row strong{
    font-size:16px;
  }

  .privacy-row p{
    font-size:14px;
  }

  .growth{
    padding:100px 21px;
    margin:0 20px;
  }

  .growth h2{
    font-size:clamp(39px,9.8vw,52px);
  }

  .growth p{
    font-size:17px;
    margin:22px auto 30px;
  }

  .growth-people .avatar-stack>span{
    width:37px;
    height:37px;
    font-size:13px;
  }

  .final-cta{
    padding:105px 20px;
  }

  .final-cta h2{
    font-size:clamp(48px,12vw,66px);
  }

  .final-cta>.reveal>p{
    font-size:17px;
    margin:20px auto 28px;
  }

  .footer{
    padding:0 20px 75px;
  }

  .footer-top{
    flex-direction:column;
    align-items:flex-start;
    gap:4px;
    padding:25px 0;
  }

  .footer-logo{
    font-size:30px;
  }

  .footer-top>span{
    font-size:13px;
  }

  .footer-row{
    grid-template-columns:repeat(3,minmax(0,1fr));
    gap:12px;
    padding:18px 0;
  }

  .footer-row strong{
    grid-column:1/-1;
    font-size:14px;
  }

  .footer-row a{
    font-size:12px;
    overflow-wrap:anywhere;
  }

  .footer-bottom{
    font-size:12px;
    gap:10px;
    padding-top:23px;
  }

  .motion-toggle{
    right:13px;
    bottom:calc(13px + env(safe-area-inset-bottom));
    width:35px;
    height:35px;
    font-size:11px!important;
  }
}

/* SHORT PHONES */

@media(max-width:600px) and (max-height:740px){
  .hero{
    padding-top:clamp(95px,18svh,140px);
  }

  .hero-description{
    margin:20px auto 25px!important;
  }

  .profile-count{
    margin-top:33px;
  }

  .scroll-link{
    padding-top:45px;
  }
}

/* VERY SMALL PHONES */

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

  .username-field{
    padding:0 12px;
  }

  .claim-button{
    width:50px;
    height:52px;
    min-height:52px;
  }

  .claim-note{
    font-size:11px;
  }

  .features{
    padding-inline:17px;
  }

  .flow-stage{
    height:365px;
  }

  .flow-bio{
    font-size:12px;
  }

  .flow-node-inner span{
    max-width:84px;
    font-size:10px;
  }

  .share-icons span{
    font-size:9px;
  }

  .share-icons i{
    font-size:24px;
  }

  .footer-row a{
    font-size:11px;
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

  .flow-node{
    transform:translate(var(--x),var(--y));
    opacity:1;
  }

  .flow-bio{
    display:none;
  }

  .flow-result{
    transform:translate(-50%,-50%);
    opacity:1;
  }

  .chart-path{
    stroke-dashoffset:0!important;
  }

  .social-animation{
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
