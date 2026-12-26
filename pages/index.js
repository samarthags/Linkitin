import Head from "next/head";
import { useEffect, useRef, useState } from "react";

/* =========================================================
   LINKITIN
   Homepage
   ========================================================= */

const SITE = "https://linkitin.site";

const DESCRIPTION =
  "Create your free Linkitin profile. Share your social accounts, favourite Spotify song, personal badge, portfolio, products and everything you love through one memorable link.";

const SOCIALS = [
  ["fa-brands fa-instagram", "Instagram", "#d94676"],
  ["fa-brands fa-youtube", "YouTube", "#ed3434"],
  ["fa-brands fa-whatsapp", "WhatsApp", "#229b63"],
  ["fa-brands fa-snapchat", "Snapchat", "#191919"],
  ["fa-brands fa-telegram", "Telegram", "#289ad1"],
  ["fa-brands fa-github", "GitHub", "#171717"],
  ["fa-brands fa-linkedin", "LinkedIn", "#1769aa"],
  ["fa-brands fa-x-twitter", "X", "#171717"],
  ["fa-brands fa-discord", "Discord", "#5865f2"],
  ["fa-brands fa-pinterest", "Pinterest", "#df2334"],
  ["fa-brands fa-facebook", "Facebook", "#1877f2"],
  ["fa-brands fa-threads", "Threads", "#171717"],
  ["fa-brands fa-twitch", "Twitch", "#8653ce"],
  ["fa-brands fa-spotify", "Spotify", "#222222"],
];

const BADGES = [
  ["Developer", "fa-solid fa-code", "#8053b1"],
  ["Editor", "fa-solid fa-clapperboard", "#d05c6f"],
  ["Traveller", "fa-solid fa-plane", "#4483ba"],
  ["Student", "fa-solid fa-graduation-cap", "#9461bd"],
  ["Artist", "fa-solid fa-palette", "#bc6852"],
  ["Gamer", "fa-solid fa-gamepad", "#5f68b9"],
  ["Creator", "fa-solid fa-camera", "#b94e82"],
  ["Musician", "fa-solid fa-music", "#9660a8"],
];

const PROMOTIONS = [
  {
    title: "Shop my collection",
    subtitle: "New arrivals are here",
    icon: "fa-solid fa-bag-shopping",
    color: "#a36143",
    bg: "#f9eee7",
  },
  {
    title: "Watch my latest video",
    subtitle: "Like, share and subscribe",
    icon: "fa-brands fa-youtube",
    color: "#d74444",
    bg: "#fcecec",
  },
  {
    title: "Book a paid edit",
    subtitle: "Reels, videos and creative work",
    icon: "fa-solid fa-film",
    color: "#7953ad",
    bg: "#f0eafa",
  },
  {
    title: "Book me for a concert",
    subtitle: "Shows, events and performances",
    icon: "fa-solid fa-microphone-lines",
    color: "#a46184",
    bg: "#f9eaf2",
  },
  {
    title: "Work with me",
    subtitle: "Collaborations and partnerships",
    icon: "fa-solid fa-handshake",
    color: "#4873ad",
    bg: "#eaf1fb",
  },
];

const FLOW_ITEMS = [
  ["fa-solid fa-user", "Samartha GS", "#7956ac"],
  ["fa-brands fa-instagram", "Instagram", "#d94676"],
  ["fa-solid fa-camera", "My photos", "#6387b9"],
  ["fa-solid fa-cake-candles", "Birthday", "#c66f83"],
  ["fa-brands fa-spotify", "Stay · King", "#222222"],
  ["fa-brands fa-youtube", "Watch my video", "#da3a3a"],
  ["fa-solid fa-bag-shopping", "Shop now", "#a06c45"],
  ["fa-solid fa-code", "Developer", "#8058b8"],
  ["fa-brands fa-whatsapp", "Contact me", "#25815c"],
  ["fa-solid fa-gamepad", "Gaming", "#5466a0"],
  ["fa-solid fa-location-dot", "Sagara", "#ab695a"],
  ["fa-solid fa-heart", "My interests", "#cd5c89"],
];

const AVATARS = [
  ["S", "#eadffd", "#8051b4"],
  ["A", "#ffe3d7", "#ae5938"],
  ["R", "#dfebff", "#4675b7"],
  ["K", "#ffdeeb", "#b94d7c"],
  ["M", "#fff0c9", "#a47620"],
];

const DISCOVERY = [
  "Google",
  "ChatGPT",
  "Gemini",
  "Perplexity",
  "Bing",
  "Copilot",
];

const EXAMPLE_BIOS = [
  {
    input: "Developer, student, music and travelling",
    output:
      "Hi, I'm Samarth from Sagara. I build websites, explore new places and usually have a song playing while I code.",
  },
  {
    input: "Video editor, photography and storytelling",
    output:
      "I turn everyday moments into stories through photography and video. Always looking for my next creative project.",
  },
  {
    input: "Content creator, fashion and lifestyle",
    output:
      "Sharing outfits, everyday discoveries and a little of my life. Come along for the journey.",
  },
];

/* =========================================================
   HELPERS
   ========================================================= */

function clean(value) {
  return (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 24);
}

function getSavedProfile() {
  try {
    const data = JSON.parse(localStorage.getItem("mws_v6"));

    if (
      data &&
      typeof data.username === "string" &&
      /^[a-z0-9_-]{3,24}$/.test(data.username)
    ) {
      return data;
    }

    return null;
  } catch {
    return null;
  }
}

function countOf(data) {
  const n = data?.count;

  if (
    typeof n !== "number" ||
    !Number.isSafeInteger(n) ||
    n < 0
  ) {
    throw new Error("Invalid profile count");
  }

  return n;
}

function statusFor(name, result) {
  if (!name) return "empty";
  if (name.length < 3) return "short";

  return result?.name === name
    ? result.state
    : "checking";
}

/* =========================================================
   VIEWPORT ANIMATIONS
   ========================================================= */

function useVisible(threshold = 0.18) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(
          entry.isIntersecting &&
            entry.intersectionRatio >= threshold
        );
      },
      {
        threshold: [0, threshold],
      }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

function useRotation(length, delay, active) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active || length < 2) return;

    const timer = window.setInterval(() => {
      setIndex((previous) => (previous + 1) % length);
    }, delay);

    return () => window.clearInterval(timer);
  }, [length, delay, active]);

  return index;
}

/* =========================================================
   LIVE USERNAME CHECK
   ========================================================= */

