import Head from "next/head";
import { useEffect, useState } from "react";

/* =========================================
   CONFIGURATION
   ========================================= */

const KEY = "mws_v6";
const DRAFT = "linkitin_draft";

const EMPTY = {
  username: "",
  name: "",
  dob: "",
  location: "",
  bio: "",
  aboutme: "",
  avatar: "",
  socialProfiles: {},
  links: [],
  favSong: "",
  favArtist: "",
  favSongUrl: "",
  favSongTrackId: "",
  favSongImage: "",
  interests: {
    role: "",
    hobbies: [],
    sports: [],
    vibes: [],
    music: [],
    passions: [],
    skills: [],
  },
};

const EMPTY_LINK = {
  title: "",
  url: "",
  icon: "fas fa-link",
};

const STEPS = [
  ["Profile", "id-card"],
  ["Identity", "wand-magic-sparkles"],
  ["Socials", "share-nodes"],
  ["Links", "layer-group"],
  ["Publish", "globe"],
];

const SOCIALS = [
  ["instagram", "Instagram", "fab fa-instagram", "#d74979"],
  ["snapchat", "Snapchat", "fab fa-snapchat", "#b58e00"],
  ["whatsapp", "WhatsApp", "fab fa-whatsapp", "#219d5b"],
  ["telegram", "Telegram", "fab fa-telegram", "#298fc6"],
  ["youtube", "YouTube", "fab fa-youtube", "#dc3535"],
  ["email", "Email", "fas fa-envelope", "#d64e46"],
  ["github", "GitHub", "fab fa-github", "#171717"],
  ["linkedin", "LinkedIn", "fab fa-linkedin", "#1769aa"],
  ["twitter", "Twitter / X", "fab fa-x-twitter", "#171717"],
  ["facebook", "Facebook", "fab fa-facebook", "#3577d2"],
  ["discord", "Discord", "fab fa-discord", "#5865f2"],
  ["spotify", "Spotify", "fab fa-spotify", "#199d50"],
  ["tiktok", "TikTok", "fab fa-tiktok", "#171717"],
  ["twitch", "Twitch", "fab fa-twitch", "#8855cc"],
  ["reddit", "Reddit", "fab fa-reddit", "#d95a2c"],
  ["pinterest", "Pinterest", "fab fa-pinterest", "#c62939"],
  ["medium", "Medium", "fab fa-medium", "#171717"],
  ["codepen", "CodePen", "fab fa-codepen", "#171717"],
  ["stackoverflow", "Stack Overflow", "fab fa-stack-overflow", "#d47c30"],
  ["behance", "Behance", "fab fa-behance", "#3067da"],
  ["dribbble", "Dribbble", "fab fa-dribbble", "#d4528b"],
];

const ROLES =
  "Student,Coder,Software Dev,web_dev:Web Developer,app_dev:App Developer,data_sci:Data Scientist,ai_eng:AI Engineer,DevOps,cybersec:Cyber Security,Trader,Investor,Crypto,Banker,Accountant,fin_analyst:Fin. Analyst,Designer,ui_ux:UI/UX Designer,Creator,Artist,Photographer,Filmmaker,Musician,Writer,Blogger,Influencer,Podcaster,Streamer,Entrepreneur,Business,Manager,Consultant,Marketer,Sales,Lawyer,Architect,Engineer,Researcher,Doctor,Nurse,Pharmacist,Psychologist,Teacher,Professor,Lecturer,Scientist,Athlete,Traveler,Foodie,Chef,Farmer,Gamer,Parent,Volunteer,Model,Editor,Animator,Illustrator,Copywriter,Journalist,Actor,Dancer,Comedian,Life Coach,Nutritionist,Real Estate,event_mgr:Event Manager,Pilot,Electrician,Mechanic,Other"
    .split(",")
    .map((item) =>
      item.includes(":")
        ? item.split(":")
        : [item.toLowerCase().replace(/ /g, "_"), item]
    );

const INTERESTS = {
  hobbies:
    "Reading,Gaming,Cooking,Traveling,Photography,Painting,Dancing,Singing,Hiking,Gardening,Journaling,Anime",
  sports:
    "Cricket,Football,Basketball,Volleyball,Badminton,Tennis,Kabaddi,Chess,Swimming,Cycling,Esports,Formula 1",
  music:
    "Pop,Rock,Hip Hop,R&B,Electronic,Jazz,Classical,Indie,K-Pop,Lo-fi,Bollywood,Carnatic",
  vibes:
    "Chill,Creative,Ambitious,Funny,Adventurous,Night owl,Early bird,Tech-savvy,Dreamer,Optimist",
  passions:
    "Family,Nature,Animals,Fitness,Food,Fashion,Technology,Science,Space,Mental Health",
  skills:
    "JavaScript,Python,Java,React,Next.js,Node.js,MongoDB,UI/UX Design,Figma,Video Editing,Public Speaking,Marketing",
};

const TEMPLATES = [
  ["Shop now", "fas fa-bag-shopping"],
  ["Watch my YouTube", "fab fa-youtube"],
  ["Book a paid edit", "fas fa-film"],
  ["Book a concert", "fas fa-microphone-lines"],
  ["My portfolio", "fas fa-briefcase"],
  ["Work with me", "fas fa-handshake"],
  ["Contact me", "fas fa-envelope"],
  ["Custom link", "fas fa-link"],
];

/* =========================================
   STORAGE
   ========================================= */

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    if (value == null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }

    return true;
  } catch {
    return false;
  }
}

function normalize(data = {}) {
  return {
    ...EMPTY,
    ...data,
    socialProfiles: { ...(data.socialProfiles || {}) },
    links: Array.isArray(data.links) ? data.links : [],
    interests: {
      ...EMPTY.interests,
      ...(data.interests || {}),
    },
  };
}

async function post(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    const error = new Error(
      data.error || data.message || "Something went wrong."
    );

    error.status = response.status;

    throw error;
  }

  return data;
}

/* =========================================
   IMAGE OPTIMISATION
   ========================================= */

function shrink(file, size) {
  return new Promise((resolve, reject) => {
    if (!file?.type.startsWith("image/")) {
      reject(new Error("Choose an image file."));
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      reject(new Error("Choose an image smaller than 12 MB."));
      return;
    }

    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");

        const side = Math.min(image.width, image.height);

        canvas.width = size;
        canvas.height = size;

        const context = canvas.getContext("2d");

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, size, size);

        context.drawImage(
          image,
          (image.width - side) / 2,
          (image.height - side) / 2,
          side,
          side,
          0,
          0,
          size,
          size
        );

        resolve(canvas.toDataURL("image/jpeg", 0.84));
      } catch {
        reject(new Error("Couldn’t process the image."));
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn’t read this image."));
    };

    image.src = url;
  });
}

function validAddress(value) {
  const raw = value.trim();

  if (!raw) return "";

  if (
    /^[a-z][a-z0-9+.-]*:/i.test(raw) &&
    !/^https?:\/\//i.test(raw)
  ) return "";

  try {
    const url = new URL(
      /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
    );

    if (!["http:", "https:"].includes(url.protocol)) return "";

    if (!url.hostname || url.username || url.password) return "";

    return url.href;
  } catch {
    return "";
  }
}

function Icon({ name }) {
  return <i aria-hidden="true" className={`fas fa-${name}`} />;
}

/* =========================================
   SPOTIFY ARTWORK
   ========================================= */

