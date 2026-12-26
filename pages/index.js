import Head from "next/head";
import { useEffect, useRef, useState } from "react";

const SITE = "https://linkitin.site";

const DESCRIPTION =
  "Create your free Linkitin page. Share your personality, favourite songs, social links, photos, work and everything you love through one memorable link.";

const SOCIALS = [
  ["instagram", "Instagram", "#dc4073"],
  ["youtube", "YouTube", "#e53935"],
  ["whatsapp", "WhatsApp", "#25945a"],
  ["telegram", "Telegram", "#229ed9"],
  ["snapchat", "Snapchat", "#171717"],
  ["github", "GitHub", "#171717"],
  ["linkedin", "LinkedIn", "#1769aa"],
  ["discord", "Discord", "#5865f2"],
  ["x-twitter", "X", "#171717"],
  ["pinterest", "Pinterest", "#d42d42"],
  ["facebook", "Facebook", "#1877f2"],
  ["threads", "Threads", "#171717"],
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
    "Developer,Web Developer,App Developer,Coder,Software Engineer,Full Stack Developer,Frontend Developer,Backend Developer,Programmer,DevOps Engineer,AI Engineer,Data Scientist",
  ],
  [
    "camera",
    "#c35d80",
    "Photographer,Filmmaker,Video Editor,Content Creator,YouTuber,Streamer,Vlogger,Director,Animator,Influencer,Digital Creator,Storyteller",
  ],
  [
    "palette",
    "#b36c48",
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
  {
    title: "Shop my collection",
    subtitle: "Discover my latest products",
    icon: "fas fa-bag-shopping",
    color: "#ac6a49",
    bg: "#faeee6",
  },
  {
    title: "Watch my YouTube",
    subtitle: "Like, share and subscribe",
    icon: "fab fa-youtube",
    color: "#db3939",
    bg: "#fceaea",
  },
  {
    title: "Book a paid edit",
    subtitle: "Reels, videos and cinematic edits",
    icon: "fas fa-clapperboard",
    color: "#8256ad",
    bg: "#f1eafa",
  },
  {
    title: "Book a concert",
    subtitle: "Live shows and performances",
    icon: "fas fa-microphone-lines",
    color: "#bd5c89",
    bg: "#f9eaf2",
  },
  {
    title: "Work with me",
    subtitle: "Collaborations and partnerships",
    icon: "fas fa-handshake",
    color: "#4976ad",
    bg: "#eaf0fa",
  },
  {
    title: "Explore my portfolio",
    subtitle: "See what I have been building",
    icon: "fas fa-laptop-code",
    color: "#7560a8",
    bg: "#f0ebf8",
  },
  {
    title: "Join my community",
    subtitle: "Connect with people like you",
    icon: "fas fa-users",
    color: "#4574a9",
    bg: "#eaf2fc",
  },
];

const BIO_EXAMPLES = [
  {
    input: "Coding, music and travelling",
    output:
      "Hi, I'm Samarth from Sagara. I'm a student and full stack developer who loves building websites, exploring new places and discovering music.",
  },
  {
    input: "Photography and video editing",
    output:
      "I capture everyday moments and turn them into stories through photography and creative video editing.",
  },
  {
    input: "Gaming, streaming and friends",
    output:
      "A gamer who loves late-night streams, competitive matches and sharing unforgettable moments with friends.",
  },
  {
    input: "Fashion, lifestyle and content",
    output:
      "I share the outfits I love, everyday discoveries and a little of my life through creative content.",
  },
];

const AVATARS = [
  ["S", "#eadffc", "#8151b2"],
  ["A", "#ffe3d5", "#b85b39"],
  ["R", "#dfeaff", "#4375b7"],
  ["K", "#ffdfeb", "#b54c79"],
  ["M", "#fff0c8", "#a47721"],
];

const SEARCH_ENGINES = [
  ["Google", "#4285f4"],
  ["ChatGPT", "#171717"],
  ["Gemini", "#537bd3"],
  ["Bing", "#347ca1"],
  ["Perplexity", "#357a82"],
  ["Copilot", "#8053af"],
];

