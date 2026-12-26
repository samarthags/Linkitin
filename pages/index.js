import Head from "next/head";
import { useEffect, useRef, useState } from "react";

const SITE = "https://linkitin.site";
const PORTFOLIO = "https://samarthags.in";
const PHOTO = "https://samarthags.in/me.png";

const DESCRIPTION =
  "Create a free Linkitin profile and share your social links, favourite Spotify song, personal badge, portfolio, products and everything you love through one memorable link.";

const USERNAMES = [
  "ux",
  "epic",
  "nanoooo",
  "urname",
];

const RESERVED = [
  "api",
  "create",
  "admin",
  "_next",
  "dashboard",
  "settings",
  "login",
  "signup",
  "privacy",
  "terms",
];

const AVATARS = [
  ["S", "#eadffc", "#8052b1"],
  ["A", "#ffe3d5", "#b65d38"],
  ["R", "#dfebff", "#4475ba"],
  ["K", "#ffdfeb", "#b64d7c"],
  ["M", "#fff0ca", "#a37720"],
];

const SOCIALS = [
  ["instagram", "Instagram", "#d94678"],
  ["youtube", "YouTube", "#e53935"],
  ["whatsapp", "WhatsApp", "#25955c"],
  ["telegram", "Telegram", "#229ed9"],
  ["snapchat", "Snapchat", "#191919"],
  ["github", "GitHub", "#171717"],
  ["linkedin", "LinkedIn", "#1769aa"],
  ["discord", "Discord", "#5865f2"],
  ["x-twitter", "X", "#171717"],
  ["pinterest", "Pinterest", "#d52d42"],
  ["facebook", "Facebook", "#1877f2"],
  ["threads", "Threads", "#191919"],
  ["tiktok", "TikTok", "#171717"],
  ["spotify", "Spotify", "#171717"],
  ["twitch", "Twitch", "#8755ca"],
  ["reddit", "Reddit", "#ee5629"],
  ["behance", "Behance", "#245fdc"],
  ["dribbble", "Dribbble", "#dc518d"],
  ["medium", "Medium", "#171717"],
  ["codepen", "CodePen", "#171717"],
];

const PERSONAL_ITEMS = [
  {
    icon: "fab fa-github",
    text: "GitHub",
    color: "#171717",
  },
  {
    icon: "fab fa-linkedin",
    text: "LinkedIn",
    color: "#1769aa",
  },
  {
    icon: "fab fa-telegram",
    text: "Telegram",
    color: "#229ed9",
  },
  {
    icon: "fas fa-code",
    text: "Full Stack",
    color: "#8455ae",
  },
  {
    icon: "fas fa-pen-ruler",
    text: "UI / UX",
    color: "#bd6087",
  },
  {
    icon: "fab fa-react",
    text: "React",
    color: "#397fa9",
  },
  {
    icon: "fas fa-laptop-code",
    text: "Web design",
    color: "#8562b4",
  },
  {
    icon: "fas fa-database",
    text: "MongoDB",
    color: "#49866e",
  },
  {
    icon: "fas fa-server",
    text: "REST APIs",
    color: "#a26c48",
  },
  {
    icon: "fas fa-briefcase",
    text: "Portfolio",
    color: "#567bad",
  },
  {
    icon: "fas fa-envelope",
    text: "Contact me",
    color: "#d45656",
  },
  {
    icon: "fas fa-globe",
    text: "My projects",
    color: "#8660af",
  },
];

const BADGE_GROUPS = [
  [
    "code",
    "#8756b5",
    "Developer,Web Developer,Full Stack Developer,Frontend Developer,Backend Developer,App Developer,Coder,Software Engineer,AI Engineer,Programmer,DevOps Engineer,Data Scientist",
  ],
  [
    "camera",
    "#bc5d80",
    "Photographer,Filmmaker,Video Editor,Content Creator,YouTuber,Streamer,Vlogger,Director,Animator,Influencer,Digital Creator,Storyteller",
  ],
  [
    "palette",
    "#aa6844",
    "Artist,Designer,Illustrator,Graphic Designer,UI Designer,UX Designer,Digital Artist,Painter,Architect,Creative Director,3D Artist,Art Director",
  ],
  [
    "music",
    "#9557ab",
    "Musician,Singer,Guitarist,Pianist,Composer,Producer,Rapper,DJ,Songwriter,Dancer,Music Lover,Performer",
  ],
  [
    "graduation-cap",
    "#4976af",
    "Student,Teacher,Professor,Researcher,Scholar,Scientist,Lecturer,Educator,Mentor,Reader,College Student,Learner",
  ],
  [
    "plane",
    "#397fa8",
    "Traveller,Explorer,Adventurer,Hiker,Pilot,Backpacker,Travel Blogger,Mountain Lover,Nature Lover,Globetrotter,Beach Lover,Nomad",
  ],
  [
    "gamepad",
    "#685ab0",
    "Gamer,Esports Player,Game Developer,Game Designer,Pro Gamer,Mobile Gamer,PC Gamer,Chess Player,Speedrunner,Game Artist,Game Tester,Game Creator",
  ],
  [
    "briefcase",
    "#a46c44",
    "Entrepreneur,Founder,CEO,Freelancer,Consultant,Investor,Trader,Marketer,Manager,Business Owner,Strategist,Accountant",
  ],
  [
    "heart",
    "#c35b79",
    "Foodie,Chef,Pet Lover,Animal Lover,Volunteer,Dreamer,Optimist,Book Lover,Coffee Lover,Fitness Lover,Food Blogger,Gardener",
  ],
  [
    "person-running",
    "#567ea5",
    "Athlete,Cricketer,Footballer,Cyclist,Runner,Swimmer,Basketball Player,Badminton Player,Fitness Coach,Trainer,Sports Lover,Tennis Player",
  ],
  [
    "pen-nib",
    "#9163b5",
    "Writer,Author,Blogger,Journalist,Copywriter,Poet,Editor,Novelist,Screenwriter,Podcaster,Public Speaker,Reporter",
  ],
];

const BADGES = BADGE_GROUPS.flatMap(
  ([icon, color, names]) =>
    names.split(",").map((name) => ({
      name,
      icon,
      color,
    }))
);

const PROMOTIONS = [
  [
    "fas fa-bag-shopping",
    "Shop my collection",
    "Discover my latest products",
    "#ae6c47",
    "#faeee6",
  ],
  [
    "fab fa-youtube",
    "Watch my YouTube",
    "Like, share and subscribe",
    "#db3939",
    "#fceaea",
  ],
  [
    "fas fa-clapperboard",
    "Book a paid edit",
    "Reels, videos and creative edits",
    "#8256ad",
    "#f1eafa",
  ],
  [
    "fas fa-microphone-lines",
    "Book a concert",
    "Live shows and performances",
    "#bd5c89",
    "#f9eaf2",
  ],
  [
    "fas fa-handshake",
    "Work with me",
    "Collaborations and partnerships",
    "#4976ad",
    "#eaf0fa",
  ],
  [
    "fas fa-laptop-code",
    "Build your website",
    "Full stack development and UI design",
    "#7958ab",
    "#f0ebf8",
  ],
  [
    "fas fa-users",
    "Join my community",
    "Connect, learn and grow together",
    "#4777a9",
    "#eaf2fc",
  ],
];

const BIOS = [
  [
    "Developer, student, coding and UI design",
    "Hi, I'm Samartha GS, a student and full stack developer from Sagara, Karnataka. I love building websites, designing interfaces and turning ideas into working digital products.",
  ],
  [
    "Photography, travelling and storytelling",
    "I explore new places with my camera and turn everyday moments into stories worth remembering.",
  ],
  [
    "Content creator, editing and music",
    "I create videos, experiment with editing and share the music and moments that inspire me.",
  ],
  [
    "Gaming, streaming and friends",
    "A gamer who loves late-night streams, competitive matches and sharing unforgettable moments with friends.",
  ],
];

const ENGINES = [
  ["Google", "#4285f4"],
  ["ChatGPT", "#171717"],
  ["Gemini", "#537bd3"],
  ["Perplexity", "#367d85"],
  ["Copilot", "#8759b4"],
  ["Bing", "#347ca1"],
];

const HIGHLIGHTS = [
  [
    "fa-rectangle-ad",
    "No ads",
    "Your page stays focused on you.",
  ],
  [
    "fa-ban",
    "No junk",
    "Only the things you choose to share.",
  ],
  [
    "fa-user-check",
    "No login",
    "Start without an account or password.",
  ],
  [
    "fa-bolt",
    "Easy setup",
    "Create your page in a few simple steps.",
  ],
];