function SongArtwork({ src, alt }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="song-fallback">
        <i className="fab fa-spotify" />
      </div>
    );
  }

  return (
    <img
      className="song-artwork"
      src={src}
      alt={alt || "Album artwork"}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

/* =========================================
   SPOTIFY SEARCH
   ========================================= */

function Songs({ form, set }) {
  const [query, setQuery] = useState("");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function artwork(track) {
    const values = [
      track?.image,
      track?.imageUrl,
      track?.cover,
      track?.coverUrl,
      track?.albumImage,
      track?.thumbnail,
      track?.album?.images?.[1]?.url,
      track?.album?.images?.[0]?.url,
      track?.images?.[0]?.url,
    ];

    return (
      values.find(
        (value) =>
          typeof value === "string" &&
          /^https:\/\//i.test(value)
      ) || ""
    );
  }

  useEffect(() => {
    const q = query.trim();

    if (q.length < 2) {
      setList([]);
      setMessage("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setMessage("");
    setList([]);

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/spotify-search?q=${encodeURIComponent(q)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) throw new Error();

        const data = await response.json();

        if (controller.signal.aborted) return;

        const tracks = Array.isArray(data.tracks)
          ? data.tracks
          : [];

        setList(tracks);

        if (!tracks.length) {
          setMessage("No matching songs found.");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          setMessage("Couldn’t search Spotify. Try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function pick(track) {
    set({
      favSong: track?.name || "",
      favArtist:
        track?.artist ||
        track?.artists?.map((artist) => artist.name).join(", ") ||
        "",
      favSongTrackId: track?.id || "",
      favSongUrl:
        track?.url ||
        track?.external_urls?.spotify ||
        "",
      favSongImage: track ? artwork(track) : "",
    });

    setQuery("");
    setList([]);
    setMessage("");
  }

  return (
    <div className="song-picker">
      <div className="spotify-heading">
        <i className="fab fa-spotify" />

        <div>
          <h3>Favourite song</h3>
          <p>Share what you’re listening to.</p>
        </div>
      </div>

      {form.favSongTrackId ? (
        <div className="selected-song">
          <SongArtwork
            src={form.favSongImage}
            alt={form.favSong}
          />

          <div className="track-info">
            <strong>{form.favSong}</strong>

            <small>{form.favArtist}</small>

            <a
              href={`https://open.spotify.com/track/${encodeURIComponent(
                form.favSongTrackId
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Spotify
            </a>
          </div>

          <button
            className="remove-song"
            aria-label="Remove selected song"
            onClick={() => pick(null)}
          >
            <Icon name="xmark" />
          </button>
        </div>
      ) : (
        <>
          <div className="search-field">
            <Icon name="magnifying-glass" />

            <input
              value={query}
              aria-label="Search Spotify"
              placeholder="Search songs or artists"
              autoComplete="off"
              onChange={(e) => setQuery(e.target.value)}
            />

            {loading && (
              <i className="fas fa-circle-notch fa-spin" />
            )}
          </div>

          {message && (
            <p className="hint" role="status">
              {message}
            </p>
          )}

          <div className="song-results">
            {list.map((track) => (
              <button
                key={track.id}
                onClick={() => pick(track)}
              >
                <SongArtwork
                  src={artwork(track)}
                  alt={track.name}
                />

                <div className="track-info">
                  <strong>{track.name}</strong>

                  <small>
                    {track.artist ||
                      track.artists
                        ?.map((artist) => artist.name)
                        .join(", ")}
                  </small>
                </div>

                <Icon name="plus" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* =========================================
   INTERESTS
   ========================================= */

function Picker({ title, options, picked, toggle }) {
  const [custom, setCustom] = useState("");

  function add() {
    const value = custom.trim();

    if (value && !picked.includes(value)) {
      toggle(value);
    }

    setCustom("");
  }

  return (
    <details className="interest-picker">
      <summary>
        <span>{title}</span>

        <small>{picked.length} selected</small>
      </summary>

      <div className="chips">
        {[...new Set([...options, ...picked])].map((item) => (
          <button
            key={item}
            className={`chip ${picked.includes(item) ? "selected" : ""}`}
            aria-pressed={picked.includes(item)}
            onClick={() => toggle(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="inline">
        <input
          value={custom}
          maxLength={40}
          placeholder="Add your own"
          aria-label={`Add your own ${title}`}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />

        <button className="secondary" onClick={add}>
          Add
        </button>
      </div>
    </details>
  );
}

/* =========================================
   SOCIAL EDITOR
   ========================================= */

function SocialEditor({ form, set }) {
  const [search, setSearch] = useState("");

  const [open, setOpen] = useState(() =>
    SOCIALS.filter(([key]) => form.socialProfiles[key])
      .map(([key]) => key)
  );

  const filtered = SOCIALS.filter(([key, title]) =>
    `${key} ${title}`.toLowerCase().includes(search.toLowerCase())
  );

  function update(key, value) {
    const profiles = { ...form.socialProfiles };

    if (value) profiles[key] = value;
    else delete profiles[key];

    set({ socialProfiles: profiles });
  }

  return (
    <>
      <div className="search-field">
        <Icon name="magnifying-glass" />

        <input
          type="search"
          placeholder="Search social platforms"
          value={search}
          aria-label="Search social platforms"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="social-list">
        {filtered.map(([key, label, icon, color]) => {
          const active = open.includes(key);

          return (
            <div className="social-entry" key={key}>
              <button
                className="social-heading"
                aria-expanded={active}
                onClick={() =>
                  setOpen(
                    active
                      ? open.filter((item) => item !== key)
                      : [...open, key]
                  )
                }
              >
                <i className={icon} style={{ color }} />

                <span>{label}</span>

                {form.socialProfiles[key] && (
                  <i className="fas fa-check connected" />
                )}

                <Icon name={active ? "minus" : "plus"} />
              </button>

              {active && (
                <div className="social-fields">
                  <input
                    value={form.socialProfiles[key] || ""}
                    aria-label={label}
                    autoCapitalize="none"
                    autoCorrect="off"
                    type={key === "email" ? "email" : "text"}
                    inputMode={key === "whatsapp" ? "tel" : "text"}
                    placeholder={
                      key === "email"
                        ? "you@example.com"
                        : key === "whatsapp"
                        ? "Number with country code"
                        : "Username"
                    }
                    onChange={(e) => update(key, e.target.value)}
                  />

                  {form.socialProfiles[key] && (
                    <button
                      className="danger-text"
                      onClick={() => update(key, "")}
                    >
                      Remove
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!filtered.length && (
        <p className="hint">No matching platforms.</p>
      )}
    </>
  );
}

/* =========================================
   MAIN CREATE PAGE
   ========================================= */

export default function Create() {
  const [view, setView] = useState("loading");

  const [form, setForm] = useState(EMPTY);
  const [saved, setSaved] = useState(null);
  const [step, setStep] = useState(0);

  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(false);

  const [qr, setQr] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [link, setLink] = useState(EMPTY_LINK);
  const [editIndex, setEditIndex] = useState(null);

  const [draftError, setDraftError] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);

  const [roleSearch, setRoleSearch] = useState("");
  const [showAllRoles, setShowAllRoles] = useState(false);

  const editing = Boolean(saved);

  const set = (patch) => {
    setForm((old) => ({ ...old, ...patch }));
  };

  const role = ROLES.find(
    ([key]) => key === form.interests.role
  )?.[1];

  const address =
    saved?.publishedUrl ||
    `https://linkitin.site/${saved?.username || ""}`;

  const encoded = encodeURIComponent(address);

  const socialCount = Object.values(form.socialProfiles)
    .filter((value) => String(value).trim()).length;

  const complete = [
    form.username,
    form.name.trim(),
    form.avatar,
    form.aboutme.trim() || form.bio.trim(),
    role,
    form.favSong,
    socialCount,
    form.links.length,
  ];

  const done = Math.round(
    complete.filter(Boolean).length / complete.length * 100
  );

  const ready =
    /^[a-z0-9_-]{3,24}$/.test(form.username) &&
    Boolean(form.name.trim());

  /* LOAD PROFILE OR DRAFT */

  useEffect(() => {
    const existing = read(KEY);

    if (
      existing?.username &&
      /^[a-z0-9_-]{3,24}$/i.test(existing.username)
    ) {
      const profile = normalize(existing);

      setSaved(profile);
      setForm(profile);
      setView("home");

      return;
    }

    const params = new URLSearchParams(window.location.search);

    const username = (params.get("username") || "")
      .toLowerCase()
      .trim();

    const draft = read(DRAFT);

    const selected = username || draft?.username || "";

    if (!/^[a-z0-9_-]{3,24}$/.test(selected)) {
      window.location.replace("/#home");
      return;
    }

    setForm(
      normalize({
        ...(draft || {}),
        username: selected,
      })
    );

    setView("form");
  }, []);

  /* AUTO SAVE */

  useEffect(() => {
    if (view !== "form" || editing) return;

    setDraftError(!write(DRAFT, form));
  }, [form, editing, view]);

  /* ANALYTICS */

  useEffect(() => {
    if (view !== "home" || !saved) return;

    const controller = new AbortController();

    setStatsError(false);
    setStats(null);

    fetch(
      `/api/analytics?username=${encodeURIComponent(saved.username)}`,
      {
        cache: "no-store",
        signal: controller.signal,
      }
    )
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) setStats(data);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setStatsError(true);
      });

    return () => controller.abort();
  }, [view, saved]);

  /* NAVIGATION */

  function go(next) {
    if (busy) return;

    if (next > step && step === 0 && !ready) {
      setError("Enter your name before continuing.");
      return;
    }

    if (
      step === 3 &&
      next > step &&
      (link.title.trim() || link.url.trim())
    ) {
      setError("Save or cancel your current link before continuing.");
      return;
    }

    setError("");
    setStep(next);

    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  /* UPLOAD */

  async function upload(file, isLink = false) {
    if (!file || busy) return;

    setBusy("image");
    setError("");

    try {
      const image = await shrink(file, isLink ? 96 : 400);

      if (isLink) {
        setLink((old) => ({ ...old, icon: image }));
      } else {
        set({ avatar: image });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  /* INTERESTS */

  function toggleInterest(key, value) {
    setForm((old) => {
      const items = old.interests[key] || [];

      return {
        ...old,
        interests: {
          ...old.interests,
          [key]: items.includes(value)
            ? items.filter((item) => item !== value)
            : [...items, value],
        },
      };
    });
  }

  /* AI BIO */

  async function writeBio() {
    if (busy || !form.bio.trim()) return;

    setBusy("bio");
    setError("");

    try {
      const result = await post("/api/bio", {
        name: form.name.trim(),
        role,
        about: form.bio.trim(),
      });

      if (!result.bio || typeof result.bio !== "string") {
        throw new Error();
      }

      set({ aboutme: result.bio.slice(0, 300) });
    } catch {
      setError(
        "Couldn’t generate your bio. Try again or write your own."
      );
    } finally {
      setBusy("");
    }
  }

  /* LINKS */

  function addLink() {
    const title = link.title.trim();
    const url = validAddress(link.url);

    if (!title || !url) {
      setError("Enter a label and a valid website address.");
      return;
    }

    const links = [...form.links];

    const item = {
      ...link,
      title,
      url,
      id: link.id || Date.now(),
    };

    if (editIndex !== null) {
      links[editIndex] = item;
    } else {
      links.push(item);
    }

    set({ links });
    setEditIndex(null);
    setLink(EMPTY_LINK);
    setError("");
  }

  function move(index, direction) {
    const links = [...form.links];

    const next = index + direction;

    if (next < 0 || next >= links.length) return;

    [links[index], links[next]] = [links[next], links[index]];

    set({ links });
  }

  function removeLink(index) {
    set({
      links: form.links.filter((_, i) => i !== index),
    });
  }

  /* PUBLISH */

  async function publish() {
    if (!ready || busy) return;

    setBusy("publish");
    setError("");

    const data = {
      ...form,
      name: form.name.trim(),
      aboutme: form.aboutme.trim() || form.bio.trim(),
    };

    try {
      const result = await post("/api/create", {
        ...data,
        _isEditing: editing,
      });

      const fallback =
        `${window.location.origin}/${encodeURIComponent(data.username)}`;

      let publishedUrl = fallback;

      if (result.url) {
        try {
          const candidate = new URL(
            result.url,
            window.location.origin
          );

          if (
            candidate.origin === window.location.origin ||
            candidate.origin === "https://linkitin.site"
          ) {
            publishedUrl = candidate.href;
          }
        } catch {}
      }

      const profile = {
        ...data,
        savedAt: new Date().toISOString(),
        publishedUrl,
      };

      const stored = write(KEY, profile);

      if (stored) write(DRAFT, null);

      setStorageWarning(!stored);
      setSaved(profile);
      setForm(profile);

      setNote(
        editing
          ? "Your changes are live."
          : "Your page is live."
      );

      setView("home");
      setQr(false);

      window.history.replaceState(null, "", "/create");

      window.scrollTo(0, 0);
    } catch (err) {
      if (err.status === 409 && !editing) {
        setError(
          "This username is no longer available. Choose another on the homepage."
        );
      } else {
        setError(err.message || "Couldn’t publish your page.");
      }
    } finally {
      setBusy("");
    }
  }

  /* SHARE */

  function track() {
    if (!saved) return;

    post("/api/track", {
      username: saved.username,
      event: "share",
    }).catch(() => {});
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);

      setNote("Link copied successfully.");

      track();
    } catch {
      setNote(`Copy this address — ${address}`);
    }
  }

  async function share() {
    if (!navigator.share) return copy();

    try {
      await navigator.share({
        title: saved.name,
        url: address,
      });

      track();
    } catch (err) {
      if (err.name !== "AbortError") {
        setNote("Couldn’t share. Try copying your link.");
      }
    }
  }

  /* DELETE */

  async function removePage() {
    if (!confirmDelete || busy) return;

    setBusy("delete");
    setError("");

    try {
      await post("/api/delete", {
        username: saved.username,
      });

      write(KEY, null);
      write(DRAFT, null);

      window.location.replace("/");
    } catch {
      setError("Couldn’t delete your page. Try again.");
    } finally {
      setBusy("");
      setConfirmDelete(false);
    }
  }

  const filteredRoles = ROLES.filter(([, title]) =>
    title.toLowerCase().includes(roleSearch.toLowerCase())
  );

  return (
    <>
      <Head>
        <title>
          {saved ? "Manage your page" : "Create your page"} | Linkitin
        </title>

        <meta name="robots" content="noindex,nofollow" />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="theme-color" content="#f5eef6" />

        <link rel="icon" href="/icon.png" />

        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        />

        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <main className="create-page">
        <div className="background" aria-hidden="true" />

        <div className="shell">
          <header className="create-header">
            <a className="logo" href="/">
              Linkitin
            </a>

            {view === "form" && (
              <span className="save-status">
                <Icon
                  name={
                    draftError
                      ? "triangle-exclamation"
                      : "check"
                  }
                />

                {editing
                  ? "Editing"
                  : draftError
                  ? "Draft not saved"
                  : "Draft saved"}
              </span>
            )}
          </header>

          {view === "loading" && (
            <div className="loading">
              <i className="fas fa-circle-notch fa-spin" />
              Loading your page…
            </div>
          )}

          {/* OWNER DASHBOARD */}

          {view === "home" && saved && (
            <div className="dashboard">
              <div className="dashboard-head">
                {saved.avatar ? (
                  <img
                    className="profile-image"
                    src={saved.avatar}
                    alt="Your profile"
                  />
                ) : (
                  <div className="profile-image initial">
                    {saved.name?.charAt(0).toUpperCase()}
                  </div>
                )}

                <h1>Hi, {saved.name}</h1>

                <a className="published-url" href={address}>
                  {address.replace(/^https?:\/\//, "")}

                  <Icon name="arrow-up-right-from-square" />
                </a>

                {note && (
                  <p className="success" role="status">
                    {note}
                  </p>
                )}

                {storageWarning && (
                  <p className="error" role="alert">
                    Your page was published, but this browser
                    couldn’t save editing access. Keep this page
                    open and make space in browser storage.
                  </p>
                )}

                <div className="dashboard-actions">
                  <button
                    className="primary"
                    onClick={() => {
                      setForm(normalize(saved));
                      setStep(0);
                      setError("");
                      setNote("");
                      setView("form");
                      setConfirmDelete(false);
                      setEditIndex(null);
                      setLink(EMPTY_LINK);
                    }}
                  >
                    <Icon name="pen" />
                    Edit page
                  </button>

                  <button className="secondary" onClick={share}>
                    <Icon name="share-nodes" />
                    Share
                  </button>

                  <button className="secondary" onClick={copy}>
                    <Icon name="copy" />
                    Copy
                  </button>

                  <button
                    className="secondary"
                    onClick={() => setQr((old) => !old)}
                  >
                    <Icon name="qrcode" />
                    QR code
                  </button>
                </div>
              </div>

              {qr && (
                <div className="qr">
                  <h3>Your QR code</h3>

                  <img
                    alt="QR code for your Linkitin page"
                    width="220"
                    height="220"
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=440x440&margin=12&data=${encoded}`}
                  />

                  <p>Scan to open your profile.</p>
                </div>
              )}

              <section className="dashboard-section">
                <h2>Share your page</h2>

                <div className="share-list">
                  {[
                    ["WhatsApp", "fab fa-whatsapp", `https://wa.me/?text=${encoded}`],
                    ["Telegram", "fab fa-telegram", `https://t.me/share/url?url=${encoded}`],
                    ["X", "fab fa-x-twitter", `https://twitter.com/intent/tweet?url=${encoded}`],
                    ["LinkedIn", "fab fa-linkedin", `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`],
                    ["Facebook", "fab fa-facebook", `https://www.facebook.com/sharer/sharer.php?u=${encoded}`],
                    ["Email", "fas fa-envelope", `mailto:?body=${encoded}`],
                  ].map(([label, icon, url]) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={track}
                    >
                      <i className={icon} />
                      {label}
                    </a>
                  ))}
                </div>
              </section>

              <section className="dashboard-section">
                <h2>Your activity</h2>

                {statsError && (
                  <p className="hint">
                    Analytics are temporarily unavailable.
                  </p>
                )}

                <div className="stats">
                  {[
                    ["Profile views", "views", "eye"],
                    ["Link clicks", "linkClicks", "arrow-pointer"],
                    ["Song plays", "spotifyPlays", "music"],
                    ["Shares", "shares", "share-nodes"],
                    ["Itin score", "itinScore", "bolt"],
                  ].map(([label, key, icon]) => (
                    <div key={key}>
                      <Icon name={icon} />

                      <strong>
                        {stats?.[key] != null
                          ? Number(stats[key]).toLocaleString("en-US")
                          : "—"}
                      </strong>

                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="dashboard-section">
                <h2>Page settings</h2>

                <p className="hint">
                  Keep this browser’s data to retain your editing access.
                </p>

                {!confirmDelete ? (
                  <button
                    className="danger-text"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Icon name="trash" />
                    Delete my page
                  </button>
                ) : (
                  <div className="delete-confirm">
                    <p>
                      Permanently delete your profile and its
                      published content?
                    </p>

                    <div className="inline">
                      <button
                        className="secondary"
                        disabled={Boolean(busy)}
                        onClick={() => setConfirmDelete(false)}
                      >
                        Keep my page
                      </button>

                      <button
                        className="delete-button"
                        disabled={Boolean(busy)}
                        onClick={removePage}
                      >
                        {busy === "delete"
                          ? "Deleting…"
                          : "Delete forever"}
                      </button>
                    </div>
                  </div>
                )}

                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
              </section>
            </div>
          )}

          {/* CREATION EXPERIENCE */}

          {view === "form" && (
            <div className="builder">
              <div className="builder-title">
                <h1>
                  {editing
                    ? "Update your Linkitin."
                    : "Build your Linkitin."}
                </h1>

                <p className="builder-description">
                  A personal page that brings everything together.
                </p>

                <div className="chosen-address">
                  <span>linkitin.site/{form.username}</span>

                  {!editing && (
                    <a
                      href={`/?username=${encodeURIComponent(
                        form.username
                      )}`}
                    >
                      Change
                    </a>
                  )}
                </div>
              </div>

              <nav className="steps" aria-label="Creation steps">
                {STEPS.map(([label, icon], i) => (
                  <button
                    key={label}
                    disabled={Boolean(busy)}
                    aria-current={step === i ? "step" : undefined}
                    className={step === i ? "active" : ""}
                    onClick={() => go(i)}
                  >
                    <Icon name={icon} />

                    <span>{label}</span>
                  </button>
                ))}
              </nav>

              <div className="step-progress">
                <span
                  style={{
                    width: `${((step + 1) / STEPS.length) * 100}%`,
                  }}
                />
              </div>

              <section className="step-content" key={step}>
                {/* STEP 1 */}

                {step === 0 && (
                  <>
                    <div className="profile-intro">
                      <h2>Introduce yourself.</h2>

                      <p>Start with a photo and your name.</p>
                    </div>

                    <div className="photo-editor">
                      <label className="photo-button">
                        {form.avatar ? (
                          <img
                            src={form.avatar}
                            alt="Your profile"
                          />
                        ) : (
                          <div className="photo-placeholder">
                            {form.name
                              ? form.name.charAt(0).toUpperCase()
                              : <Icon name="camera" />}
                          </div>
                        )}

                        <span className="camera">
                          <Icon name={form.avatar ? "pen" : "plus"} />
                        </span>

                        <input
                          type="file"
                          accept="image/*"
                          aria-label="Upload profile photo"
                          disabled={Boolean(busy)}
                          onChange={(e) => {
                            upload(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      <div className="photo-text">
                        <strong>
                          {busy === "image"
                            ? "Processing photo…"
                            : form.avatar
                            ? "Change your photo"
                            : "Add a profile photo"}
                        </strong>

                        <p>JPG, PNG or WebP · Up to 12 MB</p>

                        {form.avatar && (
                          <button
                            className="danger-text"
                            onClick={() => set({ avatar: "" })}
                          >
                            Remove photo
                          </button>
                        )}
                      </div>
                    </div>

                    <label className="field">
                      Full name

                      <input
                        value={form.name}
                        maxLength={60}
                        autoComplete="name"
                        placeholder="Your name"
                        onChange={(e) =>
                          set({ name: e.target.value })
                        }
                      />
                    </label>

                    <label className="field">
                      Location

                      <input
                        value={form.location}
                        maxLength={60}
                        placeholder="Sagara, Karnataka"
                        onChange={(e) =>
                          set({ location: e.target.value })
                        }
                      />
                    </label>

                    <label className="field">
                      <span>
                        Birthday <small>Optional</small>
                      </span>

                      <input
                        type="date"
                        value={form.dob}
                        max={new Date().toISOString().slice(0, 10)}
                        onChange={(e) =>
                          set({ dob: e.target.value })
                        }
                      />
                    </label>

                    <Songs form={form} set={set} />
                  </>
                )}

                {/* STEP 2 */}

                {step === 1 && (
                  <>
                    <div className="section-title">
                      <h2>Tell your story.</h2>

                      <p>
                        Choose a badge, write your introduction
                        and share a few things you love.
                      </p>
                    </div>

                    <div className="badge-editor">
                      <div className="subheading">
                        <h3>Choose your badge</h3>

                        <small>{ROLES.length} badges</small>
                      </div>

                      <p className="sub-description">
                        Pick the one that describes you best.
                      </p>

                      {role && (
                        <div className="chosen-badge">
                          <Icon name="certificate" />

                          {role}

                          <button
                            aria-label="Remove badge"
                            onClick={() =>
                              set({
                                interests: {
                                  ...form.interests,
                                  role: "",
                                },
                              })
                            }
                          >
                            <Icon name="xmark" />
                          </button>
                        </div>
                      )}

                      <div className="search-field">
                        <Icon name="magnifying-glass" />

                        <input
                          type="search"
                          value={roleSearch}
                          placeholder="Search badges"
                          aria-label="Search badges"
                          onChange={(e) =>
                            setRoleSearch(e.target.value)
                          }
                        />
                      </div>

                      <div className="chips role-options">
                        {(showAllRoles || roleSearch
                          ? filteredRoles
                          : filteredRoles.slice(0, 12)
                        ).map(([key, title]) => (
                          <button
                            key={key}
                            className={`chip ${
                              form.interests.role === key
                                ? "selected"
                                : ""
                            }`}
                            aria-pressed={form.interests.role === key}
                            onClick={() =>
                              set({
                                interests: {
                                  ...form.interests,
                                  role:
                                    form.interests.role === key
                                      ? ""
                                      : key,
                                },
                              })
                            }
                          >
                            {form.interests.role === key && (
                              <Icon name="check" />
                            )}

                            {title}
                          </button>
                        ))}
                      </div>

                      {!roleSearch && filteredRoles.length > 12 && (
                        <button
                          className="show-badges"
                          onClick={() =>
                            setShowAllRoles((old) => !old)
                          }
                        >
                          {showAllRoles
                            ? "Show fewer badges"
                            : `Explore ${filteredRoles.length - 12} more badges`}

                          <Icon
                            name={
                              showAllRoles
                                ? "chevron-up"
                                : "chevron-down"
                            }
                          />
                        </button>
                      )}

                      {!filteredRoles.length && (
                        <p className="hint">
                          No matching badges. Try another search.
                        </p>
                      )}
                    </div>

                    <div className="divider" />

                    <h3>Your introduction</h3>

                    <p className="sub-description">
                      Write your own bio or let AI help you get started.
                    </p>

                    <label className="field">
                      A little about you

                      <input
                        value={form.bio}
                        maxLength={160}
                        placeholder="I love coding, music and travelling"
                        onChange={(e) =>
                          set({ bio: e.target.value })
                        }
                      />
                    </label>

                    <button
                      className="ai-button"
                      disabled={Boolean(busy) || !form.bio.trim()}
                      onClick={writeBio}
                    >
                      <i
                        className={
                          busy === "bio"
                            ? "fas fa-circle-notch fa-spin"
                            : "fas fa-wand-magic-sparkles"
                        }
                      />

                      {busy === "bio"
                        ? "Writing your introduction…"
                        : "Generate my bio"}
                    </button>

                    <label className="field">
                      Your public bio

                      <textarea
                        rows={5}
                        maxLength={300}
                        value={form.aboutme}
                        placeholder="Tell people something about yourself."
                        onChange={(e) =>
                          set({ aboutme: e.target.value })
                        }
                      />

                      <small className="counter">
                        {form.aboutme.length}/300
                      </small>
                    </label>

                    <div className="divider" />

                    <h3>Things you love</h3>

                    <p className="sub-description">
                      Choose your interests or add your own.
                    </p>

                    {Object.entries(INTERESTS).map(([key, values]) => (
                      <Picker
                        key={key}
                        title={key}
                        options={values.split(",")}
                        picked={form.interests[key] || []}
                        toggle={(value) =>
                          toggleInterest(key, value)
                        }
                      />
                    ))}
                  </>
                )}

                {/* STEP 3 */}

                {step === 2 && (
                  <>
                    <div className="section-title">
                      <h2>Connect your world.</h2>

                      <p>
                        Choose the platforms where people can
                        find you. You’ve added {socialCount}.
                      </p>
                    </div>

                    <SocialEditor form={form} set={set} />
                  </>
                )}

                {/* STEP 4 */}

                {step === 3 && (
                  <>
                    <div className="section-title">
                      <h2>Share what you do.</h2>

                      <p>
                        Promote your shop, portfolio, videos,
                        services or upcoming events.
                      </p>
                    </div>

                    <div className="templates">
                      {TEMPLATES.map(([title, icon]) => (
                        <button
                          key={title}
                          onClick={() =>
                            setLink((old) => ({
                              ...old,
                              title: title === "Custom link" ? "" : title,
                              icon,
                            }))
                          }
                        >
                          <i className={icon} />
                          {title}
                        </button>
                      ))}
                    </div>

                    <label className="field">
                      Link title

                      <input
                        maxLength={60}
                        value={link.title}
                        placeholder="Shop my collection"
                        onChange={(e) =>
                          setLink({ ...link, title: e.target.value })
                        }
                      />
                    </label>

                    <label className="field">
                      Website address

                      <input
                        value={link.url}
                        inputMode="url"
                        autoCapitalize="none"
                        autoCorrect="off"
                        placeholder="https://example.com"
                        onChange={(e) =>
                          setLink({ ...link, url: e.target.value })
                        }
                      />
                    </label>

                    <label className="image-upload">
                      {link.icon?.startsWith("data:image/") ? (
                        <img src={link.icon} alt="" />
                      ) : (
                        <i className={link.icon || "fas fa-link"} />
                      )}

                      Add a custom image

                      <input
                        type="file"
                        accept="image/*"
                        disabled={Boolean(busy)}
                        onChange={(e) => {
                          upload(e.target.files?.[0], true);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    <div className="inline">
                      <button
                        className="primary"
                        disabled={Boolean(busy)}
                        onClick={addLink}
                      >
                        <Icon name={editIndex !== null ? "check" : "plus"} />

                        {editIndex !== null ? "Save link" : "Add link"}
                      </button>

                      {(editIndex !== null ||
                        link.title ||
                        link.url) && (
                        <button
                          className="secondary"
                          onClick={() => {
                            setLink(EMPTY_LINK);
                            setEditIndex(null);
                            setError("");
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    {form.links.length > 0 && (
                      <div className="added-links">
                        <h3>Your links</h3>

                        {form.links.map((item, i) => (
                          <div className="added-link" key={item.id || i}>
                            <div className="link-main">
                              {item.icon?.startsWith("data:image/") ? (
                                <img src={item.icon} alt="" />
                              ) : (
                                <i className={item.icon || "fas fa-link"} />
                              )}

                              <div>
                                <strong>{item.title}</strong>
                                <small>{item.url}</small>
                              </div>
                            </div>

                            <div className="link-controls">
                              <button
                                aria-label="Move up"
                                disabled={!i || editIndex !== null}
                                onClick={() => move(i, -1)}
                              >
                                <Icon name="chevron-up" />
                              </button>

                              <button
                                aria-label="Move down"
                                disabled={
                                  i === form.links.length - 1 ||
                                  editIndex !== null
                                }
                                onClick={() => move(i, 1)}
                              >
                                <Icon name="chevron-down" />
                              </button>

                              <button
                                aria-label="Edit link"
                                disabled={editIndex !== null}
                                onClick={() => {
                                  setEditIndex(i);
                                  setLink({ ...item });
                                }}
                              >
                                <Icon name="pen" />
                              </button>

                              <button
                                aria-label="Remove link"
                                disabled={editIndex !== null}
                                onClick={() => removeLink(i)}
                              >
                                <Icon name="trash" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* STEP 5 */}

                {step === 4 && (
                  <>
                    <div className="section-title">
                      <h2>Ready to meet the world?</h2>

                      <p>Review your details before publishing.</p>
                    </div>

                    <div className="publish-summary">
                      {form.avatar ? (
                        <img
                          className="profile-image"
                          src={form.avatar}
                          alt="Your profile"
                        />
                      ) : (
                        <div className="profile-image initial">
                          {form.name.charAt(0).toUpperCase() || "L"}
                        </div>
                      )}

                      <h3>{form.name || "Your name"}</h3>

                      <p>linkitin.site/{form.username}</p>

                      {role && (
                        <div className="chosen-badge">
                          <Icon name="certificate" />
                          {role}
                        </div>
                      )}

                      <p className="summary-bio">
                        {form.aboutme || form.bio}
                      </p>

                      {form.favSongTrackId && (
                        <div className="summary-song">
                          <SongArtwork
                            src={form.favSongImage}
                            alt={form.favSong}
                          />

                          <div>
                            <strong>{form.favSong}</strong>
                            <small>{form.favArtist}</small>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="completion">
                      <div>
                        <strong>Profile completeness</strong>
                        <span>{done}%</span>
                      </div>

                      <div className="completion-bar">
                        <span style={{ width: `${done}%` }} />
                      </div>

                      <small>
                        Optional details can be added later.
                      </small>
                    </div>

                    <div className="review-list">
                      {[
                        ["Name", form.name || "Missing", 0],
                        ["Location", form.location || "Not added", 0],
                        ["Favourite song", form.favSong || "Not added", 0],
                        ["Badge", role || "Not added", 1],
                        ["Social accounts", socialCount, 2],
                        ["Custom links", form.links.length, 3],
                      ].map(([label, value, target]) => (
                        <button
                          key={label}
                          onClick={() => go(target)}
                        >
                          <span>{label}</span>
                          <strong>{value}</strong>
                          <Icon name="pen" />
                        </button>
                      ))}
                    </div>

                    <p className="access-note">
                      <Icon name="shield-halved" />

                      Your page will be public. Keep your current
                      browser’s data to retain editing access.
                    </p>

                    {!ready && (
                      <p className="error">
                        Add your name and a valid username.
                      </p>
                    )}

                    <button
                      className="primary publish-button"
                      disabled={!ready || Boolean(busy)}
                      onClick={publish}
                    >
                      <i
                        className={
                          busy === "publish"
                            ? "fas fa-circle-notch fa-spin"
                            : "fas fa-globe"
                        }
                      />

                      {busy === "publish"
                        ? "Publishing…"
                        : editing
                        ? "Save changes"
                        : "Publish my page"}
                    </button>

                    {!editing && (
                      <a
                        className="change-username"
                        href={`/?username=${encodeURIComponent(
                          form.username
                        )}`}
                      >
                        Change username
                      </a>
                    )}
                  </>
                )}

                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}

                {draftError && (
                  <p className="error">
                    This browser couldn’t save your draft.
                    Check available storage.
                  </p>
                )}
              </section>

              <div className="step-navigation">
                {step > 0 ? (
                  <button
                    className="secondary"
                    disabled={Boolean(busy)}
                    onClick={() => go(step - 1)}
                  >
                    <Icon name="chevron-left" />
                    Back
                  </button>
                ) : (
                  <span className="step-number">
                    Step 1 of {STEPS.length}
                  </span>
                )}

                {step < STEPS.length - 1 && (
                  <button
                    className="primary"
                    disabled={Boolean(busy)}
                    onClick={() => go(step + 1)}
                  >
                    Continue
                    <Icon name="chevron-right" />
                  </button>
                )}
              </div>

              {editing && (
                <button
                  className="cancel-edit"
                  disabled={Boolean(busy)}
                  onClick={() => {
                    setForm(normalize(saved));
                    setView("home");
                    setError("");
                    setStep(0);
                    setEditIndex(null);
                    setLink(EMPTY_LINK);
                  }}
                >
                  Cancel editing
                </button>
              )}
            </div>
          )}

          <footer className="create-footer">
            <a href="/">Linkitin</a>

            <a
              href="https://samarthags.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              Built by Samartha GS
            </a>
          </footer>
        </div>
      </main>
    </>
  );
}

/* =========================================
   COMPLETE CREATE PAGE CSS
   ========================================= */

const CSS = `
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:#fff;color:#151515;-webkit-font-smoothing:antialiased}
.create-page{position:relative;isolation:isolate;min-height:100vh;min-height:100svh;font:400 16px/1.6 'DM Sans',sans-serif;--heading:'Plus Jakarta Sans',sans-serif;--purple:#8658b5;--line:#ebebeb;--muted:#737373}
.create-page h1,.create-page h2,.create-page h3,.create-page p{margin:0}
.create-page h1,.create-page h2,.create-page h3{font-family:var(--heading);letter-spacing:-.035em;line-height:1.23}
.create-page h1{font-size:clamp(35px,5vw,52px);font-weight:800;letter-spacing:-.048em}
.create-page h2{font-size:clamp(27px,3.6vw,34px);font-weight:800}
.create-page h3{font-size:20px;font-weight:700}
.create-page a{color:inherit;text-decoration:none}
.create-page button,.create-page input,.create-page textarea{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.create-page button{cursor:pointer;background:none;border:0;padding:0}
.create-page button:disabled{opacity:.45;cursor:default}
.create-page small{font-size:13px;color:#888}
.create-page :focus-visible{outline:3px solid #ac8ccb;outline-offset:4px}
.create-page ::selection{background:#eadff7}

.background{position:absolute;z-index:-1;inset:0 0 auto;height:420px;background:radial-gradient(ellipse at 77% 0%,#f7ded2,transparent 57%),radial-gradient(ellipse at 18% 0%,#e7dcf3,transparent 60%);mask-image:linear-gradient(#000,transparent);-webkit-mask-image:linear-gradient(#000,transparent)}
.shell{width:100%;max-width:720px;margin:auto;padding:0 26px}
.create-header{display:flex;align-items:center;justify-content:space-between;gap:15px;padding:30px 0 22px}
.logo{display:inline-block;font-family:var(--heading);font-size:32px;font-weight:800;line-height:1.3;letter-spacing:-.062em;color:#111!important;padding:2px 3px 5px 0;overflow:visible}
.save-status{display:flex;align-items:center;gap:6px;font-size:13px;color:#777}
.save-status i{color:#8d62b7;font-size:12px}

.loading{min-height:55vh;display:flex;justify-content:center;align-items:center;gap:12px;color:#777}
.builder,.dashboard{animation:rise .5s ease both}
.builder-title{text-align:center;margin:32px 0 34px}
.builder-description{color:#737373;font-size:16px;line-height:1.6;margin:12px auto 0!important;max-width:380px;text-wrap:balance}
.chosen-address{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:17px;font-size:15px;color:#666;overflow-wrap:anywhere}
.chosen-address>a{font-size:13px;font-weight:700;color:#8859b6}
.chosen-address span{min-width:0;overflow-wrap:anywhere}

.steps{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
.steps button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;color:#8b8b8b;font-size:13px;font-weight:500;padding:13px 2px;transition:color .25s}
.steps button>i{font-size:20px;height:24px;display:grid;place-items:center;transition:transform .3s,color .3s}
.steps button.active{color:#171717;font-weight:700}
.steps button.active>i{color:#8958b8;transform:scale(1.12)}
.step-progress{height:3px;background:#eee;width:100%;border-radius:10px;overflow:hidden;margin-top:7px}
.step-progress span{display:block;height:100%;background:#ab86ca;border-radius:10px;transition:width .45s cubic-bezier(.2,.75,.3,1)}

.step-content{padding:37px 0 23px;animation:rise .4s ease both}
.section-title{margin-bottom:32px}
.section-title p{color:#737373;margin-top:12px;font-size:16px;line-height:1.6}
.profile-intro{text-align:center;margin-bottom:25px}
.profile-intro p{margin-top:10px;font-size:16px;color:#777}

.field{display:flex;flex-direction:column;gap:10px;font-size:15px;font-weight:600;margin:23px 0;letter-spacing:-.01em}
.field>span{display:flex;align-items:center;justify-content:space-between}
.field>span small{font-weight:400}
.create-page input:not([type=file]),.create-page textarea{display:block;width:100%;min-width:0;padding:14px 16px;border:1px solid #dedede;border-radius:15px;background:#fff;outline:none;font-size:16px;font-weight:400;transition:border-color .25s,box-shadow .25s}
.create-page input:not([type=file]){min-height:53px}
.create-page textarea{resize:vertical;min-height:145px;line-height:1.7}
.create-page input:focus,.create-page textarea:focus{border-color:#b9a2ce;box-shadow:0 0 0 4px #f3eef8}
.create-page input::placeholder,.create-page textarea::placeholder{color:#aaa}
.create-page input[type=date]{appearance:none;-webkit-appearance:none;display:block;width:100%;min-width:0}
.create-page input[type=date]::-webkit-date-and-time-value{text-align:left}
.hint{font-size:13px!important;color:#777;margin-top:8px!important;line-height:1.55}
.error{color:#b73746;font-size:14px;margin-top:15px!important;font-weight:500;overflow-wrap:anywhere}
.success{color:#8054ae;font-size:14px;margin-top:12px!important;overflow-wrap:anywhere}
.counter{text-align:right;font-weight:400}
.divider{height:1px;background:#eee;margin:37px 0}

.photo-editor{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:17px;margin:30px auto 36px;text-align:center}
.photo-button{position:relative;display:block;width:135px;height:135px;cursor:pointer;transition:transform .3s}
.photo-button:hover{transform:scale(1.035)}
.photo-button>img,.photo-placeholder,.profile-image{display:grid;place-items:center;width:135px;height:135px;border-radius:50%;object-fit:cover;background:#f0e9f8;color:#895bb6;font-size:47px;font-weight:800;border:4px solid #fff;box-shadow:0 0 0 1px #e9e3ed,0 7px 20px #24112c08}
.photo-placeholder>i{font-size:32px}
.photo-button input,.image-upload input{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}
.photo-button:focus-within,.image-upload:focus-within{outline:2px solid #a583c6;outline-offset:5px}
.camera{position:absolute;bottom:3px;right:3px;border:3px solid #fff;background:#171717;color:#fff;width:40px;height:40px;display:grid;place-items:center;border-radius:50%;font-size:15px}
.photo-text strong{font-size:17px;font-weight:600}
.photo-text p{font-size:13px;color:#888;margin-top:5px}

.primary,.secondary,.ai-button,.delete-button{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:50px;padding:0 20px!important;border-radius:15px;font-size:15px!important;font-weight:600!important;transition:transform .2s,background .2s}
.primary{background:#171717!important;color:white!important}
.secondary{background:#fff!important;border:1px solid #e1e1e1!important}
.primary:hover,.secondary:hover,.ai-button:hover{transform:translateY(-2px)}
.primary:active,.secondary:active,.ai-button:active{transform:scale(.97)}
.primary i,.secondary i{font-size:13px}
.ai-button{width:100%;min-height:51px;color:#8251b3!important;background:#f3edf9!important;border:1px solid #e5d8f4!important}
.text-button,.danger-text{font-size:13px!important;font-weight:600!important;padding:7px 0!important}
.text-button{color:#8555b9!important}
.danger-text{color:#b33b49!important}
.danger-text i{margin-right:7px}
.inline{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.inline>input{flex:1;min-width:110px!important}

.search-field{position:relative;display:flex;align-items:center;width:100%}
.search-field>i:first-child{position:absolute;left:17px;color:#999;font-size:15px;z-index:1}
.create-page .search-field input{padding-left:44px!important;padding-right:40px!important}
.search-field>.fa-spin{position:absolute;right:16px;color:#8757b8}

.song-picker{border-top:1px solid #ededed;margin-top:34px;padding-top:28px}
.spotify-heading{display:flex;align-items:center;gap:14px;margin-bottom:19px}
.spotify-heading>i{color:#199d50;font-size:32px}
.spotify-heading h3{font-size:19px}
.spotify-heading p{font-size:14px;color:#777;margin-top:4px}
.song-results{margin-top:12px;max-height:420px;overflow-y:auto;scrollbar-width:thin}
.selected-song,.song-results button{display:flex;align-items:center;gap:14px;width:100%;padding:15px 0;border-bottom:1px solid #eee;text-align:left}
.song-artwork{width:58px;height:58px;flex-shrink:0;display:block;object-fit:contain;background:#f7f7f7}
.song-fallback{width:58px;height:58px;flex-shrink:0;display:grid;place-items:center;background:#f4f4f4}
.song-fallback i{color:#199d50;font-size:25px}
.selected-song .song-artwork,.selected-song .song-fallback{width:72px;height:72px}
.track-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;overflow-wrap:anywhere}
.track-info strong{font-size:16px;font-weight:600;line-height:1.4}
.track-info small{font-size:14px;color:#777}
.track-info a{color:#25834c;font-size:13px;font-weight:600}
.remove-song{width:40px;height:40px;display:grid;place-items:center;flex-shrink:0;color:#888!important;border-radius:50%;background:#f6f6f6!important}
.song-results button>i:last-child{color:#888;font-size:13px}

.subheading{display:flex;align-items:center;justify-content:space-between;gap:12px}
.subheading small{flex-shrink:0;color:#8b64b3;font-size:13px;font-weight:600}
.sub-description{font-size:15px;line-height:1.6;color:#777;margin:9px 0 20px!important}
.chosen-badge{display:inline-flex;align-items:center;gap:11px;padding:10px 16px;color:#8351b3;background:#f3edf9;border:1px solid #decced;border-radius:50px;font-size:14px;font-weight:700;margin:0 0 18px;animation:rise .35s ease both}
.chosen-badge button{margin-left:5px}
.chips{display:flex;flex-wrap:wrap;gap:9px;margin:17px 0}
.chip{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 14px!important;border:1px solid #e4e4e4!important;border-radius:40px;font-size:14px!important;font-weight:500!important;background:#fff!important;transition:background .2s,border-color .2s,transform .2s}
.chip:hover{transform:translateY(-2px)}
.chip.selected{background:#f2ebfa!important;border-color:#cbb3e4!important;color:#8051ae!important;font-weight:700!important}
.chip i{font-size:11px}
.role-options{max-height:none;overflow:visible;height:auto;margin:20px 0 16px}
.show-badges{display:flex;align-items:center;justify-content:center;gap:9px;margin:17px auto 0;font-size:14px!important;color:#8454b3!important;font-weight:600!important;padding:10px!important}
.show-badges i{font-size:11px}

.interest-picker{padding:17px 0;border-bottom:1px solid #eee}
.interest-picker summary{display:flex;align-items:center;justify-content:space-between;cursor:pointer;text-transform:capitalize;font-weight:600;list-style:none}
.interest-picker summary::-webkit-details-marker{display:none}
.interest-picker summary small{font-weight:400;text-transform:none}
.interest-picker[open] summary{color:#8757b8}

.social-list{margin-top:15px}
.social-entry{border-bottom:1px solid #ededed}
.social-heading{width:100%;display:flex;align-items:center;gap:15px;text-align:left;padding:20px 3px!important}
.social-heading>i:first-child{width:26px;text-align:center;font-size:25px}
.social-heading>span{flex:1;font-size:16px;font-weight:600}
.social-heading>i:last-child{font-size:13px;color:#888}
.connected{color:#8b5db6;font-size:13px}
.social-fields{padding-bottom:18px;animation:rise .3s both}
.social-fields .danger-text{margin-top:7px}

.templates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin:25px 0}
.templates button{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid #e8e8e8;border-radius:15px;padding:14px!important;min-height:54px;font-size:14px;font-weight:500;transition:background .2s,transform .2s}
.templates button:hover{background:#f7f3fb;transform:translateY(-2px)}
.templates button i{color:#8856b7;font-size:16px;width:20px}
.image-upload{display:flex;align-items:center;gap:12px;position:relative;cursor:pointer;margin:18px 0 23px;font-size:14px;font-weight:600;color:#8054b0}
.image-upload img,.link-main img{width:42px;height:42px;border-radius:12px;object-fit:cover}
.image-upload>i{font-size:19px}
.added-links{margin-top:32px}
.added-link{padding:20px 0;border-bottom:1px solid #eee}
.link-main{display:flex;align-items:center;gap:14px}
.link-main>div{display:flex;flex:1;min-width:0;flex-direction:column;overflow-wrap:anywhere}
.link-main>i{width:35px;text-align:center;color:#8856b7;font-size:20px}
.link-controls{display:flex;justify-content:flex-end;gap:5px;margin-top:8px}
.link-controls button{width:37px;height:37px;color:#777;font-size:13px;border-radius:10px}
.link-controls button:hover{background:#f4f4f4}

.publish-summary{text-align:center;padding:15px 0}
.publish-summary .profile-image{width:105px;height:105px;margin:0 auto 15px}
.publish-summary h3{font-size:27px;overflow-wrap:anywhere}
.publish-summary>p{color:#777;font-size:15px;margin-top:6px;overflow-wrap:anywhere}
.publish-summary .chosen-badge{margin:15px auto}
.summary-bio{max-width:480px;margin-inline:auto!important;line-height:1.7}
.summary-song{display:flex;align-items:center;justify-content:center;gap:13px;margin:22px auto;text-align:left}
.summary-song>div{display:flex;flex-direction:column}
.completion{margin:30px 0}
.completion>div:first-child{display:flex;justify-content:space-between;font-size:14px}
.completion-bar{height:7px;background:#eee;border-radius:10px;margin:12px 0 6px;overflow:hidden}
.completion-bar span{display:block;height:100%;background:#aa84c9;border-radius:10px;transition:width .4s}
.review-list button{width:100%;display:flex;align-items:center;gap:12px;text-align:left;padding:17px 0;border-bottom:1px solid #eee;font-size:14px}
.review-list button>span{flex:1;color:#777}
.review-list strong{max-width:53%;overflow-wrap:anywhere;text-align:right;font-weight:600}
.review-list i{font-size:11px;color:#999}
.access-note{display:flex;align-items:flex-start;gap:10px;font-size:13px;color:#777;margin:24px 0!important}
.access-note i{color:#8856b7;margin-top:4px}
.publish-button{width:100%;min-height:55px}
.change-username,.cancel-edit{display:block;text-align:center;font-size:14px!important;color:#777!important;margin:17px auto!important}

.step-navigation{display:flex;align-items:center;justify-content:space-between;gap:13px;padding:22px 0;border-top:1px solid #eee;margin-top:12px}
.step-number{color:#888;font-size:13px}

.dashboard-head{text-align:center;margin:36px 0 40px}
.dashboard-head .profile-image{width:116px;height:116px;margin:0 auto 23px}
.dashboard-head h1{overflow-wrap:anywhere;line-height:1.25}
.published-url{display:inline-flex;align-items:center;gap:9px;margin-top:12px;color:#8555b8!important;font-size:16px;overflow-wrap:anywhere}
.published-url i{font-size:12px}
.dashboard-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:9px;margin-top:25px}
.dashboard-section{border-top:1px solid #e9e9e9;padding:32px 0}
.dashboard-section h2{font-size:25px;margin-bottom:17px}
.share-list{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
.share-list a{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px;color:#707070;padding:12px 0}
.share-list i{font-size:24px;color:#252525}
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.stats>div{display:flex;flex-direction:column;gap:5px;padding:19px;border:1px solid #e9e9e9;border-radius:18px}
.stats i{color:#8c61b7;font-size:17px}
.stats strong{font-size:27px;font-weight:800;letter-spacing:-.035em}
.stats span{font-size:13px;color:#777}
.qr{text-align:center;padding:20px 0 30px}
.qr img{display:block;margin:15px auto}
.qr p{font-size:14px;color:#777}
.delete-confirm{margin-top:15px}
.delete-confirm p{font-size:15px;margin-bottom:13px}
.delete-button{background:#b33b49!important;color:#fff!important}

.create-footer{display:flex;justify-content:space-between;align-items:center;gap:15px;font-size:13px;color:#888;border-top:1px solid #eee;padding:23px 0 38px;margin-top:18px}

@keyframes rise{
  from{opacity:0;transform:translateY(12px)}
  to{opacity:1;transform:translateY(0)}
}

@media(max-width:600px){
  .shell{padding:0 21px}
  .create-header{padding:23px 0 17px}
  .logo{font-size:29px;letter-spacing:-.055em}
  .save-status{font-size:12px}
  .builder-title{margin:27px 0 30px}
  .create-page h1{font-size:clamp(32px,8.5vw,40px);line-height:1.22;letter-spacing:-.043em}
  .builder-description{font-size:15px;max-width:290px;margin-top:11px!important}
  .chosen-address{margin-top:15px;font-size:14px;gap:9px}
  .chosen-address>a{font-size:12px}
  .create-page h2{font-size:28px;letter-spacing:-.036em;line-height:1.25}
  .create-page h3{font-size:19px;letter-spacing:-.025em;line-height:1.35}
  .steps{gap:3px}
  .steps button{font-size:11px;gap:7px;padding:11px 0}
  .steps button>i{font-size:18px;height:22px}
  .step-progress{margin-top:5px}
  .step-content{padding:32px 0 18px}
  .section-title{margin-bottom:29px}
  .section-title p{font-size:15px;margin-top:11px}
  .profile-intro p{font-size:15px}
  .photo-editor{margin:27px auto 32px;gap:15px}
  .photo-button{width:124px;height:124px}
  .photo-button>img,.photo-placeholder{width:124px;height:124px;font-size:43px}
  .photo-placeholder>i{font-size:30px}
  .camera{width:37px;height:37px;font-size:14px}
  .photo-text strong{font-size:16px}
  .photo-text p{font-size:12px}
  .field{margin:21px 0;gap:9px;font-size:14px}
  .create-page input:not([type=file]),.create-page textarea{font-size:16px;padding:14px;border-radius:14px}
  .create-page input:not([type=file]){min-height:51px}
  .sub-description{font-size:14px;margin:9px 0 18px!important}
  .subheading small{font-size:12px}
  .role-options{gap:8px;margin-top:17px;overflow:visible;max-height:none}
  .chip{font-size:13px!important;padding:8px 13px!important}
  .show-badges{margin-top:12px;font-size:13px!important}
  .divider{margin:32px 0}
  .song-picker{margin-top:30px;padding-top:25px}
  .spotify-heading>i{font-size:29px}
  .song-artwork,.song-fallback{width:54px;height:54px}
  .selected-song .song-artwork,.selected-song .song-fallback{width:66px;height:66px}
  .track-info strong{font-size:15px}
  .track-info small{font-size:13px}
  .templates{gap:9px}
  .templates button{padding:12px!important;font-size:13px;gap:8px}
  .templates button i{width:16px;font-size:14px}
  .primary,.secondary,.ai-button,.delete-button{padding:0 17px!important;font-size:14px!important}
  .dashboard-actions{display:grid;grid-template-columns:1fr 1fr}
  .share-list{grid-template-columns:repeat(3,minmax(0,1fr))}
  .stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .stats strong{font-size:25px}
  .dashboard-head{margin:25px 0 30px}
  .dashboard-section{padding:25px 0}
  .create-footer{font-size:12px;padding-bottom:calc(30px + env(safe-area-inset-bottom))}
}

@media(max-width:360px){
  .shell{padding:0 16px}
  .steps button{font-size:10px}
  .create-page h1{font-size:31px}
  .create-page h2{font-size:26px}
  .logo{font-size:27px}
  .chip{font-size:12px!important;padding:8px 11px!important}
  .templates button{font-size:12px}
  .primary,.secondary{padding:0 14px!important}
}

@media(prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .create-page *{animation:none!important;transition:none!important}
}
`;