const HIGHLIGHTS = [
  ["fa-rectangle-ad", "No ads", "Your page stays focused on you."],
  ["fa-ban", "No junk", "Only the content you choose."],
  ["fa-user-check", "No login", "Start without a sign-up form."],
  ["fa-bolt", "Easy setup", "Create and share in a few steps."],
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
    const element = ref.current;

    if (!element) return;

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
  const [answer, setAnswer] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    const initial = cleanUsername(
      params.get("username")
    );

    if (initial) setName(initial);
  }, []);

  useEffect(() => {
    if (
      name.length < 3 ||
      RESERVED.includes(name)
    ) {
      setAnswer(null);
      return;
    }

    let active = true;

    const controller = new AbortController();

    let timeout;

    const timer = setTimeout(async () => {
      timeout = setTimeout(() => {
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

        if (!response.ok) throw new Error();

        const data = await response.json();

        if (typeof data.available !== "boolean") {
          throw new Error();
        }

        if (active) {
          setAnswer({
            name,
            state: data.available
              ? "available"
              : "taken",
          });
        }
      } catch {
        if (active) {
          setAnswer({
            name,
            state: "error",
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

  let status = "empty";

  if (name) {
    if (name.length < 3) {
      status = "short";
    } else if (RESERVED.includes(name)) {
      status = "reserved";
    } else {
      status =
        answer?.name === name
          ? answer.state
          : "checking";
    }
  }

  function change(value) {
    const next = cleanUsername(value);

    if (next !== name) {
      setName(next);
      setAnswer(null);
    }
  }

  function retry() {
    setAnswer(null);
    setAttempt((value) => value + 1);
  }

  return {
    name,
    status,
    change,
    retry,
  };
}

function Claim({ user, id }) {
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
        <label className={"usernameField " + status}>
          <span className="prefix">
            linkitin.site/
          </span>

          <input
            ref={field}
            id={id}
            value={name}
            aria-label="Choose your username"
            aria-describedby={id + "-message"}
            placeholder="yourname"
            maxLength={24}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            onChange={(event) =>
              change(event.target.value)
            }
          />

          {status === "checking" && (
            <span className="loader" />
          )}

          {status === "available" && (
            <i className="fas fa-circle-check" />
          )}

          {status === "taken" && (
            <i className="fas fa-circle-xmark" />
          )}
        </label>

        <button
          className="claimButton"
          type="submit"
          disabled={busy || status === "checking"}
        >
          {busy ? (
            <span className="loader white" />
          ) : (
            <>
              <i className="fas fa-fingerprint" />
              <span>Claim</span>
            </>
          )}
        </button>
      </form>

      <div
        className={"claimMessage " + status}
        id={id + "-message"}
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

        {status === "short" &&
          "Use at least 3 characters."}

        {status === "checking" &&
          "Checking availability…" }

        {status === "available" &&
          "@" + name + " is available!"}

        {status === "taken" &&
          "That username is taken."}

        {status === "reserved" &&
          "This username is reserved."}

        {status === "error" && (
          <>
            Couldn't check availability.

            <button
              className="retry"
              type="button"
              onClick={retry}
            >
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
    let loading = false;
    let controller;

    async function update() {
      if (loading || document.hidden) return;

      loading = true;

      controller = new AbortController();

      const timeout = setTimeout(() => {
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
        loading = false;
        clearTimeout(timeout);
      }
    }

    update();

    const interval = setInterval(update, 20000);

    document.addEventListener(
      "visibilitychange",
      update
    );

    window.addEventListener("focus", update);
    window.addEventListener("pageshow", update);

    return () => {
      active = false;

      clearInterval(interval);

      controller?.abort();

      document.removeEventListener(
        "visibilitychange",
        update
      );

      window.removeEventListener("focus", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  useEffect(() => {
    if (count === null) return;

    const startValue =
      previous.current === null
        ? Math.max(0, count - 75)
        : previous.current;

    previous.current = count;

    if (paused) {
      setDisplay(count);
      return;
    }

    const start = performance.now();

    let frame;

    function animate(now) {
      const progress = Math.min(
        (now - start) / 1200,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 4);

      setDisplay(
        Math.round(
          startValue +
          (count - startValue) * eased
        )
      );

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [count, paused]);

  return (
    <div className="profileCount">
      <div className="avatarRow" aria-hidden="true">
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

function MeetLinkitin({ paused }) {
  const [ref, visible] = useVisible(0.25);

  const [replay, setReplay] = useState(0);

  const [scene, setScene] = useState(0);

  useEffect(() => {
    if (!visible || paused) return;

    let frame;

    const start = performance.now();

    function animate(now) {
      const seconds = ((now - start) / 1000) % 13;

      const next =
        seconds < 2.8
          ? 0
          : seconds < 7.5
          ? 1
          : seconds < 9.1
          ? 2
          : seconds < 11.3
          ? 3
          : 4;

      setScene((current) =>
        current === next ? current : next
      );

      frame = requestAnimationFrame(animate);
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [visible, paused, replay]);

  const information = [
    ["fas fa-camera", "My photos", "#5878ac"],
    ["fas fa-code", "Developer", "#8856b5"],
    ["fab fa-instagram", "Instagram", "#d94678"],
    ["fab fa-youtube", "Watch my video", "#dc3c3c"],
    ["fab fa-spotify", "Stay · King", "#191919"],
    ["fas fa-bag-shopping", "Shop now", "#ab6945"],
    ["fab fa-whatsapp", "Contact me", "#25865b"],
    ["fab fa-snapchat", "Snapchat", "#222222"],
    ["fas fa-cake-candles", "Birthday", "#c66086"],
    ["fas fa-gamepad", "Gaming", "#6957ad"],
    ["fab fa-telegram", "Telegram", "#2897cd"],
    ["fas fa-clapperboard", "Paid edits", "#9060ad"],
  ];

  return (
    <section className="meet" id="how">
      <p className="kicker">Meet Linkitin</p>

      <h2>What is Linkitin?</h2>

      <p className="meetText">
        Linkitin is your own little space on the
        internet. Bring your photos, personality,
        skills, social accounts and favourite things
        together in one place.
      </p>

      <p className="meetText">
        Introduce yourself, promote your work,
        grow your audience and connect with friends
        through a single link.
      </p>

      <div ref={ref} className="story">
        {visible && !paused ? (
          <div
            className="storyStage"
            key={replay}
            aria-hidden="true"
          >
            {scene === 0 && (
              <div className="storyIntro">
                <div className="storyAvatar">S</div>

                <h3>Hi, I'm Samarth.</h3>

                <p>
                  I'm from Sagara. I build websites,
                  love travelling and always have
                  music playing while I code.
                </p>
              </div>
            )}

            {scene === 1 && (
              <div className="storyCollection">
                {information.map(
                  ([icon, title, color], index) => (
                    <div
                      key={title}
                      className="storyPiece"
                      style={{
                        animationDelay:
                          index * 130 + "ms",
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
            )}

            {scene === 2 && (
              <div className="storyJoining">
                {information.map(
                  ([icon, title, color], index) => (
                    <div
                      className="joiningIcon"
                      key={title}
                      style={{
                        "--x":
                          ((index % 3) - 1) * 95 +
                          "px",
                        "--y":
                          (Math.floor(index / 3) - 1.5) *
                            74 +
                          "px",
                        "--delay": index * 35 + "ms",
                      }}
                    >
                      <i
                        className={icon}
                        style={{ color }}
                      />
                    </div>
                  )
                )}

                <div className="joinedIcon">
                  <i className="fas fa-link" />
                </div>
              </div>
            )}

            {scene === 3 && (
              <div className="storyAddress">
                <div className="addressLink">
                  <span>linkitin.site/</span>
                  <strong>samarth</strong>
                </div>

                <div className="addressUnderline" />
              </div>
            )}

            {scene === 4 && (
              <div className="storySharing">
                <div className="flyingPlane">
                  <i className="fas fa-paper-plane" />
                </div>

                <div className="destinationIcons">
                  <i
                    className="fab fa-instagram"
                    style={{ color: "#d94678" }}
                  />

                  <i
                    className="fab fa-whatsapp"
                    style={{ color: "#25945a" }}
                  />

                  <i
                    className="fab fa-telegram"
                    style={{ color: "#229ed9" }}
                  />

                  <i className="fab fa-snapchat" />

                  <i className="fas fa-qrcode" />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="storyStatic">
            <div>
              <i className="fab fa-instagram" />
              <i className="fab fa-youtube" />
              <i className="fab fa-spotify" />
              <i className="fas fa-camera" />
            </div>

            <strong>linkitin.site/samarth</strong>
          </div>
        )}
      </div>

      <button
        className="replay"
        disabled={paused}
        onClick={() => {
          setScene(0);
          setReplay((previous) => previous + 1);
        }}
      >
        <i className="fas fa-rotate-right" />
        {paused ? "Animations paused" : "Replay animation"}
      </button>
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
      ref={ref}
      id={id}
      className={
        "feature " +
        (entered ? "entered" : "")
      }
    >
      <div className="featureCopy">
        <p className="kicker">{label}</p>

        <h2>{title}</h2>

        <p className="featureText">
          {description}
        </p>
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

  const example = BIO_EXAMPLES[index];

  useEffect(() => {
    if (!active) {
      setTyped(example.output);
      setWriting(false);
      return;
    }

    let position = 0;

    let typingTimer;
    let nextTimer;

    setTyped("");
    setWriting(true);

    const startTimer = setTimeout(() => {
      typingTimer = setInterval(() => {
        position += 1;

        setTyped(
          example.output.slice(0, position)
        );

        if (position >= example.output.length) {
          clearInterval(typingTimer);

          setWriting(false);

          nextTimer = setTimeout(() => {
            setIndex(
              (previous) =>
                (previous + 1) % BIO_EXAMPLES.length
            );
          }, 2800);
        }
      }, 32);
    }, 900);

    return () => {
      clearTimeout(startTimer);
      clearInterval(typingTimer);
      clearTimeout(nextTimer);
    };
  }, [active, example]);

  return (
    <div className="aiExample">
      <small>YOUR IDEA</small>

      <p className="aiPrompt" key={example.input}>
        {example.input}
      </p>

      <div className="aiTransition">
        <i className="fas fa-wand-magic-sparkles" />

        <span>
          {writing ? "Writing your bio…" : "AI bio example"}
        </span>
      </div>

      <div className="aiOutput">
        {typed}

        {writing && (
          <span className="typingCursor" />
        )}
      </div>
    </div>
  );
}

function BadgeAnimation({ active }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = setInterval(() => {
      setIndex((current) => {
        const next = Math.floor(
          Math.random() * (BADGES.length - 1)
        );

        return next >= current ? next + 1 : next;
      });
    }, 2300);

    return () => clearInterval(timer);
  }, [active]);

  const badge = BADGES[index];

  return (
    <div className="badgeExample">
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

          <span>{badge.name}</span>
        </div>
      </div>

      <p className="badgeCount">
        <strong>100+</strong> badge ideas
      </p>

      <small>Find the one that feels like you.</small>
    </div>
  );
}

function SocialAnimation({ active }) {
  const rows = [
    SOCIALS.slice(0, 10),
    SOCIALS.slice(10),
  ];

  return (
    <div className="socialMarquee">
      {rows.map((row, rowIndex) => (
        <div className="socialWindow" key={rowIndex}>
          <div
            className="socialTrack"
            style={{
              animationPlayState: active
                ? "running"
                : "paused",
            }}
          >
            {[...row, ...row].map(
              ([icon, title, color], index) => (
                <div
                  key={title + index}
                  className="socialLogo"
                  aria-hidden={index >= row.length}
                >
                  <i
                    className={"fab fa-" + icon}
                    style={{ color }}
                  />

                  <span>{title}</span>
                </div>
              )
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function CreatorAnimation({ active }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = setInterval(() => {
      setIndex(
        (previous) =>
          (previous + 1) % PROMOTIONS.length
      );
    }, 3500);

    return () => clearInterval(timer);
  }, [active, index]);

  const item = PROMOTIONS[index];

  return (
    <div className="creatorExample">
      <div className="promoDisplay" key={item.title}>
        <div
          className="promoIcon"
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

      <div className="promoControls">
        {PROMOTIONS.map((promotion, i) => (
          <button
            key={promotion.title}
            aria-label={promotion.title}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
            style={{
              color:
                index === i
                  ? promotion.color
                  : "#999",
              background:
                index === i
                  ? promotion.bg
                  : "transparent",
            }}
          >
            <i className={promotion.icon} />
          </button>
        ))}
      </div>
    </div>
  );
}

function SpotifyExample() {
  return (
    <div className="spotifyExample">
      <i className="fab fa-spotify spotifyIcon" />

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

function AddressAnimation({ active, username }) {
  const names = [
    "samarth",
    "ananya",
    "rahul",
    "meera",
    "yourname",
  ];

  const index = useRotate(
    names.length,
    2400,
    active && !username
  );

  const value = username || names[index];

  return (
    <div className="addressExample">
      <span>linkitin.site</span>

      <strong key={value}>
        /{value}
      </strong>

      <a href="#claim">Choose your address</a>
    </div>
  );
}

function SharingExample({ profile }) {
  const [message, setMessage] = useState("");

  const address = profile
    ? SITE + "/" + profile
    : SITE;

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);

      setMessage("Copied to clipboard!");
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
        url: address,
      });
    } catch (error) {
      if (error.name !== "AbortError") {
        await copy();
      }
    }
  }

  return (
    <div className="sharingExample">
      <div className="shareAddress">
        {address.replace("https://", "")}
      </div>

      <div className="shareIcons">
        <button
          aria-label="Copy link"
          onClick={copy}
        >
          <i className="far fa-copy" />
        </button>

        <a
          aria-label="WhatsApp"
          href={
            "https://wa.me/?text=" +
            encodeURIComponent(address)
          }
          target="_blank"
          rel="noreferrer"
        >
          <i
            className="fab fa-whatsapp"
            style={{ color: "#25945a" }}
          />
        </a>

        <a
          aria-label="Telegram"
          href={
            "https://t.me/share/url?url=" +
            encodeURIComponent(address)
          }
          target="_blank"
          rel="noreferrer"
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
  const [metric, setMetric] = useState(0);

  const data = [
    {
      name: "Profile views",
      total: "2,846",
      bars: [22, 39, 32, 45, 54, 46, 62, 73, 68, 83, 76, 97],
    },
    {
      name: "Link clicks",
      total: "428",
      bars: [18, 26, 35, 28, 48, 58, 48, 72, 65, 78, 89, 82],
    },
    {
      name: "Song plays",
      total: "186",
      bars: [12, 35, 23, 56, 43, 62, 55, 71, 64, 88, 71, 93],
    },
    {
      name: "Shares",
      total: "92",
      bars: [15, 29, 43, 32, 66, 43, 56, 70, 84, 72, 93, 89],
    },
  ];

  const current = data[metric];

  return (
    <div className="analyticsExample">
      <small>EXAMPLE PROFILE ACTIVITY</small>

      <h3 key={current.total}>{current.total}</h3>

      <p>{current.name}</p>

      <div className="analyticsChart" key={metric}>
        {current.bars.map((height, index) => (
          <span
            key={index}
            style={{
              height: height + "%",
              transform:
                active || paused
                  ? "scaleY(1)"
                  : "scaleY(.08)",
              transitionDelay:
                index * 50 + "ms",
            }}
          />
        ))}
      </div>

      <div className="analyticsOptions">
        {data.map((item, index) => (
          <button
            key={item.name}
            onClick={() => setMetric(index)}
            aria-pressed={metric === index}
          >
            {["Views", "Clicks", "Plays", "Shares"][index]}
          </button>
        ))}
      </div>
    </div>
  );
}

function DiscoveryAnimation({ active }) {
  const index = useRotate(
    SEARCH_ENGINES.length,
    3800,
    active
  );

  const [name, color] = SEARCH_ENGINES[index];

  const [query, setQuery] = useState("");

  useEffect(() => {
    const text = "Samartha GS";

    if (!active) {
      setQuery(text);
      return;
    }

    let position = 0;

    setQuery("");

    const timer = setInterval(() => {
      position += 1;

      setQuery(text.slice(0, position));

      if (position >= text.length) {
        clearInterval(timer);
      }
    }, 95);

    return () => clearInterval(timer);
  }, [active, index]);

  return (
    <div className="discoveryExample">
      <div className="engineName" key={name}>
        {name === "Google" ? (
          <div className="googleText">
            <span style={{ color: "#4285f4" }}>G</span>
            <span style={{ color: "#ea4335" }}>o</span>
            <span style={{ color: "#fbbc05" }}>o</span>
            <span style={{ color: "#4285f4" }}>g</span>
            <span style={{ color: "#34a853" }}>l</span>
            <span style={{ color: "#ea4335" }}>e</span>
          </div>
        ) : (
          <span style={{ color }}>{name}</span>
        )}
      </div>

      <div className="searchField">
        <i className="fas fa-magnifying-glass" />

        <span>
          {query}

          {active && query.length < 11 && (
            <b className="typingCursor" />
          )}
        </span>
      </div>

      <div
        className={
          "searchResult " +
          (query.length >= 11 ? "show" : "")
        }
      >
        <small>linkitin.site/samarth</small>

        <h4>Samartha GS — Linkitin</h4>

        <p>
          Full stack developer from Sagara.
          Explore my work, social accounts and more.
        </p>
      </div>

      <small className="exampleNote">
        Illustrative search result
      </small>
    </div>
  );
}

function Highlights() {
  const [ref, visible] = useVisible(0.1);

  return (
    <section
      className="highlights"
      ref={ref}
      id="privacy"
    >
      <p className="kicker">Simple by design</p>

      <h2>
        Just you and
        <br />
        your link.
      </h2>

      <p className="highlightDescription">
        Choose what you share. Your profile is
        public, and your editing access stays
        associated with your browser.
      </p>

      <div className="highlightGrid">
        {HIGHLIGHTS.map(
          ([icon, title, text], index) => (
            <div
              key={title}
              className={
                "highlightItem " +
                (visible ? "show" : "")
              }
              style={{
                animationDelay:
                  index * 120 + "ms",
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
      <div className="footerBrand">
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
            href="https://samarthags.in"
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
            href="https://samarthags.in"
            target="_blank"
            rel="noopener noreferrer"
          >
            Samartha GS
          </a>
        </p>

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

    function motion() {
      setPaused(media.matches);
    }

    function restoreProfile() {
      try {
        const data = JSON.parse(
          localStorage.getItem("mws_v6")
        );

        setProfile(
          cleanUsername(data?.username)
        );
      } catch {
        setProfile("");
      }
    }

    motion();

    restoreProfile();

    media.addEventListener?.("change", motion);

    window.addEventListener(
      "pageshow",
      restoreProfile
    );

    window.addEventListener(
      "storage",
      restoreProfile
    );

    return () => {
      media.removeEventListener?.("change", motion);

      window.removeEventListener(
        "pageshow",
        restoreProfile
      );

      window.removeEventListener(
        "storage",
        restoreProfile
      );
    };
  }, []);

  function scrollToHow(event) {
    event.preventDefault();

    document
      .getElementById("how")
      ?.scrollIntoView({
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
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta
          name="theme-color"
          content="#f5edf3"
        />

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
          "linkitinHome " +
          (paused ? "paused" : "")
        }
      >
        <section className="hero">
          <div className="welcomeBackground">
            <div className="colourOne" />
            <div className="colourTwo" />
            <div className="colourThree" />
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
                        index * 110 + "ms",
                    }}
                  >
                    {letter}
                  </span>
                )
              )}
            </h1>

            <p className="heroTagline">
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
              <Claim
                user={user}
                id="heroUsername"
              />
            )}
          </div>

          <div className="heroBottom">
            <ProfileCount paused={paused} />

            <a
              className="howLink"
              href="#how"
              onClick={scrollToHow}
            >
              See how it works

              <i className="fas fa-chevron-down" />
            </a>
          </div>
        </section>

        <MeetLinkitin paused={paused} />

        <div className="featureList">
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
            description="Tell us a little about yourself. AI can turn your interests, skills and ideas into a personal introduction. Edit it until it sounds exactly like you."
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
            description="Developer, editor, traveller or something completely different. Show the world what makes you, you."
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
            description="Instagram, Snapchat, WhatsApp, Telegram, YouTube and all your favourite platforms, together in one place."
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
            description="Promote your products, grow your channel, accept paid editing requests, take concert bookings or find your next collaboration."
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
            description="Choose a short username that feels like yours. Say it out loud, print it on a card or put it in your Instagram bio."
            paused={paused}
          >
            {(active) => (
              <AddressAnimation
                active={active}
                username={profile || user.name}
              />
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
            description="Send your link in chats, add it to your social bios or share your personal QR code from your dashboard."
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
            description="Discover how people interact with your page. Track profile views, link clicks, song plays, shares and your Itin score."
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
            label="Public discovery"
            title={
              <>
                Give your name
                <br />
                a home.
              </>
            }
            description="Give Google, ChatGPT, Gemini and other discovery platforms a consistent public address for your work. Each platform decides what it indexes and displays."
            paused={paused}
          >
            {(active) => (
              <DiscoveryAnimation active={active} />
            )}
          </Feature>
        </div>

        <Highlights />

        <section id="claim" className="finalSection">
          <p className="kicker">
            Grow yourself. Grow together.
          </p>

          <h2>
            Your link.
            <br />
            Your world.
          </h2>

          <p className="finalText">
            Give everything you do one place to live.
          </p>

          {profile ? (
            <div className="ownerActions">
              <a href="/create">
                Manage my page
              </a>

              <a href={"/" + profile}>
                View my profile
              </a>
            </div>
          ) : (
            <Claim
              user={user}
              id="bottomUsername"
            />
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
  color:#151515;
  background:#fff;
  font-family:'DM Sans',sans-serif;
  -webkit-font-smoothing:antialiased;
}

.linkitinHome{
  --purple:#8658ae;
  --muted:#696669;
  --heading:'Plus Jakarta Sans',sans-serif;
  --line:#eae8eb;
  position:relative;
  width:100%;
  overflow:clip;
}

.linkitinHome h1,
.linkitinHome h2,
.linkitinHome h3,
.linkitinHome h4,
.linkitinHome p{
  margin:0;
}

.linkitinHome a{
  color:inherit;
  text-decoration:none;
}

.linkitinHome button,
.linkitinHome input{
  color:inherit;
  font:inherit;
}

.linkitinHome button{
  border:0;
  background:none;
  padding:0;
  cursor:pointer;
}

.linkitinHome button:disabled{
  opacity:.6;
  cursor:default;
}

.linkitinHome a,
.linkitinHome button{
  -webkit-tap-highlight-color:transparent;
  touch-action:manipulation;
}

.linkitinHome a:focus-visible,
.linkitinHome button:focus-visible{
  outline:2px solid #9a73bd;
  outline-offset:4px;
}

.linkitinHome small{
  color:#777;
  font-size:13px;
}

.linkitinHome ::selection{
  background:#eadcf8;
  color:#171717;
}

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
  overflow:hidden;
}

.welcomeBackground{
  position:absolute;
  inset:0;
  z-index:-1;
  overflow:hidden;
  background:#fbf7fa;
  pointer-events:none;
}

.welcomeBackground>div{
  position:absolute;
  border-radius:50%;
  transform:translateZ(0);
}

.colourOne{
  width:100%;
  height:88%;
  top:-36%;
  left:-38%;
  background:radial-gradient(
    ellipse,
    #dac5ee 0%,
    #e7d9f3 35%,
    transparent 71%
  );
  animation:lavenderMove 18s ease-in-out infinite alternate;
}

.colourTwo{
  width:110%;
  height:95%;
  top:-41%;
  right:-38%;
  background:radial-gradient(
    ellipse,
    #f5c6ad 0%,
    #f7dacf 39%,
    transparent 72%
  );
  animation:peachMove 21s ease-in-out infinite alternate;
}

.colourThree{
  width:125%;
  height:90%;
  left:-10%;
  top:-15%;
  background:radial-gradient(
    ellipse,
    rgba(244,206,224,.43),
    transparent 69%
  );
  animation:pinkMove 15s ease-in-out infinite alternate;
}

.welcomeBackground:after{
  content:"";
  position:absolute;
  inset:0;
  background:linear-gradient(
    180deg,
    transparent 10%,
    rgba(255,255,255,.23) 37%,
    rgba(255,255,255,.8) 62%,
    #fff 79%
  );
}

@keyframes lavenderMove{
  0%{transform:translate3d(0,0,0) scale(1)}
  50%{transform:translate3d(9%,5%,0) scale(1.08)}
  100%{transform:translate3d(19%,1%,0) scale(1.03)}
}

@keyframes peachMove{
  0%{transform:translate3d(0,0,0)}
  50%{transform:translate3d(-12%,7%,0)}
  100%{transform:translate3d(-20%,4%,0)}
}

@keyframes pinkMove{
  0%{opacity:.5;transform:translateX(-7%)}
  100%{opacity:1;transform:translateX(11%)}
}

.heroMain{
  width:100%;
  max-width:610px;
  display:flex;
  align-items:center;
  flex-direction:column;
  margin-top:clamp(145px,23svh,260px);
}

.hero h1{
  font-family:var(--heading);
  font-size:clamp(72px,12.8vw,145px);
  font-weight:800;
  line-height:1.16;
  letter-spacing:-.095em;
  color:#111;
  padding-right:.09em;
  white-space:nowrap;
}

.hero h1 span{
  display:inline-block;
  animation:wordWave 6.5s ease-in-out infinite;
}

@keyframes wordWave{
  0%,9%,24%,100%{
    transform:translateY(0);
  }
  16%{
    transform:translateY(-.06em);
  }
}

.heroTagline{
  font-size:clamp(17px,2vw,22px);
  line-height:1.65;
  color:#565656;
  letter-spacing:-.032em;
  margin-top:24px!important;
}

.claimArea{
  width:100%;
  max-width:480px;
  margin-top:29px;
}

.claimForm{
  display:flex;
  align-items:stretch;
  gap:9px;
  width:100%;
}

.usernameField{
  min-width:0;
  flex:1;
  display:flex;
  align-items:center;
  height:56px;
  border-radius:16px;
  padding:0 15px;
  background:#fff;
  border:1px solid #dedede;
  transition:border-color .2s,box-shadow .2s;
}

.usernameField:focus-within,
.usernameField.available{
  border-color:#ab86cd;
  box-shadow:0 0 0 3px #9469ba0b;
}

.usernameField.taken{
  border-color:#d88c8c;
}

.prefix{
  white-space:nowrap;
  color:#777;
  font-size:16px;
  letter-spacing:-.035em;
}

.usernameField input{
  width:100%;
  min-width:0;
  flex:1;
  border:0;
  padding:0;
  outline:none;
  background:transparent;
  color:#171717;
  font-weight:600;
  font-size:16px;
  letter-spacing:-.025em;
}

.usernameField input::placeholder{
  color:#aaa;
  font-weight:400;
}

.usernameField>i{
  font-size:13px;
  margin-left:5px;
  color:var(--purple);
}

.usernameField.taken>i{
  color:#bf5353;
}

.claimButton{
  display:flex;
  flex-shrink:0;
  align-items:center;
  justify-content:center;
  min-width:104px;
  gap:8px;
  padding:0 17px!important;
  border-radius:16px;
  background:#161616!important;
  color:white!important;
  font-weight:700!important;
  font-size:16px!important;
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

.claimMessage{
  min-height:23px;
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:7px;
  font-size:13px;
  line-height:1.5;
  color:#707070;
  font-weight:500;
  margin-top:12px;
}

.claimMessage i{
  font-size:12px;
  color:var(--purple);
}

.claimMessage.available{
  color:#8153ad;
  font-weight:600;
}

.claimMessage.taken,
.claimMessage.reserved,
.claimMessage.error{
  color:#aa4545;
}

.retry{
  text-decoration:underline;
}

.loader{
  width:15px;
  height:15px;
  border:2px solid #e7dfef;
  border-top-color:#8858b5;
  border-radius:50%;
  flex-shrink:0;
  animation:loadingSpin .7s linear infinite;
}

.loader.white{
  border-color:#777;
  border-top-color:#fff;
}

@keyframes loadingSpin{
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
  font-size:12px;
  color:#8154a8;
  border:1px solid #e7d9f3;
  border-radius:30px;
  padding:7px 12px;
  overflow-wrap:anywhere;
}

.ownerActions{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:20px;
  margin-top:29px;
  font-size:14px;
}

.ownerActions a:first-child{
  background:#171717;
  color:#fff;
  padding:15px 22px;
  border-radius:15px;
  font-weight:600;
}

.ownerActions a:last-child{
  color:var(--purple);
}

.heroBottom{
  margin-top:auto;
  width:100%;
  padding-top:clamp(55px,9svh,100px);
  padding-bottom:max(30px,env(safe-area-inset-bottom));
  display:flex;
  flex-direction:column;
  align-items:center;
}

.profileCount{
  min-height:85px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
}

.avatarRow{
  display:flex;
  justify-content:center;
  align-items:center;
  padding-left:7px;
  margin-bottom:10px;
}

.avatarRow span{
  display:grid;
  place-items:center;
  width:31px;
  height:31px;
  border-radius:50%;
  border:2px solid white;
  margin-left:-7px;
  font-weight:700;
  font-size:11px;
  animation:avatarMerge .6s ease both;
}

@keyframes avatarMerge{
  from{
    opacity:0;
    transform:translateX(16px) scale(.8);
  }
  to{
    opacity:1;
    transform:translateX(0) scale(1);
  }
}

.countLine{
  display:flex;
  justify-content:center;
  align-items:baseline;
  gap:6px;
}

.countLine strong{
  font-size:19px;
  font-weight:800;
  letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;
}

.countLine span{
  color:#666;
  font-size:13px;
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
  width:fit-content;
  gap:10px;
  background:transparent!important;
  padding:10px 0;
  margin-top:clamp(45px,8svh,85px);
  font-size:14px;
  color:#737373!important;
  font-weight:600;
  user-select:none;
}

.howLink i{
  font-size:11px;
  animation:scrollHint 2.3s ease-in-out infinite;
}

@keyframes scrollHint{
  50%{transform:translateY(4px)}
}

.linkitinHome h2{
  font-family:var(--heading);
  font-size:clamp(37px,5vw,66px);
  line-height:1.15;
  letter-spacing:-.063em;
  font-weight:800;
  text-wrap:balance;
}

.linkitinHome h3{
  font-family:var(--heading);
  font-size:26px;
  font-weight:800;
  line-height:1.3;
  letter-spacing:-.045em;
}

.kicker{
  font-size:15px;
  line-height:1.5;
  font-weight:600;
  color:#8457a9;
  margin-bottom:15px!important;
}

.meet{
  max-width:900px;
  margin:0 auto;
  padding:100px 23px 55px;
  text-align:center;
}

.meetText{
  max-width:670px;
  margin:22px auto 0!important;
  color:#646164;
  line-height:1.8;
  font-size:clamp(16px,1.7vw,19px);
  letter-spacing:-.018em;
}

.meetText+.meetText{
  margin-top:12px!important;
}

.story{
  width:100%;
  max-width:490px;
  height:385px;
  margin:20px auto 0;
  position:relative;
  display:grid;
  place-items:center;
  overflow:hidden;
}

.storyStage{
  width:100%;
  height:100%;
  position:relative;
  display:grid;
  place-items:center;
  isolation:isolate;
}

.storyIntro,
.storyCollection,
.storyJoining,
.storyAddress,
.storySharing{
  grid-area:1/1;
  width:100%;
  min-width:0;
}

.storyIntro{
  max-width:360px;
  justify-self:center;
  text-align:center;
  animation:introStory 2.8s ease both;
}

.storyAvatar{
  display:grid;
  place-items:center;
  width:74px;
  height:74px;
  background:#eee5f8;
  border-radius:50%;
  color:#8859b4;
  font-size:29px;
  font-weight:800;
  margin:0 auto 20px;
}

.storyIntro h3{
  font-size:27px;
  margin-bottom:13px;
}

.storyIntro p{
  color:#666;
  font-size:16px;
  line-height:1.75;
  margin:auto;
  max-width:330px;
}

@keyframes introStory{
  0%{
    opacity:0;
    transform:translateY(18px) scale(.97);
  }
  16%,79%{
    opacity:1;
    transform:none;
  }
  100%{
    opacity:0;
    transform:scale(.8);
  }
}

.storyCollection{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:24px 8px;
  align-items:center;
  justify-items:center;
  padding:0 8px;
  animation:collectionExit 4.7s ease both;
}

.storyPiece{
  width:100%;
  min-width:0;
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:center;
  gap:8px;
  animation:pieceEnter .55s cubic-bezier(.2,.75,.3,1) both;
}

.storyPiece i{
  font-size:26px;
  line-height:1.2;
  display:block;
  position:static;
  width:auto;
  text-align:center;
}

.storyPiece span{
  font-size:13px;
  font-weight:500;
  line-height:1.35;
  color:#555;
  text-align:center;
}

@keyframes pieceEnter{
  from{
    opacity:0;
    transform:translateY(16px) scale(.72);
  }
  to{
    opacity:1;
    transform:translateY(0) scale(1);
  }
}

@keyframes collectionExit{
  0%,92%{opacity:1}
  100%{opacity:.75}
}

.storyJoining{
  display:grid;
  place-items:center;
  position:relative;
  height:100%;
}

.joiningIcon{
  grid-area:1/1;
  font-size:26px;
  animation:joinTogether 1.05s cubic-bezier(.65,.01,.26,1) both;
  animation-delay:var(--delay);
}

@keyframes joinTogether{
  0%{
    opacity:1;
    transform:translate(var(--x),var(--y)) scale(1);
  }
  65%{
    opacity:1;
  }
  100%{
    opacity:0;
    transform:translate(0,0) scale(.12);
  }
}

.joinedIcon{
  grid-area:1/1;
  color:#8657b3;
  font-size:48px;
  animation:joined 1.6s ease both;
}

@keyframes joined{
  0%,48%{
    opacity:0;
    transform:scale(.2) rotate(-20deg);
  }
  76%{
    opacity:1;
    transform:scale(1.12) rotate(0);
  }
  90%{
    opacity:1;
    transform:scale(1);
  }
  100%{
    opacity:0;
    transform:scale(.8);
  }
}

.storyAddress{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  animation:addressArrive 2.2s ease both;
}

.addressLink{
  font-size:clamp(25px,5vw,37px);
  white-space:nowrap;
  letter-spacing:-.055em;
}

.addressLink span{color:#888}
.addressLink strong{color:#161616;font-weight:800}

.addressUnderline{
  height:2px;
  width:160px;
  border-radius:90px;
  background:#c5a9db;
  margin-top:10px;
  transform-origin:left;
  animation:drawUnderline .7s .45s ease both;
}

@keyframes drawUnderline{
  from{transform:scaleX(0)}
  to{transform:scaleX(1)}
}

@keyframes addressArrive{
  0%{opacity:0;transform:scale(.75)}
  22%,80%{opacity:1;transform:scale(1)}
  100%{opacity:0;transform:scale(.9)}
}

.storySharing{
  height:100%;
  display:grid;
  place-items:center;
}

.flyingPlane{
  grid-area:1/1;
  color:#8759b3;
  font-size:37px;
  animation:planeFlight 1.7s ease-in-out both;
}

@keyframes planeFlight{
  0%{
    opacity:0;
    transform:translate(-80px,70px) scale(.6);
  }
  22%{
    opacity:1;
    transform:translate(-42px,31px) scale(1);
  }
  55%{
    opacity:1;
    transform:translate(36px,-23px) rotate(-12deg);
  }
  85%,100%{
    opacity:0;
    transform:translate(135px,-115px) scale(.55);
  }
}

.destinationIcons{
  grid-area:1/1;
  display:flex;
  justify-content:center;
  align-items:center;
  gap:21px;
  font-size:28px;
  animation:destinationEnter 1.7s ease both;
}

@keyframes destinationEnter{
  0%,42%{
    opacity:0;
    transform:translateY(12px);
  }
  73%,90%{
    opacity:1;
    transform:none;
  }
  100%{opacity:0}
}

.storyStatic{
  text-align:center;
}

.storyStatic>div{
  display:flex;
  justify-content:center;
  align-items:center;
  gap:22px;
  font-size:28px;
  color:#8657ae;
  margin-bottom:23px;
}

.storyStatic strong{
  font-size:25px;
  letter-spacing:-.05em;
}

.replay{
  display:inline-flex;
  align-items:center;
  gap:8px;
  padding:10px!important;
  font-size:14px!important;
  font-weight:600!important;
  color:#8155a8!important;
}

.featureList{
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
    opacity:.2;
    transform:translateY(24px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}

.featureText{
  color:#656265;
  font-size:18px;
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

.aiExample small{
  font-size:11px;
  font-weight:700;
  letter-spacing:.14em;
}

.aiPrompt{
  margin-top:10px!important;
  color:#555;
  font-size:19px;
  line-height:1.55;
  animation:sectionEnter .5s ease;
}

.aiTransition{
  display:flex;
  align-items:center;
  gap:10px;
  color:#8958b6;
  margin:25px 0;
  font-size:14px;
  font-weight:600;
}

.aiTransition i{
  font-size:20px;
  animation:aiSpark 2s ease-in-out infinite;
}

@keyframes aiSpark{
  0%,100%{transform:rotate(0) scale(1)}
  50%{transform:rotate(-9deg) scale(1.12)}
}

.aiOutput{
  min-height:155px;
  font-size:21px;
  font-weight:500;
  color:#272527;
  line-height:1.65;
  letter-spacing:-.025em;
}

.typingCursor{
  display:inline-block;
  width:2px;
  height:1em;
  margin-left:3px;
  background:#966ac1;
  vertical-align:middle;
  animation:blink .8s steps(1) infinite;
}

@keyframes blink{
  50%{opacity:0}
}

.badgeExample{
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
  align-items:center;
  justify-content:center;
  gap:11px;
  padding:14px 25px;
  border:1.5px solid;
  border-radius:100px;
  max-width:100%;
  font-size:22px;
  font-weight:700;
  letter-spacing:-.035em;
  animation:badgeSwitch 2.3s ease both;
}

@keyframes badgeSwitch{
  0%{
    opacity:0;
    transform:translateY(12px) scale(.9);
  }
  17%,82%{
    opacity:1;
    transform:translateY(0) scale(1);
  }
  100%{
    opacity:0;
    transform:translateY(-9px) scale(.95);
  }
}

.badgeCount{
  color:#555;
  font-size:17px;
  margin:20px 0 7px!important;
}

.badgeCount strong{
  color:#171717;
  font-size:22px;
  font-weight:800;
  letter-spacing:-.045em;
}

.socialMarquee{
  width:100%;
  display:flex;
  flex-direction:column;
  gap:34px;
  overflow:hidden;
  padding:20px 0;
  mask-image:linear-gradient(
    to right,
    transparent,
    black 12%,
    black 88%,
    transparent
  );
  -webkit-mask-image:linear-gradient(
    to right,
    transparent,
    black 12%,
    black 88%,
    transparent
  );
}

.socialWindow{
  width:100%;
  overflow:hidden;
}

.socialTrack{
  display:flex;
  width:max-content;
  animation:socialScroll 32s linear infinite;
}

.socialWindow:nth-child(2) .socialTrack{
  animation-duration:36s;
  animation-direction:reverse;
}

.socialLogo{
  width:106px;
  flex-shrink:0;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:11px;
}

.socialLogo i{
  font-size:33px;
}

.socialLogo span{
  font-size:12px;
  color:#777;
}

@keyframes socialScroll{
  from{transform:translate3d(0,0,0)}
  to{transform:translate3d(-50%,0,0)}
}

.creatorExample{
  width:100%;
  text-align:center;
}

.promoDisplay{
  min-height:208px;
  animation:sectionEnter .55s ease both;
}

.promoIcon{
  width:82px;
  height:82px;
  border-radius:26px;
  margin:0 auto 24px;
  display:grid;
  place-items:center;
  font-size:35px;
}

.promoDisplay h3{
  font-size:26px;
}

.promoDisplay p{
  font-size:15px;
  color:#777;
  margin-top:10px;
}

.promoControls{
  display:flex;
  flex-wrap:wrap;
  justify-content:center;
  align-items:center;
  gap:9px;
}

.promoControls button{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  border-radius:14px;
  font-size:18px;
  transition:.25s;
}

.promoControls button:active{
  transform:scale(.9);
}

.spotifyExample{
  width:100%;
  text-align:center;
}

.spotifyIcon{
  display:block;
  color:#181818;
  font-size:72px;
  margin-bottom:22px;
}

.spotifyExample small{
  display:block;
  font-size:11px;
  font-weight:700;
  letter-spacing:.13em;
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
  align-items:center;
  gap:8px;
  margin-top:20px;
  font-size:14px;
  font-weight:600;
  color:#555;
}

.spotifyExample a i{
  font-size:11px;
}

.addressExample{
  width:100%;
  text-align:center;
}

.addressExample>span{
  display:block;
  font-size:clamp(28px,4vw,40px);
  font-weight:500;
  color:#999;
  letter-spacing:-.055em;
}

.addressExample strong{
  display:block;
  font-family:var(--heading);
  font-size:clamp(40px,5vw,63px);
  font-weight:800;
  line-height:1.25;
  letter-spacing:-.07em;
  overflow-wrap:anywhere;
  animation:addressName .5s ease both;
}

@keyframes addressName{
  from{
    opacity:0;
    transform:translateY(12px);
  }
  to{
    opacity:1;
    transform:none;
  }
}

.addressExample a{
  display:inline-block;
  margin-top:21px;
  color:#8154a8;
  font-size:14px;
  font-weight:600;
}

.sharingExample{
  width:100%;
  text-align:center;
}

.shareAddress{
  font-size:26px;
  font-weight:700;
  letter-spacing:-.05em;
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
  width:51px;
  height:51px;
  border-radius:16px;
  border:1px solid #e7e7e7;
  display:grid;
  place-items:center;
  font-size:22px;
  transition:transform .23s;
}

.shareIcons button:hover,
.shareIcons a:hover{
  transform:translateY(-4px);
}

.analyticsExample{
  width:100%;
  max-width:390px;
}

.analyticsExample>small{
  font-size:11px;
  letter-spacing:.12em;
  font-weight:700;
}

.analyticsExample h3{
  font-size:46px;
  margin-top:10px;
  letter-spacing:-.065em;
  animation:sectionEnter .4s ease;
}

.analyticsExample p{
  color:#777;
  font-size:15px;
}

.analyticsChart{
  width:100%;
  height:140px;
  display:flex;
  align-items:flex-end;
  gap:8px;
  margin:25px 0 22px;
  border-bottom:1px solid #eee;
}

.analyticsChart span{
  flex:1;
  background:#ddceed;
  border-radius:6px 6px 0 0;
  transform-origin:bottom;
  transition:transform .8s cubic-bezier(.2,.75,.25,1);
}

.analyticsChart span:nth-last-child(-n+3){
  background:#a580c6;
}

.analyticsOptions{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:8px;
}

.analyticsOptions button{
  color:#777;
  font-size:14px;
  padding:7px 0;
  transition:color .2s;
}

.analyticsOptions button[aria-pressed=true]{
  color:#8658ae;
  font-weight:700;
}

.discoveryExample{
  width:100%;
  max-width:390px;
}

.engineName{
  display:flex;
  justify-content:center;
  align-items:center;
  min-height:60px;
  font-size:34px;
  font-weight:800;
  letter-spacing:-.055em;
  animation:sectionEnter .5s ease both;
}

.googleText{
  font-size:43px;
  font-weight:600;
  letter-spacing:-.07em;
}

.searchField{
  display:flex;
  align-items:center;
  gap:13px;
  padding:15px 19px;
  border:1px solid #e3e3e3;
  border-radius:90px;
  margin:18px 0 23px;
  color:#333;
  font-size:16px;
  min-height:52px;
  box-shadow:0 3px 12px rgba(0,0,0,.04);
}

.searchField i{
  color:#999;
  font-size:15px;
}

.searchResult{
  opacity:0;
  min-height:115px;
  transform:translateY(8px);
  transition:opacity .45s,transform .45s;
}

.searchResult.show{
  opacity:1;
  transform:none;
}

.searchResult small{
  color:#555;
  font-size:13px;
}

.searchResult h4{
  font-size:20px;
  color:#2655ac;
  font-weight:500;
  margin:7px 0;
  letter-spacing:-.025em;
}

.searchResult p{
  color:#666;
  font-size:14px;
  line-height:1.6;
}

.exampleNote{
  display:block;
  text-align:center;
  margin-top:17px;
  font-size:11px!important;
  color:#999!important;
}

.highlights{
  width:100%;
  max-width:1100px;
  margin:auto;
  padding:100px 25px 65px;
  text-align:center;
}

.highlightDescription{
  max-width:570px;
  margin:23px auto 0!important;
  font-size:18px;
  line-height:1.75;
  color:#666;
}

.highlightGrid{
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  margin:55px 0 34px;
  gap:28px;
}

.highlightItem{
  text-align:center;
}

.highlightItem.show{
  animation:sectionEnter .65s ease both;
}

.highlightItem>i{
  color:#8658ae;
  font-size:27px;
  margin-bottom:17px;
}

.highlightItem h3{
  font-size:20px;
  letter-spacing:-.04em;
}

.highlightItem p{
  color:#777;
  font-size:14px;
  line-height:1.6;
  margin-top:8px;
}

.highlights>small{
  display:block;
  max-width:480px;
  margin:auto;
  line-height:1.65;
}

.finalSection{
  padding:110px 22px 85px;
  display:flex;
  flex-direction:column;
  align-items:center;
  text-align:center;
}

.finalSection h2{
  font-size:clamp(55px,8vw,100px);
  line-height:1.08;
  letter-spacing:-.07em;
}

.finalText{
  color:#777;
  font-size:18px;
  margin-top:23px!important;
  line-height:1.65;
}

.footer{
  max-width:1080px;
  margin:0 auto;
  padding:0 27px 40px;
}

.footerBrand{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:15px;
  border-top:1px solid #e8e8e8;
  padding:26px 0;
}

.footerLogo{
  font:800 32px/1.2 var(--heading);
  letter-spacing:-.085em;
}

.footerBrand p{
  margin-top:8px;
  color:#777;
  font-size:14px;
}

.backTop{
  display:inline-flex;
  align-items:center;
  gap:7px;
  font-weight:500;
  font-size:13px;
  color:#777!important;
}

.footerColumns{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:20px;
  border-top:1px solid #eee;
  border-bottom:1px solid #eee;
  padding:24px 0;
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
  color:#777;
  font-size:14px;
  transition:color .2s;
}

.footerColumns a:hover{
  color:#171717;
}

.footerCredit{
  padding:25px 0 18px;
  text-align:center;
}

.footerCredit p{
  color:#777;
  font-size:14px;
  line-height:1.6;
}

.footerCredit a{
  color:#222;
  font-weight:700;
}

.footerCredit small{
  display:block;
  font-size:12px;
  margin-top:7px;
  color:#999;
}

.motionButton{
  position:fixed;
  bottom:max(17px,env(safe-area-inset-bottom));
  right:17px;
  border:1px solid #e6e6e6!important;
  border-radius:50%;
  background:rgba(255,255,255,.93)!important;
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  width:38px;
  height:38px;
  display:grid;
  place-items:center;
  font-size:12px!important;
  color:#777!important;
  z-index:20;
  transition:transform .2s;
}

.motionButton:active{
  transform:scale(.9);
}

.linkitinHome.paused *,
.linkitinHome.paused *:before,
.linkitinHome.paused *:after{
  animation:none!important;
  transition:none!important;
}

.linkitinHome.paused .loader{
  animation:loadingSpin .75s linear infinite!important;
}

@media(max-width:950px){
  .feature{
    gap:45px;
    padding:75px 0;
  }

  .featureList{
    padding:0 28px;
  }

  .featureText{
    font-size:17px;
  }

  .promoControls{
    gap:6px;
  }

  .promoControls button{
    width:37px;
    height:37px;
  }
}

@media(max-width:760px){
  .hero{
    padding:0 23px;
  }

  .heroMain{
    margin-top:clamp(140px,23svh,210px);
  }

  .hero h1{
    font-size:clamp(68px,17.5vw,92px);
    letter-spacing:-.09em;
  }

  .heroTagline{
    margin-top:21px!important;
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

  .usernameField{
    height:51px;
    border-radius:15px;
    padding:0 12px;
  }

  .prefix{
    font-size:15px;
  }

  .usernameField input{
    font-size:16px;
  }

  .claimButton{
    min-width:88px;
    border-radius:15px;
    gap:6px;
    padding:0 13px!important;
    font-size:14px!important;
  }

  .claimButton i{
    font-size:17px;
  }

  .claimMessage{
    font-size:12px;
    margin-top:12px;
  }

  .heroBottom{
    padding-top:55px;
    padding-bottom:max(29px,env(safe-area-inset-bottom));
  }

  .avatarRow span{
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
    font-size:13px;
    margin-top:clamp(44px,8svh,80px);
  }

  .linkitinHome h2{
    font-size:clamp(34px,8.8vw,45px);
    line-height:1.16;
    letter-spacing:-.06em;
  }

  .kicker{
    font-size:14px;
    margin-bottom:14px!important;
  }

  .meet{
    padding:78px 21px 36px;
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
    height:345px;
    margin-top:13px;
  }

  .storyCollection{
    gap:22px 5px;
    padding:0;
  }

  .storyPiece i{
    font-size:24px;
  }

  .storyPiece span{
    font-size:11px;
    line-height:1.4;
  }

  .storyIntro h3{
    font-size:25px;
  }

  .storyIntro p{
    font-size:15px;
    max-width:290px;
  }

  .storyAvatar{
    width:66px;
    height:66px;
  }

  .destinationIcons{
    font-size:25px;
    gap:18px;
  }

  .replay{
    font-size:13px!important;
  }

  .featureList{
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
    min-height:200px;
  }

  .aiPrompt{
    font-size:17px;
  }

  .aiTransition{
    margin:23px 0;
  }

  .aiOutput{
    font-size:18px;
    line-height:1.7;
    min-height:150px;
  }

  .badgeStage{
    min-height:82px;
  }

  .animatedBadge{
    font-size:20px;
    padding:13px 22px;
  }

  .badgeCount{
    font-size:16px;
    margin-top:16px!important;
  }

  .socialLogo{
    width:90px;
  }

  .socialLogo i{
    font-size:29px;
  }

  .socialLogo span{
    font-size:11px;
  }

  .socialMarquee{
    gap:30px;
  }

  .promoDisplay{
    min-height:195px;
  }

  .promoDisplay h3{
    font-size:24px;
  }

  .promoControls{
    gap:6px;
  }

  .promoControls button{
    width:39px;
    height:39px;
    font-size:17px;
  }

  .spotifyIcon{
    font-size:65px;
  }

  .spotifyExample h3{
    font-size:35px;
  }

  .addressExample strong{
    font-size:45px;
  }

  .shareAddress{
    font-size:23px;
  }

  .analyticsChart{
    height:120px;
    gap:7px;
  }

  .analyticsExample h3{
    font-size:42px;
  }

  .engineName{
    font-size:31px;
  }

  .googleText{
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

  .finalText{
    font-size:16px;
  }

  .footer{
    padding:0 21px 48px;
  }

  .footerBrand{
    padding:23px 0;
  }

  .footerLogo{
    font-size:29px;
  }

  .footerBrand p{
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

  .heroTagline{
    font-size:15px;
  }

  .usernameField{
    padding:0 9px;
  }

  .prefix{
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

  .claimMessage{
    font-size:11px;
  }

  .storyPiece span{
    font-size:10px;
  }

  .storyPiece i{
    font-size:22px;
  }

  .promoControls button{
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

@media(max-height:680px){
  .heroMain{
    margin-top:15svh;
  }

  .heroBottom{
    padding-top:36px;
    padding-bottom:20px;
  }

  .howLink{
    margin-top:26px;
  }
}

@media(prefers-reduced-motion:reduce){
  html{
    scroll-behavior:auto;
  }
}
`;
