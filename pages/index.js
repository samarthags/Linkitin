import Head from "next/head";
import { useEffect, useRef, useState } from "react";

/* =========================================
   LINKITIN CONFIGURATION
   ========================================= */

const SITE = "https://linkitin.site";

const DESC =
  "Create your free personal Linkitin page. Share your socials, favourite music, skills, business and everything you love through one memorable link.";

// Set false once the counter represents actual profile totals.
const DEMO_COUNTER = true;

const PEOPLE = [
  ["S", "#ebdfff", "#8053b7"],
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
  [
    "bag-shopping",
    "Online store",
    "Explore my latest collection.",
    "Shop now",
    "#ae6839",
  ],
  [
    "film",
    "Video editor",
    "Bring your footage to life.",
    "Book a paid edit",
    "#8754b9",
  ],
  [
    "video",
    "Content creator",
    "My newest video is live.",
    "Watch on YouTube",
    "#d34d4d",
  ],
  [
    "microphone-lines",
    "Musician",
    "See you at my next show.",
    "Book a concert",
    "#5278b9",
  ],
  [
    "handshake",
    "Collaborations",
    "Let’s create together.",
    "Get in touch",
    "#b4527d",
  ],
];

const FLOW = [
  ["fab fa-instagram", "Instagram", "#d64979"],
  ["fab fa-spotify", "Favourite song", "#199d50"],
  ["fas fa-camera", "My photos", "#8754b9"],
  ["fab fa-snapchat", "Snapchat", "#b58e00"],
  ["fab fa-whatsapp", "WhatsApp", "#219d5b"],
  ["fas fa-bag-shopping", "Shop now", "#ae6839"],
  ["fab fa-youtube", "My YouTube", "#df3434"],
  ["fas fa-film", "Paid edits", "#8754b9"],
  ["fas fa-cake-candles", "Birthday", "#bc537d"],
  ["fab fa-telegram", "Telegram", "#298fc6"],
  ["fas fa-gamepad", "Gaming", "#6755b9"],
  ["fas fa-code", "My skills", "#5278b9"],
];

const SEARCHES = [
  "Google",
  "ChatGPT",
  "Gemini",
  "Perplexity",
  "Copilot",
  "Bing",
];

/* =========================================
   MONGODB COUNTER

   Collection: counters
   Document: profile_count
   Field: count
   ========================================= */

export async function getServerSideProps({ res }) {
  let profileCount = null;

  try {
    const { MongoClient } = await import("mongodb");

    const uri = process.env.MONGODB_URI;
    const database = process.env.MONGODB_DB;

    if (!uri) {
      throw new Error("MONGODB_URI is missing");
    }

    if (!globalThis.linkitinCounterClient) {
      globalThis.linkitinCounterClient = new MongoClient(uri, {
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      })
        .connect()
        .catch((error) => {
          delete globalThis.linkitinCounterClient;
          throw error;
        });
    }

    const client = await globalThis.linkitinCounterClient;

    const db = database
      ? client.db(database)
      : client.db();

    const counter = await db
      .collection("counters")
      .findOne(
        {
          _id: "profile_count",
        },
        {
          projection: {
            count: 1,
          },
          maxTimeMS: 4000,
        }
      );

    if (counter && counter.count != null) {
      const value = Number(counter.count);

      if (
        Number.isSafeInteger(value) &&
        value >= 0 &&
        String(counter.count).trim() !== ""
      ) {
        profileCount = value;
      } else {
        console.error("Invalid profile counter value.");
      }
    } else {
      console.error(
        "Counter document not found in database:",
        db.databaseName
      );
    }
  } catch (error) {
    console.error(
      "Linkitin counter connection failed:",
      error.name,
      error.code || ""
    );
  }

  res.setHeader(
    "Cache-Control",
    "no-store, max-age=0, must-revalidate"
  );

  return {
    props: {
      profileCount,
    },
  };
}

/* =========================================
   ICON
   ========================================= */

function Icon({ name, brand = false }) {
  return (
    <i
      aria-hidden="true"
      className={`${brand ? "fab" : "fas"} fa-${name}`}
    />
  );
}