function useUsername() {
  const [name, setName] = useState("");
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    const initial = clean(params.get("username"));

    if (initial) {
      setName(initial);
    }
  }, []);

  useEffect(() => {
    if (name.length < 3) {
      setResult(null);
      return;
    }

    let active = true;

    const controller = new AbortController();

    setResult({
      name,
      state: "checking",
    });

    const timer = window.setTimeout(async () => {
      const timeout = window.setTimeout(() => {
        controller.abort();
      }, 8000);

      try {
        const response = await fetch(
          "/api/check-username?username=" +
            encodeURIComponent(name),
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Username check failed");
        }

        const data = await response.json();

        if (typeof data.available !== "boolean") {
          throw new Error("Invalid username response");
        }

        if (active) {
          setResult({
            name,
            state: data.available
              ? "available"
              : "taken",
          });
        }
      } catch {
        if (active) {
          setResult({
            name,
            state: "error",
          });
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }, 400);

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [name, retry]);

  return {
    name,
    status: statusFor(name, result),

    change(value) {
      setName(clean(value));
    },

    retry() {
      setRetry((previous) => previous + 1);
    },
  };
}

/* =========================================================
   CLAIM INPUT
   ========================================================= */

function Claim({ username, id }) {
  const { name, status, change, retry } = username;

  const inputRef = useRef(null);

  const [busy, setBusy] = useState(false);

  const available = status === "available";

  useEffect(() => {
    function restore() {
      setBusy(false);
    }

    window.addEventListener("pageshow", restore);

    return () => {
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  function submit(event) {
    event.preventDefault();

    if (busy) return;

    if (!available) {
      inputRef.current?.focus();

      if (status === "error") {
        retry();
      }

      return;
    }

    setBusy(true);

    window.location.assign(
      "/create?username=" + encodeURIComponent(name)
    );
  }

  return (
    <div className="claimArea">
      <form
        className="claimForm"
        onSubmit={submit}
        noValidate
      >
        <label
          className={"usernameField " + status}
          htmlFor={id}
        >
          <span className="domain">
            linkitin.site/
          </span>

          <input
            id={id}
            ref={inputRef}
            type="text"
            value={name}
            placeholder="yourname"
            aria-label="Choose your Linkitin username"
            aria-describedby={id + "-status"}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            autoCapitalize="none"
            maxLength={24}
            onChange={(event) =>
              change(event.target.value)
            }
          />

          {status === "checking" && (
            <span
              className="spinner"
              aria-hidden="true"
            />
          )}

          {status === "available" && (
            <i
              className="fa-solid fa-circle-check"
              aria-hidden="true"
            />
          )}

          {status === "taken" && (
            <i
              className="fa-solid fa-circle-xmark"
              aria-hidden="true"
            />
          )}
        </label>

        <button
          type="submit"
          className="claimButton"
          aria-label="Claim my Linkitin link"
          disabled={busy || status === "checking"}
        >
          {busy ? (
            <span className="spinner whiteSpinner" />
          ) : (
            <>
              <i
                className="fa-solid fa-fingerprint"
                aria-hidden="true"
              />

              <span>Claim</span>
            </>
          )}
        </button>
      </form>

      <div
        className={"claimStatus " + status}
        id={id + "-status"}
        role="status"
        aria-live="polite"
      >
        {status === "empty" && (
          <>
            <i className="fa-solid fa-check" />
            Completely free
            <span className="separator">·</span>
            No login required
          </>
        )}

        {status === "short" &&
          "Use at least 3 characters."}

        {status === "checking" &&
          "Checking your username…"}

        {status === "available" &&
          "@" + name + " is available!"}

        {status === "taken" &&
          "That username is taken. Try another."}

        {status === "error" && (
          <>
            Couldn't check your username.
            <button
              type="button"
              className="retryButton"
              onClick={retry}
            >
              Retry
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   LIVE PROFILE COUNTER
   ========================================================= */

function ProfileCount({ paused }) {
  const [total, setTotal] = useState(null);
  const [display, setDisplay] = useState(null);

  const previous = useRef(null);

  useEffect(() => {
    let active = true;
    let loading = false;
    let controller;

    async function loadCount() {
      if (loading || document.hidden) return;

      loading = true;

      controller = new AbortController();

      const timeout = window.setTimeout(() => {
        controller.abort();
      }, 8000);

      try {
        const response = await fetch(
          "/api/profile-count",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Counter unavailable");
        }

        const data = await response.json();

        const count = countOf(data);

        if (active) {
          setTotal(count);
        }
      } catch {
        // The homepage remains usable if the API fails.
      } finally {
        window.clearTimeout(timeout);
        loading = false;
      }
    }

    loadCount();

    const interval = window.setInterval(
      loadCount,
      30000
    );

    document.addEventListener(
      "visibilitychange",
      loadCount
    );

    window.addEventListener("pageshow", loadCount);

    return () => {
      active = false;

      controller?.abort();

      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        loadCount
      );

      window.removeEventListener(
        "pageshow",
        loadCount
      );
    };
  }, []);

  useEffect(() => {
    if (total === null) return;

    const from =
      previous.current === null
        ? Math.max(0, total - 85)
        : previous.current;

    previous.current = total;

    if (paused) {
      setDisplay(total);
      return;
    }

    const start = performance.now();

    let frame;

    function animate(now) {
      const progress = Math.min(
        1,
        (now - start) / 1200
      );

      const eased = 1 - Math.pow(1 - progress, 4);

      setDisplay(
        Math.round(from + (total - from) * eased)
      );

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [total, paused]);

  return (
    <div className="profileCount">
      <div className="avatars" aria-hidden="true">
        {AVATARS.map(([letter, bg, color], index) => (
          <span
            key={letter}
            style={{
              background: bg,
              color,
              animationDelay: index * 120 + "ms",
            }}
          >
            {letter}
          </span>
        ))}
      </div>

      {total !== null ? (
        <>
          <div className="countNumber">
            <strong>
              {(display ?? total).toLocaleString("en-US")}
            </strong>

            <span>profiles created</span>
          </div>

          <p>And still counting.</p>
        </>
      ) : (
        <p className="countFallback">
          Join the Linkitin community.
        </p>
      )}
    </div>
  );
}

/* =========================================================
   ANIMATED WORDMARK
   ========================================================= */

function Wordmark() {
  return (
    <h1 className="wordmark" aria-label="Linkitin">
      {"Linkitin".split("").map((letter, index) => (
        <span
          key={index}
          aria-hidden="true"
          style={{
            animationDelay: index * 110 + "ms",
          }}
        >
          {letter}
        </span>
      ))}
    </h1>
  );
}

/* =========================================================
   MEET LINKITIN ANIMATION
   ========================================================= */

function LinkAnimation({ active, paused }) {
  return (
    <div
      className={
        "linkAnimation " +
        (active ? "flowActive" : "")
      }
      aria-hidden="true"
    >
      {active && !paused ? (
        <>
          <div className="flowContent">
            <div className="flowBio">
              Hi, I'm Samarth from Sagara.
              <br />
              I build websites and love travelling.
            </div>

            <div className="flowItems">
              {FLOW_ITEMS.map(
                ([icon, title, color], index) => (
                  <div
                    className="flowItem"
                    key={title}
                    style={{
                      "--delay": index * 0.17 + "s",
                      "--start":
                        index % 2 === 0
                          ? "-24px"
                          : "24px",
                    }}
                  >
                    <i
                      className={icon}
                      style={{ color }}
                    />

                    <span>{title}</span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="mergeSymbol">
            <i className="fa-solid fa-link" />
          </div>

          <div className="formedLink">
            <span>linkitin.site/</span>
            <strong>samarth</strong>
          </div>

          <div className="flyingPlane">
            <i className="fa-solid fa-paper-plane" />
          </div>

          <div className="flowDestination">
            <i className="fa-brands fa-instagram" />
            <i className="fa-brands fa-whatsapp" />
            <i className="fa-brands fa-telegram" />
            <i className="fa-brands fa-snapchat" />
          </div>
        </>
      ) : (
        <div className="staticLink">
          <div className="staticIcons">
            <i className="fa-brands fa-instagram" />
            <i className="fa-brands fa-youtube" />
            <i className="fa-brands fa-spotify" />
            <i className="fa-solid fa-camera" />
          </div>

          <strong>linkitin.site/samarth</strong>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   FEATURE SECTION
   ========================================================= */

function Feature({
  id,
  label,
  title,
  text,
  children,
  reverse = false,
}) {
  const [ref, visible] = useVisible(0.12);

  return (
    <section
      ref={ref}
      id={id}
      className={
        "feature " +
        (visible ? "visible " : "") +
        (reverse ? "reverse" : "")
      }
    >
      <div className="featureText">
        <p className="eyebrow">{label}</p>

        <h2>{title}</h2>

        <p className="featureDescription">
          {text}
        </p>
      </div>

      <div className="featureVisual">
        {typeof children === "function"
          ? children(visible)
          : children}
      </div>
    </section>
  );
}

/* =========================================================
   AI BIO EXAMPLE
   ========================================================= */

function BioExample({ active }) {
  const index = useRotation(
    EXAMPLE_BIOS.length,
    7500,
    active
  );

  const example = EXAMPLE_BIOS[index];

  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (!active) {
      setTyped(example.output);
      return;
    }

    setTyped("");

    let position = 0;

    const timer = window.setInterval(() => {
      position += 2;

      setTyped(example.output.slice(0, position));

      if (position >= example.output.length) {
        window.clearInterval(timer);
      }
    }, 42);

    return () => window.clearInterval(timer);
  }, [active, example]);

  return (
    <div className="bioExample">
      <small>Your idea</small>

      <p className="bioInput">{example.input}</p>

      <div className="bioDivider">
        <i className="fa-solid fa-wand-magic-sparkles" />
      </div>

      <small>AI bio example</small>

      <p className="bioOutput">
        {typed}

        {active && (
          <span className="typingCursor" />
        )}
      </p>
    </div>
  );
}

/* =========================================================
   INTERACTIVE BADGES
   ========================================================= */

function BadgeExample({ active }) {
  const automatic = useRotation(
    BADGES.length,
    3200,
    active
  );

  const [selected, setSelected] = useState(null);

  const index = selected ?? automatic;

  const badge = BADGES[index];

  return (
    <div className="badgeExample">
      <div
        className="mainBadge"
        key={badge[0]}
        style={{
          color: badge[2],
          borderColor: badge[2],
        }}
      >
        <i className={badge[1]} />

        {badge[0]}
      </div>

      <div className="badgeOptions">
        {BADGES.map(([title, icon, color], i) => (
          <button
            key={title}
            type="button"
            aria-pressed={i === index}
            onClick={() =>
              setSelected(
                selected === i ? null : i
              )
            }
            style={
              i === index
                ? {
                    color,
                    borderColor: color,
                  }
                : undefined
            }
          >
            <i className={icon} />

            {title}
          </button>
        ))}
      </div>

      <small>
        Explore more badges when you create your page.
      </small>
    </div>
  );
}

/* =========================================================
   SOCIAL ANIMATION
   ========================================================= */

function SocialExample({ active }) {
  const rows = [
    SOCIALS.slice(0, 7),
    SOCIALS.slice(7),
  ];

  return (
    <div
      className={
        "socialExample " + (active ? "running" : "")
      }
    >
      {rows.map((row, index) => (
        <div className="socialTrack" key={index}>
          {[...row, ...row].map(
            ([icon, label, color], i) => (
              <div
                className="socialItem"
                key={label + i}
                aria-hidden={i >= row.length}
              >
                <i
                  className={icon}
                  style={{ color }}
                />

                <span>{label}</span>
              </div>
            )
          )}
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   CREATOR PROMOTIONS
   ========================================================= */

function CreatorExample({ active }) {
  const automatic = useRotation(
    PROMOTIONS.length,
    3500,
    active
  );

  const [selected, setSelected] = useState(null);

  const current = selected ?? automatic;

  const item = PROMOTIONS[current];

  return (
    <div className="creatorExample">
      <div
        className="creatorMain"
        key={item.title}
      >
        <div
          className="creatorIcon"
          style={{
            color: item.color,
            background: item.bg,
          }}
        >
          <i className={item.icon} />
        </div>

        <h3>{item.title}</h3>

        <p>{item.subtitle}</p>
      </div>

      <div className="creatorChoices">
        {PROMOTIONS.map((promotion, index) => (
          <button
            key={promotion.title}
            type="button"
            aria-label={promotion.title}
            aria-pressed={current === index}
            onClick={() =>
              setSelected(
                selected === index ? null : index
              )
            }
            style={
              current === index
                ? {
                    color: promotion.color,
                    background: promotion.bg,
                  }
                : undefined
            }
          >
            <i className={promotion.icon} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   SPOTIFY
   ========================================================= */

function SpotifyExample() {
  return (
    <div className="spotifyExample">
      <i className="fa-brands fa-spotify spotifyLogo" />

      <p>Favourite song</p>

      <h3>Stay</h3>

      <span>King</span>

      <a
        href="https://open.spotify.com/search/Stay%20King"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open in Spotify
        <i className="fa-solid fa-arrow-up-right-from-square" />
      </a>
    </div>
  );
}

/* =========================================================
   MEMORABLE LINK
   ========================================================= */

function AddressExample({ active }) {
  const names = [
    "samarth",
    "ananya",
    "rahul",
    "yourname",
  ];

  const current = useRotation(
    names.length,
    2600,
    active
  );

  return (
    <div className="addressExample">
      <span>linkitin.site</span>

      <strong key={names[current]}>
        /{names[current]}
      </strong>
    </div>
  );
}

/* =========================================================
   SHARING
   ========================================================= */

function ShareExample({ profile }) {
  const [message, setMessage] = useState("");

  const url = profile
    ? SITE + "/" + profile.username
    : SITE;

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
          url,
        });

        setMessage("Share menu opened.");
      } catch (error) {
        if (error.name !== "AbortError") {
          copy();
        }
      }
    } else {
      copy();
    }
  }

  return (
    <div className="shareExample">
      <p>{url.replace("https://", "")}</p>

      <div className="shareButtons">
        <button
          type="button"
          aria-label="Copy link"
          onClick={copy}
        >
          <i className="fa-regular fa-copy" />
        </button>

        <a
          href={
            "https://wa.me/?text=" +
            encodeURIComponent(url)
          }
          aria-label="Share on WhatsApp"
          target="_blank"
          rel="noopener noreferrer"
        >
          <i
            className="fa-brands fa-whatsapp"
            style={{ color: "#25875a" }}
          />
        </a>

        <a
          href={
            "https://t.me/share/url?url=" +
            encodeURIComponent(url)
          }
          aria-label="Share on Telegram"
          target="_blank"
          rel="noopener noreferrer"
        >
          <i
            className="fa-brands fa-telegram"
            style={{ color: "#248fc6" }}
          />
        </a>

        <button
          type="button"
          aria-label="Share link"
          onClick={share}
        >
          <i className="fa-solid fa-share-nodes" />
        </button>
      </div>

      <small role="status">
        {message ||
          "Copy your link or share it directly."}
      </small>
    </div>
  );
}

/* =========================================================
   ANALYTICS EXAMPLE
   ========================================================= */

function AnalyticsExample({ active }) {
  const values = [
    20, 27, 23, 35, 48, 38, 52,
    66, 54, 73, 65, 83, 76, 98,
  ];

  return (
    <div className="analyticsExample">
      <small>Example profile activity</small>

      <strong>2,846</strong>

      <span>Profile views</span>

      <div className="chart" aria-hidden="true">
        {values.map((value, index) => (
          <div
            key={index}
            style={{
              height: value + "%",
              transform: active
                ? "scaleY(1)"
                : "scaleY(.12)",
              transitionDelay:
                index * 45 + "ms",
            }}
          />
        ))}
      </div>

      <div className="chartDetails">
        <div>
          <b>428</b>
          <span>Link clicks</span>
        </div>

        <div>
          <b>186</b>
          <span>Song plays</span>
        </div>

        <div>
          <b>92</b>
          <span>Shares</span>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   DISCOVERY
   ========================================================= */

function DiscoveryExample({ active }) {
  const index = useRotation(
    DISCOVERY.length,
    2600,
    active
  );

  return (
    <div className="discoveryExample">
      <div
        className="discoveryName"
        key={DISCOVERY[index]}
      >
        {DISCOVERY[index]}
      </div>

      <div className="searchExample">
        <i className="fa-solid fa-magnifying-glass" />

        <span>Samartha GS</span>
      </div>

      <p>linkitin.site/samarth</p>

      <small>Illustrative discovery example</small>
    </div>
  );
}

/* =========================================================
   PRIVACY
   ========================================================= */

function PrivacyExample() {
  return (
    <div className="privacyExample">
      {[
        [
          "fa-solid fa-user-check",
          "You choose what goes public",
        ],
        [
          "fa-solid fa-display",
          "Editing access saved in your browser",
        ],
        [
          "fa-solid fa-rectangle-ad",
          "No ads on your profile",
        ],
        [
          "fa-solid fa-envelope",
          "No email sign-up form",
        ],
      ].map(([icon, title]) => (
        <div key={title}>
          <i className={icon} />

          <span>{title}</span>
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   FOOTER
   ========================================================= */

function Footer() {
  return (
    <footer className="footer">
      <div className="footerTop">
        <div>
          <a className="footerLogo" href="#top">
            Linkitin
          </a>

          <p>Everything you are, in one link.</p>
        </div>

        <a className="backTop" href="#top">
          Back to top
          <i className="fa-solid fa-arrow-up" />
        </a>
      </div>

      <div className="footerColumns">
        <div>
          <h4>Explore</h4>

          <a href="#how">How it works</a>
          <a href="#badges">Badges</a>
          <a href="#socials">Social links</a>
          <a href="#creators">Creators</a>
        </div>

        <div>
          <h4>Features</h4>

          <a href="#ai">AI bio</a>
          <a href="#music">Spotify</a>
          <a href="#analytics">Analytics</a>
          <a href="#share">Sharing</a>
        </div>

        <div>
          <h4>More</h4>

          <a href="#privacy">Privacy</a>
          <a href="#discovery">Discovery</a>
          <a href="/create">My page</a>

          <a
            href="https://samarthags.in"
            target="_blank"
            rel="noopener noreferrer"
          >
            Developer
          </a>
        </div>
      </div>

      <div className="footerBottom">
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
  );
}

/* =========================================================
   MAIN HOMEPAGE
   ========================================================= */

export default function Home() {
  const username = useUsername();

  const [profile, setProfile] = useState(null);

  const [paused, setPaused] = useState(false);

  const [howRef, howVisible] = useVisible(0.12);

  useEffect(() => {
    setProfile(getSavedProfile());

    const motion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    setPaused(motion.matches);

    function sync() {
      setProfile(getSavedProfile());
    }

    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function scrollToHow(event) {
    event.preventDefault();

    const target = document.getElementById("how");

    if (!target) return;

    target.scrollIntoView({
      behavior: paused ? "auto" : "smooth",
      block: "start",
    });
  }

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
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />

        <meta name="theme-color" content="#f4ecf4" />

        <meta
          name="robots"
          content="index,follow,max-image-preview:large"
        />

        <link rel="canonical" href={SITE + "/"} />

        <link rel="icon" href="/icon.png" />

        <link rel="manifest" href="/manifest.json" />

        <meta
          property="og:title"
          content="Linkitin — Everything you are, in one link"
        />

        <meta
          property="og:description"
          content={DESCRIPTION}
        />

        <meta property="og:type" content="website" />

        <meta property="og:url" content={SITE} />

        <meta
          property="og:image"
          content={SITE + "/og-image.png"}
        />

        <meta
          name="twitter:card"
          content="summary_large_image"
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
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
        />

        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Linkitin",
              url: SITE,
              description: DESCRIPTION,
              applicationCategory:
                "SocialNetworkingApplication",
              operatingSystem: "Any",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "INR",
              },
              creator: {
                "@type": "Person",
                name: "Samartha GS",
                url: "https://samarthags.in",
              },
            }),
          }}
        />

        <style
          dangerouslySetInnerHTML={{ __html: CSS }}
        />
      </Head>

      <main
        id="top"
        className={
          "linkitin " + (paused ? "paused" : "")
        }
      >
        {/* HERO */}

        <section className="hero">
          <div className="heroBackground" />

          <div className="heroContent">
            <Wordmark />

            <p className="heroDescription">
              One link for who you are, what
              <br className="mobileBreak" />
              {" "}you do and everything you love.
            </p>

            <Claim
              username={username}
              id="hero-username"
            />

            {profile && (
              <div className="ownerLinks">
                <a href="/create">Manage my page</a>

                <span>·</span>

                <a href={"/" + profile.username}>
                  View profile
                </a>
              </div>
            )}
          </div>

          <div className="heroBottom">
            <ProfileCount paused={paused} />

            <a
              href="#how"
              className="howLink"
              onClick={scrollToHow}
            >
              See how it works

              <i className="fa-solid fa-chevron-down" />
            </a>
          </div>
        </section>

        {/* MEET LINKITIN */}

        <section
          id="how"
          ref={howRef}
          className="meet"
        >
          <p className="eyebrow">Meet Linkitin</p>

          <h2>
            What is Linkitin?
          </h2>

          <p className="meetDescription">
            Linkitin turns everything about you into
            one personal link. Your name, photos, skills,
            hobbies, favourite song, social accounts and
            the things you create come together on a
            single page.
          </p>

          <p className="meetDescription secondParagraph">
            Share your latest video, promote your shop,
            take bookings or simply introduce yourself.
            Anyone with your link can discover what you
            do and connect with you.
          </p>

          <LinkAnimation
            active={howVisible}
            paused={paused}
          />
        </section>

        <div className="features">

          {/* AI */}

          <Feature
            id="ai"
            label="AI-assisted bio"
            title={
              <>
                A few words.
                <br />
                A better introduction.
              </>
            }
            text="Tell Linkitin a little about yourself. Turn your interests, skills and ideas into a personal introduction, then edit it until it sounds like you."
          >
            {(visible) => (
              <BioExample
                active={visible && !paused}
              />
            )}
          </Feature>

          {/* BADGES */}

          <Feature
            id="badges"
            label="Personal badges"
            title={
              <>
                Claim your
                <br />
                badge.
              </>
            }
            text="Developer, editor, traveller or something completely different. Choose a badge that tells people what you do at a glance."
            reverse
          >
            {(visible) => (
              <BadgeExample
                active={visible && !paused}
              />
            )}
          </Feature>

          {/* SOCIALS */}

          <Feature
            id="socials"
            label="Social links"
            title={
              <>
                Find you
                <br />
                everywhere.
              </>
            }
            text="Bring Instagram, Snapchat, WhatsApp, Telegram, YouTube, GitHub and your other social accounts together. Give people a simple way to follow you wherever they prefer."
          >
            {(visible) => (
              <SocialExample
                active={visible && !paused}
              />
            )}
          </Feature>

          {/* CREATORS */}

          <Feature
            id="creators"
            label="For creators and businesses"
            title={
              <>
                Give people a
                <br />
                reason to tap.
              </>
            }
            text="Sell products, promote your videos, accept paid editing requests, take concert bookings or find your next collaboration. Choose where your audience goes next."
            reverse
          >
            {(visible) => (
              <CreatorExample
                active={visible && !paused}
              />
            )}
          </Feature>

          {/* MUSIC */}

          <Feature
            id="music"
            label="Favourite song"
            title={
              <>
                Your page
                <br />
                has a sound.
              </>
            }
            text="Add your favourite Spotify track and let visitors discover what you have on repeat. A little music can say a lot about you."
          >
            <SpotifyExample />
          </Feature>

          {/* ADDRESS */}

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
            text="Choose a short username that feels like yours. Say it out loud, put it on a business card or add it to your Instagram bio."
            reverse
          >
            {(visible) => (
              <AddressExample
                active={visible && !paused}
              />
            )}
          </Feature>

          {/* SHARE */}

          <Feature
            id="share"
            label="Sharing"
            title={
              <>
                One tap.
                <br />
                Anywhere.
              </>
            }
            text="Copy your Linkitin address, share it in chats, add it to your Instagram bio or let someone scan your QR code from your dashboard."
          >
            <ShareExample profile={profile} />
          </Feature>

          {/* ANALYTICS */}

          <Feature
            id="analytics"
            label="Profile analytics"
            title={
              <>
                See what
                <br />
                connects.
              </>
            }
            text="Understand how people interact with your profile. Follow your views, link clicks, song plays, shares and Itin score from your dashboard."
            reverse
          >
            {(visible) => (
              <AnalyticsExample
                active={visible || paused}
              />
            )}
          </Feature>

          {/* DISCOVERY */}

          <Feature
            id="discovery"
            label="Public discovery"
            title={
              <>
                Make yourself
                <br />
                easier to find.
              </>
            }
            text="A public profile gives your name, work and social links one consistent address. Search engines and AI services may discover publicly accessible pages. Indexing and rankings are never guaranteed."
          >
            {(visible) => (
              <DiscoveryExample
                active={visible && !paused}
              />
            )}
          </Feature>

          {/* PRIVACY */}

          <Feature
            id="privacy"
            label="Privacy and control"
            title={
              <>
                You decide
                <br />
                what to share.
              </>
            }
            text="Only publish information you want visitors to see. Your editing access is saved in the browser you use to create your page. Clearing browser data may remove that access."
            reverse
          >
            <PrivacyExample />
          </Feature>
        </div>

        {/* FINAL CTA */}

        <section className="finalSection">
          <p className="eyebrow">
            Grow yourself. Grow together.
          </p>

          <h2>
            Your link.
            <br />
            Your world.
          </h2>

          <p className="finalDescription">
            Give everything you do one place to live.
          </p>

          <Claim
            username={username}
            id="bottom-username"
          />
        </section>

        <Footer />

        {/* MOTION CONTROL */}

        <button
          type="button"
          className="motionButton"
          onClick={() => setPaused((value) => !value)}
          aria-label={
            paused
              ? "Resume animations"
              : "Pause animations"
          }
          aria-pressed={paused}
        >
          <i
            className={
              paused
                ? "fa-solid fa-play"
                : "fa-solid fa-pause"
            }
          />
        </button>
      </main>
    </>
  );
}

/* =========================================================
   COMPLETE STYLES
   ========================================================= */

const CSS = `
* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  background: #fff;
  color: #151515;
  font-family: 'DM Sans', sans-serif;
  -webkit-font-smoothing: antialiased;
}

.linkitin {
  --ink: #151515;
  --muted: #686868;
  --purple: #8756b5;
  --line: #e9e9e9;
  --heading: 'Plus Jakarta Sans', sans-serif;

  width: 100%;
  overflow: clip;
}

.linkitin * {
  box-sizing: border-box;
}

.linkitin h1,
.linkitin h2,
.linkitin h3,
.linkitin h4,
.linkitin p {
  margin: 0;
}

.linkitin a {
  color: inherit;
  text-decoration: none;
}

.linkitin button,
.linkitin input {
  font: inherit;
  color: inherit;
}

.linkitin button {
  cursor: pointer;
  border: 0;
  background: none;
}

.linkitin button:disabled {
  cursor: default;
}

.linkitin button,
.linkitin a {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

.linkitin button:focus-visible,
.linkitin a:focus-visible {
  outline: 2px solid #9367bd;
  outline-offset: 5px;
}

.linkitin ::selection {
  background: #eadcf8;
  color: #151515;
}

/* HERO */

.hero {
  position: relative;
  isolation: isolate;

  display: flex;
  flex-direction: column;
  align-items: center;

  min-height: 100vh;
  min-height: 100svh;

  padding: 0 22px;

  text-align: center;
}

.heroBackground {
  position: absolute;
  z-index: -1;
  inset: 0;

  overflow: hidden;

  background:
    linear-gradient(
      180deg,
      #f3e9f2 0%,
      #f9f5fa 39%,
      #fff 77%
    );
}

.heroBackground::before {
  content: "";
  position: absolute;

  inset: -8%;

  background:
    radial-gradient(
      ellipse at 79% 5%,
      rgba(246, 191, 160, .57),
      transparent 48%
    ),
    radial-gradient(
      ellipse at 12% 12%,
      rgba(205, 181, 242, .54),
      transparent 49%
    ),
    radial-gradient(
      ellipse at 85% 37%,
      rgba(249, 210, 222, .34),
      transparent 40%
    );

  animation: backgroundDrift 17s ease-in-out infinite alternate;
}

.heroBackground::after {
  content: "";
  position: absolute;
  inset: 0;

  background: linear-gradient(
    to bottom,
    transparent 25%,
    rgba(255,255,255,.35) 47%,
    #fff 81%
  );
}

@keyframes backgroundDrift {
  from {
    transform: translate3d(-2%,0,0) scale(1);
  }

  to {
    transform: translate3d(3%,2%,0) scale(1.07);
  }
}

.heroContent {
  width: 100%;
  max-width: 650px;

  margin-top: clamp(130px, 23svh, 245px);

  display: flex;
  flex-direction: column;
  align-items: center;
}

.wordmark {
  font-family: var(--heading);
  font-size: clamp(73px, 13.2vw, 144px);
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -.095em;

  padding-right: .085em;
  padding-bottom: .08em;

  color: #111;
  white-space: nowrap;
}

.wordmark span {
  display: inline-block;
  animation: wordWave 6.5s ease-in-out infinite;
}

@keyframes wordWave {
  0%, 8%, 22%, 100% {
    transform: translateY(0);
  }

  15% {
    transform: translateY(-.065em);
  }
}

.heroDescription {
  margin-top: 22px !important;

  color: #565656;
  font-size: clamp(17px, 2vw, 22px);
  font-weight: 400;

  line-height: 1.65;
  letter-spacing: -.035em;

  max-width: 465px;
}

.mobileBreak {
  display: none;
}

/* CLAIM FORM */

.claimArea {
  width: 100%;
  max-width: 495px;

  margin-top: 30px;
}

.claimForm {
  display: flex;

  width: 100%;

  align-items: stretch;

  gap: 9px;
}

.usernameField {
  min-width: 0;
  flex: 1;

  display: flex;
  align-items: center;

  height: 58px;

  padding: 0 16px;

  border: 1px solid #dedede;
  background: rgba(255,255,255,.97);
  border-radius: 17px;

  text-align: left;

  transition:
    border-color .22s,
    box-shadow .22s;
}

.usernameField:focus-within {
  border-color: #a783c9;

  box-shadow: 0 0 0 3px rgba(150,110,186,.08);
}

.usernameField.available {
  border-color: #ad8acf;
}

.usernameField.taken {
  border-color: #d68c8c;
}

.domain {
  color: #737373;
  font-size: 16px;

  white-space: nowrap;
  letter-spacing: -.035em;
}

.usernameField input {
  min-width: 0;
  width: 100%;

  flex: 1;

  padding: 0;

  outline: none;
  border: 0;
  background: transparent;

  font-size: 16px;
  font-weight: 600;

  letter-spacing: -.035em;

  color: #191919;
}

.usernameField input::placeholder {
  color: #aaa;
  font-weight: 400;
  opacity: 1;
}

.usernameField > i {
  flex-shrink: 0;
  margin-left: 5px;

  font-size: 13px;
  color: var(--purple);
}

.usernameField.taken > i {
  color: #be5353;
}

.claimButton {
  position: relative;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  height: 58px;

  min-width: 110px;

  gap: 8px;
  padding: 0 18px;

  border-radius: 17px !important;

  background: #151515 !important;
  color: #fff !important;

  font-size: 16px !important;
  font-weight: 700 !important;

  transition:
    transform .2s,
    background .2s;
}

.claimButton i {
  font-size: 18px;
  transition: transform .28s ease;
}

.claimButton:hover {
  background: #292929 !important;
}

.claimButton:hover i {
  transform: scale(1.14);
}

.claimButton:active {
  transform: scale(.95);
}

.claimButton:disabled {
  opacity: .73;
}

.claimStatus {
  min-height: 23px;

  display: flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  margin-top: 13px;

  color: #707070;
  font-size: 13px;
  font-weight: 500;

  line-height: 1.5;
}

.claimStatus i {
  color: var(--purple);
  font-size: 12px;
}

.claimStatus.available {
  color: #8051ad;
  font-weight: 600;
}

.claimStatus.taken,
.claimStatus.error {
  color: #a44242;
}

.separator {
  color: #999;
}

.retryButton {
  padding: 0;
  font-weight: 700 !important;
  text-decoration: underline;
}

.spinner {
  width: 15px;
  height: 15px;
  flex-shrink: 0;

  border-radius: 50%;
  border: 2px solid #e4d8ef;
  border-top-color: #8453af;

  animation: spin .75s linear infinite;
}

.whiteSpinner {
  border-color: #555;
  border-top-color: #fff;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.ownerLinks {
  display: flex;
  gap: 10px;

  margin-top: 10px;

  color: #77539c;
  font-size: 13px;
}

/* PROFILE COUNT */

.heroBottom {
  width: 100%;

  display: flex;
  flex-direction: column;
  align-items: center;

  margin-top: auto;

  padding-top: clamp(48px, 8svh, 90px);

  padding-bottom: max(
    28px,
    env(safe-area-inset-bottom)
  );
}

.profileCount {
  display: flex;
  flex-direction: column;
  align-items: center;

  min-height: 82px;

  justify-content: center;
}

.avatars {
  display: flex;
  align-items: center;
  justify-content: center;

  padding-left: 7px;

  margin-bottom: 10px;
}

.avatars span {
  width: 31px;
  height: 31px;

  border-radius: 50%;
  border: 2px solid #fff;

  margin-left: -7px;

  display: grid;
  place-items: center;

  font-size: 11px;
  font-weight: 700;

  animation: avatarEnter .55s ease both;

  box-shadow: 0 3px 10px rgba(30,20,50,.035);
}

@keyframes avatarEnter {
  from {
    transform: translateX(12px);
    opacity: 0;
  }

  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.countNumber {
  display: flex;
  align-items: baseline;
  justify-content: center;

  gap: 5px;
}

.countNumber strong {
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -.045em;

  font-variant-numeric: tabular-nums;
}

.countNumber span {
  font-size: 13px;
  color: #666;
}

.profileCount p {
  margin-top: 4px;

  font-size: 12px;
  color: #858585;
}

.howLink {
  display: inline-flex;
  width: fit-content;

  justify-content: center;
  align-items: center;

  gap: 9px;

  padding: 10px 0;

  margin-top: clamp(37px, 7svh, 80px);

  font-size: 14px;
  font-weight: 600;

  color: #737373 !important;

  background: transparent !important;

  border: 0;
  border-radius: 0;

  user-select: none;

  transition: color .2s;
}

.howLink:hover {
  color: #222 !important;
}

.howLink i {
  font-size: 11px;

  animation: downMotion 2.4s ease-in-out infinite;
}

@keyframes downMotion {
  0%, 100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(4px);
  }
}

/* SECTIONS */

.meet {
  max-width: 950px;

  margin: 0 auto;

  padding: 115px 25px 75px;

  text-align: center;

  scroll-margin-top: 0;
}

.eyebrow {
  font-size: 15px;
  line-height: 1.5;

  font-weight: 600;
  color: #8058a7;

  margin-bottom: 17px !important;
}

.linkitin h2 {
  font-family: var(--heading);

  font-size: clamp(38px, 5.3vw, 68px);

  line-height: 1.13;
  letter-spacing: -.065em;

  font-weight: 800;
  color: #141414;

  text-wrap: balance;
}

.meetDescription {
  max-width: 685px;

  margin: 26px auto 0 !important;

  font-size: clamp(17px, 2vw, 20px);

  color: #626262;
  letter-spacing: -.018em;

  line-height: 1.85;
}

.secondParagraph {
  margin-top: 13px !important;
}

/* LINK MERGING ANIMATION */

.linkAnimation {
  position: relative;

  width: 100%;
  max-width: 580px;

  height: 380px;

  margin: 26px auto 0;

  display: grid;
  place-items: center;

  overflow: hidden;
}

.flowContent {
  position: absolute;

  inset: 0;

  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  transform-origin: center;

  animation: mergeContent 10s ease-in-out infinite;
}

.flowBio {
  margin-bottom: 28px;

  font-size: 17px;
  line-height: 1.7;

  color: #424242;

  animation: bioArrive 10s ease-in-out infinite;
}

.flowItems {
  width: 100%;

  display: grid;

  grid-template-columns: repeat(3, 1fr);

  row-gap: 22px;
  column-gap: 12px;
}

.flowItem {
  display: flex;

  align-items: center;
  justify-content: center;

  gap: 7px;

  font-size: 13px;
  font-weight: 500;

  color: #474747;

  opacity: 0;

  animation: flowArrive 10s ease-in-out infinite;

  animation-delay: var(--delay);
}

.flowItem i {
  font-size: 19px;
}

@keyframes bioArrive {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }

  8%, 45% {
    opacity: 1;
    transform: translateY(0);
  }

  55%, 100% {
    opacity: 0;
  }
}

@keyframes flowArrive {
  0% {
    opacity: 0;
    transform: translateX(var(--start)) translateY(9px);
  }

  7%, 48% {
    opacity: 1;
    transform: translateX(0) translateY(0);
  }

  57%, 100% {
    opacity: 0;
    transform: translateX(0) translateY(0);
  }
}

@keyframes mergeContent {
  0%, 39% {
    opacity: 1;
    transform: scale(1);
  }

  49% {
    opacity: .6;
    transform: scale(.28);
  }

  53%, 98% {
    opacity: 0;
    transform: scale(.05);
  }

  99%, 100% {
    opacity: 0;
    transform: scale(1);
  }
}

.mergeSymbol {
  position: absolute;

  font-size: 46px;
  color: #8959b5;

  opacity: 0;

  animation: mergeSymbol 10s ease-in-out infinite;
}

@keyframes mergeSymbol {
  0%, 44% {
    opacity: 0;
    transform: scale(.2) rotate(-25deg);
  }

  51%, 55% {
    opacity: 1;
    transform: scale(1) rotate(0);
  }

  60%, 100% {
    opacity: 0;
    transform: scale(.6);
  }
}

.formedLink {
  position: absolute;

  font-size: clamp(23px, 4vw, 37px);

  letter-spacing: -.055em;

  white-space: nowrap;
  color: #888;

  opacity: 0;

  animation: linkForm 10s ease-in-out infinite;
}

.formedLink strong {
  color: #161616;
}

@keyframes linkForm {
  0%, 54% {
    opacity: 0;
    transform: scale(.75);
  }

  62%, 75% {
    opacity: 1;
    transform: scale(1);
  }

  81%, 100% {
    opacity: 0;
    transform: scale(.85);
  }
}

.flyingPlane {
  position: absolute;

  font-size: 33px;
  color: #8254b1;

  opacity: 0;

  animation: flyPlane 10s ease-in-out infinite;
}

@keyframes flyPlane {
  0%, 75% {
    opacity: 0;
    transform: translate(-60px,45px) scale(.5);
  }

  80% {
    opacity: 1;
    transform: translate(-35px,20px) scale(1);
  }

  88% {
    opacity: 1;
    transform: translate(80px,-50px) scale(.95);
  }

  93%, 100% {
    opacity: 0;
    transform: translate(155px,-100px) scale(.6);
  }
}

.flowDestination {
  position: absolute;

  display: flex;
  gap: 25px;
  align-items: center;

  font-size: 28px;

  color: #484848;

  opacity: 0;

  animation: destination 10s ease-in-out infinite;
}

@keyframes destination {
  0%, 84% {
    opacity: 0;
    transform: translateY(10px);
  }

  91%, 96% {
    opacity: 1;
    transform: translateY(0);
  }

  100% {
    opacity: 0;
  }
}

.staticLink {
  font-size: 23px;
  letter-spacing: -.04em;
}

.staticIcons {
  display: flex;
  justify-content: center;

  gap: 25px;

  margin-bottom: 25px;

  color: #8058aa;
}

/* FEATURES */

.features {
  width: 100%;

  max-width: 1160px;

  margin: 0 auto;

  padding: 0 35px;
}

.feature {
  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    minmax(0, 1fr);

  align-items: center;

  gap: 85px;

  min-height: 520px;

  padding: 95px 0;

  scroll-margin-top: 25px;
}

.feature.reverse .featureText {
  order: 2;
}

.featureText,
.featureVisual {
  min-width: 0;
}

.feature.visible .featureText {
  animation: sectionEnter .72s ease both;
}

.feature.visible .featureVisual {
  animation: sectionEnter .85s .09s ease both;
}

@keyframes sectionEnter {
  from {
    transform: translateY(23px);
    opacity: .22;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.featureDescription {
  margin-top: 23px !important;

  font-size: 18px;
  line-height: 1.85;

  letter-spacing: -.015em;

  color: #666;

  max-width: 480px;
}

.featureVisual {
  display: flex;

  justify-content: center;
  align-items: center;

  min-height: 300px;
}

/* AI */

.bioExample {
  width: 100%;
  max-width: 420px;

  text-align: left;
}

.bioExample small,
.analyticsExample small {
  font-size: 13px;
  font-weight: 600;
  color: #8860ad;
}

.bioInput {
  font-size: 18px;
  line-height: 1.6;
  color: #777;

  margin-top: 9px !important;
}

.bioDivider {
  margin: 24px 0;

  color: #8b5eb5;
  font-size: 21px;
}

.bioOutput {
  margin-top: 10px !important;

  min-height: 145px;

  font-size: 21px;
  line-height: 1.65;

  letter-spacing: -.025em;

  color: #252525;
}

.typingCursor {
  display: inline-block;

  height: 1em;
  width: 2px;

  margin-left: 3px;

  vertical-align: middle;

  background: #9366bd;

  animation: blink .8s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

/* BADGES */

.badgeExample {
  width: 100%;
  text-align: center;
}

.mainBadge {
  display: inline-flex;

  align-items: center;
  justify-content: center;

  gap: 11px;

  border: 1.5px solid;

  border-radius: 100px;

  padding: 13px 24px;

  font-size: 22px;

  font-weight: 700;
  letter-spacing: -.035em;

  animation: badgePop .5s ease both;
}

@keyframes badgePop {
  from {
    opacity: 0;
    transform: translateY(6px) scale(.94);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.badgeOptions {
  display: flex;
  justify-content: center;

  flex-wrap: wrap;

  gap: 9px;

  margin: 30px auto 20px;
}

.badgeOptions button {
  display: inline-flex;

  align-items: center;

  gap: 6px;

  padding: 9px 13px;

  border: 1px solid #e6e6e6;
  border-radius: 100px;

  color: #666;

  font-size: 13px;
  font-weight: 500;

  transition: .2s ease;
}

.badgeOptions button:hover {
  transform: translateY(-2px);
}

.badgeExample small {
  color: #858585;
  font-size: 13px;
}

/* SOCIALS */

.socialExample {
  width: 100%;

  overflow: hidden;

  display: flex;
  flex-direction: column;

  gap: 32px;

  padding: 35px 0;

  mask-image: linear-gradient(
    to right,
    transparent,
    black 12%,
    black 88%,
    transparent
  );

  -webkit-mask-image: linear-gradient(
    to right,
    transparent,
    black 12%,
    black 88%,
    transparent
  );
}

.socialTrack {
  display: flex;

  width: max-content;

  animation: socialMove 28s linear infinite;
  animation-play-state: paused;
}

.socialExample.running .socialTrack {
  animation-play-state: running;
}

.socialTrack:nth-child(2) {
  animation-direction: reverse;
  animation-duration: 32s;
}

.socialItem {
  width: 105px;

  display: flex;
  flex-direction: column;

  align-items: center;

  gap: 10px;
}

.socialItem i {
  font-size: 32px;
}

.socialItem span {
  color: #686868;
  font-size: 12px;
}

@keyframes socialMove {
  to {
    transform: translateX(-50%);
  }
}

/* CREATORS */

.creatorExample {
  width: 100%;
  text-align: center;
}

.creatorMain {
  min-height: 205px;

  animation: badgePop .55s ease both;
}

.creatorIcon {
  width: 84px;
  height: 84px;

  display: grid;
  place-items: center;

  margin: 0 auto 23px;

  border-radius: 28px;

  font-size: 35px;
}

.creatorMain h3 {
  font-family: var(--heading);

  font-size: 26px;
  font-weight: 800;
  letter-spacing: -.05em;
}

.creatorMain p {
  margin-top: 9px;

  color: #777;
  font-size: 15px;
}

.creatorChoices {
  display: flex;

  align-items: center;
  justify-content: center;

  gap: 12px;
}

.creatorChoices button {
  width: 45px;
  height: 45px;

  border-radius: 14px;

  color: #999;
  font-size: 19px;

  transition: .25s ease;
}

/* SPOTIFY */

.spotifyExample {
  text-align: center;
}

.spotifyLogo {
  font-size: 72px;
  color: #191919;

  margin-bottom: 19px;
}

.spotifyExample p {
  color: #858585;

  font-size: 13px;
  font-weight: 600;
}

.spotifyExample h3 {
  font-family: var(--heading);

  font-size: 38px;
  letter-spacing: -.06em;

  margin: 6px 0;
}

.spotifyExample > span {
  display: block;

  color: #737373;
  font-size: 18px;
}

.spotifyExample a {
  display: inline-flex;
  align-items: center;

  gap: 8px;

  margin-top: 23px;

  font-size: 14px;
  font-weight: 600;

  color: #555;
}

.spotifyExample a i {
  font-size: 11px;
}

/* ADDRESS */

.addressExample {
  width: 100%;
  text-align: center;

  font-family: var(--heading);
}

.addressExample span {
  display: block;

  font-size: clamp(26px, 4vw, 39px);

  color: #aaa;

  letter-spacing: -.06em;
  font-weight: 600;
}

.addressExample strong {
  display: block;

  font-size: clamp(42px, 6vw, 65px);

  font-weight: 800;
  letter-spacing: -.07em;

  color: #1b1b1b;

  animation: badgePop .5s ease both;
}

/* SHARING */

.shareExample {
  text-align: center;
  width: 100%;
}

.shareExample > p {
  font-size: 24px;
  font-weight: 700;

  letter-spacing: -.05em;

  overflow-wrap: anywhere;
}

.shareButtons {
  display: flex;
  justify-content: center;

  gap: 12px;

  margin: 26px 0 18px;
}

.shareButtons button,
.shareButtons a {
  width: 51px;
  height: 51px;

  display: grid;
  place-items: center;

  border: 1px solid #e8e8e8;
  border-radius: 16px;

  font-size: 22px;

  transition: transform .2s;
}

.shareButtons button:hover,
.shareButtons a:hover {
  transform: translateY(-4px);
}

.shareExample small {
  color: #777;
  font-size: 13px;

  overflow-wrap: anywhere;
}

/* ANALYTICS */

.analyticsExample {
  width: 100%;
  max-width: 390px;
}

.analyticsExample > strong {
  display: block;

  font-family: var(--heading);

  font-size: 47px;
  letter-spacing: -.065em;

  margin-top: 8px;
}

.analyticsExample > span {
  font-size: 14px;
  color: #777;
}

.chart {
  height: 130px;

  display: flex;

  align-items: flex-end;

  gap: 8px;

  margin: 28px 0;

  border-bottom: 1px solid #eee;
}

.chart > div {
  flex: 1;

  background: #d8c7eb;

  border-radius: 5px 5px 0 0;

  transform-origin: bottom;

  transition: transform .8s ease;
}

.chart > div:nth-last-child(-n+3) {
  background: #a17ac5;
}

.chartDetails {
  display: flex;
  justify-content: space-between;

  gap: 10px;
}

.chartDetails b {
  display: block;
  font-size: 20px;

  margin-bottom: 3px;
}

.chartDetails span {
  font-size: 13px;
  color: #777;
}

/* DISCOVERY */

.discoveryExample {
  width: 100%;
  max-width: 390px;

  text-align: center;
}

.discoveryName {
  font-family: var(--heading);

  font-size: 33px;
  font-weight: 800;

  letter-spacing: -.055em;

  animation: badgePop .55s ease;
}

.searchExample {
  display: flex;

  align-items: center;

  gap: 15px;

  margin: 24px 0 17px;

  border-bottom: 1px solid #ddd;

  padding: 15px 5px;

  font-size: 17px;
  color: #4b4b4b;
}

.searchExample i {
  color: #aaa;
}

.discoveryExample p {
  font-size: 17px;
  font-weight: 600;

  color: #8056a8;

  margin-bottom: 10px;
}

.discoveryExample small {
  color: #888;
  font-size: 12px;
}

/* PRIVACY */

.privacyExample {
  width: 100%;
  max-width: 400px;
}

.privacyExample > div {
  display: flex;

  align-items: center;

  gap: 15px;

  padding: 20px 0;

  border-bottom: 1px solid #eee;

  font-size: 16px;
  font-weight: 500;

  color: #414141;
}

.privacyExample > div:last-child {
  border: 0;
}

.privacyExample i {
  width: 25px;
  text-align: center;

  color: #926bb5;

  font-size: 18px;
}

/* FINAL CTA */

.finalSection {
  display: flex;
  flex-direction: column;

  align-items: center;

  text-align: center;

  max-width: 800px;

  margin: 0 auto;

  padding: 125px 22px 100px;
}

.finalSection h2 {
  font-size: clamp(52px, 8vw, 100px);
  line-height: 1.08;
}

.finalDescription {
  font-size: 18px;
  line-height: 1.6;

  color: #747474;

  margin-top: 25px !important;
}

/* FOOTER */

.footer {
  max-width: 1090px;

  margin: 0 auto;

  padding: 0 26px 32px;
}

.footerTop {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 15px;

  border-top: 1px solid #e9e9e9;

  padding: 30px 0 25px;
}

.footerLogo {
  font-family: var(--heading);

  font-size: 32px;
  font-weight: 800;

  letter-spacing: -.085em;
}

.footerTop p {
  color: #777;

  font-size: 14px;

  margin-top: 8px;
}

.backTop {
  display: inline-flex;
  align-items: center;

  gap: 8px;

  font-size: 13px;

  color: #777 !important;
}

.footerColumns {
  display: grid;

  grid-template-columns: repeat(3, 1fr);

  gap: 22px;

  border-top: 1px solid #eee;

  padding: 23px 0;
}

.footerColumns > div {
  display: flex;
  flex-direction: column;

  align-items: flex-start;

  gap: 12px;
}

.footerColumns h4 {
  font-size: 15px;
  font-weight: 700;

  margin-bottom: 3px;
}

.footerColumns a {
  font-size: 14px;
  color: #777;

  transition: color .2s;
}

.footerColumns a:hover {
  color: #151515;
}

.footerBottom {
  display: flex;

  justify-content: space-between;
  align-items: center;

  gap: 12px;

  border-top: 1px solid #eee;

  padding: 21px 0;

  font-size: 13px;
  color: #858585;
}

/* MOTION CONTROL */

.motionButton {
  position: fixed;

  right: 17px;
  bottom: max(17px, env(safe-area-inset-bottom));

  z-index: 20;

  width: 38px;
  height: 38px;

  display: grid;
  place-items: center;

  border: 1px solid #e5e5e5 !important;
  border-radius: 50%;

  background: rgba(255,255,255,.9) !important;

  color: #777 !important;
  font-size: 12px !important;

  backdrop-filter: blur(10px);

  transition: transform .2s;
}

.motionButton:active {
  transform: scale(.9);
}

.linkitin.paused *,
.linkitin.paused *::before,
.linkitin.paused *::after {
  animation-play-state: paused !important;
}

.linkitin.paused .spinner {
  animation-play-state: running !important;
}

.linkitin.paused .featureText,
.linkitin.paused .featureVisual,
.linkitin.paused .mainBadge,
.linkitin.paused .creatorMain,
.linkitin.paused .addressExample strong,
.linkitin.paused .discoveryName,
.linkitin.paused .avatars span {
  animation: none !important;
  opacity: 1 !important;
  transform: none !important;
}

/* TABLET */

@media (max-width: 900px) {
  .feature {
    gap: 45px;
  }

  .featureDescription {
    font-size: 17px;
  }

  .features {
    padding: 0 30px;
  }
}

/* MOBILE */

@media (max-width: 700px) {
  .hero {
    padding: 0 24px;
  }

  .heroContent {
    margin-top: clamp(135px, 23svh, 205px);
  }

  .wordmark {
    font-size: clamp(68px, 17vw, 91px);
    letter-spacing: -.09em;
  }

  .heroDescription {
    max-width: 345px;

    margin-top: 20px !important;

    font-size: 17px;

    line-height: 1.65;
  }

  .mobileBreak {
    display: initial;
  }

  .claimArea {
    max-width: 420px;

    margin-top: 27px;
  }

  .claimForm {
    gap: 8px;
  }

  .usernameField {
    height: 51px;

    padding: 0 12px;

    border-radius: 15px;
  }

  .domain {
    font-size: 15px;
  }

  .usernameField input {
    font-size: 16px;
  }

  .claimButton {
    height: 51px;

    min-width: 88px;

    padding: 0 13px;

    border-radius: 15px !important;

    gap: 6px;

    font-size: 14px !important;
  }

  .claimButton i {
    font-size: 17px;
  }

  .claimStatus {
    margin-top: 12px;

    font-size: 12px;
  }

  .heroBottom {
    padding-top: clamp(55px, 9svh, 90px);

    padding-bottom: max(
      31px,
      env(safe-area-inset-bottom)
    );
  }

  .avatars span {
    width: 29px;
    height: 29px;

    font-size: 10px;
  }

  .countNumber strong {
    font-size: 18px;
  }

  .countNumber span {
    font-size: 12px;
  }

  .profileCount p {
    font-size: 11px;
  }

  .howLink {
    margin-top: clamp(45px, 8svh, 78px);

    font-size: 13px;
  }

  .meet {
    padding: 85px 21px 40px;
  }

  .meetDescription {
    font-size: 16px;

    line-height: 1.8;

    margin-top: 21px !important;
  }

  .secondParagraph {
    margin-top: 12px !important;
  }

  .eyebrow {
    font-size: 14px;

    margin-bottom: 13px !important;
  }

  .linkitin h2 {
    font-size: clamp(34px, 9vw, 45px);

    line-height: 1.16;
    letter-spacing: -.06em;
  }

  .linkAnimation {
    height: 330px;

    margin-top: 16px;
  }

  .flowBio {
    font-size: 14px;

    margin-bottom: 25px;
  }

  .flowItems {
    row-gap: 20px;
    column-gap: 5px;
  }

  .flowItem {
    flex-direction: column;

    font-size: 11px;
    gap: 6px;
  }

  .flowItem i {
    font-size: 20px;
  }

  .features {
    padding: 0 21px;
  }

  .feature {
    display: flex;
    flex-direction: column;

    align-items: stretch;

    min-height: unset;

    gap: 35px;

    padding: 69px 0;
  }

  .feature.reverse .featureText {
    order: 0;
  }

  .featureDescription {
    font-size: 16px;

    line-height: 1.8;

    margin-top: 19px !important;
  }

  .featureVisual {
    min-height: 215px;
  }

  .bioInput {
    font-size: 16px;
  }

  .bioOutput {
    font-size: 18px;

    min-height: 140px;
  }

  .badgeOptions {
    gap: 7px;
  }

  .badgeOptions button {
    padding: 9px 11px;

    font-size: 12px;
  }

  .creatorMain h3 {
    font-size: 24px;
  }

  .creatorChoices {
    gap: 10px;
  }

  .creatorChoices button {
    width: 43px;
    height: 43px;
  }

  .socialItem {
    width: 88px;
  }

  .socialItem i {
    font-size: 28px;
  }

  .chart {
    height: 115px;

    gap: 6px;
  }

  .privacyExample > div {
    font-size: 15px;
  }

  .finalSection {
    padding: 85px 22px 70px;
  }

  .finalSection h2 {
    font-size: clamp(47px, 12vw, 65px);
  }

  .finalDescription {
    font-size: 16px;
  }

  .footer {
    padding: 0 21px 45px;
  }

  .footerTop {
    padding: 23px 0 20px;
  }

  .footerLogo {
    font-size: 29px;
  }

  .footerTop p {
    font-size: 12px;
  }

  .backTop {
    font-size: 12px;
  }

  .footerColumns {
    gap: 12px;

    padding: 22px 0;
  }

  .footerColumns > div {
    gap: 13px;
  }

  .footerColumns h4 {
    font-size: 14px;
  }

  .footerColumns a {
    font-size: 13px;
  }

  .footerBottom {
    font-size: 12px;
  }

  .motionButton {
    width: 35px;
    height: 35px;

    right: 13px;
    bottom: max(15px, env(safe-area-inset-bottom));
  }
}

/* SMALL PHONES */

@media (max-width: 370px) {
  .hero {
    padding: 0 16px;
  }

  .heroContent {
    margin-top: 19svh;
  }

  .heroDescription {
    font-size: 15px;
  }

  .usernameField {
    padding: 0 10px;
  }

  .domain {
    font-size: 14px;
  }

  .claimButton {
    min-width: 77px;

    padding: 0 10px;

    font-size: 13px !important;
  }

  .claimButton i {
    font-size: 15px;
  }

  .claimStatus {
    font-size: 11px;

    gap: 5px;
  }

  .footerColumns a {
    font-size: 12px;
  }

  .footerBottom {
    font-size: 11px;
  }
}

/* SHORT SCREENS */

@media (max-height: 680px) {
  .heroContent {
    margin-top: 15svh;
  }

  .heroBottom {
    padding-top: 36px;
    padding-bottom: 20px;
  }

  .howLink {
    margin-top: 28px;
  }
}

/* REDUCED MOTION */

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  .linkitin *,
  .linkitin *::before,
  .linkitin *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}
`;
