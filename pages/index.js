import Head from "next/head";
import { useEffect, useRef, useState } from "react";

const SITE = "https://linkitin.site";

const DESCRIPTION =
  "Create a free personal page for your social links, favourite music, photos, work, products and everything you love.";

/* =========================================
   DATA
========================================= */

const SOCIALS = [
  ["instagram", "Instagram", "#d94678"],
  ["youtube", "YouTube", "#e33f3f"],
  ["whatsapp", "WhatsApp", "#239566"],
  ["snapchat", "Snapchat", "#212121"],
  ["telegram", "Telegram", "#3498cf"],
  ["github", "GitHub", "#191919"],
  ["linkedin", "LinkedIn", "#2672b1"],
  ["discord", "Discord", "#5865f2"],
  ["x-twitter", "X", "#151515"],
  ["pinterest", "Pinterest", "#c63d46"],
  ["facebook", "Facebook", "#2877db"],
  ["threads", "Threads", "#191919"],
];

const BADGES = [
  ["Developer", "code", "#8454b7"],
  ["Traveller", "plane", "#4285ba"],
  ["Editor", "film", "#ba6179"],
  ["Creator", "camera", "#9961ba"],
  ["Student", "graduation-cap", "#567da5"],
  ["Designer", "pen-nib", "#b16c46"],
  ["Artist", "palette", "#b7517d"],
  ["Gamer", "gamepad", "#675cb3"],
];

const PROMOS = [
  ["Shop my collection", "bag-shopping", "Explore my latest products"],
  ["Watch my latest video", "circle-play", "Subscribe to my channel"],
  ["Book a paid edit", "clapperboard", "Reels and video editing"],
  ["Book a concert", "microphone-lines", "Performances and events"],
  ["Work with me", "handshake", "Collaborations and partnerships"],
];

const LETTERS = [
  ["S", "#eadffc", "#8151ae"],
  ["A", "#ffe3d5", "#b65d35"],
  ["R", "#deebff", "#4076bd"],
  ["K", "#ffdfeb", "#b74f7b"],
  ["M", "#fff0c8", "#a77820"],
];

const FLOW = [
  ["fas fa-user", "Samartha GS", "#8055ae", -108, -125],
  ["fab fa-instagram", "Instagram", "#d34476", 92, -120],
  ["fas fa-camera", "Photography", "#4878ac", -88, -78],
  ["fab fa-youtube", "Watch my video", "#df3939", 88, -72],
  ["fab fa-spotify", "Stay · King", "#333333", -107, -25],
  ["fas fa-code", "Developer", "#8055ae", 103, -20],
  ["fas fa-bag-shopping", "Shop now", "#ab704c", -92, 32],
  ["fab fa-whatsapp", "Contact me", "#27875c", 91, 33],
  ["fas fa-cake-candles", "Birthday", "#c36d84", -108, 88],
  ["fas fa-gamepad", "Gaming", "#6559af", 102, 88],
  ["fas fa-location-dot", "Sagara", "#9d6f59", -75, 139],
  ["fas fa-heart", "My interests", "#c15780", 98, 139],
];

const BIOS = [
  [
    "Developer, travelling, music",
    "Hi, I'm Samarth from Sagara. I build websites, explore new places and always have a song on repeat.",
  ],
  [
    "Photography, editing, creator",
    "I capture everyday moments and turn them into stories through photography and video.",
  ],
  [
    "Student, football, design",
    "A student who loves football, thoughtful design and learning something new every day.",
  ],
];

/* =========================================
   HELPERS
========================================= */

function clean(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 24);
}

function useVisible() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;

    if (!node) return;

    if (!window.IntersectionObserver) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.15
        );
      },
      { threshold: [0, 0.15] }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

function useRotate(length, delay, active) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % length);
    }, delay);

    return () => clearInterval(timer);
  }, [length, delay, active]);

  return index;
}

/* =========================================
   USERNAME AVAILABILITY
========================================= */