/* =========================================
   ROTATING CONTENT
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

/* =========================================
   SCROLL ANIMATION
   ========================================= */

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
        if (entry.intersectionRatio >= 0.15) {
          setActive(true);
        } else if (!entry.isIntersecting) {
          setActive(false);
        }
      },
      {
        threshold: [0, 0.15],
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className} ${
        active ? "entered" : ""
      }`}
    >
      {typeof children === "function"
        ? children(active)
        : children}
    </div>
  );
}

/* =========================================
   AUTOMATIC USERNAME AVAILABILITY
   ========================================= */

function useUsername(name, me) {
  const [result, setResult] = useState({
    name: "",
    status: "idle",
  });

  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (me || name.length < 3) {
      setResult({
        name,
        status: "idle",
      });

      return;
    }

    const controller = new AbortController();

    let active = true;

    setResult({
      name,
      status: "checking",
    });

    const timeout = setTimeout(() => {
      controller.abort();
    }, 10000);

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/check-username?username=${encodeURIComponent(name)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error("Check failed");
        }

        const data = await response.json();

        if (typeof data.available !== "boolean") {
          throw new Error("Invalid response");
        }

        if (active) {
          setResult({
            name,
            status: data.available
              ? "available"
              : "taken",
          });
        }
      } catch {
        if (active) {
          setResult({
            name,
            status: "error",
          });
        }
      } finally {
        clearTimeout(timeout);
      }
    }, 450);

    return () => {
      active = false;

      clearTimeout(timer);
      clearTimeout(timeout);

      controller.abort();
    };
  }, [name, me, retryCount]);

  let status = "idle";

  if (name.length > 0 && name.length < 3) {
    status = "short";
  } else if (name.length >= 3) {
    status =
      result.name === name
        ? result.status
        : "checking";
  }

  return {
    status,

    retry: () => {
      setResult({
        name,
        status: "checking",
      });

      setRetryCount((old) => old + 1);
    },
  };
}

/* =========================================
   CLAIM FORM
   ========================================= */

function Claim({ name, setName, me, availability }) {
  const { status, retry } = availability;

  function submit(e) {
    e.preventDefault();

    if (status !== "available") return;

    window.location.assign(
      `/create?username=${encodeURIComponent(name)}`
    );
  }

  if (me) {
    return (
      <div className="owner-actions">
        <a className="dark-button" href="/create">
          <Icon name="pen-to-square" />
          Manage my page
        </a>

        <a href={`/${encodeURIComponent(me)}`}>
          View page
        </a>
      </div>
    );
  }

  return (
    <div className="claim-wrap">
      <form className="claim-form" onSubmit={submit}>
        <label className={`username ${status}`}>
          <span>linkitin.site/</span>

          <input
            aria-label="Choose your username"
            aria-invalid={status === "taken"}
            value={name}
            placeholder="yourname"
            maxLength={24}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) =>
              setName(
                e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9_-]/g, "")
              )
            }
          />

          {status === "checking" && (
            <i className="fas fa-circle-notch fa-spin" />
          )}

          {status === "available" && (
            <Icon name="circle-check" />
          )}

          {status === "taken" && (
            <Icon name="circle-xmark" />
          )}
        </label>

        <button
          className="claim-button"
          type="submit"
          disabled={status !== "available"}
        >
          <Icon name="fingerprint" />

          Claim
        </button>
      </form>

      <div
        className={`claim-status ${status}`}
        role="status"
        aria-live="polite"
      >
        {status === "idle" && (
          <>
            <Icon name="check" />

            Completely free

            <span>·</span>

            No login required
          </>
        )}

        {status === "short" &&
          "Use at least 3 characters."}

        {status === "checking" &&
          "Checking availability…"}

        {status === "available" &&
          `@${name} is available!`}

        {status === "taken" &&
          "That username is taken. Try another."}

        {status === "error" && (
          <>
            Couldn’t check your username.

            <button type="button" onClick={retry}>
              Retry
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================
   PROFILE AVATARS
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

/* =========================================
   MONGODB ANIMATED PROFILE COUNT
   ========================================= */

function ProfileCount({ total, paused }) {
  const [displayCount, setDisplayCount] = useState(total);

  useEffect(() => {
    if (total == null) return;

    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplayCount(total);
      return;
    }

    const duration = 1800;
    const start = performance.now();

    let frame;

    function animate(now) {
      const progress = Math.min(
        (now - start) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 4);

      setDisplayCount(
        Math.round(total * eased)
      );

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [total, paused]);

  if (total == null) {
    return (
      <div className="profile-count">
        <Avatars />

        <div className="count-unavailable">
          Profile count unavailable
        </div>
      </div>
    );
  }

  return (
    <div className="profile-count">
      <Avatars />

      <div className="count-text">
        <strong>
          {displayCount?.toLocaleString("en-US")}
        </strong>

        <span>profiles created</span>
      </div>

      <small>
        And counting
        {DEMO_COUNTER && " · Demo"}
      </small>
    </div>
  );
}

/* =========================================
   MEET LINKITIN ANIMATION
   ========================================= */

function LinkFlow() {
  return (
    <div
      className="link-flow"
      role="img"
      aria-label="Personal details, social profiles, favourite music and promotions come together into one shareable link."
    >
      <div className="flow-profile">
        <strong>Samarth GS</strong>

        <p>
          Hi, I’m Samarth from Sagara. I build websites,
          create things and share what I love.
        </p>
      </div>

      <div className="flow-stream">
        {FLOW.map(([icon, text, color], index) => {
          const row = Math.floor(index / 3);
          const column = index % 3;

          return (
            <div
              className="flow-item"
              key={text}
              style={{
                "--delay": `${index * 0.16}s`,
                "--move": `${(1.5 - row) * 58}px`,
                "--side": `${(1 - column) * 100}%`,
              }}
            >
              <i className={icon} style={{ color }} />

              <span>{text}</span>
            </div>
          );
        })}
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

/* =========================================
   FEATURE LAYOUT
   ========================================= */

function Feature({
  id,
  label,
  title,
  text,
  reverse = false,
  children,
}) {
  return (
    <section
      id={id}
      className={`feature ${reverse ? "reverse" : ""}`}
    >
      <Reveal className="feature-copy">
        <div className="eyebrow">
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

/* =========================================
   AI BIO
   ========================================= */

function BioDemo({ paused }) {
  const text =
    "Hi, I’m Samarth from Sagara. I’m a full-stack developer who enjoys building websites, exploring new technology and turning simple ideas into useful experiences.";

  const [length, setLength] = useState(0);

  useEffect(() => {
    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setLength(text.length);
      return;
    }

    let timer;
    let index = 0;

    function type() {
      index++;

      setLength(index);

      if (index < text.length) {
        timer = setTimeout(type, 27);
      } else {
        timer = setTimeout(() => {
          index = 0;

          setLength(0);

          type();
        }, 3500);
      }
    }

    timer = setTimeout(type, 600);

    return () => clearTimeout(timer);
  }, [paused]);

  return (
    <div className="bio-demo">
      <small>Your words</small>

      <div className="example-input">
        Samarth, Sagara, full-stack developer
      </div>

      <div className="example-title">
        <Icon name="wand-magic-sparkles" />

        AI bio example
      </div>

      <p>
        {text.slice(0, length)}

        <span className="cursor" />
      </p>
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
    2700,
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

      <small>
        Explore 60+ badges when creating your page.
      </small>
    </div>
  );
}

/* =========================================
   SOCIAL ICONS
   ========================================= */

function SocialDemo() {
  return (
    <div className="social-marquee">
      {[SOCIALS.slice(0, 7), SOCIALS.slice(7)].map(
        (row, index) => (
          <div
            key={index}
            className={`social-track ${
              index ? "backward" : ""
            }`}
          >
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="social-group"
                aria-hidden={copy === 1}
              >
                {row.map(([icon, label, color]) => (
                  <div key={label}>
                    <i
                      className={`fab fa-${icon}`}
                      style={{ color }}
                    />

                    <span>{label}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

/* =========================================
   CREATORS
   ========================================= */

function CreatorDemo({ paused }) {
  const [manual, setManual] = useState(false);

  const [index, setIndex] = useRotate(
    CREATORS.length,
    4000,
    paused || manual
  );

  const [icon, category, title, action, color] =
    CREATORS[index];

  return (
    <div
      className="creator-demo"
      style={{ "--creator": color }}
    >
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
        <small>{category}</small>

        <h3>{title}</h3>

        <div>
          <Icon name={icon} />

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

      <small>Explore example promotions</small>
    </div>
  );
}

/* =========================================
   SPOTIFY
   ========================================= */

function SongDemo() {
  return (
    <div className="song-demo">
      <i className="fab fa-spotify" />

      <small>FAVOURITE SONG</small>

      <strong>Stay</strong>

      <span>King</span>

      <a
        href="https://open.spotify.com/search/Stay%20King"
        target="_blank"
        rel="noopener noreferrer"
      >
        Find on Spotify

        <Icon name="arrow-up-right-from-square" />
      </a>
    </div>
  );
}

/* =========================================
   PERSONAL ADDRESS
   ========================================= */

function AddressDemo({ paused, username }) {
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
      <div>
        linkitin.site/
        <strong key={current}>{current}</strong>
      </div>

      <div className="address-line" />

      <p>Instagram bio · Business card · Résumé</p>
    </div>
  );
}

/* =========================================
   SHARING
   ========================================= */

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
    if (!navigator.share) return copy();

    try {
      await navigator.share({
        title: "Linkitin",
        url,
      });
    } catch (error) {
      if (error.name !== "AbortError") {
        await copy();
      }
    }
  }

  return (
    <div className="share-demo">
      <div className="share-url">
        <span>{url.replace("https://", "")}</span>

        <button
          onClick={() => copy()}
          aria-label="Copy link"
        >
          <Icon name="copy" />
        </button>
      </div>

      <div className="share-options">
        <button onClick={() => copy("Instagram bio")}>
          <i
            className="fab fa-instagram"
            style={{ color: "#d74979" }}
          />

          Instagram
        </button>

        <a
          href={`https://wa.me/?text=${encodeURIComponent(url)}`}
        >
          <i
            className="fab fa-whatsapp"
            style={{ color: "#219d5b" }}
          />

          WhatsApp
        </a>

        <a
          href={`https://t.me/share/url?url=${encodeURIComponent(url)}`}
        >
          <i
            className="fab fa-telegram"
            style={{ color: "#298fc6" }}
          />

          Telegram
        </a>

        <button onClick={() => copy("Snapchat profile")}>
          <i
            className="fab fa-snapchat"
            style={{ color: "#b58e00" }}
          />

          Snapchat
        </button>

        <button onClick={share}>
          <Icon name="share-nodes" />

          More
        </button>
      </div>

      <p role="status">
        {note ||
          (me
            ? "Share your profile."
            : "Try sharing Linkitin.")}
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
      <small>PROFILE VIEWS · DEMO</small>

      <strong>2,840</strong>

      <svg
        viewBox="0 0 360 125"
        aria-label="Example profile activity"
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
      <strong key={SEARCHES[index]}>
        {SEARCHES[index]}
      </strong>

      <div className="example-input">
        <Icon name="magnifying-glass" />

        Samarth developer Sagara
      </div>

      <small>linkitin.site/samarth</small>

      <h3>Samarth — Full-stack developer</h3>

      <p>
        Explore Samarth’s work, social profiles and skills.
      </p>

      <small>
        Example result · Placement isn’t guaranteed
      </small>
    </div>
  );
}

