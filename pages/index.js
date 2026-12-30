import Head from "next/head";
import QR from "../components/QR";

import { useEffect, useRef, useState } from "react";

const SITE = "https://fraa.me";
const PORTFOLIO = "https://samarthags.in";

const DESCRIPTION =
  "Create a free Fraame profile. Share your social accounts, favourite music, personal badge, portfolio, products and everything you love through one memorable link.";

const USERNAMES = ["ux", "epic", "nanoooo", "urname"];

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

const PROFILES = [
  {
    name: "Muse",
    username: "muse",
    initial: "M",
    color: "#894573",
    background: "#ffdfef",
    role: "Video editor",
    bio: "I cut music videos and teach the little tricks behind each edit.",
    items: [
      ["fab fa-instagram", "#ce4269", "Follow"],
      ["fab fa-youtube", "#d91d32", "Subscribe"],
      ["fas fa-film", "#7543bc", "Paid edits"],
      ["fab fa-spotify", "#16845b", "Listen"],
      ["fas fa-bag-shopping", "#9b5821", "Buy presets"],
      ["fab fa-telegram", "#228bc2", "Join"],
      ["fas fa-play", "#42366d", "View now"],
    ],
  },
  {
    name: "Epic",
    username: "epic",
    initial: "E",
    color: "#394d93",
    background: "#dee7ff",
    role: "Developer",
    bio: "I build web apps, publish open source tools and teach JavaScript.",
    items: [
      ["fab fa-github", "#23262b", "Code"],
      ["fab fa-instagram", "#be3874", "Follow"],
      ["fas fa-laptop-code", "#81572e", "Live demo"],
      ["fab fa-youtube", "#db1424", "Subscribe"],
      ["fas fa-pen-nib", "#34396c", "Book me"],
      ["fab fa-whatsapp", "#1b7345", "Chat"],
      ["fas fa-book", "#8043a8", "Docs"],
    ],
  },
  ...[
    [
      "Echo",
      "Singer",
      "I write songs at midnight and sing them on stage. Hear my new single or book a show.",
      "#90384f",
      "#f8dce1",
      [
        "Listen",
        "Live sets",
        "Tickets",
        "Follow",
        "Lyrics",
        "Bookings",
        "Support",
      ],
    ],
    [
      "Mimo",
      "Dancer",
      "I teach hip-hop and choreograph dance films. Join my next class or learn a routine.",
      "#664e9b",
      "#eae3f8",
      ["Follow", "Reels", "Classes", "Chat", "Demos", "Shows", "Support"],
    ],
  ].map(([name, role, bio, color, background, labels], i) => ({
    name,
    role,
    bio,
    color,
    background,
    username: name.toLowerCase(),
    items: labels.map((l, j) => [
      (i
        ? [
            "fab fa-instagram",
            "fab fa-youtube",
            "fas fa-calendar",
            "fab fa-whatsapp",
            "fas fa-play",
            "fas fa-ticket",
            "fas fa-heart",
          ]
        : [
            "fab fa-spotify",
            "fab fa-youtube",
            "fas fa-ticket",
            "fab fa-instagram",
            "fas fa-music",
            "fas fa-envelope",
            "fas fa-heart",
          ])[j],
      color,
      l,
    ]),
  })),
];
function Portrait({ id }) {
  const hair = ["#553333", "#262538", "#251a2c", "#2b2434"][id],
    skin = ["#ffd0ab", "#bc7650", "#a55d40", "#e8a67d"][id];
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" style={{ borderRadius: "50%" }}>
      <rect width="96" height="96" fill={PROFILES[id].background} />
      {id === 2 && (
        <rect x="15" y="13" width="66" height="80" rx="31" fill={hair} />
      )}
      {id === 3 && <circle cx="60" cy="15" r="15" fill={hair} />}
      {id!==0 && <circle cx="48" cy="41" r="29" fill={hair} />}
      <path d="M9 100Q11 71 48 70Q85 71 87 100" fill={PROFILES[id].color} />
      <rect x="40" y="60" width="16" height="18" rx="8" fill={skin} />
      <rect x="24" y="22" width="48" height="47" rx="23" fill={skin} />
      <path
        fill={hair}
        d={
          id === 0
            ? "M21 44Q12 36 19 28Q12 18 30 16Q32 4 48 10Q65 1 70 17Q85 19 74 43L66 31L55 34L45 28L34 32L28 29Z"
            : id === 1
              ? "M21 42Q12 18 32 16Q40 3 54 12L73 8L68 18Q82 25 71 43L64 30L39 34L44 28L30 31Z"
              : id === 2
                ? "M20 50Q10 5 49 10Q85 11 76 50L59 28Q54 38 20 50"
                : "M21 47Q11 12 45 12Q82 12 74 44Q56 32 43 26Q39 39 21 47"
        }
      />
      <path
        d="M39 45v2m18-2v2m-14 9q5 4 10 0"
        stroke="#342129"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {id === 0 && (
        <g stroke={hair} strokeWidth="3" fill="none">
          <circle cx="38" cy="46" r="9" />
          <circle cx="59" cy="46" r="9" />
          <path d="M47 45h3M21 43l8 1M68 44l7-1" />
        </g>
      )}
      {id === 1 && (
        <path
          d="M40 83l-6 5 6 4m16-9 6 5-6 4m-6-11-4 13"
          stroke="white"
          strokeWidth="2"
          fill="none"
        />
      )}
      {id === 2 && (
        <g stroke="#393143" strokeWidth="7" strokeLinecap="round">
          <path d="M64 60l12 22" />
          <circle cx="63" cy="59" r="5" />
        </g>
      )}
      {id === 3 && (
        <path
          fill="none"
          stroke="#fcdf90"
          strokeWidth="3"
          d="M26 48a6 7 0 1 0 2 10M70 48a6 7 0 1 1-2 10"
        />
      )}
    </svg>
  );
}
const SOCIALS = [
  ["instagram", "Instagram", "#d94678"],
  ["youtube", "YouTube", "#e53935"],
  ["whatsapp", "WhatsApp", "#25955c"],
  ["telegram", "Telegram", "#229ed9"],
  ["snapchat", "Snapchat", "#171717"],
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

const BADGES = BADGE_GROUPS.flatMap(([icon, color, names]) =>
  names.split(",").map((name) => ({
    name,
    icon,
    color,
  })),
);

const BIOS = [
  [
    "Coding, travelling and music",
    "A developer who loves building websites, exploring new places and discovering music. Always curious and always creating something new.",
  ],
  [
    "Photography and storytelling",
    "I capture everyday moments and turn them into stories through photography and creative video editing.",
  ],
  [
    "Fashion, lifestyle and content",
    "Sharing the outfits I love, everyday discoveries and a little of my life through creative content.",
  ],
  [
    "Gaming, streaming and friends",
    "A gamer who loves late-night streams, competitive matches and sharing unforgettable moments with friends.",
  ],
  [
    "Designer, art and creativity",
    "I turn ideas into thoughtful designs, explore different forms of art and find inspiration in the little things.",
  ],
];

const PROMOTIONS = [
  [
    "fas fa-bag-shopping",
    "Shop my collection",
    "Discover my latest products",
    "#a96b46",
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
    "Web development and UI design",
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

const ENGINES = [
  ["Google", "#4285f4"],
  ["ChatGPT", "#171717"],
  ["Gemini", "#537bd3"],
  ["Perplexity", "#367d85"],
  ["Copilot", "#8759b4"],
  ["Bing", "#347ca1"],
];

const HIGHLIGHTS = [
  ["fa-rectangle-ad", "No ads", "Your page stays focused on you."],
  ["fa-ban", "No junk", "Only the content you choose."],
  ["fa-user-check", "Private access", "Add a password whenever you like."],
  ["fa-bolt", "Easy setup", "Create your page in a few steps."],
];

const STRUCTURED_DATA = {
  "@context": "https://schema.org",

  "@graph": [
    {
      "@type": "Person",
      "@id": PORTFOLIO + "/#person",
      name: "Samartha GS",
      alternateName: ["Samartha G S", "Samartha Gs", "samarthags"],
      url: PORTFOLIO + "/",
      image: PORTFOLIO + "/me.png",
      jobTitle: "Full Stack Web Developer",
      description:
        "Samartha GS is a full stack web developer and student from Sagara, Karnataka, currently based in Bengaluru, India.",
      mainEntityOfPage: PORTFOLIO + "/",
      hasOccupation: {
        "@type": "Occupation",
        name: "Full Stack Web Developer",
        skills: "Next.js, React, Node.js, MongoDB, REST APIs",
      },
      homeLocation: {
        "@type": "City",
        name: "Bengaluru",
        containedInPlace: {
          "@type": "AdministrativeArea",
          name: "Karnataka",
        },
      },
      knowsAbout: [
        "Full Stack Development",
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
        "E-commerce Development",
      ],
      knowsLanguage: ["English", "Kannada", "Hindi"],
      sameAs: [
        "https://github.com/samarthags",
        "https://www.linkedin.com/in/samarthags",
        "https://x.com/samarthags",
        "https://t.me/samarthags",
      ],
    },
    {
      "@type": "WebSite",
      "@id": SITE + "/#website",
      name: "Fraame",
      alternateName: "fraa.me",
      url: SITE + "/",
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
      name: "Fraame — Life, beautifully framed.",
      url: SITE + "/",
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
    },
    {
      "@type": "WebApplication",
      "@id": SITE + "/#application",
      name: "Fraame",
      url: SITE + "/",
      description: DESCRIPTION,
      operatingSystem: "Any",
      applicationCategory: "SocialNetworkingApplication",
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
        "Social media links",
        "Personal badges",
        "Scheduled links",
        "Local greetings",
        "Branded QR codes",
        "Visitor greetings",
        "AI assisted biographies",
        "Spotify favourite songs",
        "Custom links",
        "Creator promotions",
        "QR code sharing",
        "Profile analytics",
      ],
    },
  ],
};

function cleanUsername(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 24);
}

function useVisible(threshold = 0.2) {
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
          entry.isIntersecting && entry.intersectionRatio >= threshold,
        );
      },
      {
        threshold: [0, threshold],
      },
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
    const params = new URLSearchParams(window.location.search);

    let initial = cleanUsername(params.get("username"));
    try {
      if (!params.has("username"))
        initial = cleanUsername(sessionStorage.getItem("fraame_claim"));
    } catch {}

    if (initial) {
      setName(initial);
    }
  }, []);

  useEffect(() => {
    if (name.length < 1 || RESERVED.includes(name)) {
      setResult(null);
      return;
    }

    let current = true;

    const controller = new AbortController();

    let timeout;

    const timer = setTimeout(async () => {
      timeout = setTimeout(() => {
        controller.abort();
      }, 8000);

      try {
        const response = await fetch(
          "/api/check-username?username=" + encodeURIComponent(name),
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (!response.ok) throw new Error();

        const data = await response.json();

        if (typeof data.available !== "boolean") {
          throw new Error();
        }

        if (current) {
          setResult({
            name,
            state: data.available ? "available" : "taken",
          });
        }
      } catch {
        if (current) {
          setResult({
            name,
            state: "error",
          });
        }
      } finally {
        clearTimeout(timeout);
      }
    }, 400);

    return () => {
      current = false;

      clearTimeout(timer);
      clearTimeout(timeout);

      controller.abort();
    };
  }, [name, attempt]);

  const status = !name
    ? "empty"
    : name.length < 1
      ? "short"
      : RESERVED.includes(name)
        ? "reserved"
        : result?.name === name
          ? result.state
          : "checking";

  return {
    name,
    status,

    change(value) {
      const next = cleanUsername(value);

      if (next !== name) {
        try {
          if (next) sessionStorage.setItem("fraame_claim", next);
          else sessionStorage.removeItem("fraame_claim");
          const url = new URL(window.location.href);
          if (url.searchParams.has("username")) {
            url.searchParams.delete("username");
            window.history.replaceState(window.history.state, "", url);
          }
        } catch {}
        setName(next);
        setResult(null);
      }
    },

    retry() {
      setResult(null);
      setAttempt((n) => n + 1);
    },
  };
}