function useUsername() {
  const [name, setName] = useState("");
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const query = new URLSearchParams(
      window.location.search
    );

    setName(clean(query.get("username")));
  }, []);

  useEffect(() => {
    if (name.length < 3) {
      setResult(null);
      return;
    }

    let current = true;

    const controller = new AbortController();

    setResult({ name, status: "checking" });

    const timer = setTimeout(async () => {
      const timeout = setTimeout(
        () => controller.abort(),
        8000
      );

      try {
        const response = await fetch(
          "/api/check-username?username=" +
          encodeURIComponent(name),
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) throw new Error();

        const data = await response.json();

        if (typeof data.available !== "boolean") {
          throw new Error();
        }

        if (current) {
          setResult({
            name,
            status: data.available
              ? "available"
              : "taken",
          });
        }
      } catch {
        if (current) {
          setResult({ name, status: "error" });
        }
      } finally {
        clearTimeout(timeout);
      }
    }, 400);

    return () => {
      current = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [name, retry]);

  const status = !name
    ? "empty"
    : name.length < 3
    ? "short"
    : result?.name === name
    ? result.status
    : "checking";

  return {
    name,
    status,
    change: (value) => setName(clean(value)),
    retry: () => setRetry((v) => v + 1),
  };
}

/* =========================================
   CLAIM FORM
========================================= */

function Claim({ user, id }) {
  const input = useRef(null);

  const { name, status, change, retry } = user;

  function submit(event) {
    event.preventDefault();

    if (status !== "available") {
      input.current?.focus();

      if (status === "error") retry();

      return;
    }

    window.location.assign(
      "/create?username=" + encodeURIComponent(name)
    );
  }

  return (
    <div className="claimArea">
      <form className="claimForm" onSubmit={submit}>
        <label className={"field " + status}>
          <span>linkitin.site/</span>

          <input
            ref={input}
            value={name}
            id={id}
            aria-label="Choose username"
            placeholder="yourname"
            maxLength={24}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            onChange={(e) => change(e.target.value)}
          />

          {status === "checking" && (
            <span className="spinner" />
          )}

          {status === "available" && (
            <i className="fas fa-circle-check" />
          )}

          {status === "taken" && (
            <i className="fas fa-circle-xmark" />
          )}
        </label>

        <button
          type="submit"
          className="claimBtn"
          disabled={status === "checking"}
        >
          <i className="fas fa-fingerprint" />
          Claim
        </button>
      </form>

      <div
        className={"status " + status}
        role="status"
      >
        {status === "empty" && (
          <>
            <i className="fas fa-check" />
            Completely free · No login required
          </>
        )}

        {status === "short" &&
          "Use at least 3 characters."}

        {status === "checking" &&
          "Checking availability…" }

        {status === "available" &&
          "@" + name + " is available!"}

        {status === "taken" &&
          "That username is already taken."}

        {status === "error" && (
          <>
            Couldn't check availability.
            <button onClick={retry}>Retry</button>
          </>
        )}
      </div>
    </div>
  );
}

/* =========================================
   LIVE PROFILE COUNT
========================================= */

function Counter() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    let alive = true;
    let busy = false;
    let controller;

    async function refresh() {
      if (busy || document.hidden) return;

      busy = true;
      controller = new AbortController();

      const timeout = setTimeout(
        () => controller.abort(),
        8000
      );

      try {
        const response = await fetch(
          "/api/profile-count",
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (!response.ok) throw new Error();

        const data = await response.json();

        if (
          alive &&
          Number.isSafeInteger(data.count) &&
          data.count >= 0
        ) {
          setCount(data.count);
        }
      } catch {
        // Preserve the last valid count.
      } finally {
        clearTimeout(timeout);
        busy = false;
      }
    }

    refresh();

    const timer = setInterval(refresh, 20000);

    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);

    document.addEventListener(
      "visibilitychange",
      refresh
    );

    return () => {
      alive = false;
      controller?.abort();

      clearInterval(timer);

      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);

      document.removeEventListener(
        "visibilitychange",
        refresh
      );
    };
  }, []);

  return (
    <div className="counter">
      <div className="letters" aria-hidden="true">
        {LETTERS.map(([letter, bg, color], i) => (
          <span
            key={letter}
            style={{
              background: bg,
              color,
              animationDelay: i * 100 + "ms",
            }}
          >
            {letter}
          </span>
        ))}
      </div>

      {count !== null ? (
        <>
          <div className="countLine">
            <strong key={count}>
              {count.toLocaleString("en-US")}
            </strong>

            <span>profiles created</span>
          </div>

          <small>And still counting.</small>
        </>
      ) : (
        <small>Join the Linkitin community.</small>
      )}
    </div>
  );
}

/* =========================================
   MEET LINKITIN
========================================= */

function Meet({ paused }) {
  const [ref, visible] = useVisible();

  return (
    <section id="how" className="meet">
      <div className="meetCopy">
        <p className="label">Meet Linkitin</p>

        <h2>
          Everything about you.
          <br />
          One little link.
        </h2>

        <p className="description">
          Linkitin is your personal space on the
          internet. Introduce yourself, share what
          you love and bring your favourite things
          together on one page.
        </p>

        <p className="description">
          Add your photos, birthday, hobbies,
          skills and favourite song. Connect your
          socials, promote your latest work or give
          people a way to reach you.
        </p>
      </div>

      <div
        ref={ref}
        className="story"
        aria-hidden="true"
      >
        {visible && !paused ? (
          <div className="storyScene">
            <div className="storyIntro">
              <span>Hi, I'm Samarth.</span>

              <p>
                I'm a developer from Sagara who
                loves music, travelling and building
                things for the web.
              </p>
            </div>

            {FLOW.map(
              ([icon, text, color, x, y], i) => (
                <div
                  key={text}
                  className="storyItem"
                  style={{
                    "--x": x + "px",
                    "--y": y + "px",
                    "--delay": i * 0.15 + "s",
                  }}
                >
                  <i
                    className={icon}
                    style={{ color }}
                  />

                  <span>{text}</span>
                </div>
              )
            )}

            <div className="storyMerge">
              <i className="fas fa-link" />
            </div>

            <div className="storyUrl">
              linkitin.site/<b>samarth</b>
            </div>

            <svg
              className="flightPath"
              viewBox="0 0 380 380"
              fill="none"
            >
              <path
                d="M150 215 C260 290 330 180 235 155 C140 130 220 50 342 42"
                stroke="#c6b1da"
                strokeWidth="1.5"
                strokeDasharray="5 7"
                strokeLinecap="round"
              />
            </svg>

            <div className="storyPlane">
              <i className="fas fa-paper-plane" />
            </div>

            <div className="storyEnd">
              <i className="fab fa-instagram" />
              <i className="fab fa-whatsapp" />
              <i className="fab fa-telegram" />
              <i className="fab fa-snapchat" />
            </div>
          </div>
        ) : (
          <div className="storyStill">
            <i className="fab fa-instagram" />
            <i className="fab fa-spotify" />
            <i className="fab fa-youtube" />
            <i className="fas fa-camera" />

            <strong>linkitin.site/samarth</strong>
          </div>
        )}
      </div>
    </section>
  );
}