const STRUCTURED_DATA = {
  "@context": "https://schema.org",

  "@graph": [
    {
      "@type": "Person",

      "@id": PORTFOLIO + "/#person",

      name: "Samartha GS",

      alternateName: [
        "Samartha G S",
        "Samartha Gs",
        "samarthags",
      ],

      url: PORTFOLIO + "/",

      image: {
        "@type": "ImageObject",
        url: PHOTO,
        contentUrl: PHOTO,
        caption: "Samartha GS, Full Stack Web Developer",
      },

      jobTitle: "Full Stack Web Developer",

      description:
        "Samartha GS is a student and full stack web developer from Sagara, Karnataka, based in Bengaluru. He develops websites, web applications, APIs and digital products.",

      homeLocation: {
        "@type": "City",
        name: "Bengaluru",
        containedInPlace: {
          "@type": "AdministrativeArea",
          name: "Karnataka",
        },
      },

      knowsAbout: [
        "Full Stack Web Development",
        "Frontend Development",
        "Backend Development",
        "Next.js",
        "React",
        "JavaScript",
        "Node.js",
        "Express.js",
        "MongoDB",
        "Supabase",
        "Firebase",
        "REST APIs",
        "UI Design",
        "UX Design",
        "Web Applications",
        "E-commerce Development",
      ],

      knowsLanguage: [
        "English",
        "Kannada",
        "Hindi",
      ],

      sameAs: [
        "https://github.com/samarthags",
        "https://www.linkedin.com/in/samarthags",
        "https://x.com/samarthags",
        "https://t.me/samarthags",
      ],

      mainEntityOfPage: PORTFOLIO + "/",
    },

    {
      "@type": "WebSite",

      "@id": SITE + "/#website",

      url: SITE + "/",

      name: "Linkitin",

      alternateName: "Linkitin.site",

      description: DESCRIPTION,

      inLanguage: "en",

      creator: {
        "@id": PORTFOLIO + "/#person",
      },

      publisher: {
        "@id": PORTFOLIO + "/#person",
      },
    },

    {
      "@type": "WebPage",

      "@id": SITE + "/#webpage",

      url: SITE + "/",

      name: "Linkitin — Everything you are, in one link",

      description: DESCRIPTION,

      inLanguage: "en",

      isPartOf: {
        "@id": SITE + "/#website",
      },

      author: {
        "@id": PORTFOLIO + "/#person",
      },

      mainEntity: {
        "@id": SITE + "/#application",
      },

      primaryImageOfPage: {
        "@type": "ImageObject",
        url: SITE + "/og-image.png",
      },
    },

    {
      "@type": "WebApplication",

      "@id": SITE + "/#application",

      name: "Linkitin",

      url: SITE + "/",

      description: DESCRIPTION,

      applicationCategory:
        "SocialNetworkingApplication",

      operatingSystem: "Any",

      browserRequirements:
        "Requires a modern web browser",

      isAccessibleForFree: true,

      creator: {
        "@id": PORTFOLIO + "/#person",
      },

      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },

      featureList: [
        "Personal profile pages",
        "Custom usernames",
        "Social media links",
        "Personal badges",
        "AI-assisted biographies",
        "Spotify favourite songs",
        "Custom website links",
        "Creator promotions",
        "QR code sharing",
        "Profile analytics",
      ],
    },
  ],
};

function clean(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 24);
}

function useVisible(threshold = 0.2) {
  const ref = useRef(null);

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    if (!window.IntersectionObserver) {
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

    observer.observe(element);

    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

function useRotate(length, delay, active) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active || length < 2) return;

    const timer = setInterval(() => {
      setIndex((previous) => (previous + 1) % length);
    }, delay);

    return () => clearInterval(timer);
  }, [length, delay, active]);

  return index;
}

function useUsername() {
  const [name, setName] = useState("");

  const [result, setResult] = useState(null);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    const username = clean(params.get("username"));

    if (username) setName(username);
  }, []);

  useEffect(() => {
    if (
      name.length < 3 ||
      RESERVED.includes(name)
    ) {
      setResult(null);
      return;
    }

    let active = true;

    const controller = new AbortController();

    let timeout;

    const timer = setTimeout(async () => {
      timeout = setTimeout(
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
    }, 400);

    return () => {
      active = false;

      clearTimeout(timer);
      clearTimeout(timeout);

      controller.abort();
    };
  }, [name, attempt]);

  const status = !name
    ? "empty"
    : name.length < 3
    ? "short"
    : RESERVED.includes(name)
    ? "reserved"
    : result?.name === name
    ? result.status
    : "checking";

  return {
    name,

    status,

    change(value) {
      const next = clean(value);

      if (next !== name) {
        setResult(null);
        setName(next);
      }
    },

    retry() {
      setResult(null);
      setAttempt((n) => n + 1);
    },
  };
}