function Claim({ user, id, profile }) {
  const field = useRef(null);

  const [busy, setBusy] = useState(false);

  const { name, status, change, retry } = user;

  useEffect(() => {
    function reset() {
      setBusy(false);
    }

    window.addEventListener("pageshow", reset);

    return () => {
      window.removeEventListener("pageshow", reset);
    };
  }, []);

  function submit(event) {
    event.preventDefault();

    if (busy) return;

    if (status !== "available") {
      field.current?.focus();

      if (status === "error") {
        retry();
      }

      return;
    }

    setBusy(true);

    window.location.assign("/create?username=" + encodeURIComponent(name));
  }

  if (profile) {
    return (
      <div className="ownerActions">
        <a href="/create">Manage my page</a>

        <a href={"/" + profile}>View @{profile}</a>
      </div>
    );
  }

  return (
    <div className="claimArea">
      <form className={"claimForm " + status} onSubmit={submit}>
        <label className="usernameInput" htmlFor={id}>
          <span className="domain">fraa.me/</span>

          <input
            ref={field}
            id={id}
            value={name}
            placeholder="yourname"
            aria-label="Choose a username"
            aria-describedby={id + "-status"}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={24}
            onChange={(event) => change(event.target.value)}
          />

          {status === "available" && <i className="fas fa-circle-check" />}

          {status === "taken" && <i className="fas fa-circle-xmark" />}

          {status === "checking" && <span className="spinner" />}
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
              <span>Claim</span>
            </>
          )}
        </button>
      </form>

      <div
        className={"claimStatus " + status}
        id={id + "-status"}
        role="status"
      >
        {status === "empty" && (
          <>
            <i className="fas fa-check" />
            Completely free
            <span>·</span>
            No login required
          </>
        )}

        {status === "short" && "Enter a username."}

        {status === "checking" && "Checking availability…"}

        {status === "available" && "@" + name + " is available!"}

        {status === "taken" && "That username is already taken."}

        {status === "reserved" && "This username is reserved."}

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
            const suggestion = name.slice(0, 24 - suffix.length) + suffix;

            if (suggestion === name) return null;

            return (
              <button
                key={suffix}
                type="button"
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
  const [count, setCount] = useState(10943);

  const [display, setDisplay] = useState(null);

  const [offline, setOffline] = useState(true);
  const [received, setReceived] = useState(false);

  const previous = useRef(10943);

  useEffect(() => {
    let active = true;

    let request;

    async function refresh() {
      if (request || document.hidden) return;

      request = new AbortController();

      const timeout = setTimeout(() => request?.abort(), 8000);

      try {
        const response = await fetch("/api/profile-count", {
          cache: "no-store",
          signal: request.signal,
        });

        if (!response.ok) throw new Error();

        const data = await response.json();

        if (!Number.isSafeInteger(data.count) || data.count < 0) {
          throw new Error();
        }

        if (active) {
          setReceived(true);
          setCount(data.count);
          setOffline(false);
        }
      } catch {
        if (active) {
          setOffline(true);
        }
      } finally {
        clearTimeout(timeout);
        request = null;
      }
    }

    refresh();

    const timer = setInterval(refresh, 20000);

    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);

    document.addEventListener("visibilitychange", refresh);

    return () => {
      active = false;

      request?.abort();

      clearInterval(timer);

      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);

      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => {
    if (count === null) return;

    const from =
      previous.current === null ? Math.max(0, count - 80) : previous.current;

    previous.current = count;

    if (paused) {
      setDisplay(count);
      return;
    }

    const start = performance.now();

    let frame;

    function tick(now) {
      const progress = Math.min(1, (now - start) / 1300);

      const ease = 1 - (1 - progress) ** 4;

      setDisplay(Math.round(from + (count - from) * ease));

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
        {AVATARS.map(([letter, bg, color], index) => (
          <span
            key={letter}
            style={{
              background: bg,
              color,
              animationDelay: index * 110 + "ms",
            }}
          >
            {letter}
          </span>
        ))}
      </div>

      {count !== null ? (
        <>
          <div className="countLine">
            <strong>{(display ?? count).toLocaleString("en-US")}</strong>

            <span>frames created</span>
          </div>

          <small>
            {offline ? (received ? "Last available total" : "Starting count") : "And still counting."}
          </small>
        </>
      ) : (
        <small>
          {offline ? "Join the Fraame community." : "Loading profile count…"}
        </small>
      )}
    </div>
  );
}

function SupportDemo() {
  const [price, pick] = useState(100);
  return (
    <div className="demoPay">
      <small>Try a sponsorship · Example</small>
      <strong key={price}>₹{price}</strong>
      <div>
        {[50, 100, 250, 500].map((n) => (
          <button key={n} aria-pressed={n === price} onClick={() => pick(n)}>
            ₹{n}
          </button>
        ))}
      </div>
    </div>
  );
}
function MeetFraame({ paused }) {
  const [ref, visible] = useVisible(0.18);
  const [person, choose] = useState(0);
  const [cycle, replay] = useState(0);
  const info = PROFILES[person];
  return (
    <section ref={ref} className="meet" id="how">
      <p className="kicker">Meet Fraame</p>
      <h2>What is Fraame?</h2>
      <p className="meetText">
        It’s a personal page with one short address. Share it in a chat or put
        it in your bio so people can find your work, follow you and hear your
        favourite song.
      </p>
      <div className="cast" aria-label="Example profiles">
        {PROFILES.map((p, i) => (
          <button
            key={p.name}
            aria-pressed={i === person}
            onClick={() => {
              choose(i);
              replay((n) => n + 1);
            }}
          >
            <Portrait id={i} />
            {p.name}
          </button>
        ))}
      </div>
      <div
        className={"streamScene " + (visible && !paused ? "streaming" : "")}
        key={cycle + ":" + person + ":" + visible}
        style={{ "--tint": info.background, "--tone": info.color }}
      >
        <div className="storyFace">
          <Portrait id={person} />
          <b>{info.name}</b>
          <small>{info.role}</small>
        </div>
        <p className="storyNote">{info.bio}</p>
        <svg
          aria-hidden="true"
          className="tracksMap"
          viewBox="0 0 360 142"
          preserveAspectRatio="none"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={
                "M" +
                (36 + 72 * i) +
                " 8 C" +
                (36 + 72 * i) +
                " 94 180 38 180 136"
              }
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          ))}
        </svg>
        <div className="strands">
          {info.items.slice(0, 5).map(([icon, hue, label], i) => (
            <div
              key={label}
              style={{ "--lane": i, "--dx": (2 - i) * 100 + "%" }}
            >
              <span>
                <i className={icon} style={{ color: hue }} />
              </span>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <div className="storyLink">
          <i className="fas fa-link" />
          fraa.me/{info.username}
        </div>
        <i
          onAnimationIteration={(e) => {
            if (e.animationName === "sendAddress" && visible && !paused)
              choose((p) => (p + 1) % PROFILES.length);
          }}
          className="storyPlane fas fa-paper-plane"
          aria-hidden="true"
        />
      </div>
      <button
        className="sceneReplay"
        onClick={() => replay((n) => n + 1)}
        disabled={paused}
      >
        <i className="fas fa-rotate-right" /> Replay
      </button>
    </section>
  );
}
function ClearDevice() {
  const [busy, set] = useState(false);
  const [message, say] = useState("");
  async function clear() {
    if (
      !window.confirm(
        "Clear all local and session storage for this site, including drafts, and sign out of every Fraame profile in this browser? Profiles without a password will lose editing access. Published profiles will stay online.",
      )
    )
      return;
    set(true);
    try {
      const response = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear" }),
      });
      if (!response.ok) throw Error();
      localStorage.clear();
      sessionStorage.clear();
      window.location.replace("/?cleared=1");
    } catch {
      say("Could not complete sign-out and clearing. Try again.");
      set(false);
    }
  }
  useEffect(() => {
    if (new URLSearchParams(location.search).has("cleared"))
      say("Local data cleared. You’re signed out.");
  }, []);
  return (
    <div className="deviceTools">
      <button onClick={clear} disabled={busy}>
        {busy ? "Clearing…" : "Clear local data"}
      </button>
      <small role="status">{message}</small>
    </div>
  );
}
function EchoDemo({active}){
  return <div className={"echoDemo"+(active?" showing":"")}>
    <div className="echoHalo"/>
    <img loading="lazy" alt="Illustrated photographer in a blue varsity jacket" src="data:image/webp;base64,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"/>
    <span aria-hidden="true" className="echoTrace"/>
    <small>Fraame/muse · Photographer</small>
  </div>
}
function Feature({ id, label, title, description, children, paused }) {
  const [ref, visible] = useVisible(0.15);

  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (visible) setEntered(true);
  }, [visible]);

  return (
    <section
      id={id}
      ref={ref}
      className={"feature " + (entered ? "entered" : "")}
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

    const timer = setTimeout(() => {
      interval = setInterval(() => {
        position += 1;

        setTyped(output.slice(0, position));

        if (position >= output.length) {
          clearInterval(interval);

          setWriting(false);

          next = setTimeout(() => {
            setIndex((previous) => (previous + 1) % BIOS.length);
          }, 2800);
        }
      }, 30);
    }, 850);

    return () => {
      clearTimeout(timer);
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

    const timer = setInterval(() => {
      setIndex((previous) => {
        const next = Math.floor(Math.random() * (BADGES.length - 1));

        return next >= previous ? next + 1 : next;
      });
    }, 2400);

    return () => clearInterval(timer);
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
        <strong>1,000+</strong> badges
      </div>

      <small>Find the one that feels like you.</small>
    </div>
  );
}