/* =========================================
   FEATURES
========================================= */

function Section({
  id,
  label,
  title,
  description,
  children,
  paused,
}) {
  const [ref, visible] = useVisible();

  return (
    <section
      ref={ref}
      id={id}
      className={
        "feature " + (visible ? "entered" : "")
      }
    >
      <div className="featureCopy">
        <p className="label">{label}</p>

        <h2>{title}</h2>

        <p className="description">{description}</p>
      </div>

      <div className="visual">
        {typeof children === "function"
          ? children(visible && !paused)
          : children}
      </div>
    </section>
  );
}

function BioDemo({ active }) {
  const index = useRotate(BIOS.length, 7000, active);

  const [text, setText] = useState("");

  useEffect(() => {
    const full = BIOS[index][1];

    if (!active) {
      setText(full);
      return;
    }

    let i = 0;

    setText("");

    const timer = setInterval(() => {
      i += 2;

      setText(full.slice(0, i));

      if (i >= full.length) clearInterval(timer);
    }, 45);

    return () => clearInterval(timer);
  }, [index, active]);

  return (
    <div className="bioDemo">
      <small>YOUR IDEA</small>

      <p>{BIOS[index][0]}</p>

      <i className="fas fa-wand-magic-sparkles" />

      <small>AI BIO EXAMPLE</small>

      <div className="bioResult">
        {text}
        {active && <span className="cursor" />}
      </div>
    </div>
  );
}

function BadgeDemo({ active }) {
  const auto = useRotate(BADGES.length, 2700, active);

  const [pick, setPick] = useState(null);

  const index = pick ?? auto;

  const [name, icon, color] = BADGES[index];

  return (
    <div className="badgeDemo">
      <div
        className="bigBadge"
        key={name}
        style={{ color, borderColor: color }}
      >
        <i className={"fas fa-" + icon} />
        {name}
      </div>

      <div className="badgeChoices">
        {BADGES.map(([label], i) => (
          <button
            key={label}
            aria-pressed={index === i}
            onClick={() =>
              setPick(pick === i ? null : i)
            }
          >
            {label}
          </button>
        ))}
      </div>

      <small>Discover more badges in the editor.</small>
    </div>
  );
}

function SocialDemo({ active }) {
  return (
    <div className="socialDemo">
      {[SOCIALS.slice(0, 6), SOCIALS.slice(6)].map(
        (row, index) => (
          <div
            className="socialTrack"
            key={index}
            style={{
              animationPlayState: active
                ? "running"
                : "paused",
            }}
          >
            {[...row, ...row].map(
              ([icon, name, color], i) => (
                <div key={name + i}>
                  <i
                    className={"fab fa-" + icon}
                    style={{ color }}
                  />

                  <span>{name}</span>
                </div>
              )
            )}
          </div>
        )
      )}
    </div>
  );
}

function CreatorDemo({ active }) {
  const auto = useRotate(PROMOS.length, 3500, active);

  const [selected, setSelected] = useState(null);

  const current = selected ?? auto;

  const [title, icon, subtitle] = PROMOS[current];

  return (
    <div className="creatorDemo">
      <div key={title} className="promoMain">
        <i className={"fas fa-" + icon} />

        <h3>{title}</h3>

        <p>{subtitle}</p>
      </div>

      <div className="promoOptions">
        {PROMOS.map(([name, symbol], i) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={i === current}
            onClick={() =>
              setSelected(selected === i ? null : i)
            }
          >
            <i className={"fas fa-" + symbol} />
          </button>
        ))}
      </div>
    </div>
  );
}

function RotatingName({ active, items }) {
  const index = useRotate(items.length, 2500, active);

  return (
    <strong key={items[index]} className="changing">
      {items[index]}
    </strong>
  );
}

function ShareDemo({ profile }) {
  const [message, setMessage] = useState("");

  const url = profile
    ? SITE + "/" + profile
    : SITE;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Copied to clipboard.");
    } catch {
      setMessage(url);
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
        url,
      });
    } catch (e) {
      if (e.name !== "AbortError") await copy();
    }
  }

  return (
    <div className="shareDemo">
      <h3>{url.replace("https://", "")}</h3>

      <div>
        <button onClick={copy} aria-label="Copy">
          <i className="far fa-copy" />
        </button>

        <a
          href={"https://wa.me/?text=" +
            encodeURIComponent(url)}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
        >
          <i className="fab fa-whatsapp" />
        </a>

        <a
          href={"https://t.me/share/url?url=" +
            encodeURIComponent(url)}
          target="_blank"
          rel="noreferrer"
          aria-label="Telegram"
        >
          <i className="fab fa-telegram" />
        </a>

        <button onClick={share} aria-label="Share">
          <i className="fas fa-share-nodes" />
        </button>
      </div>

      <small role="status">
        {message || "Copy it or share it directly."}
      </small>
    </div>
  );
}

/* =========================================
   HOMEPAGE
========================================= */