/* =========================================
   HOME PAGE
   ========================================= */

export default function Home({ profileCount }) {
  const [name, setName] = useState("");
  const [me, setMe] = useState("");
  const [paused, setPaused] = useState(false);

  const availability = useUsername(name, me);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("mws_v6") || "null"
      );

      if (
        /^[a-z0-9_-]{3,24}$/i.test(
          saved?.username || ""
        )
      ) {
        setMe(saved.username);
      }
    } catch {}

    const params = new URLSearchParams(
      window.location.search
    );

    const username = params.get("username");

    if (username) {
      setName(
        username
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, "")
          .slice(0, 24)
      );
    }

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      setPaused(true);
    }
  }, []);

  const claimProps = {
    name,
    setName,
    me,
    availability,
  };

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

        <meta
          name="description"
          content={DESC}
        />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta
          name="theme-color"
          content="#f5eef6"
        />

        <meta
          name="robots"
          content="index,follow,max-image-preview:large"
        />

        <meta name="author" content="Samartha GS" />

        <link rel="canonical" href={SITE} />

        <link rel="icon" href="/icon.png" />

        <link rel="manifest" href="/manifest.json" />

        <meta
          property="og:title"
          content="Linkitin — Everything you are, in one link"
        />

        <meta property="og:type" content="website" />

        <meta property="og:url" content={SITE} />

        <meta property="og:site_name" content="Linkitin" />

        <meta property="og:description" content={DESC} />

        <meta
          property="og:image"
          content={`${SITE}/og-image.png`}
        />

        <meta
          name="twitter:card"
          content="summary_large_image"
        />

        <meta
          name="twitter:title"
          content="Linkitin"
        />

        <meta
          name="twitter:description"
          content={DESC}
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

      <div className={`lk ${paused ? "paused" : ""}`}>
        <main>
          {/* WELCOME */}

          <section className="hero" id="home">
            <div className="hero-bg" />

            <div className="hero-main">
              <h1 aria-label="Linkitin">
                {"Linkitin".split("").map((letter, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    style={{
                      "--delay": `${index * 0.1}s`,
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </h1>

              <p className="hero-description">
                One link for who you are, what you do and
                everything you love.
              </p>

              <Claim {...claimProps} />

              <ProfileCount
                total={profileCount}
                paused={paused}
              />
            </div>

            <a className="scroll-link" href="#how">
              See how it works

              <Icon name="chevron-down" />
            </a>
          </section>

          {/* MEET LINKITIN */}

          <section className="intro" id="how">
            <Reveal>
              <div className="eyebrow">
                Meet Linkitin
              </div>

              <h2>One page for all of you.</h2>

              <p>
                Imagine meeting someone new. Instead of sending
                them your Instagram, portfolio, shop and favourite
                music separately, send one link. Linkitin brings
                your story, your work and everything you love
                together on your own personal page.
              </p>
            </Reveal>

            <Reveal className="flow-holder">
              {(active) => active ? <LinkFlow /> : null}
            </Reveal>
          </section>

          <div className="features">
            <Feature
              id="ai"
              label="AI-assisted bio"
              title="A few words are enough."
              text="Start with your name, interests and what you do. Turn those little details into a personal introduction."
            >
              <BioDemo paused={paused} />
            </Feature>

            <Feature
              id="badges"
              label="Personal badges"
              title="What describes you?"
              text="Developer, editor, traveller or something completely different. Explore more than 60 badges and find one that feels right."
              reverse
            >
              <BadgeDemo paused={paused} />
            </Feature>

            <Feature
              id="socials"
              label="Social connections"
              title="Find you everywhere."
              text="From Snapchat streaks to YouTube subscribers. Give people an easy way to connect with you on their favourite platforms."
            >
              <SocialDemo />
            </Feature>

            <Feature
              id="creators"
              label="Creators and businesses"
              title="Give your work an audience."
              text="Sell your collection, take paid editing requests, promote your next performance or invite brands to collaborate."
              reverse
            >
              <CreatorDemo paused={paused} />
            </Feature>

            <Feature
              id="music"
              label="Favourite song"
              title="What’s on repeat?"
              text="Sometimes one song says more than an entire introduction. Share the Spotify track you can’t stop listening to."
            >
              <SongDemo />
            </Feature>

            <Feature
              id="address"
              label="Your personal address"
              title={
                <>
                  Easy to remember.
                  <br />
                  Hard to forget.
                </>
              }
              text="Choose your name once. Put it in your Instagram bio, on a business card or your résumé."
              reverse
            >
              <AddressDemo
                username={me || name}
                paused={paused}
              />
            </Feature>

            <Feature
              id="share"
              label="Share anywhere"
              title="Every conversation starts somewhere."
              text="Send your page through WhatsApp or Telegram, add it to your social bios or let someone scan your QR code."
            >
              <ShareDemo me={me} />
            </Feature>

            <Feature
              id="analytics"
              label="Your analytics"
              title="See what people love."
              text="Discover how many people visit your page, which links they open and how often they share your work."
              reverse
            >
              <AnalyticsDemo />
            </Feature>

            <Feature
              id="discover"
              label="Search and discovery"
              title="Help the world find you."
              text="A clear public profile gives search engines context about you. Eligible pages may appear in Google and web-backed answers from ChatGPT, Gemini and other services."
            >
              <DiscoverDemo paused={paused} />
            </Feature>

            <Feature
              id="privacy"
              label="Privacy and access"
              title="You choose what to share."
              text="Decide what belongs on your public page. Keep your original browser’s data to retain your editing access."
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

          {/* GROWTH */}

          <section className="growth">
            <Reveal>
              <h2>
                Grow yourself.
                <br />
                Grow together.
              </h2>

              <p>
                Meet a collaborator, discover a creator or
                find your next customer.
              </p>

              <Avatars />
            </Reveal>
          </section>

          {/* FINAL CLAIM */}

          <section className="ending">
            <Reveal>
              <h2>
                Your link.
                <br />
                Your world.
              </h2>

              <p>
                Make a little corner of the internet yours.
              </p>

              <Claim {...claimProps} />
            </Reveal>
          </section>
        </main>

        {/* FOOTER */}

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

                <a href={me ? "/create" : "#home"}>
                  {me ? "Manage page" : "Create page"}
                </a>
              </div>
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
              <Icon name="bug" /> Report a bug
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
          className="motion-toggle"
          aria-label={
            paused
              ? "Play animations"
              : "Pause animations"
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
   COMPLETE STYLES
   ========================================= */

const CSS = `
*{
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  scroll-padding-top:20px;
}

body{
  margin:0;
  background:#fff;
  color:#151515;
  -webkit-font-smoothing:antialiased;
  -moz-osx-font-smoothing:grayscale;
}

.lk{
  font:400 17px/1.6 'DM Sans',sans-serif;
  overflow:clip;
  --heading:'Plus Jakarta Sans',sans-serif;
}

.lk h1,
.lk h2,
.lk h3,
.lk p{
  margin:0;
}

.lk h1,
.lk h2,
.lk h3{
  font-family:var(--heading);
}

.lk a{
  text-decoration:none;
  color:inherit;
}

.lk button,
.lk input{
  font:inherit;
  color:inherit;
  -webkit-tap-highlight-color:transparent;
}

.lk button{
  background:none;
  border:0;
  padding:0;
  cursor:pointer;
}

.lk :focus-visible{
  outline:3px solid #aa8cca;
  outline-offset:4px;
}

.lk ::selection{
  background:#eadff7;
}

.lk small{
  font-size:13px;
  color:#888;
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
  text-align:center;
  padding:0 22px;
}

.hero-bg{
  position:absolute;
  inset:0;
  z-index:-1;
  overflow:hidden;
  background:linear-gradient(
    180deg,
    #f6eff7,
    #fff 82%
  );
}

.hero-bg:before{
  content:"";
  position:absolute;
  inset:-14%;
  background:
    radial-gradient(
      ellipse at 76% 14%,
      #f5d3c5,
      transparent 43%
    ),
    radial-gradient(
      ellipse at 20% 15%,
      #e0d1ef,
      transparent 45%
    ),
    radial-gradient(
      ellipse at 78% 38%,
      #f8e3ec,
      transparent 43%
    );
  mask-image:linear-gradient(#000 20%,transparent 75%);
  -webkit-mask-image:linear-gradient(#000 20%,transparent 75%);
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
  padding:100px 0 38px;
}

.hero h1{
  font-size:clamp(80px,11vw,150px);
  font-weight:800;
  line-height:1.13;
  letter-spacing:-.079em;
  padding-right:.07em;
  color:#111;
}

.hero h1 span{
  display:inline-block;
  animation:wave 5.6s ease-in-out infinite;
  animation-delay:var(--delay);
}

.hero-description{
  max-width:470px;
  margin:26px auto 30px!important;
  font-size:clamp(18px,2vw,22px);
  color:#555;
  letter-spacing:-.025em;
  line-height:1.55;
  text-wrap:balance;
}

.scroll-link{
  display:flex;
  align-items:center;
  gap:9px;
  color:#777!important;
  font-size:13px;
  font-weight:600;
  padding:12px 0 36px;
}

.scroll-link i{
  font-size:11px;
  animation:bounce 2.5s infinite;
}

/* CLAIM */

.claim-wrap{
  width:100%;
  max-width:510px;
  margin-inline:auto;
}

.claim-form{
  display:flex;
  gap:8px;
  width:100%;
}

.username{
  flex:1;
  min-width:0;
  display:flex;
  align-items:center;
  padding:0 16px;
  background:#fff;
  border:1px solid #ddd;
  border-radius:15px;
  color:#777;
  font-size:16px;
  letter-spacing:-.02em;
  transition:border-color .25s,box-shadow .25s;
}

.username>span{
  white-space:nowrap;
}

.username input{
  width:100%;
  min-width:0;
  flex:1;
  height:52px;
  border:0;
  background:none;
  outline:0!important;
  padding:0;
  font-size:16px;
  font-weight:600;
  color:#151515;
}

.username input::placeholder{
  color:#aaa;
  font-weight:400;
}

.username:focus-within{
  border-color:#bca9d1;
  box-shadow:0 0 0 4px #f3edf8;
}

.username>i{
  font-size:14px;
  margin-left:5px;
}

.username.available{
  border-color:#ad90c9;
}

.username.available i{
  color:#8656b5;
}

.username.taken{
  border-color:#d99ba5;
}

.username.taken i{
  color:#bd4254;
}

.claim-button,
.dark-button{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:9px;
  background:#151515!important;
  color:#fff!important;
  border-radius:15px;
  padding:0 21px!important;
  font-size:15px!important;
  font-weight:700!important;
  min-height:54px;
  white-space:nowrap;
  transition:transform .25s,background .25s;
}

.claim-button:disabled{
  cursor:default;
  background:#313131!important;
}

.claim-button:not(:disabled):hover,
.dark-button:hover{
  transform:translateY(-2px);
  background:#292929!important;
}

.claim-button:not(:disabled):active{
  transform:scale(.94);
}

.claim-button .fa-fingerprint{
  font-size:20px;
  animation:fingerprint 4s infinite;
}

.claim-status{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:7px;
  color:#717171;
  font-size:13px;
  margin-top:12px;
  min-height:24px;
  overflow-wrap:anywhere;
}

.claim-status i{
  color:#9766bd;
  font-size:11px;
}

.claim-status.available{
  color:#7950a5;
  font-weight:600;
}

.claim-status.taken,
.claim-status.error{
  color:#b43848;
}

.claim-status button{
  font-weight:700;
  text-decoration:underline;
}

.owner-actions{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:20px;
  font-size:14px;
}

/* PROFILE COUNT */

.profile-count{
  display:flex;
  flex-direction:column;
  align-items:center;
  margin-top:35px;
  animation:fadeUp .8s .3s both;
}

.avatars{
  display:flex;
  justify-content:center;
}

.avatars span{
  width:31px;
  height:31px;
  border:2px solid white;
  border-radius:50%;
  display:grid;
  place-items:center;
  font-size:11px;
  font-weight:800;
  box-shadow:0 3px 8px #00000008;
  animation:avatar .65s backwards;
  animation-delay:var(--delay);
  transition:transform .25s;
}

.avatars span+span{
  margin-left:-7px;
}

.avatars span:hover{
  transform:translateY(-4px);
  z-index:3;
}

.count-text{
  display:flex;
  align-items:baseline;
  gap:5px;
  margin-top:8px;
}

.count-text strong{
  color:#151515;
  font-size:18px;
  font-weight:800;
  letter-spacing:-.035em;
  font-variant-numeric:tabular-nums;
}

.count-text span{
  font-size:13px;
  color:#666;
}

.profile-count small{
  font-size:11px;
  color:#888;
}

.count-unavailable{
  font-size:12px;
  color:#888;
  margin-top:9px;
}

/* HEADINGS */

.lk h2{
  font-size:clamp(38px,5vw,64px);
  line-height:1.15;
  letter-spacing:-.048em;
  font-weight:800;
  text-wrap:balance;
}

.eyebrow{
  font-size:15px;
  font-weight:600;
  color:#8058aa;
  margin-bottom:17px;
  letter-spacing:-.01em;
}

/* INTRO */

.intro{
  max-width:1000px;
  margin:auto;
  text-align:center;
  padding:105px 22px 75px;
}

.intro>.reveal>p{
  max-width:730px;
  margin:23px auto 0;
  font-size:clamp(17px,2vw,21px);
  color:#666;
  line-height:1.75;
  letter-spacing:-.018em;
}

.flow-holder{
  height:480px;
  margin-top:35px;
}

.link-flow{
  position:relative;
  height:100%;
  max-width:640px;
  margin:auto;
  overflow:hidden;
}

.flow-profile{
  margin:20px auto 30px;
  max-width:390px;
  animation:person 11s ease infinite both;
}

.flow-profile strong{
  font-size:25px;
  font-weight:800;
  letter-spacing:-.04em;
}

.flow-profile p{
  font-size:15px;
  color:#666;
  line-height:1.6;
  margin-top:8px;
}

.flow-stream{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  max-width:550px;
  margin:auto;
}

.flow-item{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  min-height:58px;
  font-size:14px;
  font-weight:500;
  color:#555;
  animation:collect 11s cubic-bezier(.45,0,.25,1) infinite both;
  animation-delay:var(--delay);
}

.flow-item i{
  font-size:23px;
}

.flow-merge,
.flow-address,
.flow-plane{
  position:absolute;
  top:50%;
  left:50%;
  display:flex;
  align-items:center;
  justify-content:center;
}

.flow-merge{
  width:56px;
  height:56px;
  border-radius:50%;
  background:#151515;
  color:#fff;
  font-size:23px;
  animation:merge 11s ease infinite both;
}

.flow-address{
  white-space:nowrap;
  background:#151515;
  color:#fff;
  border-radius:16px;
  padding:15px 23px;
  gap:10px;
  font-size:17px;
  font-weight:600;
  animation:addressShow 11s ease infinite both;
}

.flow-plane{
  font-size:40px;
  color:#8358b2;
  animation:plane 11s ease infinite both;
}

/* FEATURES */

.features{
  max-width:1120px;
  margin:auto;
  padding:0 32px;
}

.feature{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:center;
  gap:clamp(45px,8vw,100px);
  padding:105px 0;
  border-top:1px solid #eee;
}

.feature.reverse .feature-copy{
  order:2;
}

.feature-copy>p{
  font-size:clamp(17px,1.7vw,20px);
  line-height:1.72;
  letter-spacing:-.015em;
  color:#666;
  margin-top:22px;
}

.feature-art{
  width:100%;
  max-width:470px;
  min-width:0;
  min-height:310px;
  display:flex;
  align-items:center;
  justify-content:center;
  margin:auto;
}

.feature-art>div{
  width:100%;
}

.reveal.entered{
  animation:fadeUp .7s cubic-bezier(.2,.7,.3,1) both;
}

/* AI BIO */

.example-input{
  display:flex;
  align-items:center;
  gap:12px;
  padding:15px 0;
  border-bottom:1px solid #e8e8e8;
  font-size:16px;
  color:#555;
}

.example-input i{
  color:#9162bb;
}

.example-title{
  display:flex;
  align-items:center;
  gap:9px;
  margin:24px 0 12px;
  font-size:14px;
  font-weight:600;
  color:#8656b5;
}

.bio-demo>p{
  min-height:175px;
  font-size:19px;
  line-height:1.7;
  color:#444;
  letter-spacing:-.015em;
}

.cursor{
  display:inline-block;
  width:2px;
  height:1em;
  background:#9566bc;
  animation:blink 1s steps(1) infinite;
}

/* BADGES */

.badge-demo{
  text-align:center;
}

.badge-stage{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:16px;
  min-height:110px;
}

.main-badge{
  display:inline-flex;
  align-items:center;
  gap:12px;
  border:1.5px solid currentColor;
  border-radius:50px;
  padding:14px 23px;
  font-size:22px;
  font-weight:700;
  animation:badge .5s ease both;
}

.badge-line{
  height:1px;
  width:30px;
  background:#e6deed;
}

.badge-options{
  display:flex;
  flex-wrap:wrap;
  justify-content:center;
  gap:8px 18px;
  margin:20px 0;
}

.badge-options button{
  display:flex;
  align-items:center;
  gap:7px;
  font-size:14px;
  color:#777;
  padding:6px 0;
  border-bottom:1px solid transparent;
}

.badge-options button[aria-pressed=true]{
  color:#151515;
  border-color:#bda5d6;
  font-weight:700;
}

/* SOCIALS */

.social-marquee{
  overflow:hidden;
  padding:25px 0;
  display:flex;
  flex-direction:column;
  gap:44px;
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
  animation:marquee 28s linear infinite;
}

.social-track.backward{
  animation-direction:reverse;
}

.social-group{
  display:flex;
  flex-shrink:0;
}

.social-group>div{
  width:100px;
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:10px;
  font-size:13px;
  color:#777;
}

.social-group i{
  font-size:35px;
}

.social-marquee:hover .social-track{
  animation-play-state:paused;
}

/* CREATORS */

.creator-demo{
  text-align:center;
}

.creator-tabs{
  display:flex;
  justify-content:center;
  gap:20px;
  margin-bottom:25px;
}

.creator-tabs button{
  width:43px;
  height:43px;
  font-size:20px;
  color:#aaa;
  border-bottom:2px solid transparent;
  transition:.25s;
}

.creator-tabs button[aria-pressed=true]{
  border-color:var(--creator);
  color:var(--creator);
  transform:translateY(-4px);
}

.creator-example{
  min-height:210px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  animation:fadeUp .55s both;
}

.creator-example small{
  color:var(--creator);
  font-weight:600;
}

.creator-example h3{
  font-size:clamp(28px,3vw,38px);
  max-width:370px;
  line-height:1.2;
  letter-spacing:-.04em;
  margin:11px 0 23px;
}

.creator-example>div{
  display:flex;
  align-items:center;
  gap:12px;
  color:var(--creator);
  font-size:15px;
  font-weight:700;
}

.creator-example>div i:last-child{
  font-size:11px;
}

.creator-progress{
  display:flex;
  justify-content:center;
  gap:6px;
  margin:18px 0 12px;
}

.creator-progress span{
  width:17px;
  height:3px;
  border-radius:10px;
  background:#e9e9e9;
  transition:.3s;
}

.creator-progress .active{
  width:35px;
  background:var(--creator);
}

/* SPOTIFY */

.song-demo{
  display:flex;
  flex-direction:column;
  align-items:center;
  text-align:center;
  gap:6px;
}

.song-demo>i{
  font-size:54px;
  color:#199d50;
  margin-bottom:16px;
}

.song-demo small{
  font-size:10px;
  letter-spacing:.1em;
  font-weight:700;
}

.song-demo strong{
  font-family:var(--heading);
  font-size:36px;
  letter-spacing:-.04em;
  line-height:1.3;
}

.song-demo>span{
  font-size:17px;
  color:#777;
}

.song-demo a{
  display:flex;
  align-items:center;
  gap:8px;
  font-size:14px;
  font-weight:600;
  color:#555;
  margin-top:15px;
}

.song-demo a i{
  font-size:11px;
}

/* ADDRESS */

.address-demo{
  text-align:center;
}

.address-demo>div:first-child{
  font-family:var(--heading);
  font-size:clamp(22px,2.7vw,34px);
  letter-spacing:-.04em;
  color:#999;
  overflow-wrap:anywhere;
}

.address-demo strong{
  display:inline-block;
  max-width:100%;
  color:#151515;
  animation:fadeUp .5s both;
}

.address-line{
  height:2px;
  width:80%;
  margin:15px auto 25px;
  background:#eaeaea;
}

.address-line:after{
  display:block;
  content:"";
  height:100%;
  background:#af91c8;
  transform-origin:left;
  animation:underline 2.6s infinite;
}

.address-demo p{
  font-size:13px;
  color:#777;
}

/* SHARING */

.share-url{
  display:flex;
  align-items:center;
  gap:13px;
  padding:14px 0;
  border-bottom:1px solid #e8e8e8;
}

.share-url>span{
  flex:1;
  overflow-wrap:anywhere;
  font-weight:600;
}

.share-url button{
  padding:10px;
}

.share-options{
  display:flex;
  justify-content:space-between;
  gap:6px;
  margin-top:28px;
}

.share-options button,
.share-options a{
  flex:1;
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:10px;
  font-size:12px;
  color:#777;
  transition:transform .25s;
}

.share-options button:hover,
.share-options a:hover{
  transform:translateY(-4px);
}

.share-options i{
  font-size:28px;
}

.share-demo>p{
  text-align:center;
  color:#888;
  font-size:13px;
  margin-top:23px;
  overflow-wrap:anywhere;
}

/* ANALYTICS */

.analytics-demo>strong{
  display:block;
  font-family:var(--heading);
  font-size:35px;
  letter-spacing:-.05em;
}

.analytics-demo svg{
  width:100%;
  display:block;
  margin:18px 0;
}

.chart-path{
  stroke-dasharray:600;
  stroke-dashoffset:600;
  animation:chartDraw 2.3s ease forwards;
}

.analytics-numbers{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  border-top:1px solid #eee;
  padding-top:18px;
}

.analytics-numbers>div{
  display:flex;
  flex-direction:column;
}

.analytics-numbers span{
  font-size:13px;
  color:#777;
}

.analytics-numbers b{
  font-size:22px;
}

/* SEARCH */

.discover-demo>strong{
  display:block;
  text-align:center;
  font-family:var(--heading);
  font-size:35px;
  letter-spacing:-.05em;
  animation:fadeUp .5s both;
}

.discover-demo .example-input{
  margin-bottom:20px;
}

.discover-demo h3{
  font-size:20px;
  letter-spacing:-.025em;
  color:#3e64a3;
  margin:5px 0;
}

.discover-demo p{
  font-size:15px;
  color:#666;
  margin-bottom:15px;
}

/* PRIVACY */

.privacy-demo>div{
  display:flex;
  align-items:center;
  gap:15px;
  padding:18px 0;
  border-bottom:1px solid #ededed;
}

.privacy-demo>div:first-child{
  border-top:1px solid #ededed;
}

.privacy-demo span{
  flex:1;
  font-size:16px;
}

.privacy-demo i{
  color:#895eb6;
  width:22px;
  text-align:center;
}

.privacy-demo i:last-child{
  font-size:12px;
}

/* ENDING */

.growth,
.ending{
  max-width:1055px;
  margin:auto;
  text-align:center;
  border-top:1px solid #ededed;
  padding:100px 24px;
}

.growth p,
.ending>.reveal>p{
  font-size:19px;
  line-height:1.65;
  color:#666;
  max-width:550px;
  margin:22px auto 28px;
}

.growth .avatars span{
  width:40px;
  height:40px;
  font-size:14px;
}

.ending{
  padding-bottom:75px;
}

.ending h2{
  font-size:clamp(48px,7vw,85px);
}

/* FOOTER */

.footer{
  max-width:1105px;
  margin:auto;
  padding:0 25px 30px;
}

.footer-main{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  gap:35px;
  border-block:1px solid #e8e8e8;
  padding:30px 0;
}

.footer-brand>a{
  font-family:var(--heading);
  font-size:31px;
  font-weight:800;
  letter-spacing:-.06em;
}

.footer-brand p{
  font-size:14px;
  color:#777;
}

.footer-links{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:42px;
}

.footer-links>div{
  display:flex;
  flex-direction:column;
  gap:7px;
}

.footer-links strong{
  font-size:14px;
  margin-bottom:3px;
}

.footer-links a{
  font-size:13px;
  color:#777;
}

.footer-bottom{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:10px;
  flex-wrap:wrap;
  font-size:12px;
  color:#888;
  padding-top:18px;
}

.footer-bottom i{
  margin-right:4px;
}

.footer a:hover{
  color:#111;
}

/* MOTION CONTROL */

.motion-toggle{
  position:fixed;
  z-index:10;
  right:15px;
  bottom:calc(15px + env(safe-area-inset-bottom));
  width:35px;
  height:35px;
  border-radius:50%;
  background:#fffffff2!important;
  border:1px solid #e7e7e7!important;
  font-size:11px!important;
  color:#888!important;
}

.paused *,
.paused *:before,
.paused *:after{
  animation-play-state:paused!important;
}

.paused .reveal,
.paused .profile-count,
.paused .avatars span,
.paused .main-badge,
.paused .creator-example,
.paused .address-demo strong,
.paused .discover-demo>strong,
.paused .flow-item,
.paused .flow-profile{
  animation:none!important;
  opacity:1;
  transform:none;
}

.paused .flow-plane,
.paused .flow-merge,
.paused .flow-address{
  display:none;
}

.paused .chart-path{
  animation:none;
  stroke-dashoffset:0;
}

/* ANIMATIONS */

@keyframes sky{
  to{
    transform:translate3d(3%,2%,0) scale(1.07);
  }
}

@keyframes wave{
  0%,55%,100%{
    transform:translateY(0);
  }
  65%{
    transform:translateY(-.055em);
  }
  75%{
    transform:translateY(.012em);
  }
}

@keyframes fadeUp{
  from{
    opacity:0;
    transform:translateY(20px);
  }
  to{
    opacity:1;
    transform:none;
  }
}

@keyframes avatar{
  from{
    opacity:0;
    transform:translateX(18px) scale(.7);
  }
  to{
    opacity:1;
    transform:none;
  }
}

@keyframes bounce{
  50%{
    transform:translateY(5px);
  }
}

@keyframes fingerprint{
  0%,60%,100%{transform:scale(1)}
  72%{transform:scale(1.15)}
  84%{transform:scale(.95)}
}

@keyframes collect{
  0%{
    opacity:0;
    transform:translateY(18px) scale(.7);
  }
  6%,38%{
    opacity:1;
    transform:none;
  }
  50%{
    opacity:.7;
    transform:translate(var(--side),var(--move)) scale(.2);
  }
  53%,100%{
    opacity:0;
    transform:translate(var(--side),var(--move)) scale(0);
  }
}

@keyframes person{
  0%{
    opacity:0;
    transform:translateY(12px);
  }
  8%,45%{
    opacity:1;
    transform:none;
  }
  60%,100%{
    opacity:0;
    transform:translateY(150px) scale(.2);
  }
}

@keyframes merge{
  0%,65%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.2);
  }
  71%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1.1);
  }
  75%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1);
  }
  78%,100%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.7);
  }
}

@keyframes addressShow{
  0%,75%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.6);
  }
  80%,89%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1);
  }
  93%,100%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.7);
  }
}

@keyframes plane{
  0%,89%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.4);
  }
  93%{
    opacity:1;
    transform:translate(-50%,-50%) scale(1);
  }
  96%{
    opacity:1;
    transform:translate(65px,-85px) rotate(-8deg);
  }
  100%{
    opacity:0;
    transform:translate(155px,-180px) scale(.6);
  }
}

@keyframes badge{
  from{
    opacity:0;
    transform:scale(.8) rotate(-4deg);
  }
  to{
    opacity:1;
    transform:none;
  }
}

@keyframes blink{
  50%{opacity:0}
}

@keyframes marquee{
  to{transform:translateX(-50%)}
}

@keyframes chartDraw{
  to{stroke-dashoffset:0}
}

@keyframes underline{
  0%{transform:scaleX(0)}
  65%{transform:scaleX(1)}
  100%{opacity:0}
}

/* TABLET */

@media(max-width:900px){
  .features{
    max-width:670px;
    padding:0 25px;
  }

  .feature{
    grid-template-columns:1fr;
    gap:35px;
    padding:78px 0;
  }

  .feature.reverse .feature-copy{
    order:0;
  }

  .footer-main{
    flex-direction:column;
    gap:23px;
  }

  .footer-links{
    width:100%;
    gap:18px;
  }
}

/* MOBILE */

@media(max-width:600px){
  .hero{
    padding:0 21px;
  }

  .hero-main{
    padding:clamp(95px,15svh,155px) 0 35px;
  }

  .hero h1{
    font-size:clamp(68px,17.8vw,96px);
  }

  .hero-description{
    font-size:17px;
    max-width:305px;
    margin:24px auto 26px!important;
  }

  .claim-wrap{
    max-width:355px;
  }

  .username{
    padding:0 11px;
    border-radius:14px;
    font-size:15px;
  }

  .username input{
    height:48px;
    font-size:16px;
  }

  .username>i{
    font-size:12px;
  }

  .claim-button{
    min-height:50px;
    padding:0 13px!important;
    font-size:14px!important;
    border-radius:14px;
    gap:7px;
  }

  .claim-button .fa-fingerprint{
    font-size:17px;
  }

  .claim-status{
    font-size:12px;
    margin-top:11px;
  }

  .profile-count{
    margin-top:32px;
  }

  .avatars span{
    width:29px;
    height:29px;
    font-size:10px;
  }

  .count-text strong{
    font-size:17px;
  }

  .count-text span{
    font-size:12px;
  }

  .profile-count small{
    font-size:10px;
  }

  .scroll-link{
    padding-bottom:calc(25px + env(safe-area-inset-bottom));
  }

  .intro{
    padding:85px 20px 65px;
  }

  .intro>.reveal>p{
    font-size:17px;
  }

  .lk h2{
    font-size:clamp(35px,9vw,46px);
  }

  .flow-holder{
    height:420px;
    margin-top:26px;
  }

  .flow-item{
    flex-direction:column;
    gap:4px;
    font-size:11px;
  }

  .flow-item i{
    font-size:22px;
  }

  .flow-profile strong{
    font-size:21px;
  }

  .flow-profile p{
    font-size:14px;
  }

  .flow-address{
    font-size:15px;
    padding:14px 18px;
  }

  .features{
    padding:0 21px;
  }

  .feature{
    padding:70px 0;
    gap:32px;
  }

  .feature-copy>p{
    font-size:17px;
    margin-top:18px;
  }

  .feature-art{
    min-height:290px;
  }

  .eyebrow{
    font-size:14px;
  }

  .bio-demo>p{
    font-size:17px;
  }

  .main-badge{
    font-size:20px;
    padding:13px 20px;
  }

  .badge-options{
    gap:7px 15px;
  }

  .badge-options button{
    font-size:13px;
  }

  .social-group>div{
    width:87px;
  }

  .social-group i{
    font-size:31px;
  }

  .creator-tabs{
    gap:14px;
  }

  .creator-tabs button{
    width:39px;
  }

  .creator-example{
    min-height:205px;
  }

  .share-options button,
  .share-options a{
    font-size:10px;
  }

  .share-options i{
    font-size:25px;
  }

  .analytics-numbers span{
    font-size:12px;
  }

  .growth{
    padding:80px 21px;
  }

  .ending{
    padding:75px 21px 55px;
  }

  .ending h2{
    font-size:clamp(45px,11vw,60px);
  }

  .growth p,
  .ending>.reveal>p{
    font-size:17px;
    margin:20px auto 25px;
  }

  .footer{
    padding:0 20px 58px;
  }

  .footer-main{
    padding:22px 0;
    gap:19px;
  }

  .footer-brand>a{
    font-size:28px;
  }

  .footer-brand p{
    font-size:13px;
  }

  .footer-links{
    gap:12px;
  }

  .footer-links strong{
    font-size:13px;
  }

  .footer-links a{
    font-size:12px;
  }

  .footer-bottom{
    font-size:11px;
    gap:8px;
  }
}

@media(max-width:360px){
  .hero{
    padding-inline:16px;
  }

  .hero h1{
    font-size:65px;
  }

  .claim-button{
    padding:0 11px!important;
  }

  .claim-button .fa-fingerprint{
    display:none;
  }

  .username{
    padding:0 10px;
  }

  .footer-links a{
    font-size:11px;
  }
}

@media(prefers-reduced-motion:reduce){
  html{
    scroll-behavior:auto;
  }

  .lk *,
  .lk *:before,
  .lk *:after{
    animation:none!important;
    transition:none!important;
  }

  .flow-plane,
  .flow-merge,
  .flow-address,
  .motion-toggle{
    display:none;
  }

  .chart-path{
    stroke-dashoffset:0;
  }

  .social-track{
    width:100%;
  }

  .social-group{
    width:100%;
    flex-wrap:wrap;
    gap:20px 0;
  }

  .social-group>div{
    width:25%;
  }

  .social-group[aria-hidden=true]{
    display:none;
  }

  .social-marquee{
    mask-image:none;
    -webkit-mask-image:none;
  }
}
`;