function SocialAnimation({ active }) {
  return (
    <div className="socialWindow">
      {[SOCIALS.slice(0, 10), SOCIALS.slice(10)].map((row, index) => (
        <div
          key={index}
          className="socialTrack"
          style={{
            animationPlayState: active ? "running" : "paused",
          }}
        >
          {[...row, ...row].map(([icon, name, color], i) => (
            <div
              className="socialItem"
              key={name + i}
              aria-hidden={i >= row.length}
            >
              <i className={"fab fa-" + icon} style={{ color }} />

              <span>{name}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function CreatorAnimation({ active }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = setTimeout(() => {
      setIndex((previous) => (previous + 1) % PROMOTIONS.length);
    }, 3500);

    return () => clearTimeout(timer);
  }, [active, index]);

  const [icon, name, description, color, bg] = PROMOTIONS[index];

  return (
    <div className="creatorDemo">
      <div className="promotion" key={name}>
        <div
          className="promotionIcon"
          style={{
            color,
            background: bg,
          }}
        >
          <i className={icon} />
        </div>

        <h3>{name}</h3>

        <p>{description}</p>
      </div>

      <div className="promotionControls">
        {PROMOTIONS.map(([symbol, title, , ink, background], i) => (
          <button
            key={title}
            aria-label={title}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
            style={{
              background: index === i ? background : "transparent",
              color: index === i ? ink : "#999",
            }}
          >
            <i className={symbol} />
          </button>
        ))}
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
  const index = useRotation(USERNAMES.length, 2600, active);

  return (
    <div className="addressDemo">
      <span>fraa.me</span>

      <strong key={USERNAMES[index]}>/{USERNAMES[index]}</strong>

      <a href="#claim">Choose your address</a>
    </div>
  );
}

function SharingExample({ profile }) {
  const [qr, setQR] = useState(false);
  const [message, setMessage] = useState("");

  const url = profile ? SITE + "/" + profile : SITE;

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
        title: "Fraame",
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
          aria-expanded={qr}
          aria-label="Show QR"
          onClick={() => setQR(!qr)}
        >
          <i className="fas fa-qrcode" />
        </button>
        <button aria-label="Copy link" onClick={copy}>
          <i className="far fa-copy" />
        </button>

        <a
          href={"https://wa.me/?text=" + encodeURIComponent(url)}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
        >
          <i className="fab fa-whatsapp" style={{ color: "#25955c" }} />
        </a>

        <a
          href={"https://t.me/share/url?url=" + encodeURIComponent(url)}
          target="_blank"
          rel="noreferrer"
          aria-label="Telegram"
        >
          <i className="fab fa-telegram" style={{ color: "#229ed9" }} />
        </a>

        <button aria-label="Share" onClick={share}>
          <i className="fas fa-share-nodes" />
        </button>
      </div>

      <small role="status">
        {message || "Copy your link, download a QR code or share it directly."}
      </small>
      {qr && <QR url={url} />}
    </div>
  );
}

function AnalyticsAnimation({ active, paused }) {
  const [index, setIndex] = useState(0);

  const metrics = [
    [
      "Profile views",
      "2,846",
      [22, 35, 29, 48, 55, 43, 67, 78, 65, 85, 76, 98],
    ],
    ["Link clicks", "428", [18, 28, 37, 29, 45, 54, 48, 66, 75, 69, 82, 91]],
    ["Song opens", "186", [13, 25, 38, 46, 33, 65, 52, 73, 85, 68, 95, 88]],
    ["Shares", "92", [14, 23, 31, 44, 56, 35, 67, 76, 65, 84, 77, 96]],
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
              transform: active || paused ? "scaleY(1)" : "scaleY(.08)",
              transitionDelay: i * 50 + "ms",
            }}
          />
        ))}
      </div>

      <div className="chartControls">
        {["Views", "Clicks", "Opens", "Shares"].map((name, i) => (
          <button
            key={name}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

function DiscoveryAnimation({ active, username }) {
  const index = useRotation(ENGINES.length, 4500, active);

  const [engine, color] = ENGINES[index];

  const [query, setQuery] = useState("");

  const name = username.length >= 1 ? username : "yourname";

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

          {!complete && <b className="cursor" />}
        </span>
      </div>

      <div className={"searchResult " + (complete ? "show" : "")}>
        <div className="resultSource">
          <span>L</span>

          <div>
            <b>Fraame</b>

            <small>fraa.me/{name}</small>
          </div>
        </div>

        <h4>{name} — Fraame</h4>

        <p>
          Discover {name}'s personal profile, social links, favourite music,
          work and interests in one place.
        </p>
      </div>

      <small className="resultNote">Example of how a profile may appear</small>
    </div>
  );
}

function Highlights() {
  const [ref, visible] = useVisible(0.12);

  return (
    <section ref={ref} className="highlights" id="privacy">
      <p className="kicker">Simple by design</p>

      <h2>
        Less noise.
        <br />
        More you.
      </h2>

      <p className="highlightDescription">
        Your own page, your own choices. Share what matters and keep personal
        details private when you prefer.
      </p>

      <div className="highlightGrid">
        {HIGHLIGHTS.map(([icon, title, text], index) => (
          <div
            key={title}
            className={"highlightItem " + (visible ? "entered" : "")}
            style={{
              animationDelay: index * 120 + "ms",
            }}
          >
            <i className={"fas " + icon} />

            <h3>{title}</h3>

            <p>{text}</p>
          </div>
        ))}
      </div>

      <small>Add a password if you want to edit from other devices.</small>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footerBrand">
        <a href="#top">Fraame</a>

        <span>Life, beautifully framed.</span>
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
          <a href="#top">Back to top</a>
        </div>
      </div>

      <div className="footerCredit">
        <p>
          Designed &amp; developed by{" "}
          <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer">
            Samartha GS
          </a>
        </p>

        <small>© 2027 Fraame</small>
      </div>
    </footer>
  );
}

export default function Home() {
  const user = useUsername();

  const [paused, setPaused] = useState(false);

  const [profile, setProfile] = useState("");

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

    function syncMotion() {
      setPaused(preference.matches);
    }

    function restore() {
      try {
        const saved = JSON.parse(localStorage.getItem("mws_v6"));

        setProfile(cleanUsername(saved?.username));
      } catch {
        setProfile("");
      }
    }

    restore();
    syncMotion();

    preference.addEventListener?.("change", syncMotion);

    window.addEventListener("storage", restore);
    window.addEventListener("pageshow", restore);

    return () => {
      preference.removeEventListener?.("change", syncMotion);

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
        <title>Fraame — Life, beautifully framed.</title>

        <meta name="description" content={DESCRIPTION} />

        <meta name="author" content="Samartha GS" />

        <meta name="creator" content="Samartha GS" />

        <meta name="application-name" content="Fraame" />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="theme-color" content="#f1f8ff" />

        <meta
          name="robots"
          content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
        />

        <link rel="canonical" href={SITE + "/"} />

        <link rel="author" href={PORTFOLIO} />

        <link rel="icon" href="/icon.png" />

        <link rel="apple-touch-icon" href="/icon.png" />

        <link rel="manifest" href="/manifest.json" />

        <meta property="og:site_name" content="Fraame" />

        <meta
          property="og:title"
          content="Fraame — Life, beautifully framed."
        />

        <meta property="og:description" content={DESCRIPTION} />

        <meta property="og:type" content="website" />

        <meta property="og:url" content={SITE + "/"} />

        <meta property="og:locale" content="en_IN" />

        <meta property="og:image" content={SITE + "/og-image.png"} />

        <meta
          property="og:image:alt"
          content="Fraame personal profile and link sharing platform"
        />

        <meta name="twitter:card" content="summary_large_image" />

        <meta name="twitter:creator" content="@samarthags" />

        <meta
          name="twitter:title"
          content="Fraame — Life, beautifully framed."
        />

        <meta name="twitter:description" content={DESCRIPTION} />

        <meta name="twitter:image" content={SITE + "/og-image.png"} />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c"),
          }}
        />

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <main id="top" className={"fraame " + (paused ? "paused" : "")}>
        <section className="hero">
          <div className="heroBackground">
            <div className="cloudA" />
            <div className="cloudB" />
            <div className="cloudC" />
            <div className="cloudD" />
          </div>

          <div className="heroMain">
            <div className="frameMark" aria-hidden="true"><i/><i/><i/><i/></div>
            <h1 aria-label="Fraame">
              {"Fraame".split("").map((letter, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  style={{
                    animationDelay: index * 105 + "ms",
                  }}
                >
                  {letter}
                </span>
              ))}
            </h1>

            <p className="tagline">Life, beautifully framed.</p>
            <p className="fraameIntro">One page for your links, music and work.</p>
            <Claim user={user} id="heroUsername" profile={profile} />
          </div>

          <div className="heroBottom">
            <ProfileCount paused={paused} />

            <a href="#how" className="howLink" onClick={scrollToHow}>
              See how it works
              <i className="fas fa-chevron-down" />
            </a>
          </div>
        </section>

        <MeetFraame paused={paused} />

        <div className="features">
          <Feature
            id="echo"
            label="Introducing Echo"
            title={<>Another version<br/>of you.</>}
            description="Your photo becomes an anime portrait with details drawn from your badge and interests. Show it on your profile or hide it from your dashboard."
            paused={paused}
          >
            {(active) => <EchoDemo active={active} />}
          </Feature>
          <Feature
            id="support"
            label="Direct UPI support"
            title={
              <>
                A little support.
                <br />
                Straight to you.
              </>
            }
            description="Add your UPI ID once. Visitors choose ₹10 to ₹1,000 and pay you directly in their app or scan a QR code. Fraame keeps no cut."
            paused={paused}
          >
            <SupportDemo />
          </Feature>
          <Feature
            id="ai"
            label="Expo AI"
            title={
              <>
                A few words.
                <br />A better introduction.
              </>
            }
            description="Tell us a little about yourself. AI can turn your interests, skills and ideas into a personal introduction. Edit it until it sounds like you."
            paused={paused}
          >
            {(active) => <AiAnimation active={active} />}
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
            {(active) => <BadgeAnimation active={active} />}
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
            description="Bring Instagram, Snapchat, WhatsApp, Telegram, YouTube and your favourite platforms together in one place."
            paused={paused}
          >
            {(active) => <SocialAnimation active={active} />}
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
            description="Take bookings, sell prints or promote a new video. Show your shop during opening hours or an app link on phones."
            paused={paused}
          >
            {(active) => <CreatorAnimation active={active} />}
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
            {(active) => <AddressAnimation active={active} />}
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
            description="Understand what people enjoy about your page. Follow your views, link clicks, song opens, shares and Itin Score."
            paused={paused}
          >
            {(active) => <AnalyticsAnimation active={active} paused={paused} />}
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
          <p className="kicker">Grow yourself. Grow together.</p>

          <h2>
            Your link.
            <br />
            Your world.
          </h2>

          <p className="finalDescription">
            Give everything you do one place to live.
          </p>

          <Claim user={user} id="bottomUsername" profile={profile} />
        </section>

        <ClearDevice />
        <Footer />

        <button
          className="motionButton"
          aria-label={paused ? "Resume animations" : "Pause animations"}
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          <i className={paused ? "fas fa-play" : "fas fa-pause"} />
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
  background:#fff;
  color:#151515;
  font-family:'DM Sans Variable',sans-serif;
  -webkit-font-smoothing:antialiased;
  -moz-osx-font-smoothing:grayscale;
}

.fraame{
  --purple:var(--toneAccent);
  --heading:'Plus Jakarta Sans Variable',sans-serif;
  --muted:#696669;
  --line:#eae8eb;
  width:100%;
  overflow:clip;
}

.fraame h1,
.fraame h2,
.fraame h3,
.fraame h4,
.fraame p{
  margin:0;
}

.fraame a{
  text-decoration:none;
  color:inherit;
}

.fraame button,
.fraame input{
  font:inherit;
  color:inherit;
}

.fraame button{
  border:0;
  background:none;
  padding:0;
  cursor:pointer;
}

.fraame button:disabled{
  opacity:.62;
  cursor:default;
}

.fraame button,
.fraame a{
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
}

.fraame button:focus-visible,
.fraame a:focus-visible{
  outline:2px solid #a17bc1;
  outline-offset:4px;
}

.fraame small{
  font-size:13px;
  color:#777;
}

.fraame ::selection{
  background:#eadcf8;
  color:#171717;
}

.hero{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  min-height:100vh;
  min-height:100svh;
  display:flex;
  flex-direction:column;
  align-items:center;
  padding:0 23px;
  text-align:center;
}

.heroBackground{
  position:absolute;
  inset:0;
  z-index:-1;
  overflow:hidden;
  pointer-events:none;
  background:#faf5f9;
  animation:backgroundTone 32s ease-in-out infinite;
}

.heroBackground>div{
  position:absolute;
  border-radius:50%;
  pointer-events:none;
  transform:translateZ(0);
}

.cloudA{
  width:120%;
  height:108%;
  left:-50%;
  top:-45%;
  background:radial-gradient(
    ellipse,
    #d8c2ef,
    #e6d7f3 37%,
    transparent 71%
  );
  animation:cloudA 26s ease-in-out infinite alternate;
}

.cloudB{
  width:118%;
  height:108%;
  right:-45%;
  top:-47%;
  background:radial-gradient(
    ellipse,
    #f6c3aa,
    #f8d8ca 39%,
    transparent 71%
  );
  animation:cloudB 30s ease-in-out infinite alternate;
}

.cloudC{
  width:130%;
  height:95%;
  left:-12%;
  top:-22%;
  background:radial-gradient(
    ellipse,
    rgba(249,203,222,.48),
    transparent 68%
  );
  animation:cloudC 22s ease-in-out infinite alternate;
}

.cloudD{
  width:105%;
  height:88%;
  left:-38%;
  top:-30%;
  background:radial-gradient(
    ellipse,
    rgba(205,222,249,.5),
    transparent 69%
  );
  animation:cloudD 34s ease-in-out infinite alternate;
}

.heroBackground:after{
  content:"";
  position:absolute;
  inset:0;
  background:linear-gradient(
    180deg,
    transparent 12%,
    rgba(255,255,255,.15) 35%,
    rgba(255,255,255,.65) 58%,
    white 82%
  );
}

@keyframes backgroundTone{
  0%,100%{background:#faf4f8}
  33%{background:#f6f3fb}
  66%{background:#fcf5ee}
}

@keyframes cloudA{
  0%{transform:translate3d(0,0,0) scale(1)}
  50%{transform:translate3d(15%,7%,0) scale(1.08)}
  100%{transform:translate3d(31%,2%,0) scale(1.04)}
}

@keyframes cloudB{
  0%{transform:translate3d(0,0,0)}
  50%{transform:translate3d(-16%,8%,0)}
  100%{transform:translate3d(-32%,4%,0)}
}

@keyframes cloudC{
  0%{opacity:.45;transform:translateX(-10%)}
  100%{opacity:1;transform:translateX(19%)}
}

@keyframes cloudD{
  0%{opacity:.13;transform:translateX(0)}
  100%{opacity:.82;transform:translateX(45%)}
}

.heroMain{
  width:100%;
  max-width:650px;
  margin-top:clamp(165px,26svh,295px);
  display:flex;
  flex-direction:column;
  align-items:center;
}

.hero h1{
  font-family:var(--heading);
  font-size:clamp(82px,13.5vw,168px);
  font-weight:800;
  line-height:1.13;
  letter-spacing:-.095em;
  white-space:nowrap;
  padding-right:.09em;
  color:#101010;
}

.hero h1 span{
  display:inline-block;
  animation:letterWave 7s ease-in-out infinite;
}

@keyframes letterWave{
  0%,10%,25%,100%{
    transform:translateY(0);
  }
  17%{
    transform:translateY(-.055em);
  }
}

.tagline{
  font-size:clamp(17px,2vw,23px);
  color:#555;
  line-height:1.65;
  letter-spacing:-.035em;
  margin-top:25px!important;
}

.claimArea{
  width:100%;
  max-width:490px;
  margin-top:31px;
}

.claimForm{
  display:flex;
  align-items:center;
  width:100%;
  gap:7px;
  min-height:65px;
  background:rgba(255,255,255,.92);
  border:1px solid rgba(40,25,50,.10);
  border-radius:100px;
  padding:6px 6px 6px 22px;
  box-shadow:
    0 3px 8px rgba(30,20,40,.025),
    0 12px 32px rgba(40,25,50,.045);
  backdrop-filter:blur(16px);
  -webkit-backdrop-filter:blur(16px);
  transition:
    border-color .25s,
    box-shadow .25s,
    transform .25s;
}

.claimForm:focus-within{
  border-color:#bb9cd7;
  box-shadow:
    0 0 0 4px rgba(143,91,184,.055),
    0 12px 32px rgba(40,25,50,.04);
}

.claimForm.available{
  border-color:#ad8acd;
}

.claimForm.taken{
  border-color:#d79696;
}

.usernameInput{
  min-width:0;
  flex:1;
  display:flex;
  align-items:center;
  text-align:left;
}

.domain{
  white-space:nowrap;
  color:#787578;
  font-size:16px;
  letter-spacing:-.035em;
}

.usernameInput input{
  flex:1;
  width:100%;
  min-width:0;
  background:transparent;
  border:0;
  outline:0;
  padding:0;
  height:43px;
  font-size:16px;
  font-weight:600;
  color:#171717;
  letter-spacing:-.025em;
}

.usernameInput input::placeholder{
  color:#aaa;
  font-weight:400;
}

.usernameInput>i{
  flex-shrink:0;
  color:var(--purple);
  font-size:13px;
  margin-left:4px;
}

.claimForm.taken .usernameInput>i{
  color:#bd5353;
}

.claimButton{
  flex-shrink:0;
  min-width:109px;
  min-height:51px;
  padding:0 19px!important;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  border-radius:100px;
  background:#151515!important;
  color:#fff!important;
  font-size:15px!important;
  font-weight:700!important;
  transition:transform .23s,background .23s;
}

.claimButton i{
  font-size:18px;
  transition:transform .25s;
}

.claimButton:hover{
  background:#2a292b!important;
}

.claimButton:hover i{
  transform:scale(1.15);
}

.claimButton:active{
  transform:scale(.94);
}

.claimStatus{
  min-height:23px;
  display:flex;
  justify-content:center;
  align-items:center;
  flex-wrap:wrap;
  gap:7px;
  margin-top:14px;
  color:#707070;
  font-weight:500;
  font-size:13px;
  line-height:1.5;
}

.claimStatus i{
  color:var(--purple);
  font-size:12px;
}

.claimStatus.available{
  color:#8153ad;
  font-weight:600;
}

.claimStatus.error,
.claimStatus.taken,
.claimStatus.reserved{
  color:#a64444;
}

.claimStatus button{
  text-decoration:underline;
}

.spinner{
  display:inline-block;
  width:15px;
  height:15px;
  border:2px solid #e6dbef;
  border-top-color:#8456ae;
  border-radius:50%;
  flex-shrink:0;
  animation:spin .75s linear infinite;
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
  justify-content:center;
  flex-wrap:wrap;
  gap:8px;
  margin-top:10px;
}

.suggestions button{
  padding:7px 12px;
  border:1px solid #e6dbee;
  border-radius:100px;
  color:#8053a8;
  font-size:12px;
  overflow-wrap:anywhere;
}

.ownerActions{
  display:flex;
  justify-content:center;
  align-items:center;
  flex-wrap:wrap;
  gap:20px;
  margin-top:30px;
  font-size:14px;
}

.ownerActions a:first-child{
  background:#171717;
  color:white;
  border-radius:100px;
  padding:16px 24px;
  font-weight:600;
}

.ownerActions a:last-child{
  color:var(--purple);
}

.heroBottom{
  display:flex;
  flex-direction:column;
  align-items:center;
  margin-top:auto;
  width:100%;
  padding-top:clamp(60px,10svh,115px);
  padding-bottom:max(26px,env(safe-area-inset-bottom));
}

.profileCount{
  min-height:82px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
}

.avatars{
  display:flex;
  justify-content:center;
  align-items:center;
  padding-left:7px;
  margin-bottom:10px;
}

.avatars span{
  width:31px;
  height:31px;
  border:2px solid white;
  border-radius:50%;
  display:grid;
  place-items:center;
  margin-left:-7px;
  font-size:11px;
  font-weight:700;
  animation:avatarMerge .6s ease both;
}

@keyframes avatarMerge{
  from{
    opacity:0;
    transform:translateX(16px) scale(.8);
  }
  to{
    opacity:1;
    transform:none;
  }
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
  font-size:12px;
  color:#858585;
  margin-top:5px;
}

.howLink{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:9px;
  width:fit-content;
  margin-top:clamp(36px,6svh,68px);
  padding:10px 0;
  background:transparent!important;
  font-size:14px;
  font-weight:600;
  color:#737373!important;
  user-select:none;
}

.howLink i{
  font-size:11px;
  animation:downMotion 2.4s ease-in-out infinite;
}

@keyframes downMotion{
  50%{transform:translateY(4px)}
}

.fraame h2{
  font-family:var(--heading);
  font-size:clamp(37px,5vw,66px);
  font-weight:800;
  line-height:1.15;
  letter-spacing:-.063em;
  text-wrap:balance;
}

.fraame h3{
  font-family:var(--heading);
  font-size:26px;
  font-weight:800;
  line-height:1.3;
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
  padding:100px 23px 55px;
  text-align:center;
}

.meetText{
  max-width:680px;
  font-size:clamp(16px,1.7vw,19px);
  line-height:1.8;
  color:#646164;
  letter-spacing:-.018em;
  margin:22px auto 0!important;
}

.meetText+.meetText{
  margin-top:11px!important;
}

.story{
  width:100%;
  max-width:480px;
  height:430px;
  margin:20px auto 0;
  position:relative;
  display:grid;
  place-items:center;
  overflow:hidden;
  isolation:isolate;
}

.movingStory{
  position:relative;
  width:100%;
  height:100%;
  overflow:hidden;
  contain:layout paint;
}

.storyPaths{
  pointer-events:none;
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  overflow:visible;
}

.storyIntro,
.storyCore,
.storyAddress,
.storyDestination{
  position:absolute;
  top:50%;
  left:50%;
  transform:translate(-50%,-50%);
  opacity:0;
  pointer-events:none;
  will-change:transform,opacity;
}

.storyIntro{
  width:90%;
  max-width:355px;
  text-align:center;
}

.storyAvatar{
  width:86px;
  height:86px;
  display:grid;
  place-items:center;
  border-radius:50%;
  margin:0 auto 17px;
  font-family:var(--heading);
  font-size:32px;
  font-weight:800;
  border:3px solid #fff;
  box-shadow:0 0 0 1px #eae5ec;
}

.storyIntro h3{
  font-size:30px;
  letter-spacing:-.055em;
}

.storyBadge{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  border:1px solid;
  border-radius:100px;
  padding:7px 15px;
  font-size:13px;
  font-weight:600;
  margin-top:12px;
}

.storyIntro p{
  font-size:16px;
  color:#666;
  line-height:1.7;
  margin-top:16px;
}

.travellingIcon{
  position:absolute;
  top:0;
  left:0;
  display:grid;
  place-items:center;
  width:38px;
  height:38px;
  font-size:27px;
  line-height:1;
  opacity:0;
  pointer-events:none;
  will-change:transform,opacity;
  backface-visibility:hidden;
}

.travellingIcon i{
  position:static;
  display:block;
  text-align:center;
  line-height:1;
}

.storyCore{
  font-size:52px;
  display:grid;
  place-items:center;
  width:73px;
  height:73px;
  background:#fff;
  border-radius:50%;
}

.storyNote{
  position:absolute;
  bottom:5px;
  left:50%;
  transform:translateX(-50%);
  font-size:12px;
  color:#918994;
  opacity:0;
  letter-spacing:.02em;
  white-space:nowrap;
}

.storyAddress{
  font-size:clamp(24px,4.5vw,36px);
  letter-spacing:-.055em;
  white-space:nowrap;
  color:#888;
}

.storyAddress strong{
  font-weight:800;
  color:#171717;
}

.storyUnderline{
  width:145px;
  height:2px;
  margin:11px auto 0;
  border-radius:100px;
  opacity:.55;
}

.storyPlane{
  display:grid;
  place-items:center;
  position:absolute;
  top:0;
  left:0;
  width:44px;
  height:44px;
  font-size:33px;
  opacity:0;
  will-change:transform,opacity;
}

.storyDestination{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:23px;
  font-size:29px;
}

.staticStory{
  width:100%;
  text-align:center;
}

.staticStory h3{
  font-size:27px;
}

.staticStory p{
  color:#777;
  margin-top:8px;
  font-size:15px;
}

.staticSocials{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:20px;
  margin:23px 0;
  font-size:24px;
}

.staticStory strong{
  font-size:23px;
  font-weight:700;
  letter-spacing:-.045em;
}

.replay{
  display:inline-flex;
  justify-content:center;
  align-items:center;
  gap:8px;
  padding:10px!important;
  color:#8055a5!important;
  font-size:14px!important;
  font-weight:600!important;
}

.replay i{
  transition:transform .4s;
}

.replay:hover i{
  transform:rotate(180deg);
}

.features{
  width:100%;
  max-width:1140px;
  margin:auto;
  padding:0 38px;
}

.feature{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:center;
  gap:85px;
  padding:90px 0;
  min-height:480px;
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
    transform:translateY(24px);
  }
  to{
    opacity:1;
    transform:none;
  }
}

.featureText{
  font-size:18px;
  color:#666;
  line-height:1.82;
  letter-spacing:-.018em;
  margin-top:22px!important;
  max-width:490px;
}

.featureVisual{
  min-height:270px;
  display:flex;
  align-items:center;
  justify-content:center;
}

.aiExample{
  width:100%;
  max-width:425px;
}

.aiExample>small,
.analyticsDemo>small,
.spotifyExample small{
  font-size:11px;
  font-weight:700;
  letter-spacing:.13em;
  color:#858185;
}

.aiPrompt{
  margin-top:10px!important;
  color:#666;
  font-size:19px;
  line-height:1.6;
  animation:sectionEnter .45s ease;
}

.aiWriting{
  display:flex;
  align-items:center;
  gap:10px;
  margin:25px 0;
  color:#8758b1;
  font-size:14px;
  font-weight:600;
}

.aiWriting i{
  font-size:20px;
  animation:wandMotion 2s ease-in-out infinite;
}

@keyframes wandMotion{
  50%{transform:rotate(-9deg) scale(1.12)}
}

.aiOutput{
  min-height:165px;
  font-size:21px;
  color:#272527;
  line-height:1.65;
  letter-spacing:-.025em;
}

.cursor{
  display:inline-block;
  width:2px;
  height:1em;
  background:#9568bc;
  margin-left:3px;
  vertical-align:middle;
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
  min-height:95px;
  display:flex;
  align-items:center;
  justify-content:center;
}

.animatedBadge{
  display:inline-flex;
  justify-content:center;
  align-items:center;
  gap:11px;
  padding:14px 24px;
  max-width:100%;
  border:1.5px solid;
  border-radius:100px;
  font-size:22px;
  line-height:1.4;
  font-weight:700;
  letter-spacing:-.035em;
  animation:badgeEnter .5s cubic-bezier(.2,.8,.3,1) both;
}

@keyframes badgeEnter{
  from{
    transform:translateY(10px) scale(.91);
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
  margin:18px 0 8px;
}

.badgeTotal strong{
  font-size:22px;
  font-weight:800;
  color:#171717;
  letter-spacing:-.045em;
}

.socialWindow{
  width:100%;
  overflow:hidden;
  display:flex;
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
  flex-shrink:0;
  width:105px;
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
  border-radius:27px;
  display:grid;
  place-items:center;
  font-size:35px;
  margin:0 auto 23px;
}

.promotion h3{
  font-size:26px;
}

.promotion p{
  color:#777;
  font-size:15px;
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
  width:43px;
  height:43px;
  display:grid;
  place-items:center;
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
  font-size:18px;
  color:#777;
}

.spotifyExample a{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  margin-top:21px;
  color:#555;
  font-size:14px;
  font-weight:600;
}

.spotifyExample a i{
  font-size:11px;
}

.addressDemo{
  width:100%;
  text-align:center;
}

.addressDemo>span{
  display:block;
  color:#999;
  font-size:clamp(28px,4vw,40px);
  font-weight:500;
  letter-spacing:-.055em;
}

.addressDemo strong{
  display:block;
  font-family:var(--heading);
  font-size:clamp(42px,5.5vw,66px);
  font-weight:800;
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
  margin-top:21px;
  color:#8154a8;
  font-size:14px;
  font-weight:600;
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
  border:1px solid #e7e7e7;
  border-radius:16px;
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
  margin-top:10px;
  letter-spacing:-.065em;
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
  border-radius:6px 6px 0 0;
  background:#ddceed;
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
  font-size:14px;
  color:#777;
}

.chartControls button[aria-pressed=true]{
  color:var(--toneAccent);
  font-weight:700;
}

.discoveryDemo{
  width:100%;
  max-width:390px;
}

.engineName{
  display:flex;
  align-items:center;
  justify-content:center;
  min-height:62px;
  font-size:34px;
  font-weight:800;
  letter-spacing:-.055em;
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
  min-height:53px;
  padding:15px 19px;
  border:1px solid #e3e3e3;
  border-radius:100px;
  background:white;
  box-shadow:0 3px 12px rgba(0,0,0,.04);
  margin:18px 0 24px;
  font-size:16px;
  color:#333;
}

.searchField i{
  font-size:15px;
  color:#999;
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
  align-items:center;
  gap:11px;
}

.resultSource>span{
  display:grid;
  place-items:center;
  width:35px;
  height:35px;
  flex-shrink:0;
  background:#191919;
  color:white;
  border-radius:50%;
  font-family:var(--heading);
  font-size:18px;
  font-weight:800;
}

.resultSource b{
  font-weight:500;
  font-size:14px;
  display:block;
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
  color:#666;
  font-size:14px;
  line-height:1.65;
  overflow-wrap:anywhere;
}

.resultNote{
  display:block;
  text-align:center;
  font-size:11px!important;
  color:#888!important;
  margin-top:14px;
}

.highlights{
  width:100%;
  max-width:1100px;
  text-align:center;
  margin:auto;
  padding:100px 25px 65px;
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
  color:#885ab2;
  font-size:28px;
  margin-bottom:17px;
}

.highlightItem h3{
  font-size:20px;
  letter-spacing:-.04em;
}

.highlightItem p{
  font-size:14px;
  color:#777;
  line-height:1.65;
  margin-top:8px;
}

.highlights>small{
  max-width:450px;
  display:block;
  margin:auto;
  line-height:1.65;
}

.finalSection{
  display:flex;
  flex-direction:column;
  align-items:center;
  text-align:center;
  padding:120px 22px 95px;
}

.finalSection h2{
  font-size:clamp(62px,9vw,118px);
  line-height:1.07;
  font-weight:800;
  letter-spacing:-.075em;
}

.finalDescription{
  color:#777;
  font-size:19px;
  line-height:1.65;
  margin-top:25px!important;
}

.footer{
  max-width:1080px;
  margin:auto;
  padding:0 27px 40px;
}

.footerBrand{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:14px;
  padding:25px 0;
  border-top:1px solid var(--line);
}

.footerBrand>a{
  font-family:var(--heading);
  font-size:32px;
  font-weight:800;
  letter-spacing:-.085em;
}

.footerBrand>span{
  color:#777;
  font-size:14px;
}

.footerColumns{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:20px;
  padding:23px 0;
  border-top:1px solid var(--line);
  border-bottom:1px solid var(--line);
}

.footerColumns>div{
  display:flex;
  flex-direction:column;
  align-items:flex-start;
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
  padding:28px 0 15px;
  text-align:center;
}

.footerCredit p{
  font-size:14px;
  color:#777;
  line-height:1.6;
}

.footerCredit p a{
  color:#171717;
  font-weight:700;
}

.footerCredit small{
  display:block;
  font-size:12px;
  margin-top:8px;
  color:#929292;
}

.motionButton{
  position:fixed;
  z-index:20;
  right:17px;
  bottom:max(17px,env(safe-area-inset-bottom));
  display:grid;
  place-items:center;
  width:38px;
  height:38px;
  border-radius:50%;
  border:1px solid #e6e6e6!important;
  background:rgba(255,255,255,.93)!important;
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  color:#777!important;
  font-size:12px!important;
  transition:transform .2s;
}

.motionButton:active{
  transform:scale(.9);
}

.fraame.paused *,
.fraame.paused *:before,
.fraame.paused *:after{
  animation:none!important;
  transition:none!important;
}

.fraame.paused .spinner{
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
    padding:0 21px;
  }

  .heroMain{
    margin-top:clamp(155px,26svh,245px);
  }

  .hero h1{
    font-size:clamp(76px,20.2vw,108px);
    letter-spacing:-.093em;
  }

  .tagline{
    font-size:17px;
    margin-top:23px!important;
    line-height:1.65;
  }

  .claimArea{
    max-width:420px;
    margin-top:28px;
  }

  .claimForm{
    min-height:58px;
    padding:5px 5px 5px 16px;
    gap:6px;
  }

  .domain{
    font-size:15px;
  }

  .usernameInput input{
    height:42px;
    font-size:16px;
  }

  .claimButton{
    min-width:88px;
    min-height:46px;
    padding:0 14px!important;
    font-size:14px!important;
    gap:6px;
  }

  .claimButton i{
    font-size:17px;
  }

  .claimStatus{
    font-size:12px;
    margin-top:13px;
  }

  .heroBottom{
    padding-top:clamp(55px,9svh,90px);
    padding-bottom:max(25px,env(safe-area-inset-bottom));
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
    margin-top:clamp(35px,6svh,65px);
    font-size:13px;
  }

  .fraame h2{
    font-size:clamp(34px,8.8vw,45px);
    line-height:1.16;
    letter-spacing:-.06em;
  }

  .kicker{
    margin-bottom:14px!important;
    font-size:14px;
  }

  .meet{
    padding:80px 21px 35px;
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
    height:365px;
    margin-top:15px;
  }

  .storyAvatar{
    width:75px;
    height:75px;
    font-size:29px;
  }

  .storyIntro h3{
    font-size:27px;
  }

  .storyIntro p{
    font-size:15px;
    max-width:290px;
    margin:16px auto 0;
  }

  .travellingIcon{
    font-size:24px;
    width:34px;
    height:34px;
  }

  .storyCore{
    width:62px;
    height:62px;
    font-size:44px;
  }

  .storyAddress{
    font-size:clamp(24px,6.8vw,30px);
  }

  .storyDestination{
    font-size:25px;
    gap:19px;
  }

  .storyPlane{
    font-size:30px;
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
    min-height:0;
    gap:34px;
    padding:65px 0;
  }

  .feature:nth-child(even) .featureCopy{
    order:0;
  }

  .featureText{
    margin-top:19px!important;
    font-size:16px;
    line-height:1.8;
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
    min-height:170px;
    font-size:18px;
    line-height:1.7;
  }

  .badgeStage{
    min-height:82px;
  }

  .animatedBadge{
    font-size:20px;
    padding:13px 22px;
  }

  .badgeTotal{
    margin-top:16px;
    font-size:16px;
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
    padding:90px 21px 72px;
  }

  .finalSection h2{
    font-size:clamp(55px,14vw,78px);
    line-height:1.07;
    letter-spacing:-.075em;
  }

  .finalDescription{
    font-size:16px;
    margin-top:23px!important;
  }

  .footer{
    padding:0 21px 48px;
  }

  .footerBrand{
    padding:22px 0;
  }

  .footerBrand>a{
    font-size:29px;
  }

  .footerBrand>span{
    font-size:12px;
    text-align:right;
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
    padding:0 15px;
  }

  .heroMain{
    margin-top:23svh;
  }

  .hero h1{
    font-size:clamp(68px,20vw,77px);
  }

  .tagline{
    font-size:15px;
  }

  .claimForm{
    padding-left:13px;
    gap:4px;
  }

  .domain{
    font-size:14px;
  }

  .claimButton{
    min-width:77px;
    padding:0 10px!important;
    font-size:13px!important;
  }

  .claimButton i{
    font-size:15px;
  }

  .claimStatus{
    font-size:11px;
  }

  .travellingIcon{
    font-size:22px;
  }

  .story{
    height:330px;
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

  .finalSection h2{
    font-size:50px;
  }
}

@media(max-height:700px){
  .heroMain{
    margin-top:18svh;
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

.storyIntro h3,.storyIntro p,.storyIntro .storyAvatar,.storyIntro .storyBadge{animation:meetEnter .48s cubic-bezier(.2,.7,.25,1) both}
.storyIntro p{animation-delay:.44s}
.storyIntro .storyAvatar{animation-delay:.92s}
.storyIntro .storyBadge{animation-delay:1.2s}
.storyAvatar{overflow:hidden}
@keyframes meetEnter{from{transform:translateY(11px) scale(.92);opacity:0}to{opacity:1;transform:none}}
.movingStory .travellingIcon{height:auto;width:auto;gap:4px;text-shadow:0 1px 3px white;font-size:clamp(20px,5vw,26px)}
.travellingIcon small{font-size:clamp(10px,2.5vw,12px);font-weight:700;white-space:nowrap;letter-spacing:-.02em}
.storyNote{font-weight:600}
@media(prefers-reduced-motion:reduce){.storyIntro *{animation:none!important}}

.moodDemo{width:100%;text-align:center}
.moodDemo>div{height:240px;display:flex;flex-direction:column;justify-content:center;gap:10px;animation:meetEnter .42s both}
.moodDemo strong{font:800 clamp(42px,6vw,66px)/1.2 var(--heading);letter-spacing:-.07em}
.moodDemo span{font-size:14px}
.moodDemo nav{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.moodDemo nav button{width:clamp(30px,9vw,42px);height:auto;aspect-ratio:1;border:none;border-radius:50%;cursor:pointer}
.moodDemo nav button[aria-pressed=true]{outline:1px solid;outline-offset:3px}
.sharingDemo .shareIcons{flex-wrap:wrap}
.weave{max-width:620px;width:100%;margin:26px auto 0;text-align:center;isolation:isolate}
.strand{height:366px;position:relative;overflow:hidden;display:flex;align-items:center;flex-direction:column;justify-content:center;gap:30px;background:radial-gradient(ellipse 52% 48% at 50% 46%,var(--wash),transparent)}
.weavePerson{width:100%;max-width:340px;display:flex;flex-direction:column;align-items:center;gap:9px}
.weavePerson>div{width:84px;height:84px;border:3px solid white;box-shadow:0 9px 24px #29143712;border-radius:50%}
.weavePerson h3{font:800 33px/1 var(--heading);letter-spacing:-.065em}
.weavePerson p{padding:0 12px;font-size:16px;line-height:1.5;color:#49414e;text-wrap:balance}
.stream{position:absolute;inset:0;overflow:hidden;mask-image:linear-gradient(90deg,transparent,black 12% 88%,transparent);pointer-events:none}
.stream svg{position:absolute;top:40%;left:0;width:100%;height:46%;color:var(--tone);opacity:0}
.stream>span{display:grid;place-items:center;gap:6px;position:absolute;left:0;top:0;width:90px;opacity:0;transform:translate(-50%,-50%)}
.stream i{font-size:29px;text-shadow:0 3px 10px white}
.stream b{font-size:13px;white-space:nowrap;color:#312937}
.resolve{font-size:clamp(21px,5vw,32px);font-weight:500;color:#695f6d;letter-spacing:-.045em;display:flex;align-items:center;gap:10px}
.resolve b,.resolve i,.sendIt{color:var(--tone)}
.strand>.sendIt{position:absolute;top:46%;left:45%;font-size:36px;opacity:0}
.tickLine{position:absolute;bottom:0;width:100%;height:2px;background:var(--tone);opacity:0;transform-origin:left}
.weaveControls{display:flex;align-items:center;justify-content:center;gap:10px;padding-top:15px}
.weaveControls button{padding:10px 14px;font-weight:600;font-size:14px;background:transparent;border:0;border-radius:30px;color:#655d69;cursor:pointer}
.weaveControls button[aria-pressed=true]{background:var(--wash);color:var(--tone)}
.weaveControls button:last-child{margin-left:12px}
.running .tickLine{opacity:.28;animation:passTime 12s linear infinite}
.running .weavePerson{animation:foldIn 12s both}
.running .weavePerson>*{animation:weaveIn .58s both}
.running .weavePerson p{animation-delay:.38s}
.running .weavePerson>div{animation-delay:.86s}
.running .stream svg{animation:thinLine 12s both}
.running .stream>span{animation:weavePath 3.9s linear calc(2.25s + var(--i)*.68s) both}
.running .resolve{position:absolute;top:44%;animation:joinName 12s both}
.running .sendIt{animation:flyOut 12s both}
@keyframes passTime{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes weaveIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes foldIn{0%,15%{transform:none}26%,52%{transform:translateY(-89px) scale(.84);opacity:1}66%,100%{transform:translateY(2px) scale(.15);opacity:0}}
@keyframes thinLine{0%,18%,73%,100%{opacity:0}30%,60%{opacity:.29;stroke-dashoffset:-45}}
@keyframes weavePath{
 0%{left:-15%;top:65%;opacity:0}
 12%{left:5%;top:57%;opacity:1}
 24%{left:23%;top:52%}
 35%{left:40%;top:54%}
 50%{left:62%;top:62%}
 61%{left:80%;top:66%}
 70%{left:89%;top:63%;opacity:1}
 80%{left:85%;top:52%;opacity:.7;transform:translate(-50%,-50%) scale(.64)}
 100%{left:50%;top:48%;opacity:0;transform:translate(-50%,-50%) scale(.05)}
}
@keyframes joinName{0%,65%{opacity:0;transform:scale(.45)}73%,89%{opacity:1;transform:none}93%,100%{opacity:0;transform:scale(.15)}}
@keyframes flyOut{0%,89%{opacity:0;transform:scale(.2)}93%{opacity:1;transform:scale(1)}100%{opacity:0;transform:translate(190px,-135px) rotate(12deg)}}


.cast,.deviceTools{display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;margin:24px auto 0}
.cast button,.sceneReplay,.deviceTools button,.deviceTools a{border:0;border-radius:28px;background:#f2f4f8;font:600 14px/1.4 "DM Sans Variable",sans-serif;padding:12px 18px;cursor:pointer;color:#34383d}
.cast button{display:flex;align-items:center;gap:9px;padding:6px 16px 6px 7px}
.cast svg{width:32px;height:32px}
.cast button[aria-pressed=true]{background:#19202a;color:white}
.deviceTools{margin:0 auto 32px}.deviceTools small{width:100%;text-align:center}
.streamScene{position:relative;width:min(100%,475px);height:432px;margin:26px auto 0;isolation:isolate;overflow:clip}
.storyFace{display:grid;justify-content:center;justify-items:center;line-height:1.25}
.storyFace svg{width:76px;height:76px;margin-bottom:7px}
.storyFace b{font-size:24px;letter-spacing:-.05em}
.storyFace small{font-size:13px;color:var(--tone);font-weight:600}
.streamScene .storyNote{position:static;transform:none;opacity:1;white-space:normal;letter-spacing:0;margin:9px auto!important;max-width:38ch;line-height:1.4;font-size:14px;color:#454a54;text-wrap:balance}
.strands,.tracksMap{position:absolute;inset:233px 0 auto;width:100%;height:142px}
.tracksMap{color:var(--tone);opacity:.21;z-index:-1}
.strands{display:flex}
.strands>div{width:20%;height:50px;display:grid;justify-items:center;align-content:start}
.strands span{display:grid;place-items:center;height:42px;width:42px;border-radius:50%;background:white;box-shadow:0 2px 12px #18223712;font-size:22px}
.strands small{font-size:clamp(9px,2.55vw,12px);font-weight:600;background:white;padding:4px 1px;line-height:1.2}
.storyLink,.streamScene .storyPlane{display:flex;justify-content:center;align-items:center;gap:10px;position:absolute;bottom:18px;left:50%;translate:-50% 0;color:var(--tone);background:var(--tint);border-radius:40px;padding:14px 24px;font-weight:680;letter-spacing:-.035em;font-size:20px;white-space:nowrap}
.streamScene .storyPlane{top:auto;bottom:18px;padding:0;opacity:0;background:none;font-size:37px}
.sceneReplay{color:#596174;background:none}
.sceneReplay i{margin-right:6px}
@media(prefers-reduced-motion:no-preference){
.streaming .storyFace,.streaming .storyNote,.streaming .strands>div,.streaming .tracksMap,.streaming .storyLink,.streaming .storyPlane{animation:faceDrop 9s cubic-bezier(.22,.65,.25,1) infinite both}
.streaming .storyNote{animation-delay:.25s}
.streaming .strands>div{animation-name:floatLane;animation-delay:calc(.6s + var(--lane)*.18s)}
.streaming .tracksMap{animation-name:drawRoutes;stroke-dasharray:250}
.streaming .storyLink{animation-name:foldAddress}
.streaming .storyPlane{animation-name:sendAddress}
}
@keyframes faceDrop{0%,64%,100%{opacity:0;transform:translateY(12px)}8%,48%{opacity:1;transform:none}62%{transform:translateY(170px) scale(.24);opacity:0}}
@keyframes floatLane{0%{opacity:0;transform:translateY(-18px)}7%,38%{opacity:1;transform:none}45%{transform:translateY(42px);opacity:1}56%,100%{transform:translate(var(--dx),135px) scale(.15);opacity:0}}
@keyframes drawRoutes{0%,22%{opacity:0;stroke-dashoffset:250}44%,55%{opacity:.23;stroke-dashoffset:0}69%,100%{opacity:0}}
@keyframes foldAddress{0%,56%{opacity:0;transform:scale(.45)}66%{opacity:1;transform:none}73%,86%{opacity:1;transform:translateY(-135px) scale(1.05)}91%,100%{opacity:0;transform:translateY(-135px) scale(.2)}}
@keyframes sendAddress{0%,88%{opacity:0;transform:translateY(-135px) scale(.2)}92%{opacity:1;transform:translateY(-135px)}100%{opacity:0;transform:translate(155px,-316px) rotate(12deg)}}

.cast{display:grid;grid-template-columns:repeat(4,max-content)}
@media(max-width:520px){.cast{grid-template-columns:repeat(2,1fr);max-width:270px}.cast button{border-radius:14px}}
.demoPay{text-align:center;width:100%;padding:26px 0}.demoPay strong{display:block;font-size:60px;letter-spacing:-.06em;animation:paymentRise .35s both}
.demoPay button,.demoPay a{display:inline-block;font:inherit;font-weight:600;font-size:14px;padding:12px 13px;margin:3px;border-radius:12px;border:0;cursor:pointer;background:#f6f3f1;color:#382822}
.demoPay button[aria-pressed=true]{background:#292428;color:white}.demoPay a{background:none;text-decoration:underline;text-underline-offset:5px;margin-top:14px}
@keyframes paymentRise{from{opacity:.3;transform:translateY(7px)}}

.echoDemo{position:relative;width:min(100%,350px);padding:10px 0 34px;mix-blend-mode:multiply;text-align:center}
.echoDemo img{display:block;width:94%;margin:auto;mix-blend-mode:multiply;mask-image:linear-gradient(black 90%,transparent);-webkit-mask-image:linear-gradient(black 90%,transparent)}
.echoHalo{position:absolute;inset:7% 1% 12%;border-radius:52% 48% 45% 55%;background:linear-gradient(135deg,#e2daff,#ffe5d9);z-index:-1}
.echoDemo small{position:absolute;bottom:2px;left:0;width:100%;font-weight:650;font-size:13px}
.echoTrace{position:absolute;left:5%;width:90%;height:2px;opacity:0;background:linear-gradient(90deg,transparent,#fff,transparent)}
@media(prefers-reduced-motion:no-preference){
.echoDemo.showing img{animation:drawEcho 1.4s ease both,floatEcho 5s 1.4s infinite ease-in-out}
.echoDemo.showing .echoTrace{animation:traceLine 1.4s ease both}
@keyframes drawEcho{from{clip-path:inset(0 0 100%);opacity:.15}to{clip-path:inset(0);opacity:1}}
@keyframes floatEcho{50%{translate:0 -6px}}
@keyframes traceLine{0%{top:5%;opacity:0}35%,70%{opacity:.95}100%{top:90%;opacity:0}}
}
@keyframes warmEnter{from{opacity:0;translate:0 10px}to{opacity:1;translate:none}}
@media(prefers-reduced-motion:no-preference){
:is(.editor,.fraame) :is(button,a,i,svg){transition-property:transform,background-color,box-shadow,scale,translate,color;transition-duration:.24s}
:is(.editor,.fraame) :is(button,a):active{scale:.97}
@media(hover:hover){:is(.editor,.fraame) :is(button,a):hover :is(i,svg){translate:0 -2px;scale:1.06}}
}

.fraame{--purple:var(--toneAccent);--heading:"Sora Variable",sans-serif;--muted:var(--sub);--line:var(--edge);color:var(--toneInk);background:var(--surface)}
.fraame .heroBackground{background:var(--surface);animation:none}
.heroBackground .cloudA{background:radial-gradient(ellipse,var(--light),transparent 70%)}
.heroBackground .cloudB{background:radial-gradient(ellipse,var(--light),transparent 68%)}
.heroBackground .cloudC{background:radial-gradient(ellipse,var(--light),transparent 70%)}
.heroBackground .cloudD{background:radial-gradient(ellipse,var(--light),transparent 70%)}
.fraame .heroBackground:after{background:linear-gradient(transparent 8%,transparent 47%,var(--surface) 90%)}
.fraame .hero h1{color:var(--surface);-webkit-text-stroke:.038em var(--toneInk);paint-order:stroke fill;text-shadow:0 .035em var(--toneInk),0 .064em var(--toneInk),0 .095em var(--toneInk);letter-spacing:-.079em;line-height:1.24}
.fraame .hero h1 span{paint-order:stroke fill}
.fraame .tagline{color:var(--sub)}
.fraame .claimForm{border-color:var(--edge);box-shadow:0 7px 22px #5833150e}
.fraame .claimButton{background:var(--toneInk)!important}
.fraame .claimForm:focus-within{border-color:var(--toneAccent);box-shadow:0 0 0 4px #8c5e3017}
.fraame .featureCopy .kicker{color:var(--toneAccent)}
.fraame .featureCopy h2{letter-spacing:-.058em;text-wrap:balance}
@media(prefers-reduced-motion:no-preference){
.fraame .hero .tagline,.fraame .hero .claimArea,.fraame .hero .howLink,.fraame .feature.entered .featureCopy>*{animation:warmEnter .6s .08s backwards}
.fraame .hero .claimArea,.fraame .feature.entered .featureCopy h2{animation-delay:.17s}
.fraame .hero .howLink,.fraame .feature.entered .featureText{animation-delay:.26s}
}

`;