export default function Home() {
  const user = useUsername();

  const [paused, setPaused] = useState(false);
  const [profile, setProfile] = useState("");

  useEffect(() => {
    const motion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    setPaused(motion.matches);

    function load() {
      try {
        const saved = JSON.parse(
          localStorage.getItem("mws_v6")
        );

        setProfile(clean(saved?.username));
      } catch {
        setProfile("");
      }
    }

    load();

    window.addEventListener("pageshow", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("pageshow", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  function goToHow(e) {
    e.preventDefault();

    document.getElementById("how")?.scrollIntoView({
      behavior: paused ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <>
      <Head>
        <title>Linkitin — Everything you are, in one link</title>

        <meta name="description" content={DESCRIPTION} />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />

        <meta name="theme-color" content="#f4edf3" />
        <meta name="robots" content="index,follow" />

        <link rel="canonical" href={SITE + "/"} />
        <link rel="icon" href="/icon.png" />
        <link rel="manifest" href="/manifest.json" />

        <meta property="og:title" content="Linkitin" />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={SITE} />
        <meta property="og:type" content="website" />
        <meta
          property="og:image"
          content={SITE + "/og-image.png"}
        />

        <meta name="twitter:card" content="summary_large_image" />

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
              applicationCategory: "SocialNetworkingApplication",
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

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <main
        className={"landing " + (paused ? "paused" : "")}
        id="top"
      >
        <section className="hero">
          <div className="heroBg" />

          <div className="heroMain">
            <h1 aria-label="Linkitin">
              {"Linkitin".split("").map((letter, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  style={{ animationDelay: i * 100 + "ms" }}
                >
                  {letter}
                </span>
              ))}
            </h1>

            <p className="tagline">
              One link for who you are, what
              <br />
              you do and everything you love.
            </p>

            <Claim user={user} id="mainUsername" />

            {profile && (
              <a href="/create" className="manage">
                Manage my page
              </a>
            )}
          </div>

          <div className="heroLower">
            <Counter />

            <a
              href="#how"
              className="seeHow"
              onClick={goToHow}
            >
              See how it works
              <i className="fas fa-chevron-down" />
            </a>
          </div>
        </section>

        <Meet paused={paused} />

        <div className="featureList">
          <Section
            id="ai"
            label="AI-assisted introduction"
            title="Your story, in your own words."
            description="Start with a few things you love. Let AI turn them into an introduction, then make it sound like you."
            paused={paused}
          >
            {(active) => <BioDemo active={active} />}
          </Section>

          <Section
            id="badges"
            label="Personal badges"
            title="Claim your badge."
            description="Give visitors a little clue about who you are. Choose a badge that represents your work, interests or personality."
            paused={paused}
          >
            {(active) => <BadgeDemo active={active} />}
          </Section>

          <Section
            id="socials"
            label="Social connections"
            title="Find you everywhere."
            description="Bring Instagram, Snapchat, WhatsApp, Telegram, YouTube and your other favourite platforms together."
            paused={paused}
          >
            {(active) => <SocialDemo active={active} />}
          </Section>

          <Section
            id="creators"
            label="Creators and businesses"
            title="Turn attention into action."
            description="Promote your shop, take editing requests, share a video, accept bookings or invite brands to work with you."
            paused={paused}
          >
            {(active) => <CreatorDemo active={active} />}
          </Section>

          <Section
            id="music"
            label="Favourite song"
            title="Let them hear your taste."
            description="Choose your favourite Spotify track and give visitors another way to get to know you."
            paused={paused}
          >
            <div className="musicDemo">
              <i className="fab fa-spotify" />
              <small>FAVOURITE SONG</small>
              <h3>Stay</h3>
              <p>King</p>

              <a
                href="https://open.spotify.com/search/Stay%20King"
                target="_blank"
                rel="noreferrer"
              >
                Open in Spotify
              </a>
            </div>
          </Section>

          <Section
            id="address"
            label="Personal address"
            title="Easy to remember. Hard to forget."
            description="Choose a short username you can say out loud, print on a card or share in a conversation."
            paused={paused}
          >
            {(active) => (
              <div className="addressDemo">
                <span>linkitin.site</span>

                <RotatingName
                  active={active}
                  items={[
                    "/samarth",
                    "/ananya",
                    "/rahul",
                    "/yourname",
                  ]}
                />
              </div>
            )}
          </Section>

          <Section
            id="share"
            label="Sharing"
            title="One tap away."
            description="Add your address to your Instagram bio, send it through a chat or share your personal QR code."
            paused={paused}
          >
            <ShareDemo profile={profile} />
          </Section>

          <Section
            id="analytics"
            label="Analytics"
            title="Know what people love."
            description="Follow profile views, link clicks, song plays, shares and your Itin score from your dashboard."
            paused={paused}
          >
            {(active) => (
              <div className="chartDemo">
                <small>EXAMPLE ACTIVITY</small>
                <h3>2,846</h3>
                <p>Profile views</p>

                <div className="chart">
                  {[22, 36, 29, 52, 45, 63, 49, 75, 69, 87, 78, 98].map(
                    (height, i) => (
                      <span
                        key={i}
                        style={{
                          height: height + "%",
                          transform:
                            active || paused
                              ? "scaleY(1)"
                              : "scaleY(.05)",
                          transitionDelay: i * 55 + "ms",
                        }}
                      />
                    )
                  )}
                </div>

                <p>428 clicks · 186 plays · 92 shares</p>
              </div>
            )}
          </Section>

          <Section
            id="discovery"
            label="Public discovery"
            title="Give your name a home."
            description="A public profile gives search engines and AI services a consistent place to discover your work. Visibility depends on their indexing and ranking systems."
            paused={paused}
          >
            {(active) => (
              <div className="discoveryDemo">
                <RotatingName
                  active={active}
                  items={[
                    "Google",
                    "ChatGPT",
                    "Gemini",
                    "Perplexity",
                    "Bing",
                    "Copilot",
                  ]}
                />

                <p>
                  <i className="fas fa-magnifying-glass" />
                  Samartha GS
                </p>

                <b>linkitin.site/samarth</b>

                <small>Illustrative search example</small>
              </div>
            )}
          </Section>

          <Section
            id="privacy"
            label="Privacy and control"
            title="Share what you choose."
            description="Your page is public. Choose what visitors should see and keep private details off your profile. Editing access is stored in your browser, so clearing its data may remove access."
            paused={paused}
          >
            <div className="privacyList">
              {[
                "No email sign-up form",
                "Choose your public details",
                "No ads on your personal page",
                "Edit your page from your browser",
              ].map((text) => (
                <div key={text}>
                  <i className="fas fa-check" />
                  {text}
                </div>
              ))}
            </div>
          </Section>
        </div>

        <section className="last">
          <p className="label">Grow yourself. Grow together.</p>

          <h2>
            Your link.
            <br />
            Your world.
          </h2>

          <Claim user={user} id="lastUsername" />
        </section>

        <footer>
          <div className="footTop">
            <div>
              <a href="#top" className="footLogo">
                Linkitin
              </a>
              <p>Everything you are, in one link.</p>
            </div>

            <a href="#top">Back to top ↑</a>
          </div>

          <div className="footLinks">
            <div>
              <b>Explore</b>
              <a href="#how">How it works</a>
              <a href="#badges">Badges</a>
              <a href="#socials">Socials</a>
              <a href="#creators">Creators</a>
            </div>

            <div>
              <b>Features</b>
              <a href="#ai">AI bio</a>
              <a href="#music">Spotify</a>
              <a href="#analytics">Analytics</a>
              <a href="#share">Sharing</a>
            </div>

            <div>
              <b>More</b>
              <a href="#privacy">Privacy</a>
              <a href="#discovery">Discovery</a>
              <a href="/create">My page</a>
              <a href="https://samarthags.in">Developer</a>
            </div>
          </div>

          <div className="footBottom">
            <span>© {new Date().getFullYear()} Linkitin</span>
            <a href="https://samarthags.in">Built by Samartha GS</a>
          </div>
        </footer>

        <button
          className="motion"
          aria-label={paused ? "Resume motion" : "Pause motion"}
          onClick={() => setPaused((p) => !p)}
        >
          <i className={paused ? "fas fa-play" : "fas fa-pause"} />
        </button>
      </main>
    </>
  );
}

/* =========================================
   HOMEPAGE STYLES
========================================= */

const CSS = `
*{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:#161616;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased}

.landing{
  --purple:#8657b2;
  --heading:'Plus Jakarta Sans',sans-serif;
  overflow:clip;
}

.landing :is(h1,h2,h3,p){margin:0}
.landing a{color:inherit;text-decoration:none}
.landing button,.landing input{font:inherit;color:inherit}
.landing button{border:0;background:none;cursor:pointer}
.landing button,.landing a{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.landing button:disabled{opacity:.65}
.landing :focus-visible{outline:2px solid #956bbb;outline-offset:4px}
.landing small{color:#777;font-size:13px}

.hero{
  display:flex;
  flex-direction:column;
  align-items:center;
  min-height:100vh;
  min-height:100svh;
  text-align:center;
  position:relative;
  isolation:isolate;
  padding:0 23px;
}

.heroBg{
  position:absolute;
  inset:0;
  z-index:-1;
  overflow:hidden;
  background:#fff;
}

.heroBg:before{
  content:'';
  position:absolute;
  inset:-7%;
  background:
    radial-gradient(ellipse at 84% 4%,#f6cdb8 0%,transparent 49%),
    radial-gradient(ellipse at 10% 10%,#ded0ef 0%,transparent 51%),
    radial-gradient(ellipse at 72% 35%,#f8e1e9,transparent 44%);
  animation:drift 16s ease-in-out infinite alternate;
}

.heroBg:after{
  content:'';
  position:absolute;
  inset:0;
  background:linear-gradient(transparent 14%,rgba(255,255,255,.3) 43%,white 81%);
}

@keyframes drift{
  to{transform:translate3d(3%,2%,0) scale(1.06)}
}

.heroMain{
  width:100%;
  max-width:560px;
  display:flex;
  align-items:center;
  flex-direction:column;
  margin-top:clamp(135px,23svh,250px);
}

.hero h1{
  font:800 clamp(73px,12vw,145px)/1.16 var(--heading);
  letter-spacing:-.095em;
  padding-right:.09em;
  color:#111;
}

.hero h1 span{
  display:inline-block;
  animation:letterWave 6s ease-in-out infinite;
}

@keyframes letterWave{
  0%,10%,24%,100%{transform:translateY(0)}
  17%{transform:translateY(-.06em)}
}

.tagline{
  color:#565656;
  font-size:clamp(17px,2vw,22px);
  line-height:1.65;
  letter-spacing:-.035em;
  margin-top:23px!important;
}

.claimArea{width:100%;max-width:475px;margin-top:29px}

.claimForm{
  display:flex;
  align-items:stretch;
  gap:9px;
}

.field{
  display:flex;
  align-items:center;
  min-width:0;
  flex:1;
  height:56px;
  background:#fff;
  border:1px solid #dedede;
  padding:0 15px;
  border-radius:16px;
  transition:.2s;
}

.field>span:first-child{
  font-size:16px;
  letter-spacing:-.035em;
  color:#777;
  white-space:nowrap;
}

.field input{
  width:100%;
  min-width:0;
  flex:1;
  font-size:16px;
  font-weight:600;
  border:0;
  padding:0;
  outline:none;
  background:transparent;
}

.field input::placeholder{color:#aaa;font-weight:400}
.field:focus-within,.field.available{border-color:#aa83ce}
.field:focus-within{box-shadow:0 0 0 3px #9469ba0e}
.field.taken{border-color:#d98b8b}
.field i{font-size:13px;color:var(--purple);margin-left:4px}
.field.taken i{color:#bd5151}

.claimBtn{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  background:#151515!important;
  color:white!important;
  border-radius:16px;
  font-weight:700!important;
  padding:0 19px;
  transition:.22s;
}

.claimBtn i{font-size:18px;transition:.25s}
.claimBtn:hover i{transform:scale(1.16)}
.claimBtn:active{transform:scale(.94)}

.status{
  min-height:23px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  font-size:13px;
  color:#717171;
  margin-top:12px;
}

.status i,.status.available,.manage{color:#8455af!important}
.status.taken,.status.error{color:#b14545}
.status button{text-decoration:underline;padding:0}
.manage{font-size:13px;margin-top:10px}

.spinner{
  flex-shrink:0;
  width:14px;
  height:14px;
  border:2px solid #eee;
  border-top-color:#8657b2;
  border-radius:50%;
  animation:spin .7s linear infinite;
}

@keyframes spin{to{transform:rotate(360deg)}}

.heroLower{
  display:flex;
  align-items:center;
  flex-direction:column;
  width:100%;
  margin-top:auto;
  padding-top:clamp(55px,9svh,110px);
  padding-bottom:max(25px,env(safe-area-inset-bottom));
}

.counter{min-height:78px}
.letters{display:flex;justify-content:center;padding-left:7px;margin-bottom:10px}

.letters span{
  display:grid;
  place-items:center;
  width:30px;
  height:30px;
  border:2px solid white;
  border-radius:50%;
  margin-left:-7px;
  font-size:11px;
  font-weight:700;
  animation:arrive .55s ease both;
}

@keyframes arrive{
  from{opacity:0;transform:translateY(12px)}
  to{opacity:1;transform:none}
}

.countLine{display:flex;gap:6px;align-items:baseline;justify-content:center}
.countLine strong{font-size:19px;letter-spacing:-.05em;animation:arrive .4s ease}
.countLine span{font-size:13px;color:#666}
.counter small{display:block;margin-top:4px;font-size:12px}

.seeHow{
  display:inline-flex;
  align-items:center;
  gap:9px;
  width:fit-content;
  margin-top:clamp(44px,8svh,90px);
  padding:10px 0;
  color:#747474!important;
  font-size:14px;
  font-weight:600;
  background:none;
  user-select:none;
}

.seeHow i{font-size:11px;animation:down 2.5s ease-in-out infinite}

@keyframes down{50%{transform:translateY(4px)}}

.meet{
  max-width:1080px;
  margin:auto;
  text-align:center;
  padding:105px 22px 65px;
}

.meetCopy{max-width:740px;margin:auto}

.label{
  font-size:15px;
  font-weight:600;
  color:#855da9;
  margin-bottom:15px!important;
}

.landing h2{
  font:800 clamp(38px,5vw,65px)/1.14 var(--heading);
  letter-spacing:-.065em;
  text-wrap:balance;
}

.description{
  font-size:18px;
  line-height:1.8;
  color:#646464;
  letter-spacing:-.02em;
  margin-top:22px!important;
}

.meet .description+.description{margin-top:12px!important}

.story{
  position:relative;
  height:430px;
  margin:30px auto 0;
  display:grid;
  place-items:center;
  overflow:hidden;
}

.storyScene{
  position:relative;
  width:380px;
  height:380px;
  max-width:100%;
}

.storyIntro,.storyItem,.storyMerge,.storyUrl,.storyPlane,.storyEnd{
  position:absolute;
  top:50%;
  left:50%;
  opacity:0;
}

.storyIntro{
  width:90%;
  font-size:16px;
  line-height:1.7;
  color:#666;
  animation:introScene 12s ease infinite;
}

.storyIntro span{
  display:block;
  margin-bottom:10px;
  font-size:25px;
  font-weight:800;
  color:#171717;
  letter-spacing:-.05em;
}

@keyframes introScene{
  0%{opacity:0;transform:translate(-50%,-35%)}
  5%,16%{opacity:1;transform:translate(-50%,-50%)}
  23%,100%{opacity:0;transform:translate(-50%,-50%) scale(.2)}
}

.storyItem{
  display:flex;
  align-items:center;
  justify-content:center;
  white-space:nowrap;
  gap:7px;
  font-size:13px;
  color:#444;
  animation:collect 12s ease-in-out infinite;
  animation-delay:var(--delay);
}

.storyItem i{font-size:20px}

@keyframes collect{
  0%,19%{
    opacity:0;
    transform:translate(-50%,-50%) translate(var(--x),var(--y)) scale(.65)
  }
  25%,43%{
    opacity:1;
    transform:translate(-50%,-50%) translate(var(--x),var(--y)) scale(1)
  }
  51%,100%{
    opacity:0;
    transform:translate(-50%,-50%) scale(.12)
  }
}

.storyMerge{
  color:#8058aa;
  font-size:45px;
  animation:mergeScene 12s ease infinite;
}

@keyframes mergeScene{
  0%,56%{opacity:0;transform:translate(-50%,-50%) scale(.4)}
  63%,66%{opacity:1;transform:translate(-50%,-50%) scale(1)}
  70%,100%{opacity:0;transform:translate(-50%,-50%) scale(.6)}
}

.storyUrl{
  white-space:nowrap;
  font-size:29px;
  color:#888;
  letter-spacing:-.05em;
  animation:urlScene 12s ease infinite;
}

.storyUrl b{color:#151515}

@keyframes urlScene{
  0%,65%{opacity:0;transform:translate(-50%,-50%) scale(.65)}
  71%,79%{opacity:1;transform:translate(-50%,-50%) scale(1)}
  83%,100%{opacity:0;transform:translate(-50%,-50%) scale(.8)}
}

.flightPath{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  opacity:0;
  animation:flightLine 12s ease infinite;
}

@keyframes flightLine{
  0%,79%,96%,100%{opacity:0}
  84%,91%{opacity:1}
}

.storyPlane{
  color:#845bb0;
  font-size:26px;
  animation:planeScene 12s ease-in-out infinite;
}

@keyframes planeScene{
  0%,79%{opacity:0;transform:translate(-45px,25px)}
  83%{opacity:1;transform:translate(20px,40px) rotate(28deg)}
  87%{opacity:1;transform:translate(77px,-15px) rotate(-25deg)}
  90%{opacity:1;transform:translate(15px,-53px) rotate(-70deg)}
  94%,100%{opacity:0;transform:translate(135px,-147px)}
}

.storyEnd{
  display:flex;
  gap:24px;
  font-size:29px;
  animation:shareScene 12s ease infinite;
}

@keyframes shareScene{
  0%,89%{opacity:0;transform:translate(-50%,-30%)}
  94%,98%{opacity:1;transform:translate(-50%,-50%)}
  100%{opacity:0;transform:translate(-50%,-50%)}
}

.storyStill{text-align:center;color:#855bad}
.storyStill i{font-size:27px;margin:0 12px}
.storyStill strong{display:block;margin-top:24px;font-size:25px;color:#222}

.featureList{max-width:1140px;margin:auto;padding:0 35px}

.feature{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:center;
  gap:85px;
  padding:100px 0;
  min-height:490px;
  scroll-margin-top:15px;
}

.feature:nth-child(even) .featureCopy{order:2}

.feature.entered .featureCopy{animation:arrive .65s ease both}
.feature.entered .visual{animation:arrive .8s .08s ease both}

.visual{
  min-width:0;
  min-height:270px;
  display:flex;
  align-items:center;
  justify-content:center;
}

.bioDemo{max-width:410px;width:100%}
.bioDemo small,.chartDemo small,.musicDemo small{font-size:11px;letter-spacing:.12em;font-weight:700}
.bioDemo p{font-size:18px;color:#777;margin-top:9px;line-height:1.6}
.bioDemo>i{display:block;margin:23px 0;color:#885ab2;font-size:22px}
.bioResult{margin-top:10px;min-height:145px;font-size:21px;line-height:1.6;letter-spacing:-.025em}
.cursor{display:inline-block;width:2px;height:1em;background:#8f65b7;margin-left:3px;animation:blink .8s infinite}
@keyframes blink{50%{opacity:0}}

.badgeDemo,.creatorDemo,.musicDemo,.addressDemo,.shareDemo,.discoveryDemo{
  text-align:center;
  width:100%;
}

.bigBadge{
  display:inline-flex;
  gap:10px;
  align-items:center;
  border:1.5px solid;
  border-radius:90px;
  padding:14px 24px;
  font-size:22px;
  font-weight:700;
  animation:arrive .45s ease both;
}

.badgeChoices{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:28px 0 17px}
.badgeChoices button{border:1px solid #e4e4e4;border-radius:90px;padding:9px 14px;font-size:13px;color:#666}
.badgeChoices button[aria-pressed=true]{border-color:#9465bc;color:#8456ae;background:#faf7fd}

.socialDemo{
  overflow:hidden;
  width:100%;
  display:grid;
  gap:30px;
  mask-image:linear-gradient(90deg,transparent,black 12%,black 88%,transparent);
}

.socialTrack{display:flex;width:max-content;animation:marquee 25s linear infinite}
.socialTrack:nth-child(2){animation-direction:reverse;animation-duration:32s}
.socialTrack>div{width:105px;display:grid;justify-items:center;gap:9px}
.socialTrack i{font-size:31px}
.socialTrack span{font-size:12px;color:#777}
@keyframes marquee{to{transform:translateX(-50%)}}

.promoMain{min-height:175px;animation:arrive .5s ease both}
.promoMain>i{font-size:47px;color:#8259a9;margin-bottom:25px}
.landing h3{font:800 26px/1.3 var(--heading);letter-spacing:-.05em}
.promoMain p,.musicDemo p{margin-top:9px;color:#777}

.promoOptions,.shareDemo>div{display:flex;justify-content:center;gap:11px}
.promoOptions button,.shareDemo button,.shareDemo a{
  width:45px;
  height:45px;
  display:grid;
  place-items:center;
  border-radius:14px;
  color:#888;
  font-size:18px;
  transition:.25s;
}

.promoOptions button[aria-pressed=true]{background:#f0e8f8;color:#8354ad}
.musicDemo>i{font-size:68px;display:block;margin-bottom:22px}
.musicDemo h3{font-size:38px;margin-top:5px}
.musicDemo a{display:inline-block;margin-top:18px;font-size:14px;font-weight:600}

.addressDemo>span{font-size:30px;color:#aaa;letter-spacing:-.05em}
.changing{display:block;font:800 clamp(35px,5vw,57px)/1.3 var(--heading);letter-spacing:-.065em;animation:arrive .5s ease both}
.shareDemo>div{margin:25px 0 16px}
.shareDemo button,.shareDemo a{border:1px solid #e5e5e5;color:#333}
.shareDemo h3{overflow-wrap:anywhere}

.chartDemo{width:100%;max-width:390px}
.chartDemo h3{font-size:45px;margin-top:9px}
.chartDemo p{font-size:14px;color:#777}

.chart{display:flex;height:130px;align-items:flex-end;gap:8px;margin:23px 0}
.chart span{flex:1;background:#d9c8eb;border-radius:5px 5px 0 0;transform-origin:bottom;transition:transform .8s ease}
.chart span:nth-last-child(-n+3){background:#a382c3}

.discoveryDemo{max-width:370px}
.discoveryDemo .changing{font-size:34px}
.discoveryDemo p{padding:15px 0;border-bottom:1px solid #ddd;margin:18px 0;text-align:left;color:#555}
.discoveryDemo i{color:#aaa;margin-right:14px}
.discoveryDemo b{color:#8059a5}
.discoveryDemo small{display:block;margin-top:12px}

.privacyList{width:100%;max-width:390px}
.privacyList>div{display:flex;align-items:center;gap:13px;padding:19px 0;border-bottom:1px solid #eee;font-size:16px}
.privacyList i{color:#8757b4}

.last{
  text-align:center;
  display:flex;
  flex-direction:column;
  align-items:center;
  padding:120px 22px 85px;
}

.last h2{font-size:clamp(55px,8vw,98px);line-height:1.1}

.landing footer{max-width:1080px;margin:auto;padding:0 25px 40px}
.footTop,.footBottom{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:23px 0;border-top:1px solid #e8e8e8}
.footTop,.footBottom,.footLinks a{font-size:13px;color:#737373}
.footTop p{margin-top:7px}
.footLogo{font:800 31px var(--heading);letter-spacing:-.08em;color:#151515!important}
.footLinks{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;border-top:1px solid #eee;padding:23px 0}
.footLinks>div{display:flex;align-items:flex-start;flex-direction:column;gap:13px}
.footLinks b{font-size:15px}

.motion{
  position:fixed;
  bottom:max(16px,env(safe-area-inset-bottom));
  right:15px;
  z-index:10;
  width:36px;
  height:36px;
  display:grid;
  place-items:center;
  font-size:12px!important;
  border:1px solid #e6e6e6!important;
  border-radius:50%;
  color:#888!important;
  background:#ffffffed!important;
}

.paused *,.paused *:before,.paused *:after{
  animation:none!important;
  transition:none!important;
}

.paused .spinner{animation:spin .7s linear infinite!important}

@media(max-width:760px){
  .heroMain{margin-top:clamp(135px,23svh,205px)}
  .hero h1{font-size:clamp(67px,17.5vw,88px)}
  .tagline{font-size:17px;margin-top:21px!important}
  .claimArea{max-width:410px;margin-top:27px}
  .claimForm{gap:8px}
  .field{height:51px;padding:0 12px;border-radius:15px}
  .field>span:first-child{font-size:15px}
  .claimBtn{padding:0 14px;gap:6px;font-size:14px!important;border-radius:15px}
  .claimBtn i{font-size:17px}
  .status{font-size:12px}
  .heroLower{padding-top:55px;padding-bottom:30px}
  .countLine strong{font-size:18px}
  .countLine span{font-size:12px}
  .counter small{font-size:11px}
  .seeHow{font-size:13px;margin-top:clamp(45px,8svh,78px)}
  .landing h2{font-size:clamp(34px,9vw,44px)}
  .meet{padding:82px 21px 35px}
  .description{font-size:16px;line-height:1.85;margin-top:18px!important}
  .label{font-size:14px}
  .story{height:370px;margin-top:12px}
  .storyScene{transform:scale(.88)}
  .featureList{padding:0 22px}
  .feature{display:flex;flex-direction:column;align-items:stretch;gap:36px;padding:68px 0;min-height:0}
  .feature:nth-child(even) .featureCopy{order:0}
  .visual{min-height:210px}
  .bioResult{font-size:18px}
  .socialTrack>div{width:90px}
  .last{padding:85px 22px 65px}
  .last h2{font-size:clamp(48px,13vw,65px)}
  .landing footer{padding:0 21px 45px}
  .footLinks{gap:10px}
  .footLinks b{font-size:14px}
  .footLinks a,.footTop,.footBottom{font-size:12px}
}

@media(max-width:360px){
  .hero{padding:0 15px}
  .tagline{font-size:15px}
  .field{padding:0 9px}
  .field>span:first-child{font-size:14px}
  .claimBtn{padding:0 10px}
  .storyScene{transform:scale(.78)}
  .storyItem{font-size:12px}
}

@media(max-height:680px){
  .heroMain{margin-top:16svh}
  .heroLower{padding-top:35px;padding-bottom:20px}
  .seeHow{margin-top:25px}
}

@media(prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .landing *,.landing *:before,.landing *:after{
    animation:none!important;
    transition:none!important;
  }
}
`;