function Claim({ user, id }) {
  const input = useRef(null);

  const [busy, setBusy] = useState(false);

  const { name, status, change, retry } = user;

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

    if (status !== "available") {
      input.current?.focus();

      if (status === "error") retry();

      return;
    }

    setBusy(true);

    window.location.assign(
      "/create?username=" + encodeURIComponent(name)
    );
  }

  return (
    <div className="claimArea">
      <form className="claimForm" onSubmit={submit}>
        <label className={"username " + status}>
          <span>linkitin.site/</span>

          <input
            ref={input}
            id={id}
            value={name}
            placeholder="yourname"
            aria-label="Choose username"
            aria-describedby={id + "-status"}
            maxLength={24}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => change(e.target.value)}
          />

          {status === "available" && (
            <i className="fas fa-circle-check" />
          )}

          {status === "checking" && (
            <span className="spinner" />
          )}

          {status === "taken" && (
            <i className="fas fa-circle-xmark" />
          )}
        </label>

        <button
          type="submit"
          className="claimButton"
          disabled={busy || status === "checking"}
        >
          {busy ? (
            <span className="spinner white" />
          ) : (
            <>
              <i className="fas fa-fingerprint" />
              Claim
            </>
          )}
        </button>
      </form>

      <div
        id={id + "-status"}
        role="status"
        className={"claimStatus " + status}
      >
        {status === "empty" && (
          <>
            <i className="fas fa-check" />
            Completely free · No login required
          </>
        )}

        {status === "checking" &&
          "Checking availability…" }

        {status === "short" &&
          "Use at least 3 characters."}

        {status === "available" &&
          "@" + name + " is available!"}

        {status === "taken" &&
          "That username is already taken."}

        {status === "reserved" &&
          "This username is reserved."}

        {status === "error" && (
          <>
            Couldn't check availability.
            <button type="button" onClick={retry}>
              Retry
            </button>
          </>
        )}
      </div>

      {status === "taken" && (
        <div className="suggestions">
          {["_me", "01", "_in"].map((suffix) => {
            const suggestion =
              name.slice(0, 24 - suffix.length) +
              suffix;

            if (suggestion === name) return null;

            return (
              <button
                key={suffix}
                onClick={() => change(suggestion)}
              >
                @{suggestion}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProfileCount({ paused }) {
  const [count, setCount] = useState(null);

  const [display, setDisplay] = useState(null);

  const [offline, setOffline] = useState(false);

  const previous = useRef(null);

  useEffect(() => {
    let active = true;

    let request;

    async function refresh() {
      if (request || document.hidden) return;

      request = new AbortController();

      const timeout = setTimeout(
        () => request?.abort(),
        8000
      );

      try {
        const response = await fetch(
          "/api/profile-count",
          {
            cache: "no-store",
            signal: request.signal,
          }
        );

        if (!response.ok) throw new Error();

        const data = await response.json();

        if (
          !Number.isSafeInteger(data.count) ||
          data.count < 0
        ) {
          throw new Error();
        }

        if (active) {
          setCount(data.count);
          setOffline(false);
        }
      } catch {
        if (active) setOffline(true);
      } finally {
        clearTimeout(timeout);
        request = null;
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
      active = false;

      request?.abort();

      clearInterval(timer);

      window.removeEventListener("focus", refresh);

      window.removeEventListener("pageshow", refresh);

      document.removeEventListener(
        "visibilitychange",
        refresh
      );
    };
  }, []);

  useEffect(() => {
    if (count === null) return;

    const from =
      previous.current === null
        ? Math.max(0, count - 65)
        : previous.current;

    previous.current = count;

    if (paused) {
      setDisplay(count);
      return;
    }

    const start = performance.now();

    let frame;

    function tick(now) {
      const progress = Math.min(
        1,
        (now - start) / 1300
      );

      const ease = 1 - (1 - progress) ** 4;

      setDisplay(
        Math.round(from + (count - from) * ease)
      );

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [count, paused]);

  return (
    <div className="profileCount">
      <div className="avatars" aria-hidden="true">
        {AVATARS.map(([letter, background, color], i) => (
          <span
            key={letter}
            style={{
              background,
              color,
              animationDelay: i * 110 + "ms",
            }}
          >
            {letter}
          </span>
        ))}
      </div>

      {count !== null ? (
        <>
          <div className="countLine">
            <strong>
              {(display ?? count).toLocaleString("en-US")}
            </strong>

            <span>profiles created</span>
          </div>

          <small>
            {offline
              ? "Last available total"
              : "And still counting."}
          </small>
        </>
      ) : (
        <small>
          {offline
            ? "Join the Linkitin community."
            : "Loading profile count…"}
        </small>
      )}
    </div>
  );
}

function DeveloperPhoto() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="developerPhoto">
      {failed ? (
        <span>SG</span>
      ) : (
        <img
          src={PHOTO}
          alt="Samartha GS, full stack web developer"
          width="104"
          height="104"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function MeetLinkitin({ paused }) {
  const [ref, visible] = useVisible(0.25);

  const [replay, setReplay] = useState(0);

  return (
    <section className="meet" id="how">
      <p className="kicker">Meet Linkitin</p>

      <h2>What is Linkitin?</h2>

      <p className="meetText">
        Linkitin is your personal space on the
        internet. Bring your photos, personality,
        skills, social accounts and favourite
        things together on one page.
      </p>

      <p className="meetText">
        Tell your story, showcase your work,
        promote your services and connect with
        people through one memorable link.
      </p>

      <div className="story" ref={ref}>
        {visible && !paused ? (
          <div
            className="storyStage"
            key={replay}
            aria-hidden="true"
          >
            <div className="storyProfile">
              <DeveloperPhoto />

              <h3>Samartha GS</h3>

              <div className="developerBadge">
                <i className="fas fa-code" />
                Full Stack Developer
              </div>

              <p>
                Student and developer from Sagara,
                Karnataka. I build websites, design
                interfaces and turn ideas into
                digital products.
              </p>
            </div>

            <div className="storyInformation">
              <div className="storyServices">
                <strong>
                  Full stack web development
                </strong>

                <span>
                  UI design · APIs · Web applications
                </span>
              </div>

              <div className="storyGrid">
                {PERSONAL_ITEMS.map((item, index) => (
                  <div
                    className="storySlot"
                    key={item.text}
                  >
                    <div
                      className="storyElement"
                      style={{
                        "--delay": index * 125 + "ms",
                      }}
                    >
                      <i
                        className={item.icon}
                        style={{ color: item.color }}
                      />

                      <span>{item.text}</span>
                    </div>
                  </div>
                ))}
              </div>

              <p className="storyContact">
                Contact me for full stack web design.
              </p>
            </div>

            <div className="storyMerge">
              {PERSONAL_ITEMS.map((item, index) => (
                <div
                  className="mergeItem"
                  key={item.text}
                  style={{
                    "--x":
                      (index % 3 - 1) * 98 + "px",
                    "--y":
                      (Math.floor(index / 3) - 1.5) *
                        69 +
                      "px",
                    "--colour": item.color,
                  }}
                >
                  <i className={item.icon} />
                </div>
              ))}
            </div>

            <div className="storyLinkIcon">
              <i className="fas fa-link" />
            </div>

            <div className="storyFinalLink">
              <span>linkitin.site/</span>
              <strong>samarthags</strong>

              <div className="storyLine" />
            </div>

            <div className="storyPlane">
              <i className="fas fa-paper-plane" />
            </div>

            <div className="storyShare">
              <i
                className="fab fa-instagram"
                style={{ color: "#d94678" }}
              />

              <i
                className="fab fa-whatsapp"
                style={{ color: "#25955c" }}
              />

              <i
                className="fab fa-telegram"
                style={{ color: "#229ed9" }}
              />

              <i className="fab fa-github" />

              <i className="fas fa-qrcode" />
            </div>
          </div>
        ) : (
          <div className="staticProfile">
            <DeveloperPhoto />

            <h3>Samartha GS</h3>

            <p>Full Stack Web Developer</p>

            <div className="staticIcons">
              <i className="fab fa-github" />
              <i className="fab fa-linkedin" />
              <i className="fab fa-telegram" />
              <i className="fas fa-code" />
            </div>

            <strong>linkitin.site/samarthags</strong>
          </div>
        )}
      </div>

      <button
        className="replay"
        disabled={paused}
        onClick={() => setReplay((n) => n + 1)}
      >
        <i className="fas fa-rotate-right" />

        {paused ? "Animations paused" : "Replay animation"}
      </button>

      <div className="developerLinks">
        <a
          href={PORTFOLIO}
          target="_blank"
          rel="noopener noreferrer"
        >
          <i className="fas fa-globe" />
          Portfolio
        </a>

        <a
          href="https://github.com/samarthags"
          target="_blank"
          rel="noopener noreferrer"
        >
          <i className="fab fa-github" />
          GitHub
        </a>

        <a href="mailto:samarthags121@gmail.com">
          <i className="far fa-envelope" />
          Contact
        </a>
      </div>
    </section>
  );
}

function Feature({
  id,
  label,
  title,
  description,
  children,
  paused,
}) {
  const [ref, visible] = useVisible(0.15);

  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (visible) setEntered(true);
  }, [visible]);

  return (
    <section
      id={id}
      ref={ref}
      className={
        "feature " + (entered ? "entered" : "")
      }
    >
      <div className="featureCopy">
        <p className="kicker">{label}</p>

        <h2>{title}</h2>

        <p className="featureText">{description}</p>
      </div>

      <div className="featureVisual">
        {typeof children === "function"
          ? children(visible && !paused)
          : children}
      </div>
    </section>
  );
}

function AiAnimation({ active }) {
  const [index, setIndex] = useState(0);

  const [typed, setTyped] = useState("");

  const [writing, setWriting] = useState(false);

  const [prompt, output] = BIOS[index];

  useEffect(() => {
    if (!active) {
      setTyped(output);
      setWriting(false);
      return;
    }

    let position = 0;

    let interval;
    let next;

    setTyped("");
    setWriting(true);

    const start = setTimeout(() => {
      interval = setInterval(() => {
        position += 1;

        setTyped(output.slice(0, position));

        if (position >= output.length) {
          clearInterval(interval);

          setWriting(false);

          next = setTimeout(() => {
            setIndex(
              (previous) =>
                (previous + 1) % BIOS.length
            );
          }, 2800);
        }
      }, 28);
    }, 850);

    return () => {
      clearTimeout(start);
      clearInterval(interval);
      clearTimeout(next);
    };
  }, [active, output]);

  return (
    <div className="aiExample">
      <small>YOUR IDEA</small>

      <p className="aiPrompt" key={prompt}>
        {prompt}
      </p>

      <div className="aiWriting">
        <i className="fas fa-wand-magic-sparkles" />

        {writing ? "Writing your bio…" : "AI bio example"}
      </div>

      <div className="aiOutput">
        {typed}

        {writing && <span className="cursor" />}
      </div>
    </div>
  );
}

function BadgeAnimation({ active }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;

    const interval = setInterval(() => {
      setIndex((previous) => {
        const next = Math.floor(
          Math.random() * (BADGES.length - 1)
        );

        return next >= previous ? next + 1 : next;
      });
    }, 2400);

    return () => clearInterval(interval);
  }, [active]);

  const badge = BADGES[index];

  return (
    <div className="badgeDemo">
      <div className="badgeStage">
        <div
          key={badge.name}
          className="animatedBadge"
          style={{
            color: badge.color,
            borderColor: badge.color,
          }}
        >
          <i className={"fas fa-" + badge.icon} />

          {badge.name}
        </div>
      </div>

      <div className="badgeTotal">
        <strong>100+</strong> badge ideas
      </div>

      <small>Find the one that feels like you.</small>
    </div>
  );
}

function SocialAnimation({ active }) {
  return (
    <div className="socialWindow">
      {[SOCIALS.slice(0, 10), SOCIALS.slice(10)].map(
        (row, index) => (
          <div
            key={index}
            className="socialTrack"
            style={{
              animationPlayState: active
                ? "running"
                : "paused",
            }}
          >
            {[...row, ...row].map(
              ([icon, name, color], i) => (
                <div
                  className="socialItem"
                  key={name + i}
                  aria-hidden={i >= row.length}
                >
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

function CreatorAnimation({ active }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = setTimeout(() => {
      setIndex(
        (previous) =>
          (previous + 1) % PROMOTIONS.length
      );
    }, 3500);

    return () => clearTimeout(timer);
  }, [active, index]);

  const [icon, name, description, color, bg] =
    PROMOTIONS[index];

  return (
    <div className="creatorDemo">
      <div className="promotion" key={name}>
        <div
          className="promotionIcon"
          style={{ color, background: bg }}
        >
          <i className={icon} />
        </div>

        <h3>{name}</h3>

        <p>{description}</p>
      </div>

      <div className="promotionControls">
        {PROMOTIONS.map(
          ([symbol, title, , ink, background], i) => (
            <button
              key={title}
              aria-label={title}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
              style={{
                background:
                  index === i
                    ? background
                    : "transparent",
                color: index === i ? ink : "#aaa",
              }}
            >
              <i className={symbol} />
            </button>
          )
        )}
      </div>
    </div>
  );
}

function SpotifyExample() {
  return (
    <div className="spotifyExample">
      <i className="fab fa-spotify spotifyLogo" />

      <small>FAVOURITE SONG</small>

      <h3>Stay</h3>

      <p>King</p>

      <a
        href="https://open.spotify.com/search/Stay%20King"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open in Spotify

        <i className="fas fa-arrow-up-right-from-square" />
      </a>
    </div>
  );
}

function AddressAnimation({ active }) {
  const index = useRotate(
    USERNAMES.length,
    2600,
    active
  );

  return (
    <div className="addressDemo">
      <span>linkitin.site</span>

      <strong key={USERNAMES[index]}>
        /{USERNAMES[index]}
      </strong>

      <a href="#claim">Choose your address</a>
    </div>
  );
}

function SharingExample({ profile }) {
  const [message, setMessage] = useState("");

  const url = profile
    ? SITE + "/" + profile
    : SITE;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);

      setMessage("Link copied!");
    } catch {
      setMessage("Select the address above to copy.");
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
    } catch (error) {
      if (error.name !== "AbortError") {
        await copy();
      }
    }
  }

  return (
    <div className="sharingDemo">
      <h3>{url.replace("https://", "")}</h3>

      <div className="shareIcons">
        <button
          aria-label="Copy link"
          onClick={copy}
        >
          <i className="far fa-copy" />
        </button>

        <a
          href={
            "https://wa.me/?text=" +
            encodeURIComponent(url)
          }
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
        >
          <i
            className="fab fa-whatsapp"
            style={{ color: "#25955c" }}
          />
        </a>

        <a
          href={
            "https://t.me/share/url?url=" +
            encodeURIComponent(url)
          }
          target="_blank"
          rel="noreferrer"
          aria-label="Telegram"
        >
          <i
            className="fab fa-telegram"
            style={{ color: "#229ed9" }}
          />
        </a>

        <button
          aria-label="Share"
          onClick={share}
        >
          <i className="fas fa-share-nodes" />
        </button>
      </div>

      <small role="status">
        {message || "Copy your link or share it directly."}
      </small>
    </div>
  );
}

function AnalyticsAnimation({ active, paused }) {
  const [index, setIndex] = useState(0);

  const metrics = [
    ["Profile views", "2,846", [22,35,29,48,55,43,67,78,65,85,76,98]],
    ["Link clicks", "428", [18,28,37,29,45,54,48,66,75,69,82,91]],
    ["Song plays", "186", [13,25,38,46,33,65,52,73,85,68,95,88]],
    ["Shares", "92", [14,23,31,44,56,35,67,76,65,84,77,96]],
  ];

  const [title, number, bars] = metrics[index];

  return (
    <div className="analyticsDemo">
      <small>EXAMPLE PROFILE ACTIVITY</small>

      <h3 key={number}>{number}</h3>

      <p>{title}</p>

      <div className="chart" key={index}>
        {bars.map((height, i) => (
          <span
            key={i}
            style={{
              height: height + "%",
              transform:
                active || paused
                  ? "scaleY(1)"
                  : "scaleY(.08)",
              transitionDelay: i * 50 + "ms",
            }}
          />
        ))}
      </div>

      <div className="chartControls">
        {["Views", "Clicks", "Plays", "Shares"].map(
          (name, i) => (
            <button
              key={name}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              {name}
            </button>
          )
        )}
      </div>
    </div>
  );
}

function DiscoveryAnimation({ active, username }) {
  const index = useRotate(
    ENGINES.length,
    4500,
    active
  );

  const [engine, color] = ENGINES[index];

  const [query, setQuery] = useState("");

  const name =
    username.length >= 3
      ? username
      : "yourname";

  const fullQuery = "Who is " + name + "?";

  useEffect(() => {
    if (!active) {
      setQuery(fullQuery);
      return;
    }

    let position = 0;

    setQuery("");

    const timer = setInterval(() => {
      position += 1;

      setQuery(fullQuery.slice(0, position));

      if (position >= fullQuery.length) {
        clearInterval(timer);
      }
    }, 75);

    return () => clearInterval(timer);
  }, [active, index, fullQuery]);

  const complete = query === fullQuery;

  return (
    <div className="discoveryDemo">
      <div className="engineName" key={engine}>
        {engine === "Google" ? (
          <div className="googleLogo">
            <span style={{ color: "#4285f4" }}>G</span>
            <span style={{ color: "#ea4335" }}>o</span>
            <span style={{ color: "#fbbc05" }}>o</span>
            <span style={{ color: "#4285f4" }}>g</span>
            <span style={{ color: "#34a853" }}>l</span>
            <span style={{ color: "#ea4335" }}>e</span>
          </div>
        ) : (
          <span style={{ color }}>{engine}</span>
        )}
      </div>

      <div className="searchField">
        <i className="fas fa-magnifying-glass" />

        <span>
          {query}

          {!complete && (
            <b className="cursor" />
          )}
        </span>
      </div>

      <div
        className={
          "searchResult " +
          (complete ? "show" : "")
        }
      >
        <div className="resultSource">
          <span>L</span>

          <div>
            <b>Linkitin</b>

            <small>linkitin.site/{name}</small>
          </div>
        </div>

        <h4>{name} — Linkitin</h4>

        <p>
          Discover {name}'s personal profile,
          social links, favourite music, work
          and interests in one place.
        </p>
      </div>

      <small className="resultNote">
        Example of how a profile may appear
      </small>
    </div>
  );
}

function Highlights() {
  const [ref, visible] = useVisible(0.12);

  return (
    <section
      className="highlights"
      id="privacy"
      ref={ref}
    >
      <p className="kicker">Simple by design</p>

      <h2>
        Less noise.
        <br />
        More you.
      </h2>

      <p className="highlightDescription">
        Your own page, your own choices.
        Share what matters and keep personal
        details private when you prefer.
      </p>

      <div className="highlightGrid">
        {HIGHLIGHTS.map(
          ([icon, title, text], index) => (
            <div
              key={title}
              className={
                "highlightItem " +
                (visible ? "entered" : "")
              }
              style={{
                animationDelay: index * 120 + "ms",
              }}
            >
              <i className={"fas " + icon} />

              <h3>{title}</h3>

              <p>{text}</p>
            </div>
          )
        )}
      </div>

      <small>
        Keep your browser cookies and site data
        to retain editing access.
      </small>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footerTop">
        <div>
          <a href="#top" className="footerLogo">
            Linkitin
          </a>

          <p>Everything you are, in one link.</p>
        </div>

        <a href="#top" className="backTop">
          Back to top
          <i className="fas fa-arrow-up" />
        </a>
      </div>

      <div className="footerColumns">
        <div>
          <h4>Explore</h4>

          <a href="#how">How it works</a>
          <a href="#badges">Badges</a>
          <a href="#socials">Socials</a>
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
            href={PORTFOLIO}
            target="_blank"
            rel="noopener noreferrer"
          >
            Developer
          </a>
        </div>
      </div>

      <div className="footerCredit">
        <p>
          Designed &amp; developed by{" "}

          <a
            href={PORTFOLIO}
            target="_blank"
            rel="noopener noreferrer"
          >
            Samartha GS
          </a>
        </p>

        <div className="footerSocials">
          <a
            href="https://github.com/samarthags"
            target="_blank"
            rel="noreferrer"
            aria-label="Samartha GS on GitHub"
          >
            <i className="fab fa-github" />
          </a>

          <a
            href="https://www.linkedin.com/in/samarthags"
            target="_blank"
            rel="noreferrer"
            aria-label="Samartha GS on LinkedIn"
          >
            <i className="fab fa-linkedin" />
          </a>

          <a
            href="https://t.me/samarthags"
            target="_blank"
            rel="noreferrer"
            aria-label="Contact Samartha GS on Telegram"
          >
            <i className="fab fa-telegram" />
          </a>

          <a
            href={PORTFOLIO}
            target="_blank"
            rel="noreferrer"
            aria-label="Samartha GS portfolio"
          >
            <i className="fas fa-globe" />
          </a>
        </div>

        <small>
          © {new Date().getFullYear()} Linkitin
        </small>
      </div>
    </footer>
  );
}

export default function Home() {
  const user = useUsername();

  const [paused, setPaused] = useState(false);

  const [profile, setProfile] = useState("");

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    function syncMotion() {
      setPaused(media.matches);
    }

    function restore() {
      try {
        const saved = JSON.parse(
          localStorage.getItem("mws_v6")
        );

        setProfile(clean(saved?.username));
      } catch {
        setProfile("");
      }
    }

    syncMotion();
    restore();

    media.addEventListener?.("change", syncMotion);

    window.addEventListener("storage", restore);
    window.addEventListener("pageshow", restore);

    return () => {
      media.removeEventListener?.(
        "change",
        syncMotion
      );

      window.removeEventListener("storage", restore);
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  function scrollToHow(event) {
    event.preventDefault();

    document.getElementById("how")?.scrollIntoView({
      behavior: paused ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <>
      <Head>
        <title>
          Linkitin — Free Link in Bio & Personal Profile
        </title>

        <meta
          name="description"
          content={DESCRIPTION}
        />

        <meta name="author" content="Samartha GS" />

        <meta
          name="creator"
          content="Samartha GS"
        />

        <meta
          name="application-name"
          content="Linkitin"
        />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta
          name="theme-color"
          content="#f6edf3"
        />

        <meta
          name="robots"
          content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
        />

        <meta
          name="googlebot"
          content="index,follow,max-image-preview:large"
        />

        <link
          rel="canonical"
          href={SITE + "/"}
        />

        <link
          rel="author"
          href={PORTFOLIO}
        />

        <link rel="icon" href="/icon.png" />

        <link
          rel="apple-touch-icon"
          href="/icon.png"
        />

        <link
          rel="manifest"
          href="/manifest.json"
        />

        <meta
          property="og:site_name"
          content="Linkitin"
        />

        <meta
          property="og:title"
          content="Linkitin — Everything you are, in one link"
        />

        <meta
          property="og:description"
          content={DESCRIPTION}
        />

        <meta
          property="og:type"
          content="website"
        />

        <meta
          property="og:url"
          content={SITE + "/"}
        />

        <meta
          property="og:locale"
          content="en_IN"
        />

        <meta
          property="og:image"
          content={SITE + "/og-image.png"}
        />

        <meta
          property="og:image:alt"
          content="Linkitin personal profile and link sharing platform"
        />

        <meta
          name="twitter:card"
          content="summary_large_image"
        />

        <meta
          name="twitter:creator"
          content="@samarthags"
        />

        <meta
          name="twitter:title"
          content="Linkitin — Everything you are, in one link"
        />

        <meta
          name="twitter:description"
          content={DESCRIPTION}
        />

        <meta
          name="twitter:image"
          content={SITE + "/og-image.png"}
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
        />

        <link
          rel="preconnect"
          href={PORTFOLIO}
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
            __html: JSON.stringify(
              STRUCTURED_DATA
            ).replace(/</g, "\\u003c"),
          }}
        />

        <style
          dangerouslySetInnerHTML={{
            __html: CSS,
          }}
        />
      </Head>

      <main
        id="top"
        className={
          "linkitin " + (paused ? "paused" : "")
        }
      >
        <section className="hero">
          <div className="heroBackground">
            <div className="cloudA" />
            <div className="cloudB" />
            <div className="cloudC" />
            <div className="cloudD" />
          </div>

          <div className="heroMain">
            <h1 aria-label="Linkitin">
              {"Linkitin".split("").map(
                (letter, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    style={{
                      animationDelay:
                        index * 105 + "ms",
                    }}
                  >
                    {letter}
                  </span>
                )
              )}
            </h1>

            <p className="tagline">
              One link for who you are, what
              <br />
              you do and everything you love.
            </p>

            {profile ? (
              <div className="ownerActions">
                <a href="/create">
                  Manage my page
                </a>

                <a href={"/" + profile}>
                  View @{profile}
                </a>
              </div>
            ) : (
              <Claim user={user} id="heroName" />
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
              <i className="fas fa-chevron-down" />
            </a>
          </div>
        </section>

        <MeetLinkitin paused={paused} />

        <div className="features">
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
            description="Tell us a little about yourself. AI can turn your interests, skills and ideas into a personal introduction. Edit it until it sounds like you."
            paused={paused}
          >
            {(active) => (
              <AiAnimation active={active} />
            )}
          </Feature>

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
            description="Developer, editor, traveller or something completely different. Give people a little clue about who you are."
            paused={paused}
          >
            {(active) => (
              <BadgeAnimation active={active} />
            )}
          </Feature>

          <Feature
            id="socials"
            label="Social connections"
            title={
              <>
                Find you
                <br />
                everywhere.
              </>
            }
            description="Instagram, Snapchat, WhatsApp, Telegram, YouTube and your other favourite platforms. Give everyone one place to find you."
            paused={paused}
          >
            {(active) => (
              <SocialAnimation active={active} />
            )}
          </Feature>

          <Feature
            id="creators"
            label="Creators and businesses"
            title={
              <>
                Turn followers
                <br />
                into customers.
              </>
            }
            description="Sell products, promote your channel, accept paid editing requests, take concert bookings or find your next collaboration."
            paused={paused}
          >
            {(active) => (
              <CreatorAnimation active={active} />
            )}
          </Feature>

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
            description="Share the Spotify track you have on repeat. Sometimes a favourite song says more about you than a hundred words."
            paused={paused}
          >
            <SpotifyExample />
          </Feature>

          <Feature
            id="address"
            label="Personal address"
            title={
              <>
                Easy to remember.
                <br />
                Hard to forget.
              </>
            }
            description="Choose a short username that feels like yours. Say it out loud, add it to your Instagram bio or print it on a business card."
            paused={paused}
          >
            {(active) => (
              <AddressAnimation active={active} />
            )}
          </Feature>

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
            description="Send your link through a chat, add it to your social profiles or let someone scan your personal QR code."
            paused={paused}
          >
            <SharingExample profile={profile} />
          </Feature>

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
            description="Understand what people enjoy about your page. Follow your views, link clicks, song plays, shares and Itin score."
            paused={paused}
          >
            {(active) => (
              <AnalyticsAnimation
                active={active}
                paused={paused}
              />
            )}
          </Feature>

          <Feature
            id="discovery"
            label="Search and AI discovery"
            title={
              <>
                Be easier
                <br />
                to discover.
              </>
            }
            description="Give your name, work and social accounts one consistent public address. Help search engines and AI platforms understand who you are and what you do."
            paused={paused}
          >
            {(active) => (
              <DiscoveryAnimation
                active={active}
                username={profile || user.name}
              />
            )}
          </Feature>
        </div>

        <Highlights />

        <section className="finalSection" id="claim">
          <p className="kicker">
            Grow yourself. Grow together.
          </p>

          <h2>
            Your link.
            <br />
            Your world.
          </h2>

          <p>
            Give everything you do one place to live.
          </p>

          {profile ? (
            <div className="ownerActions">
              <a href="/create">Manage my page</a>

              <a href={"/" + profile}>
                View my profile
              </a>
            </div>
          ) : (
            <Claim user={user} id="bottomName" />
          )}
        </section>

        <Footer />

        <button
          className="motionButton"
          aria-label={
            paused
              ? "Resume animations"
              : "Pause animations"
          }
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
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

const CSS = `
*{
  box-sizing:border-box;
}

html{
  scroll-behavior:smooth;
  -webkit-text-size-adjust:100%;
}

body{
  margin:0;
  background:white;
  color:#151515;
  font-family:'DM Sans',sans-serif;
  -webkit-font-smoothing:antialiased;
  -moz-osx-font-smoothing:grayscale;
}

.linkitin{
  --purple:#8658ae;
  --heading:'Plus Jakarta Sans',sans-serif;
  --muted:#686568;
  --line:#e9e7ea;
  width:100%;
  overflow:clip;
}

.linkitin h1,
.linkitin h2,
.linkitin h3,
.linkitin h4,
.linkitin p{
  margin:0;
}

.linkitin a{
  text-decoration:none;
  color:inherit;
}

.linkitin button,
.linkitin input{
  font:inherit;
  color:inherit;
}

.linkitin button{
  border:0;
  background:none;
  padding:0;
  cursor:pointer;
}

.linkitin button:disabled{
  opacity:.6;
  cursor:default;
}

.linkitin a,
.linkitin button{
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
}

.linkitin :focus-visible{
  outline:2px solid #986ebd;
  outline-offset:4px;
}

.linkitin small{
  color:#777;
  font-size:13px;
}

.linkitin ::selection{
  background:#e9dbf6;
  color:#171717;
}

.hero{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  min-height:100vh;
  min-height:100svh;
  padding:0 24px;
  display:flex;
  flex-direction:column;
  align-items:center;
  text-align:center;
}

.heroBackground{
  position:absolute;
  z-index:-1;
  inset:0;
  background:#faf5f9;
  overflow:hidden;
  pointer-events:none;
  animation:backgroundTone 28s ease-in-out infinite;
}

.heroBackground>div{
  position:absolute;
  border-radius:50%;
  transform:translateZ(0);
  pointer-events:none;
}

.cloudA{
  width:115%;
  height:100%;
  left:-46%;
  top:-41%;
  background:radial-gradient(
    ellipse,
    #d8c3ef,
    #e5d6f3 36%,
    transparent 70%
  );
  animation:cloudA 25s ease-in-out infinite alternate;
}

.cloudB{
  width:115%;
  height:100%;
  right:-42%;
  top:-42%;
  background:radial-gradient(
    ellipse,
    #f6c5ac,
    #f8d7c8 37%,
    transparent 70%
  );
  animation:cloudB 29s ease-in-out infinite alternate;
}

.cloudC{
  width:125%;
  height:95%;
  left:-10%;
  top:-21%;
  background:radial-gradient(
    ellipse,
    rgba(248,203,221,.48),
    transparent 68%
  );
  animation:cloudC 21s ease-in-out infinite alternate;
}

.cloudD{
  width:105%;
  height:86%;
  left:-35%;
  top:-27%;
  background:radial-gradient(
    ellipse,
    rgba(204,221,250,.48),
    transparent 70%
  );
  animation:cloudD 32s ease-in-out infinite alternate;
}

.heroBackground:after{
  content:"";
  position:absolute;
  inset:0;
  background:linear-gradient(
    to bottom,
    transparent 11%,
    rgba(255,255,255,.16) 35%,
    rgba(255,255,255,.65) 56%,
    #fff 80%
  );
}

@keyframes backgroundTone{
  0%,100%{background:#faf4f8}
  33%{background:#f7f3fb}
  66%{background:#fcf5ef}
}

@keyframes cloudA{
  0%{transform:translate3d(0,0,0) scale(1)}
  50%{transform:translate3d(15%,6%,0) scale(1.08)}
  100%{transform:translate3d(30%,1%,0) scale(1.04)}
}

@keyframes cloudB{
  0%{transform:translate3d(0,0,0)}
  50%{transform:translate3d(-17%,8%,0)}
  100%{transform:translate3d(-32%,3%,0)}
}

@keyframes cloudC{
  0%{opacity:.5;transform:translateX(-9%)}
  100%{opacity:1;transform:translateX(19%)}
}

@keyframes cloudD{
  0%{opacity:.15;transform:translateX(0)}
  100%{opacity:.85;transform:translateX(45%)}
}

.heroMain{
  width:100%;
  max-width:620px;
  display:flex;
  flex-direction:column;
  align-items:center;
  margin-top:clamp(155px,25svh,280px);
}

.hero h1{
  font-family:var(--heading);
  font-size:clamp(78px,13vw,158px);
  font-weight:800;
  letter-spacing:-.095em;
  line-height:1.14;
  white-space:nowrap;
  color:#101010;
  padding-right:.09em;
}

.hero h1 span{
  display:inline-block;
  animation:wordMotion 7s ease-in-out infinite;
}

@keyframes wordMotion{
  0%,10%,25%,100%{transform:translateY(0)}
  17%{transform:translateY(-.055em)}
}

.tagline{
  margin-top:25px!important;
  font-size:clamp(17px,2vw,23px);
  font-weight:400;
  line-height:1.65;
  letter-spacing:-.035em;
  color:#555;
}

.claimArea{
  width:100%;
  max-width:480px;
  margin-top:30px;
}

.claimForm{
  width:100%;
  display:flex;
  gap:9px;
  align-items:stretch;
}

.username{
  min-width:0;
  flex:1;
  height:56px;
  display:flex;
  align-items:center;
  background:white;
  border:1px solid #dedede;
  padding:0 15px;
  border-radius:16px;
  transition:border-color .22s,box-shadow .22s;
}

.username:focus-within,
.username.available{
  border-color:#ad8acf;
  box-shadow:0 0 0 3px #956bb90d;
}

.username.taken{
  border-color:#d58a8a;
}

.username>span:first-child{
  white-space:nowrap;
  font-size:16px;
  color:#777;
  letter-spacing:-.035em;
}

.username input{
  width:100%;
  min-width:0;
  flex:1;
  border:0;
  padding:0;
  outline:none;
  background:transparent;
  font-size:16px;
  font-weight:600;
  letter-spacing:-.025em;
}

.username input::placeholder{
  color:#aaa;
  font-weight:400;
}

.username>i{
  font-size:13px;
  flex-shrink:0;
  margin-left:5px;
  color:var(--purple);
}

.username.taken>i{color:#b84a4a}

.claimButton{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  min-width:105px;
  flex-shrink:0;
  background:#151515!important;
  color:white!important;
  padding:0 18px!important;
  border-radius:16px;
  font-size:16px!important;
  font-weight:700!important;
  transition:transform .22s,background .22s;
}

.claimButton i{
  font-size:18px;
  transition:transform .25s;
}

.claimButton:hover{
  background:#292929!important;
}

.claimButton:hover i{
  transform:scale(1.15);
}

.claimButton:active{
  transform:scale(.94);
}

.claimStatus{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:7px;
  min-height:23px;
  margin-top:12px;
  font-size:13px;
  font-weight:500;
  line-height:1.5;
  color:#707070;
}

.claimStatus i{
  color:var(--purple);
  font-size:12px;
}

.claimStatus.available{
  color:#8153ab;
  font-weight:600;
}

.claimStatus.error,
.claimStatus.taken,
.claimStatus.reserved{
  color:#a44545;
}

.claimStatus button{
  text-decoration:underline;
}

.spinner{
  display:inline-block;
  width:15px;
  height:15px;
  flex-shrink:0;
  border:2px solid #e4d9ee;
  border-top-color:#8758b4;
  border-radius:50%;
  animation:spin .7s linear infinite;
}

.spinner.white{
  border-color:#666;
  border-top-color:#fff;
}

@keyframes spin{
  to{transform:rotate(360deg)}
}

.suggestions{
  display:flex;
  flex-wrap:wrap;
  justify-content:center;
  gap:8px;
  margin-top:10px;
}

.suggestions button{
  padding:7px 12px;
  border-radius:90px;
  border:1px solid #e6dbee;
  color:#8053a8;
  font-size:12px;
  overflow-wrap:anywhere;
}

.ownerActions{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:center;
  gap:18px;
  margin-top:30px;
  font-size:14px;
}

.ownerActions a:first-child{
  padding:15px 22px;
  background:#151515;
  color:#fff;
  border-radius:15px;
  font-weight:600;
}

.ownerActions a:last-child{
  color:var(--purple);
}

.heroBottom{
  display:flex;
  flex-direction:column;
  align-items:center;
  width:100%;
  margin-top:auto;
  padding-top:clamp(48px,8svh,100px);
  padding-bottom:max(29px,env(safe-area-inset-bottom));
}

.profileCount{
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:center;
  min-height:82px;
}

.avatars{
  display:flex;
  justify-content:center;
  padding-left:7px;
  margin-bottom:10px;
}

.avatars span{
  width:31px;
  height:31px;
  display:grid;
  place-items:center;
  border-radius:50%;
  border:2px solid white;
  font-size:11px;
  font-weight:700;
  margin-left:-7px;
  animation:avatarEnter .6s ease both;
}

@keyframes avatarEnter{
  from{opacity:0;transform:translateX(16px) scale(.8)}
  to{opacity:1;transform:none}
}

.countLine{
  display:flex;
  align-items:baseline;
  justify-content:center;
  gap:6px;
}

.countLine strong{
  font-size:19px;
  font-weight:800;
  letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;
}

.countLine span{
  font-size:13px;
  color:#666;
}

.profileCount small{
  margin-top:5px;
  font-size:12px;
  color:#858585;
}

.howLink{
  display:inline-flex;
  justify-content:center;
  align-items:center;
  gap:9px;
  width:fit-content;
  background:transparent!important;
  padding:10px 0;
  margin-top:clamp(42px,7svh,78px);
  font-size:14px;
  font-weight:600;
  color:#727272!important;
  user-select:none;
}

.howLink i{
  font-size:11px;
  animation:down 2.4s ease-in-out infinite;
}

@keyframes down{
  50%{transform:translateY(4px)}
}

.linkitin h2{
  font-family:var(--heading);
  font-size:clamp(37px,5vw,66px);
  font-weight:800;
  line-height:1.15;
  letter-spacing:-.063em;
  text-wrap:balance;
}

.linkitin h3{
  font-family:var(--heading);
  font-weight:800;
  line-height:1.3;
  font-size:26px;
  letter-spacing:-.045em;
}

.kicker{
  font-size:15px;
  color:#8457a9;
  font-weight:600;
  line-height:1.5;
  margin-bottom:15px!important;
}

.meet{
  max-width:900px;
  margin:auto;
  text-align:center;
  padding:100px 23px 60px;
}

.meetText{
  max-width:680px;
  color:#646164;
  font-size:clamp(16px,1.7vw,19px);
  line-height:1.8;
  letter-spacing:-.018em;
  margin:22px auto 0!important;
}

.meetText+.meetText{
  margin-top:11px!important;
}

.story{
  width:100%;
  max-width:520px;
  height:445px;
  position:relative;
  display:grid;
  place-items:center;
  overflow:hidden;
  margin:22px auto 0;
  isolation:isolate;
}

.storyStage{
  width:100%;
  height:100%;
  position:relative;
  display:grid;
  place-items:center;
}

.storyProfile,
.storyInformation,
.storyMerge,
.storyLinkIcon,
.storyFinalLink,
.storyPlane,
.storyShare{
  grid-area:1/1;
  min-width:0;
  max-width:100%;
  opacity:0;
  pointer-events:none;
  animation-duration:15s;
  animation-iteration-count:infinite;
  animation-timing-function:ease-in-out;
}

.storyProfile{
  width:100%;
  text-align:center;
  animation-name:profileScene;
}

.developerPhoto{
  width:104px;
  height:104px;
  margin:0 auto 17px;
  border-radius:50%;
  display:grid;
  place-items:center;
  overflow:hidden;
  background:#eee5f7;
  color:#8758b4;
  font-size:28px;
  font-weight:800;
  border:3px solid white;
  box-shadow:0 0 0 1px #e5e1e8;
}

.developerPhoto img{
  display:block;
  width:100%;
  height:100%;
  object-fit:cover;
  object-position:center 32%;
}

.storyProfile h3{
  font-size:29px;
  letter-spacing:-.055em;
}

.developerBadge{
  display:inline-flex;
  align-items:center;
  gap:7px;
  padding:7px 13px;
  border:1px solid #b895d4;
  color:#8052aa;
  border-radius:90px;
  font-size:13px;
  font-weight:600;
  margin-top:12px;
}

.storyProfile p{
  max-width:365px;
  margin:17px auto 0;
  line-height:1.65;
  font-size:15px;
  color:#666;
}

@keyframes profileScene{
  0%{
    opacity:0;
    transform:translateY(18px) scale(.96);
  }
  5%,19%{
    opacity:1;
    transform:none;
  }
  25%,100%{
    opacity:0;
    transform:scale(.78);
  }
}

.storyInformation{
  width:100%;
  animation-name:informationScene;
}

.storyServices{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:7px;
  margin-bottom:26px;
}

.storyServices strong{
  font-size:19px;
  letter-spacing:-.04em;
}

.storyServices span{
  font-size:13px;
  color:#777;
}

.storyGrid{
  width:100%;
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  align-items:center;
  justify-items:center;
  gap:19px 8px;
  padding:0 10px;
}

.storySlot{
  display:flex;
  justify-content:center;
  align-items:center;
  width:100%;
  min-width:0;
}

.storyElement{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:7px;
  width:100%;
  animation:itemAppearance 15s ease-in-out infinite both;
  animation-delay:var(--delay);
}

.storyElement i{
  display:block;
  position:static;
  width:auto;
  font-size:25px;
  line-height:1.2;
  text-align:center;
}

.storyElement span{
  color:#555;
  font-weight:500;
  font-size:13px;
  text-align:center;
  line-height:1.4;
}

.storyContact{
  margin-top:24px!important;
  color:#79529e;
  font-size:14px;
  font-weight:600;
}

@keyframes informationScene{
  0%,20%{
    opacity:0;
    transform:translateY(10px);
  }
  25%,43%{
    opacity:1;
    transform:none;
  }
  49%,100%{
    opacity:0;
    transform:scale(.84);
  }
}

@keyframes itemAppearance{
  0%,21%{
    opacity:0;
    transform:translateY(12px) scale(.7);
  }
  26%,48%{
    opacity:1;
    transform:none;
  }
  55%,100%{
    opacity:0;
    transform:scale(.9);
  }
}

.storyMerge{
  width:100%;
  height:100%;
  display:grid;
  place-items:center;
  animation-name:mergeScene;
}

.mergeItem{
  grid-area:1/1;
  color:var(--colour);
  font-size:25px;
  display:grid;
  place-items:center;
  animation:mergeMotion 15s cubic-bezier(.65,.01,.26,1) infinite;
}

@keyframes mergeScene{
  0%,45%{opacity:0}
  48%,56%{opacity:1}
  60%,100%{opacity:0}
}

@keyframes mergeMotion{
  0%,47%{
    transform:translate(var(--x),var(--y)) scale(1);
  }
  57%,100%{
    transform:translate(0,0) scale(.08);
  }
}

.storyLinkIcon{
  color:#8558af;
  font-size:49px;
  animation-name:linkScene;
}

@keyframes linkScene{
  0%,54%{
    opacity:0;
    transform:scale(.1) rotate(-30deg);
  }
  60%,64%{
    opacity:1;
    transform:scale(1) rotate(0);
  }
  69%,100%{
    opacity:0;
    transform:scale(.65);
  }
}

.storyFinalLink{
  font-size:clamp(23px,4.5vw,36px);
  color:#888;
  letter-spacing:-.055em;
  white-space:nowrap;
  animation-name:finalLinkScene;
}

.storyFinalLink strong{
  color:#171717;
  font-weight:800;
}

.storyLine{
  height:2px;
  width:155px;
  border-radius:50px;
  margin:10px auto 0;
  background:#c6addb;
  transform-origin:left;
  animation:drawLine 15s ease infinite;
}

@keyframes finalLinkScene{
  0%,64%{
    opacity:0;
    transform:scale(.75);
  }
  70%,80%{
    opacity:1;
    transform:scale(1);
  }
  85%,100%{
    opacity:0;
    transform:scale(.85);
  }
}

@keyframes drawLine{
  0%,69%{transform:scaleX(0)}
  75%,100%{transform:scaleX(1)}
}

.storyPlane{
  color:#8658ae;
  font-size:37px;
  animation-name:planeScene;
}

@keyframes planeScene{
  0%,80%{
    opacity:0;
    transform:translate(-78px,60px) scale(.5);
  }
  85%{
    opacity:1;
    transform:translate(-38px,24px) scale(1);
  }
  90%{
    opacity:1;
    transform:translate(55px,-40px) rotate(-12deg);
  }
  95%,100%{
    opacity:0;
    transform:translate(135px,-125px) scale(.6);
  }
}

.storyShare{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:22px;
  font-size:28px;
  animation-name:shareScene;
}

@keyframes shareScene{
  0%,87%{
    opacity:0;
    transform:translateY(12px);
  }
  93%,97%{
    opacity:1;
    transform:none;
  }
  100%{
    opacity:0;
    transform:none;
  }
}

.staticProfile{
  text-align:center;
}

.staticProfile p{
  font-size:15px;
  color:#777;
  margin-top:7px;
}

.staticIcons{
  display:flex;
  justify-content:center;
  gap:22px;
  font-size:23px;
  margin:23px 0;
  color:#8053aa;
}

.staticProfile strong{
  font-size:22px;
  letter-spacing:-.04em;
}

.replay{
  display:inline-flex;
  align-items:center;
  gap:8px;
  font-size:14px!important;
  font-weight:600!important;
  color:#8054a5!important;
  padding:10px!important;
}

.developerLinks{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:23px;
  margin-top:20px;
  flex-wrap:wrap;
}

.developerLinks a{
  display:inline-flex;
  gap:7px;
  align-items:center;
  color:#626262;
  font-size:13px;
  font-weight:500;
  transition:color .2s;
}

.developerLinks a:hover{
  color:#8557ae;
}

.features{
  max-width:1140px;
  margin:auto;
  padding:0 38px;
}

.feature{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:center;
  gap:85px;
  min-height:480px;
  padding:90px 0;
  scroll-margin-top:15px;
}

.feature:nth-child(even) .featureCopy{
  order:2;
}

.featureCopy,
.featureVisual{
  min-width:0;
}

.feature.entered .featureCopy{
  animation:sectionEnter .7s ease both;
}

.feature.entered .featureVisual{
  animation:sectionEnter .8s .08s ease both;
}

@keyframes sectionEnter{
  from{
    opacity:.15;
    transform:translateY(23px);
  }
  to{
    opacity:1;
    transform:none;
  }
}

.featureText{
  font-size:18px;
  line-height:1.82;
  color:#666;
  letter-spacing:-.018em;
  margin-top:22px!important;
  max-width:480px;
}

.featureVisual{
  min-height:275px;
  display:flex;
  align-items:center;
  justify-content:center;
}

.aiExample{
  width:100%;
  max-width:425px;
}

.aiExample small,
.analyticsDemo>small,
.spotifyExample small{
  font-size:11px;
  letter-spacing:.13em;
  font-weight:700;
  color:#858185;
}

.aiPrompt{
  margin-top:10px!important;
  font-size:19px;
  line-height:1.6;
  color:#666;
  animation:sectionEnter .45s ease;
}

.aiWriting{
  display:flex;
  align-items:center;
  gap:10px;
  color:#8758b1;
  font-weight:600;
  font-size:14px;
  margin:24px 0;
}

.aiWriting i{
  font-size:20px;
  animation:wand 2s ease-in-out infinite;
}

@keyframes wand{
  50%{
    transform:rotate(-10deg) scale(1.1);
  }
}

.aiOutput{
  min-height:185px;
  font-size:20px;
  line-height:1.7;
  color:#272527;
  letter-spacing:-.02em;
}

.cursor{
  display:inline-block;
  height:1em;
  width:2px;
  margin-left:3px;
  vertical-align:middle;
  background:#9668bc;
  animation:blink .75s steps(1) infinite;
}

@keyframes blink{
  50%{opacity:0}
}

.badgeDemo{
  width:100%;
  text-align:center;
}

.badgeStage{
  min-height:90px;
  display:flex;
  justify-content:center;
  align-items:center;
}

.animatedBadge{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  max-width:100%;
  gap:11px;
  padding:14px 24px;
  border:1.5px solid;
  border-radius:100px;
  font-size:22px;
  font-weight:700;
  line-height:1.4;
  letter-spacing:-.035em;
  animation:badgeEnter .5s ease both;
}

@keyframes badgeEnter{
  from{
    transform:translateY(10px) scale(.92);
    opacity:0;
  }
  to{
    transform:none;
    opacity:1;
  }
}

.badgeTotal{
  font-size:17px;
  color:#555;
  margin:19px 0 8px;
}

.badgeTotal strong{
  font-size:22px;
  color:#171717;
  letter-spacing:-.045em;
  font-weight:800;
}

.socialWindow{
  display:flex;
  width:100%;
  overflow:hidden;
  flex-direction:column;
  gap:34px;
  padding:25px 0;
  mask-image:linear-gradient(
    90deg,
    transparent,
    black 12%,
    black 88%,
    transparent
  );
  -webkit-mask-image:linear-gradient(
    90deg,
    transparent,
    black 12%,
    black 88%,
    transparent
  );
}

.socialTrack{
  display:flex;
  width:max-content;
  animation:socialScroll 33s linear infinite;
}

.socialTrack:nth-child(2){
  animation-direction:reverse;
  animation-duration:38s;
}

.socialItem{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  width:105px;
  flex-shrink:0;
  gap:10px;
}

.socialItem i{
  font-size:32px;
}

.socialItem span{
  font-size:12px;
  color:#777;
}

@keyframes socialScroll{
  from{transform:translate3d(0,0,0)}
  to{transform:translate3d(-50%,0,0)}
}

.creatorDemo{
  width:100%;
  text-align:center;
}

.promotion{
  min-height:210px;
  animation:sectionEnter .55s ease both;
}

.promotionIcon{
  width:83px;
  height:83px;
  display:grid;
  place-items:center;
  border-radius:27px;
  font-size:35px;
  margin:0 auto 23px;
}

.promotion h3{
  font-size:26px;
}

.promotion p{
  font-size:15px;
  color:#777;
  margin-top:9px;
}

.promotionControls{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:9px;
}

.promotionControls button{
  display:grid;
  place-items:center;
  width:43px;
  height:43px;
  border-radius:14px;
  font-size:18px;
  transition:.25s;
}

.promotionControls button:active{
  transform:scale(.9);
}

.spotifyExample{
  width:100%;
  text-align:center;
}

.spotifyLogo{
  display:block;
  font-size:72px;
  color:#171717;
  margin-bottom:20px;
}

.spotifyExample small{
  display:block;
}

.spotifyExample h3{
  font-size:39px;
  margin:7px 0;
}

.spotifyExample p{
  color:#777;
  font-size:18px;
}

.spotifyExample a{
  display:inline-flex;
  justify-content:center;
  align-items:center;
  gap:8px;
  margin-top:21px;
  font-size:14px;
  font-weight:600;
  color:#555;
}

.spotifyExample a i{
  font-size:11px;
}

.addressDemo{
  width:100%;
  text-align:center;
}

.addressDemo span{
  display:block;
  color:#999;
  font-size:clamp(28px,4vw,40px);
  font-weight:500;
  letter-spacing:-.055em;
}

.addressDemo strong{
  display:block;
  font-family:var(--heading);
  font-weight:800;
  font-size:clamp(42px,5.5vw,66px);
  letter-spacing:-.07em;
  line-height:1.25;
  animation:nameChange .55s ease both;
}

@keyframes nameChange{
  from{
    opacity:0;
    transform:translateY(12px);
  }
  to{
    opacity:1;
    transform:none;
  }
}

.addressDemo a{
  display:inline-block;
  color:#8154a8;
  font-weight:600;
  font-size:14px;
  margin-top:21px;
}

.sharingDemo{
  width:100%;
  text-align:center;
}

.sharingDemo h3{
  font-size:25px;
  overflow-wrap:anywhere;
  user-select:all;
}

.shareIcons{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:12px;
  margin:25px 0 18px;
}

.shareIcons button,
.shareIcons a{
  display:grid;
  place-items:center;
  width:51px;
  height:51px;
  border-radius:16px;
  border:1px solid #e7e7e7;
  font-size:22px;
  transition:transform .22s;
}

.shareIcons button:hover,
.shareIcons a:hover{
  transform:translateY(-4px);
}

.analyticsDemo{
  width:100%;
  max-width:390px;
}

.analyticsDemo h3{
  font-size:46px;
  letter-spacing:-.065em;
  margin-top:10px;
  animation:sectionEnter .45s ease;
}

.analyticsDemo p{
  font-size:15px;
  color:#777;
}

.chart{
  display:flex;
  align-items:flex-end;
  width:100%;
  height:140px;
  gap:8px;
  border-bottom:1px solid #eee;
  margin:25px 0 22px;
}

.chart span{
  flex:1;
  background:#ddceed;
  border-radius:6px 6px 0 0;
  transform-origin:bottom;
  transition:transform .8s cubic-bezier(.2,.75,.25,1);
}

.chart span:nth-last-child(-n+3){
  background:#a580c6;
}

.chartControls{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:8px;
}

.chartControls button{
  padding:8px 0;
  color:#777;
  font-size:14px;
}

.chartControls button[aria-pressed=true]{
  color:#8658ae;
  font-weight:700;
}

.discoveryDemo{
  width:100%;
  max-width:390px;
}

.engineName{
  display:flex;
  justify-content:center;
  align-items:center;
  font-size:34px;
  font-weight:800;
  letter-spacing:-.055em;
  min-height:62px;
  animation:sectionEnter .5s ease both;
}

.googleLogo{
  font-size:43px;
  letter-spacing:-.065em;
  font-weight:600;
}

.searchField{
  display:flex;
  align-items:center;
  gap:13px;
  padding:15px 19px;
  min-height:53px;
  background:white;
  border:1px solid #e3e3e3;
  border-radius:90px;
  box-shadow:0 3px 12px rgba(0,0,0,.04);
  margin:18px 0 24px;
  font-size:16px;
  color:#333;
}

.searchField i{
  color:#999;
  font-size:15px;
}

.searchField>span{
  min-width:0;
  overflow-wrap:anywhere;
}

.searchResult{
  opacity:0;
  transform:translateY(8px);
  transition:opacity .5s,transform .5s;
  min-height:157px;
}

.searchResult.show{
  opacity:1;
  transform:none;
}

.resultSource{
  display:flex;
  gap:11px;
  align-items:center;
}

.resultSource>span{
  display:grid;
  place-items:center;
  width:35px;
  height:35px;
  border-radius:50%;
  color:#fff;
  background:#191919;
  font-family:var(--heading);
  font-size:18px;
  font-weight:800;
}

.resultSource b{
  display:block;
  font-size:14px;
  font-weight:500;
}

.resultSource small{
  display:block;
  color:#777;
  font-size:12px;
  overflow-wrap:anywhere;
}

.searchResult h4{
  font-size:20px;
  color:#2655ac;
  font-weight:500;
  margin:11px 0 7px;
  letter-spacing:-.025em;
  overflow-wrap:anywhere;
}

.searchResult p{
  font-size:14px;
  line-height:1.65;
  color:#666;
  overflow-wrap:anywhere;
}

.resultNote{
  display:block;
  font-size:11px!important;
  color:#888!important;
  text-align:center;
  margin-top:14px;
}

.highlights{
  width:100%;
  max-width:1100px;
  margin:auto;
  padding:100px 25px 65px;
  text-align:center;
}

.highlightDescription{
  max-width:560px;
  margin:23px auto 0!important;
  font-size:18px;
  line-height:1.8;
  color:#666;
}

.highlightGrid{
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:28px;
  margin:55px 0 35px;
}

.highlightItem{
  text-align:center;
}

.highlightItem.entered{
  animation:sectionEnter .65s ease both;
}

.highlightItem>i{
  display:block;
  font-size:28px;
  margin-bottom:17px;
  color:#885ab2;
}

.highlightItem h3{
  font-size:20px;
  letter-spacing:-.04em;
}

.highlightItem p{
  font-size:14px;
  line-height:1.65;
  color:#777;
  margin-top:8px;
}

.highlights>small{
  display:block;
  line-height:1.65;
  max-width:450px;
  margin:auto;
}

.finalSection{
  display:flex;
  flex-direction:column;
  align-items:center;
  text-align:center;
  padding:115px 22px 85px;
}

.finalSection h2{
  font-size:clamp(55px,8vw,100px);
  letter-spacing:-.07em;
  line-height:1.08;
}

.finalSection>p:not(.kicker){
  color:#777;
  font-size:18px;
  line-height:1.65;
  margin-top:23px;
}

.footer{
  max-width:1080px;
  margin:auto;
  padding:0 27px 40px;
}

.footerTop{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:14px;
  border-top:1px solid #e8e8e8;
  padding:26px 0;
}

.footerLogo{
  font-family:var(--heading);
  font-size:32px;
  font-weight:800;
  letter-spacing:-.085em;
}

.footerTop p{
  font-size:14px;
  color:#777;
  margin-top:8px;
}

.backTop{
  display:inline-flex;
  align-items:center;
  gap:7px;
  font-size:13px;
  font-weight:500;
  color:#777!important;
}

.footerColumns{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:20px;
  padding:24px 0;
  border-top:1px solid #eee;
  border-bottom:1px solid #eee;
}

.footerColumns>div{
  display:flex;
  align-items:flex-start;
  flex-direction:column;
  gap:13px;
}

.footerColumns h4{
  font-size:15px;
  font-weight:700;
  margin-bottom:3px;
}

.footerColumns a{
  font-size:14px;
  color:#777;
  transition:color .2s;
}

.footerColumns a:hover{
  color:#171717;
}

.footerCredit{
  text-align:center;
  padding:27px 0 15px;
}

.footerCredit p{
  color:#777;
  font-size:14px;
  line-height:1.6;
}

.footerCredit p a{
  color:#171717;
  font-weight:700;
}

.footerSocials{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:22px;
  margin:17px 0;
}

.footerSocials a{
  display:grid;
  place-items:center;
  width:28px;
  height:30px;
  font-size:19px;
  color:#777;
  transition:transform .22s,color .22s;
}

.footerSocials a:hover{
  transform:translateY(-3px);
  color:#171717;
}

.footerCredit small{
  display:block;
  font-size:12px;
  color:#999;
}

.motionButton{
  position:fixed;
  right:17px;
  bottom:max(17px,env(safe-area-inset-bottom));
  z-index:20;
  display:grid;
  place-items:center;
  width:38px;
  height:38px;
  border:1px solid #e6e6e6!important;
  border-radius:50%;
  background:rgba(255,255,255,.92)!important;
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  color:#777!important;
  font-size:12px!important;
  transition:transform .2s;
}

.motionButton:active{
  transform:scale(.9);
}

.linkitin.paused *,
.linkitin.paused *:before,
.linkitin.paused *:after{
  animation:none!important;
  transition:none!important;
}

.linkitin.paused .spinner{
  animation:spin .75s linear infinite!important;
}

@media(max-width:950px){
  .features{
    padding:0 28px;
  }

  .feature{
    gap:45px;
    padding:75px 0;
  }

  .featureText{
    font-size:17px;
  }

  .promotionControls{
    gap:6px;
  }

  .promotionControls button{
    width:37px;
    height:37px;
  }
}

@media(max-width:760px){
  .hero{
    padding:0 23px;
  }

  .heroMain{
    margin-top:clamp(150px,25svh,230px);
  }

  .hero h1{
    font-size:clamp(73px,19vw,102px);
    letter-spacing:-.09em;
  }

  .tagline{
    margin-top:22px!important;
    font-size:17px;
    line-height:1.65;
  }

  .claimArea{
    max-width:410px;
    margin-top:27px;
  }

  .claimForm{
    gap:8px;
  }

  .username{
    height:51px;
    border-radius:15px;
    padding:0 12px;
  }

  .username>span:first-child{
    font-size:15px;
  }

  .username input{
    font-size:16px;
  }

  .claimButton{
    min-width:88px;
    gap:6px;
    padding:0 13px!important;
    border-radius:15px;
    font-size:14px!important;
  }

  .claimButton i{
    font-size:17px;
  }

  .claimStatus{
    font-size:12px;
    margin-top:12px;
  }

  .heroBottom{
    padding-top:50px;
    padding-bottom:max(29px,env(safe-area-inset-bottom));
  }

  .avatars span{
    width:29px;
    height:29px;
    font-size:10px;
  }

  .countLine strong{
    font-size:18px;
  }

  .countLine span{
    font-size:12px;
  }

  .profileCount small{
    font-size:11px;
  }

  .howLink{
    margin-top:clamp(42px,7svh,75px);
    font-size:13px;
  }

  .linkitin h2{
    font-size:clamp(34px,8.8vw,45px);
    line-height:1.16;
    letter-spacing:-.06em;
  }

  .kicker{
    font-size:14px;
    margin-bottom:14px!important;
  }

  .meet{
    padding:78px 21px 35px;
  }

  .meetText{
    font-size:16px;
    line-height:1.8;
    margin-top:19px!important;
  }

  .meetText+.meetText{
    margin-top:11px!important;
  }

  .story{
    width:100%;
    height:405px;
    margin-top:15px;
  }

  .developerPhoto{
    width:98px;
    height:98px;
  }

  .storyProfile h3{
    font-size:27px;
  }

  .storyProfile p{
    max-width:300px;
    font-size:15px;
  }

  .storyServices strong{
    font-size:17px;
  }

  .storyServices span{
    font-size:12px;
  }

  .storyGrid{
    padding:0;
    gap:20px 5px;
  }

  .storyElement i{
    font-size:23px;
  }

  .storyElement span{
    font-size:11px;
  }

  .storyContact{
    font-size:13px;
  }

  .storyShare{
    gap:18px;
    font-size:25px;
  }

  .storyFinalLink{
    font-size:clamp(23px,6.5vw,29px);
  }

  .developerLinks{
    gap:20px;
  }

  .developerLinks a{
    font-size:12px;
  }

  .replay{
    font-size:13px!important;
  }

  .features{
    max-width:570px;
    padding:0 22px;
  }

  .feature{
    display:flex;
    flex-direction:column;
    align-items:stretch;
    gap:34px;
    min-height:0;
    padding:65px 0;
  }

  .feature:nth-child(even) .featureCopy{
    order:0;
  }

  .featureText{
    font-size:16px;
    line-height:1.8;
    margin-top:19px!important;
  }

  .featureVisual{
    min-height:210px;
  }

  .aiPrompt{
    font-size:17px;
  }

  .aiWriting{
    margin:23px 0;
  }

  .aiOutput{
    font-size:18px;
    min-height:180px;
  }

  .badgeStage{
    min-height:82px;
  }

  .animatedBadge{
    font-size:20px;
    padding:13px 22px;
  }

  .badgeTotal{
    font-size:16px;
    margin-top:16px;
  }

  .socialItem{
    width:90px;
  }

  .socialItem i{
    font-size:29px;
  }

  .socialItem span{
    font-size:11px;
  }

  .socialWindow{
    gap:30px;
  }

  .promotion{
    min-height:195px;
  }

  .promotion h3{
    font-size:24px;
  }

  .promotionControls{
    gap:6px;
  }

  .promotionControls button{
    width:39px;
    height:39px;
    font-size:17px;
  }

  .spotifyLogo{
    font-size:65px;
  }

  .spotifyExample h3{
    font-size:35px;
  }

  .addressDemo strong{
    font-size:47px;
  }

  .sharingDemo h3{
    font-size:23px;
  }

  .chart{
    height:120px;
    gap:7px;
  }

  .analyticsDemo h3{
    font-size:42px;
  }

  .engineName{
    font-size:31px;
  }

  .googleLogo{
    font-size:39px;
  }

  .searchResult h4{
    font-size:19px;
  }

  .highlights{
    padding:75px 22px 40px;
  }

  .highlightDescription{
    font-size:16px;
    line-height:1.75;
  }

  .highlightGrid{
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:35px 20px;
    margin:43px 0 32px;
  }

  .highlightItem h3{
    font-size:18px;
  }

  .highlightItem p{
    font-size:13px;
  }

  .highlightItem>i{
    font-size:25px;
  }

  .finalSection{
    padding:85px 22px 66px;
  }

  .finalSection h2{
    font-size:clamp(49px,12vw,66px);
  }

  .finalSection>p:not(.kicker){
    font-size:16px;
  }

  .footer{
    padding:0 21px 48px;
  }

  .footerTop{
    padding:23px 0;
  }

  .footerLogo{
    font-size:29px;
  }

  .footerTop p{
    font-size:12px;
  }

  .backTop{
    font-size:12px;
  }

  .footerColumns{
    gap:12px;
    padding:22px 0;
  }

  .footerColumns h4{
    font-size:14px;
  }

  .footerColumns a{
    font-size:13px;
  }

  .footerCredit p{
    font-size:13px;
  }

  .footerCredit small{
    font-size:11px;
  }

  .motionButton{
    width:36px;
    height:36px;
    right:13px;
    bottom:max(15px,env(safe-area-inset-bottom));
  }
}

@media(max-width:365px){
  .hero{
    padding:0 16px;
  }

  .hero h1{
    font-size:clamp(66px,19vw,75px);
  }

  .tagline{
    font-size:15px;
  }

  .username{
    padding:0 9px;
  }

  .username>span:first-child{
    font-size:14px;
  }

  .claimButton{
    min-width:78px;
    padding:0 10px!important;
    font-size:13px!important;
  }

  .claimButton i{
    font-size:15px;
  }

  .claimStatus{
    font-size:11px;
  }

  .storyElement span{
    font-size:10px;
  }

  .storyElement i{
    font-size:21px;
  }

  .promotionControls button{
    width:34px;
    height:34px;
  }

  .animatedBadge{
    font-size:18px;
    padding:12px 18px;
  }

  .footerColumns a{
    font-size:12px;
  }
}

@media(max-height:700px){
  .heroMain{
    margin-top:17svh;
  }

  .heroBottom{
    padding-top:35px;
    padding-bottom:20px;
  }

  .howLink{
    margin-top:25px;
  }
}

@media(prefers-reduced-motion:reduce){
  html{
    scroll-behavior:auto;
  }
}
`;
