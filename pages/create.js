import Head from "next/head";
import { useEffect, useRef, useState } from "react";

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
    music: [],
    vibes: [],
    passions: [],
    skills: [],
  },
};

const TABS = [
  ["Profile", "id-card"],
  ["Identity", "award"],
  ["Socials", "share-nodes"],
  ["Links", "layer-group"],
  ["Publish", "globe"],
];

const TITLES = [
  ["Introduce yourself.", "Start with the details visitors will see."],
  ["What makes you, you?", "Choose your badge and tell your story."],
  ["Stay connected.", "Add the platforms where people can find you."],
  ["Share your favourites.", "Promote your work, shop, videos and services."],
  ["Ready for the world?", "Review your details before publishing."],
];

const ROLES =
  "Student,Coder,Software Dev,web_dev:Web Developer,app_dev:App Developer,data_sci:Data Scientist,ai_eng:AI Engineer,DevOps,cybersec:Cyber Security,Trader,Investor,Crypto,Banker,Accountant,fin_analyst:Fin. Analyst,Designer,ui_ux:UI/UX Designer,Creator,Artist,Photographer,Filmmaker,Musician,Writer,Blogger,Influencer,Podcaster,Streamer,Entrepreneur,Business,Manager,Consultant,Marketer,Sales,Lawyer,Architect,Engineer,Researcher,Doctor,Nurse,Pharmacist,Psychologist,Teacher,Professor,Lecturer,Scientist,Athlete,Traveler,Foodie,Chef,Farmer,Gamer,Parent,Volunteer,Model,Editor,Animator,Illustrator,Copywriter,Journalist,Actor,Dancer,Comedian,Life Coach,Nutritionist,Real Estate,event_mgr:Event Manager,Pilot,Electrician,Mechanic,Other"
    .split(",")
    .map((v) =>
      v.includes(":")
        ? v.split(":")
        : [v.toLowerCase().replace(/ /g, "_"), v]
    );

const SOCIALS =
  "email:Email,instagram:Instagram,whatsapp:WhatsApp,youtube:YouTube,facebook:Facebook,twitter:X / Twitter,tiktok:TikTok,snapchat:Snapchat,telegram:Telegram,discord:Discord,linkedin:LinkedIn,github:GitHub,twitch:Twitch,spotify:Spotify,reddit:Reddit,pinterest:Pinterest,medium:Medium,codepen:CodePen,stackoverflow:Stack Overflow,behance:Behance,dribbble:Dribbble"
    .split(",")
    .map((s) => s.split(":"));

const INTERESTS = {
  hobbies: "Reading,Gaming,Cooking,Traveling,Photography,Painting,Dancing,Singing,Hiking,Gardening,Journaling,Anime",
  sports: "Cricket,Football,Basketball,Volleyball,Badminton,Tennis,Kabaddi,Chess,Swimming,Cycling,Esports,Formula 1",
  music: "Pop,Rock,Hip Hop,R&B,Electronic,Jazz,Classical,Indie,K-Pop,Lo-fi,Bollywood,Carnatic",
  vibes: "Chill,Creative,Ambitious,Funny,Adventurous,Night owl,Early bird,Tech-savvy,Dreamer,Optimist",
  passions: "Family,Nature,Animals,Fitness,Food,Fashion,Technology,Science,Space,Mental Health",
  skills: "JavaScript,Python,Java,React,Next.js,Node.js,MongoDB,UI/UX Design,Figma,Video Editing,Marketing",
};

const TEMPLATES = [
  ["My portfolio", "fas fa-briefcase"],
  ["Shop now", "fas fa-bag-shopping"],
  ["Watch my YouTube", "fab fa-youtube"],
  ["Book a paid edit", "fas fa-film"],
  ["Book a concert", "fas fa-microphone"],
  ["Work with me", "fas fa-handshake"],
  ["My photography", "fas fa-camera"],
  ["Join my community", "fas fa-users"],
  ["My latest project", "fas fa-code"],
  ["Custom link", "fas fa-link"],
];

const NEW_LINK = {
  title: "",
  url: "",
  icon: "fas fa-link",
};

/* =========================================
   UTILITIES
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
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }

    return true;
  } catch {
    return false;
  }
}

function clean(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 24);
}

function normalise(data) {
  const result = {
    ...EMPTY,
    ...data,
    username: clean(data?.username),
    links: Array.isArray(data?.links) ? data.links : [],
    socialProfiles: { ...data?.socialProfiles },
    interests: {
      ...EMPTY.interests,
      ...data?.interests,
    },
  };

  for (const key of Object.keys(INTERESTS)) {
    if (!Array.isArray(result.interests[key])) {
      result.interests[key] = [];
    }
  }

  return result;
}

async function post(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || data?.success === false) {
    throw new Error(
      data?.error ||
      data?.message ||
      "Request failed (" + response.status + ")."
    );
  }

  if (!data || typeof data !== "object") {
    throw new Error("The server returned an invalid response.");
  }

  return data;
}

function safeUrl(value) {
  const input = value.trim();

  if (!input) throw new Error("Enter a web address.");

  if (
    /^[a-z][a-z0-9+.-]*:/i.test(input) &&
    !/^https?:\/\//i.test(input)
  ) {
    throw new Error("Use an HTTP or HTTPS address.");
  }

  const url = new URL(
    /^https?:\/\//i.test(input)
      ? input
      : "https://" + input
  );

  if (
    !["http:", "https:"].includes(url.protocol) ||
    !url.hostname ||
    url.username ||
    url.password
  ) {
    throw new Error("Enter a valid web address.");
  }

  return url.href;
}

function compressImage(file, size = 480) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Choose an image file."));
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      reject(new Error("Choose an image smaller than 12 MB."));
      return;
    }

    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");

        canvas.width = size;
        canvas.height = size;

        const ctx = canvas.getContext("2d");

        const side = Math.min(
          image.naturalWidth,
          image.naturalHeight
        );

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, size, size);

        ctx.drawImage(
          image,
          (image.naturalWidth - side) / 2,
          (image.naturalHeight - side) / 2,
          side,
          side,
          0,
          0,
          size,
          size
        );

        resolve(canvas.toDataURL("image/jpeg", 0.82));
      } catch {
        reject(new Error("Could not process this image."));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);

      reject(new Error("This image format is unsupported."));
    };

    image.src = objectUrl;
  });
}

/* =========================================
   SPOTIFY
========================================= */

function artwork(track) {
  const value =
    track?.image?.url ||
    track?.image ||
    track?.albumArt ||
    track?.thumbnail ||
    track?.cover ||
    track?.album?.images?.[0]?.url ||
    track?.images?.[0]?.url ||
    "";

  return typeof value === "string" &&
    value.startsWith("https://")
    ? value
    : "";
}

function Cover({ src }) {
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [src]);

  return (
    <span className="cover">
      {src && !broken ? (
        <img
          src={src}
          alt=""
          onError={() => setBroken(true)}
        />
      ) : (
        <i className="fab fa-spotify" />
      )}
    </span>
  );
}

function Spotify({ form, patch }) {
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (query.trim().length < 2) {
      setTracks([]);
      setMessage("");
      return;
    }

    const controller = new AbortController();

    let current = true;

    setMessage("Searching Spotify…");
    setTracks([]);

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/spotify-search?q=" +
          encodeURIComponent(query.trim()),
          { signal: controller.signal }
        );

        if (!response.ok) throw new Error();

        const data = await response.json();

        const items = Array.isArray(data.tracks)
          ? data.tracks
          : data.tracks?.items || [];

        if (current) {
          setTracks(items.slice(0, 8));

          setMessage(
            items.length ? "" : "No songs found."
          );
        }
      } catch {
        if (current) {
          setMessage("Spotify search is unavailable.");
        }
      }
    }, 450);

    return () => {
      current = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  function choose(track) {
    patch({
      favSong: track?.name || "",
      favArtist:
        track?.artist ||
        track?.artists?.map((a) => a.name).join(", ") ||
        "",
      favSongTrackId: track?.id || "",
      favSongUrl:
        track?.url ||
        track?.external_urls?.spotify ||
        "",
      favSongImage: artwork(track),
    });

    setQuery("");
    setTracks([]);
    setMessage("");
  }

  return (
    <div className="subsection">
      <h3>
        <i className="fab fa-spotify" />
        Favourite song
      </h3>

      <p className="hint">
        Choose the song you have on repeat.
      </p>

      {form.favSong ? (
        <div className="song">
          <Cover src={form.favSongImage} />

          <div className="grow">
            <b>{form.favSong}</b>
            <small>{form.favArtist}</small>
          </div>

          <button
            type="button"
            className="textBtn"
            onClick={() => choose(null)}
          >
            Change
          </button>
        </div>
      ) : (
        <>
          <input
            placeholder="Search songs or artists"
            aria-label="Search Spotify"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          {message && (
            <p className="hint" role="status">
              {message}
            </p>
          )}

          <div className="tracks">
            {tracks.map((track, i) => (
              <button
                type="button"
                key={track.id || i}
                className="song"
                onClick={() => choose(track)}
              >
                <Cover src={artwork(track)} />

                <span className="grow">
                  <b>{track.name}</b>

                  <small>
                    {track.artist ||
                      track.artists?.map((a) => a.name).join(", ")}
                  </small>
                </span>

                <i className="fas fa-plus" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* =========================================
   INTEREST PICKER
========================================= */

function Interests({ name, options, selected, toggle }) {
  const [custom, setCustom] = useState("");

  const values = [...new Set([
    ...options.split(","),
    ...selected,
  ])];

  function add() {
    const value = custom.trim();

    if (value && !selected.includes(value)) {
      toggle(value);
    }

    setCustom("");
  }

  return (
    <details className="interest">
      <summary>
        {name.charAt(0).toUpperCase() + name.slice(1)}

        <span>{selected.length} selected</span>
      </summary>

      <div className="chips">
        {values.map((value) => (
          <button
            type="button"
            key={value}
            className={
              "chip " +
              (selected.includes(value) ? "selected" : "")
            }
            onClick={() => toggle(value)}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="inline">
        <input
          placeholder={"Add your own " + name}
          value={custom}
          maxLength={35}
          onChange={(e) => setCustom(e.target.value)}
        />

        <button
          type="button"
          className="secondary"
          onClick={add}
        >
          Add
        </button>
      </div>
    </details>
  );
}

/* =========================================
   CREATE PAGE
========================================= */

export default function Create() {
  const [form, setForm] = useState(EMPTY);
  const [saved, setSaved] = useState(null);

  const [view, setView] = useState("loading");
  const [step, setStep] = useState(0);

  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const [search, setSearch] = useState("");
  const [socialSearch, setSocialSearch] = useState("");

  const [allBadges, setAllBadges] = useState(false);

  const [link, setLink] = useState(NEW_LINK);
  const [stats, setStats] = useState(null);

  const [qr, setQr] = useState(false);
  const [draftStatus, setDraftStatus] = useState("");

  const [confirmDelete, setConfirmDelete] = useState(false);

  const [refreshStats, setRefreshStats] = useState(0);

  const [checkedName, setCheckedName] = useState("");

  const [retryCheck, setRetryCheck] = useState(0);

  const photoInput = useRef(null);

  const editing = Boolean(saved);

  const role =
    ROLES.find(([id]) => id === form.interests.role)?.[1] ||
    form.interests.role ||
    "";

  const url = saved
    ? "https://linkitin.site/" + saved.username
    : "";

  const enc = encodeURIComponent(url);

  function patch(values) {
    setForm((previous) => ({
      ...previous,
      ...values,
    }));
  }

  function patchInterest(values) {
    setForm((previous) => ({
      ...previous,
      interests: {
        ...previous.interests,
        ...values,
      },
    }));
  }

  function toggleInterest(key, value) {
    const list = form.interests[key] || [];

    patchInterest({
      [key]: list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value],
    });
  }

  function go(index) {
    if (busy) return;

    setError("");
    setStep(index);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /* INITIAL LOAD */

  useEffect(() => {
    const profile = read(KEY);

    if (profile?.username) {
      const restored = normalise(profile);

      setSaved(restored);
      setForm(restored);
      setView("home");

      return;
    }

    const query = new URLSearchParams(
      window.location.search
    );

    const username = clean(query.get("username"));

    const draft = read(DRAFT);

    setForm(
      normalise({
        ...draft,
        ...(username ? { username } : {}),
      })
    );

    setView("form");
  }, []);

  /* DRAFT AUTOSAVE */

  useEffect(() => {
    if (view !== "form" || editing) return;

    setDraftStatus("Saving…");

    const timer = setTimeout(() => {
      const success = write(DRAFT, form);

      setDraftStatus(
        success ? "Draft saved" : "Draft couldn't be saved"
      );
    }, 400);

    return () => clearTimeout(timer);
  }, [form, view, editing]);

  /* USERNAME CHECK */

  useEffect(() => {
    const username = form.username;

    if (editing || view !== "form") return;

    if (username.length < 3) {
      setStatus("short");
      setCheckedName("");
      return;
    }

    let active = true;

    const controller = new AbortController();

    setStatus("checking");
    setCheckedName("");

    const timer = setTimeout(async () => {
      const timeout = setTimeout(
        () => controller.abort(),
        8000
      );

      try {
        const response = await fetch(
          "/api/check-username?username=" +
          encodeURIComponent(username),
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
          setStatus(data.available ? "available" : "taken");
          setCheckedName(username);
        }
      } catch {
        if (active) setStatus("error");
      } finally {
        clearTimeout(timeout);
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [form.username, editing, view, retryCheck]);

  /* ANALYTICS */

  useEffect(() => {
    if (view !== "home" || !saved) return;

    const controller = new AbortController();

    fetch(
      "/api/analytics?username=" +
      encodeURIComponent(saved.username),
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
        setStats(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStats({ unavailable: true });
        }
      });

    return () => controller.abort();
  }, [view, saved, refreshStats]);

  /* PHOTO UPLOAD */

  async function upload(file, isLink = false) {
    if (!file || busy) return;

    setBusy("image");
    setError("");

    try {
      const data = await compressImage(
        file,
        isLink ? 100 : 480
      );

      if (isLink) {
        setLink((previous) => ({
          ...previous,
          icon: data,
        }));
      } else {
        patch({ avatar: data });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  /* AI BIO */

  async function generateBio() {
    if (!form.bio.trim() || busy) return;

    setBusy("bio");
    setError("");

    try {
      const data = await post("/api/bio", {
        name: form.name,
        role,
        about: form.bio,
      });

      if (!data.bio || typeof data.bio !== "string") {
        throw new Error("No biography received.");
      }

      patch({
        aboutme: data.bio.slice(0, 300),
      });
    } catch {
      setError(
        "AI couldn't write your bio. Try again or write your own."
      );
    } finally {
      setBusy("");
    }
  }

  /* CUSTOM LINKS */

  function saveLink() {
    setError("");

    if (!link.title.trim() || !link.url.trim()) {
      setError("Add a title and a web address.");
      return;
    }

    try {
      const item = {
        ...link,
        title: link.title.trim(),
        url: safeUrl(link.url),
        id: link.id || Date.now(),
      };

      const updated = link.id
        ? form.links.map((l) =>
            l.id === link.id ? item : l
          )
        : [...form.links, item];

      patch({ links: updated });

      setLink(NEW_LINK);
    } catch {
      setError("Enter a valid website address.");
    }
  }

  function moveLink(index, direction) {
    const links = [...form.links];

    const next = index + direction;

    if (next < 0 || next >= links.length) return;

    [links[index], links[next]] = [
      links[next],
      links[index],
    ];

    patch({ links });
  }

  const validUsername = editing ||
    (
      status === "available" &&
      checkedName === form.username
    );

  const ready =
    validUsername &&
    form.username.length >= 3 &&
    form.name.trim().length > 0;

  const checks = [
    form.username,
    form.name.trim(),
    form.avatar,
    form.aboutme || form.bio,
    role,
    form.favSong,
    Object.values(form.socialProfiles).some(Boolean),
    form.links.length,
  ];

  const completion = Math.round(
    checks.filter(Boolean).length / checks.length * 100
  );

  /* PUBLISH */

  async function publish() {
    if (busy || !ready) return;

    setBusy("publish");
    setError("");

    try {
      const data = {
        ...form,
        name: form.name.trim(),
        aboutme:
          form.aboutme.trim() || form.bio.trim(),
      };

      delete data.savedAt;
      delete data.publishedUrl;

      const result = await post("/api/create", {
        ...data,
        _isEditing: editing,
      });

      const profile = {
        ...data,
        savedAt: new Date().toISOString(),
        publishedUrl:
          result.url ||
          window.location.origin + "/" + data.username,
      };

      const stored = write(KEY, profile);

      if (stored) {
        write(DRAFT, null);
      }

      setSaved(profile);
      setForm(profile);

      setNote(
        !stored
          ? "Published, but this browser couldn't save your editing details."
          : editing
          ? "Your changes are live."
          : "Your Linkitin is live!"
      );

      setStats(null);
      setView("home");

      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.message || "Publishing failed.");
    } finally {
      setBusy("");
    }
  }

  /* SHARING */

  function trackShare() {
    fetch("/api/track", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: saved.username,
        event: "share",
      }),
    }).catch(() => {});
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);

      setNote("Link copied!");

      trackShare();
    } catch {
      setNote("Copy this link manually: " + url);
    }
  }

  async function share() {
    if (!navigator.share) {
      await copy();
      return;
    }

    try {
      await navigator.share({
        title: saved.name,
        url,
      });

      trackShare();
    } catch (e) {
      if (e.name !== "AbortError") await copy();
    }
  }

  /* DELETE */

  async function remove() {
    if (!confirmDelete || busy) return;

    setBusy("delete");
    setError("");

    try {
      const response = await fetch("/api/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: saved.username,
        }),
      });

      if (!response.ok) throw new Error();

      const data = await response.json().catch(() => ({}));

      if (data.success === false) throw new Error();

      write(KEY, null);
      write(DRAFT, null);

      setSaved(null);
      setStats(null);
      setForm(EMPTY);
      setConfirmDelete(false);
      setStep(0);
      setNote("");
      setView("form");
    } catch {
      setError("Unable to delete your page.");
    } finally {
      setBusy("");
    }
  }

  const filteredRoles = ROLES.filter(([, label]) =>
    label.toLowerCase().includes(search.toLowerCase())
  );

  const shownRoles =
    search || allBadges
      ? filteredRoles
      : filteredRoles.slice(0, 12);

  const platforms = SOCIALS.filter(([, label]) =>
    label.toLowerCase().includes(
      socialSearch.toLowerCase()
    )
  );

  return (
    <>
      <Head>
        <title>
          {view === "home"
            ? "My Linkitin"
            : "Create your Linkitin"}
        </title>

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta name="robots" content="noindex,nofollow" />

        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
        />

        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />

        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>

      <main className="editor">
        <div className="editorBg" />

        <div className="wrap">
          <header>
            <a href="/" className="logo">
              Linkitin
            </a>

            {view === "form" && (
              <span className="saved">
                <i className="fas fa-check" />
                {editing ? "Editing page" : draftStatus}
              </span>
            )}
          </header>

          {view === "loading" && (
            <div className="loading">
              Preparing your editor…
            </div>
          )}

          {/* OWNER DASHBOARD */}

          {view === "home" && saved && (
            <section className="dashboard">
              <div className="dashboardHead">
                {saved.avatar && (
                  <img
                    src={saved.avatar}
                    className="ownerPhoto"
                    alt=""
                  />
                )}

                <p className="eyebrow">YOUR LINKITIN</p>

                <h1>Hi, {saved.name}.</h1>

                <a className="profileUrl" href={url}>
                  {url.replace("https://", "")}
                </a>
              </div>

              {note && (
                <p className="notice" role="status">
                  {note}
                </p>
              )}

              <div className="dashboardActions">
                <button className="primary" onClick={share}>
                  <i className="fas fa-share-nodes" />
                  Share
                </button>

                <button className="secondary" onClick={copy}>
                  <i className="far fa-copy" />
                  Copy link
                </button>

                <button
                  className="secondary"
                  onClick={() => setQr(!qr)}
                >
                  <i className="fas fa-qrcode" />
                  QR code
                </button>

                <button
                  className="secondary"
                  onClick={() => {
                    setForm(normalise(saved));
                    setStep(0);
                    setView("form");
                    setError("");
                    setNote("");
                  }}
                >
                  <i className="fas fa-pen" />
                  Edit page
                </button>
              </div>

              {qr && (
                <div className="qr">
                  <img
                    width="190"
                    height="190"
                    alt="Your Linkitin QR code"
                    src={
                      "https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=" +
                      enc
                    }
                  />

                  <p>Scan to open your profile.</p>
                </div>
              )}

              <div className="shareRow">
                {[
                  ["WhatsApp", "https://wa.me/?text=" + enc],
                  ["Telegram", "https://t.me/share/url?url=" + enc],
                  ["X", "https://twitter.com/intent/tweet?url=" + enc],
                  ["LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url=" + enc],
                  ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + enc],
                  ["Email", "mailto:?body=" + enc],
                ].map(([name, href]) => (
                  <a
                    key={name}
                    href={href}
                    className="chip"
                    target="_blank"
                    rel="noreferrer"
                    onClick={trackShare}
                  >
                    {name}
                  </a>
                ))}
              </div>

              <div className="subsection">
                <div className="between">
                  <h2>Activity</h2>

                  <button
                    className="textBtn"
                    onClick={() => {
                      setStats(null);
                      setRefreshStats((n) => n + 1);
                    }}
                  >
                    Refresh
                  </button>
                </div>

                {!stats ? (
                  <p className="hint">Loading analytics…</p>
                ) : stats.unavailable ? (
                  <p className="hint">
                    Analytics are temporarily unavailable.
                  </p>
                ) : (
                  <div className="stats">
                    {[
                      ["Profile views", stats.views],
                      ["Link clicks", stats.linkClicks],
                      ["Song plays", stats.spotifyPlays],
                      ["Shares", stats.shares],
                      ["Itin score", stats.itinScore],
                    ].map(([name, value]) => (
                      <div key={name}>
                        <strong>
                          {Number(value || 0).toLocaleString("en-US")}
                        </strong>

                        <small>{name}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="subsection">
                <h3>Manage your page</h3>

                <p className="hint">
                  Keep this browser's site data to retain
                  your saved editing details.
                </p>

                {!confirmDelete ? (
                  <button
                    className="danger"
                    onClick={() => setConfirmDelete(true)}
                  >
                    Delete my page
                  </button>
                ) : (
                  <>
                    <p className="error">
                      Permanently delete this profile?
                    </p>

                    <div className="inline">
                      <button
                        className="secondary"
                        onClick={() => setConfirmDelete(false)}
                      >
                        Cancel
                      </button>

                      <button
                        className="danger"
                        disabled={Boolean(busy)}
                        onClick={remove}
                      >
                        Confirm deletion
                      </button>
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {/* PROFILE EDITOR */}

          {view === "form" && (
            <>
              <div className="editorTitle">
                <p className="eyebrow">
                  {editing
                    ? "UPDATE YOUR PAGE"
                    : "YOUR PERSONAL SPACE"}
                </p>

                <h1>
                  {editing
                    ? "Edit your Linkitin."
                    : "Build your Linkitin."}
                </h1>

                <p className="address">
                  linkitin.site/
                  <b>{form.username || "yourname"}</b>

                  {!editing && (
                    <button
                      className="textBtn"
                      onClick={() => go(0)}
                    >
                      Change
                    </button>
                  )}
                </p>
              </div>

              <nav className="steps">
                {TABS.map(([title, icon], index) => (
                  <button
                    key={title}
                    className={step === index ? "active" : ""}
                    aria-current={
                      step === index ? "step" : undefined
                    }
                    disabled={Boolean(busy)}
                    onClick={() => go(index)}
                  >
                    <i className={"fas fa-" + icon} />

                    <span>{title}</span>
                  </button>
                ))}
              </nav>

              <div className="progress">
                <div
                  style={{
                    width: (step + 1) * 20 + "%",
                  }}
                />
              </div>

              <section key={step} className="stepBody">
                <h2>{TITLES[step][0]}</h2>

                <p className="description">
                  {TITLES[step][1]}
                </p>

                {/* STEP 1 */}

                {step === 0 && (
                  <>
                    <div className="photoArea">
                      <button
                        className="photo"
                        disabled={Boolean(busy)}
                        aria-label="Choose profile photo"
                        onClick={() => photoInput.current?.click()}
                      >
                        {form.avatar ? (
                          <img src={form.avatar} alt="" />
                        ) : (
                          <i className="far fa-user" />
                        )}

                        <span>
                          <i className="fas fa-camera" />
                        </span>
                      </button>

                      <input
                        ref={photoInput}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          upload(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />

                      <b>
                        {busy === "image"
                          ? "Processing photo…"
                          : form.avatar
                          ? "Change your photo"
                          : "Add your photo"}
                      </b>

                      {form.avatar && (
                        <button
                          className="textBtn"
                          onClick={() => patch({ avatar: "" })}
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <label>
                      Full name

                      <input
                        value={form.name}
                        maxLength={70}
                        placeholder="Your name"
                        autoComplete="name"
                        onChange={(e) =>
                          patch({ name: e.target.value })
                        }
                      />
                    </label>

                    <label>
                      Username

                      <div className="usernameInput">
                        <span>linkitin.site/</span>

                        <input
                          value={form.username}
                          readOnly={editing}
                          maxLength={24}
                          autoComplete="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          placeholder="yourname"
                          onChange={(e) =>
                            patch({
                              username: clean(e.target.value),
                            })
                          }
                        />
                      </div>
                    </label>

                    {!editing && (
                      <p
                        className={
                          "hint " +
                          (status === "taken" ? "bad" : "purple")
                        }
                        role="status"
                      >
                        {status === "available" &&
                          checkedName === form.username &&
                          "Username available!"}

                        {status === "taken" &&
                          "This username is taken."}

                        {status === "checking" &&
                          "Checking availability…" }

                        {status === "short" &&
                          "Use at least 3 characters."}

                        {status === "error" && (
                          <>
                            Couldn't check username.
                            <button
                              className="textBtn"
                              onClick={() =>
                                setRetryCheck((n) => n + 1)
                              }
                            >
                              Retry
                            </button>
                          </>
                        )}
                      </p>
                    )}

                    <label>
                      Location (optional)

                      <input
                        value={form.location}
                        maxLength={90}
                        placeholder="Sagara, Karnataka"
                        onChange={(e) =>
                          patch({ location: e.target.value })
                        }
                      />
                    </label>

                    <label>
                      Birthday (optional)

                      <input
                        type="date"
                        value={form.dob || ""}
                        max={new Date().toISOString().slice(0, 10)}
                        onChange={(e) =>
                          patch({ dob: e.target.value })
                        }
                      />
                    </label>

                    <p className="hint">
                      Only add personal details you're
                      comfortable making public.
                    </p>

                    <Spotify form={form} patch={patch} />
                  </>
                )}

                {/* STEP 2 */}

                {step === 1 && (
                  <>
                    <div className="subsection first">
                      <h3>Claim your badge</h3>

                      {role && (
                        <div className="chosenBadge">
                          <i className="fas fa-award" />
                          {role}
                        </div>
                      )}

                      <input
                        placeholder="Search badges"
                        aria-label="Search badges"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />

                      <div className="chips">
                        {shownRoles.map(([id, name]) => (
                          <button
                            key={id}
                            className={
                              "chip " +
                              (form.interests.role === id
                                ? "selected"
                                : "")
                            }
                            onClick={() =>
                              patchInterest({
                                role:
                                  form.interests.role === id
                                    ? ""
                                    : id,
                              })
                            }
                          >
                            {name}
                          </button>
                        ))}
                      </div>

                      {!search && (
                        <button
                          className="textBtn"
                          onClick={() =>
                            setAllBadges((value) => !value)
                          }
                        >
                          {allBadges
                            ? "Show fewer badges"
                            : "Explore all " + ROLES.length + " badges"}
                        </button>
                      )}
                    </div>

                    <div className="subsection">
                      <h3>Write your introduction</h3>

                      <label>
                        A little about you

                        <input
                          value={form.bio}
                          maxLength={160}
                          placeholder="I love coding, music and travelling"
                          onChange={(e) =>
                            patch({ bio: e.target.value })
                          }
                        />
                      </label>

                      <button
                        className="aiButton"
                        disabled={
                          Boolean(busy) || !form.bio.trim()
                        }
                        onClick={generateBio}
                      >
                        <i className="fas fa-wand-magic-sparkles" />

                        {busy === "bio"
                          ? "Writing your bio…"
                          : "Write my bio with AI"}
                      </button>

                      <label>
                        Public biography

                        <textarea
                          rows={5}
                          maxLength={300}
                          value={form.aboutme}
                          placeholder="Write your introduction here"
                          onChange={(e) =>
                            patch({ aboutme: e.target.value })
                          }
                        />
                      </label>

                      <p className="characterCount">
                        {form.aboutme.length}/300
                      </p>

                      <p className="hint">
                        If left blank, your short introduction
                        will be used as your biography.
                      </p>
                    </div>

                    <div className="subsection">
                      <h3>Things you love</h3>

                      <p className="hint">
                        Choose your interests or add your own.
                      </p>

                      {Object.entries(INTERESTS).map(
                        ([key, values]) => (
                          <Interests
                            key={key}
                            name={key}
                            options={values}
                            selected={form.interests[key]}
                            toggle={(value) =>
                              toggleInterest(key, value)
                            }
                          />
                        )
                      )}
                    </div>
                  </>
                )}

                {/* STEP 3 */}

                {step === 2 && (
                  <>
                    <input
                      value={socialSearch}
                      placeholder="Search platforms"
                      aria-label="Search social platforms"
                      onChange={(e) =>
                        setSocialSearch(e.target.value)
                      }
                    />

                    <p className="hint">
                      {Object.values(form.socialProfiles).filter(Boolean).length}
                      {" "}platforms connected
                    </p>

                    {platforms.map(([key, title]) => (
                      <label key={key}>
                        {title}

                        <input
                          type={key === "email" ? "email" : "text"}
                          value={form.socialProfiles[key] || ""}
                          maxLength={180}
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          placeholder={
                            key === "email"
                              ? "you@example.com"
                              : key === "whatsapp"
                              ? "Phone number with country code"
                              : "Your username"
                          }
                          onChange={(e) =>
                            patch({
                              socialProfiles: {
                                ...form.socialProfiles,
                                [key]: e.target.value,
                              },
                            })
                          }
                        />
                      </label>
                    ))}

                    {!platforms.length && (
                      <p className="hint">No platforms found.</p>
                    )}
                  </>
                )}

                {/* STEP 4 */}

                {step === 3 && (
                  <>
                    <div className="chips">
                      {TEMPLATES.map(([title, icon]) => (
                        <button
                          key={title}
                          className="chip"
                          onClick={() =>
                            setLink({
                              ...link,
                              title:
                                title === "Custom link"
                                  ? ""
                                  : title,
                              icon,
                            })
                          }
                        >
                          <i className={icon} />
                          {title}
                        </button>
                      ))}
                    </div>

                    <label>
                      Link title

                      <input
                        value={link.title}
                        maxLength={60}
                        placeholder="Shop my collection"
                        onChange={(e) =>
                          setLink({
                            ...link,
                            title: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Website address

                      <input
                        inputMode="url"
                        value={link.url}
                        placeholder="https://example.com"
                        autoCapitalize="none"
                        onChange={(e) =>
                          setLink({
                            ...link,
                            url: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Custom thumbnail (optional)

                      <input
                        type="file"
                        accept="image/*"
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
                        onClick={saveLink}
                      >
                        {link.id ? "Save changes" : "Add link"}
                      </button>

                      {link.id && (
                        <button
                          className="secondary"
                          onClick={() => setLink(NEW_LINK)}
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    <div className="subsection">
                      <h3>Your links · {form.links.length}</h3>

                      {form.links.map((item, index) => (
                        <div key={item.id} className="linkItem">
                          <div className="linkTitle">
                            {item.icon?.startsWith("data:image") ? (
                              <img src={item.icon} alt="" />
                            ) : (
                              <i className={item.icon || "fas fa-link"} />
                            )}

                            <div className="grow">
                              <b>{item.title}</b>
                              <small>{item.url}</small>
                            </div>
                          </div>

                          <div className="linkActions">
                            <button
                              disabled={index === 0}
                              onClick={() => moveLink(index, -1)}
                            >
                              Up
                            </button>

                            <button
                              disabled={index === form.links.length - 1}
                              onClick={() => moveLink(index, 1)}
                            >
                              Down
                            </button>

                            <button
                              onClick={() => {
                                setLink(item);
                                window.scrollTo({
                                  top: 0,
                                  behavior: "smooth",
                                });
                              }}
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => {
                                patch({
                                  links: form.links.filter(
                                    (l) => l.id !== item.id
                                  ),
                                });

                                if (link.id === item.id) {
                                  setLink(NEW_LINK);
                                }
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* STEP 5 */}

                {step === 4 && (
                  <>
                    <div className="completion">
                      <strong>{completion}%</strong>

                      <span>Profile completeness</span>
                    </div>

                    <div className="progress">
                      <div style={{ width: completion + "%" }} />
                    </div>

                    <div className="review">
                      {[
                        ["Name", form.name, 0],
                        ["Username", form.username, 0],
                        ["Photo", form.avatar ? "Added" : "", 0],
                        ["Location", form.location, 0],
                        ["Birthday", form.dob, 0],
                        ["Song", form.favSong, 0],
                        ["Badge", role, 1],
                        ["Bio", form.aboutme || form.bio, 1],
                        [
                          "Socials",
                          Object.values(form.socialProfiles)
                            .filter(Boolean).length + " connected",
                          2,
                        ],
                        ["Links", form.links.length + " links", 3],
                      ].map(([name, value, target]) => (
                        <button
                          key={name}
                          onClick={() => go(target)}
                        >
                          <b>{name}</b>

                          <span>{value || "Optional"}</span>

                          <i className="fas fa-chevron-right" />
                        </button>
                      ))}
                    </div>

                    <p className="hint">
                      Your profile will be publicly accessible.
                      Editing details are saved in this browser.
                    </p>

                    {!ready && (
                      <p className="error">
                        Add your full name and confirm an
                        available username before publishing.
                      </p>
                    )}
                  </>
                )}
              </section>

              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}

              <div className="bottomActions">
                {step > 0 && (
                  <button
                    className="secondary"
                    disabled={Boolean(busy)}
                    onClick={() => go(step - 1)}
                  >
                    Back
                  </button>
                )}

                {step < 4 ? (
                  <button
                    className="primary grow"
                    disabled={Boolean(busy)}
                    onClick={() => {
                      if (step === 0 && !ready) {
                        setError(
                          "Enter your name and an available username."
                        );
                        return;
                      }

                      if (
                        step === 3 &&
                        (link.title.trim() || link.url.trim())
                      ) {
                        setError(
                          "Save your unfinished link or clear its fields."
                        );
                        return;
                      }

                      go(step + 1);
                    }}
                  >
                    Continue
                    <i className="fas fa-arrow-right" />
                  </button>
                ) : (
                  <button
                    className="primary grow"
                    disabled={Boolean(busy) || !ready}
                    onClick={publish}
                  >
                    <i className="fas fa-globe" />

                    {busy === "publish"
                      ? "Publishing…"
                      : editing
                      ? "Save changes"
                      : "Publish my Linkitin"}
                  </button>
                )}
              </div>

              {editing && (
                <button
                  className="cancelEdit"
                  disabled={Boolean(busy)}
                  onClick={() => {
                    setForm(normalise(saved));
                    setError("");
                    setView("home");
                  }}
                >
                  Cancel editing
                </button>
              )}
            </>
          )}

          {view === "home" && error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <footer>
            <a href="/">Linkitin</a>
            <span>Built by Samartha GS</span>
          </footer>
        </div>
      </main>
    </>
  );
}

/* =========================================
   EDITOR STYLES
========================================= */

const CSS = `
*{box-sizing:border-box}

body{
  margin:0;
  color:#171717;
  background:#fff;
  font-family:'DM Sans',sans-serif;
  -webkit-font-smoothing:antialiased;
}

.editor{
  --accent:#8758b3;
  --heading:'Plus Jakarta Sans',sans-serif;
  position:relative;
  isolation:isolate;
  min-height:100svh;
}

.editorBg{
  position:absolute;
  inset:0 0 auto;
  height:450px;
  z-index:-1;
  background:
    linear-gradient(to bottom,transparent,#fff 92%),
    radial-gradient(ellipse at 85% 0%,#f9dfd0,transparent 62%),
    radial-gradient(ellipse at 8% 0%,#e9dff5,transparent 65%);
}

.editor :is(h1,h2,h3,p){margin:0}
.editor a{color:inherit;text-decoration:none}

.editor button,.editor input,.editor textarea{
  font:inherit;
  color:inherit;
}

.editor button{
  border:0;
  background:none;
  cursor:pointer;
}

.editor button,.editor a{
  -webkit-tap-highlight-color:transparent;
  touch-action:manipulation;
}

.editor button:disabled{
  opacity:.48;
  cursor:default;
}

.editor button:focus-visible,.editor a:focus-visible{
  outline:2px solid #9466b9;
  outline-offset:4px;
}

.wrap{
  width:100%;
  max-width:720px;
  margin:auto;
  padding:0 25px;
}

.editor header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:30px 0;
  gap:12px;
}

.logo{
  font:800 32px/1.3 var(--heading);
  letter-spacing:-.085em;
  color:#131313!important;
}

.saved{
  display:flex;
  align-items:center;
  gap:7px;
  font-size:13px;
  color:#777;
}

.saved i{color:var(--accent)}

.editorTitle,.dashboardHead{
  text-align:center;
  padding:42px 0 34px;
}

.eyebrow{
  font-size:12px;
  letter-spacing:.15em;
  font-weight:700;
  color:var(--accent);
  margin-bottom:13px!important;
}

.editor h1{
  font:800 clamp(34px,6vw,52px)/1.2 var(--heading);
  letter-spacing:-.065em;
  text-wrap:balance;
}

.address,.profileUrl{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:center;
  margin-top:17px!important;
  font-size:15px;
  color:#777;
  overflow-wrap:anywhere;
}

.address b{font-weight:500;color:#333}

.textBtn{
  color:var(--accent)!important;
  font-size:14px!important;
  font-weight:600!important;
  padding:5px 7px;
}

.steps{
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  align-items:center;
  margin-top:10px;
}

.steps button{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-direction:column;
  gap:9px;
  padding:12px 2px;
  font-size:13px;
  font-weight:500;
  color:#8a8a8a;
  transition:.25s;
}

.steps i{font-size:19px}
.steps button.active{color:#171717;font-weight:700}
.steps button.active i{color:var(--accent)}

.progress{
  height:3px;
  width:100%;
  background:#eeeeee;
  border-radius:30px;
  overflow:hidden;
  margin-top:9px;
}

.progress div{
  height:100%;
  background:#a17ac5;
  border-radius:30px;
  transition:width .45s ease;
}

.stepBody{
  padding-top:34px;
  animation:stepEnter .4s ease both;
}

@keyframes stepEnter{
  from{opacity:.35;transform:translateY(12px)}
  to{opacity:1;transform:none}
}

.editor h2{
  font:800 clamp(27px,4vw,35px)/1.25 var(--heading);
  letter-spacing:-.055em;
}

.editor h3{
  display:flex;
  align-items:center;
  gap:10px;
  font:700 21px/1.35 var(--heading);
  letter-spacing:-.04em;
}

.editor h3 i{font-size:19px}

.description{
  color:#777;
  font-size:16px;
  line-height:1.65;
  margin:10px 0 26px!important;
}

.editor label{
  display:block;
  margin-top:22px;
  font-size:15px;
  font-weight:600;
}

.editor input:not([type=file]),
.editor textarea{
  display:block;
  width:100%;
  min-width:0;
  padding:15px 16px;
  margin-top:9px;
  font-size:16px;
  font-weight:400;
  border:1px solid #dedede;
  border-radius:15px;
  background:white;
  outline:none;
  transition:border-color .2s,box-shadow .2s;
}

.editor input:not([type=file]){
  min-height:53px;
}

.editor textarea{
  resize:vertical;
  line-height:1.6;
  min-height:125px;
}

.editor input::placeholder,
.editor textarea::placeholder{color:#aaa}

.editor input:not([type=file]):focus,
.editor textarea:focus{
  border-color:#aa86c9;
  box-shadow:0 0 0 3px #9469ba10;
}

.editor input[type=file]:not([hidden]){
  display:block;
  width:100%;
  margin-top:12px;
  color:#777;
  font-size:13px;
}

.editor input[type=file]::file-selector-button{
  background:#f5f2f8;
  border:0;
  color:#8155a7;
  padding:12px;
  border-radius:11px;
  margin-right:10px;
}

.usernameInput{
  display:flex;
  align-items:center;
  border:1px solid #dedede;
  border-radius:15px;
  padding:0 15px;
  margin-top:9px;
  background:white;
}

.usernameInput:focus-within{border-color:#aa86c9}

.usernameInput span{
  white-space:nowrap;
  font-size:16px;
  font-weight:400;
  color:#777;
}

.editor .usernameInput input{
  margin:0;
  padding:0;
  flex:1;
  min-width:0;
  border:0;
  box-shadow:none!important;
}

.hint{
  color:#777;
  font-weight:400;
  font-size:14px;
  line-height:1.65;
  margin-top:9px!important;
}

.purple{color:var(--accent)}
.bad{color:#b34d4d}

.photoArea{
  margin:32px 0 30px;
  display:flex;
  align-items:center;
  flex-direction:column;
  gap:12px;
}

.photo{
  width:134px;
  height:134px;
  border-radius:50%;
  background:#eee6f7!important;
  position:relative;
  display:grid;
  place-items:center;
  padding:0;
  color:#9366bb!important;
  font-size:45px!important;
  border:4px solid white!important;
  box-shadow:0 0 0 1px #e6e6e6;
  transition:transform .25s;
}

.photo:active{transform:scale(.96)}

.photo img{
  width:100%;
  height:100%;
  object-fit:cover;
  border-radius:50%;
}

.photo>span{
  position:absolute;
  right:0;
  bottom:1px;
  width:37px;
  height:37px;
  border:3px solid white;
  border-radius:50%;
  display:grid;
  place-items:center;
  color:white;
  background:#171717;
  font-size:14px;
}

.photoArea>b{font-size:15px;font-weight:600}

.subsection{
  border-top:1px solid #ededed;
  margin-top:34px;
  padding-top:29px;
}

.subsection.first{
  margin-top:0;
  border:0;
  padding:0;
}

.subsection h3{margin-bottom:13px}
.subsection>input{margin-top:16px!important}

.song{
  display:flex;
  align-items:center;
  gap:13px;
  text-align:left;
  width:100%;
  padding:13px 0;
  border-bottom:1px solid #eee!important;
}

.cover{
  display:grid;
  place-items:center;
  width:57px;
  height:57px;
  flex-shrink:0;
  overflow:hidden;
  border-radius:12px;
  background:#f4f4f4;
  font-size:24px;
}

.cover img{width:100%;height:100%;object-fit:cover}

.grow{flex:1;min-width:0;overflow-wrap:anywhere}

.song b,.linkTitle b{font-size:15px}

.song small,.linkTitle small{
  display:block;
  margin-top:5px;
  color:#888;
  font-size:13px;
  overflow-wrap:anywhere;
}

.tracks{
  max-height:340px;
  overflow:auto;
}

.chips,.shareRow{
  display:flex;
  flex-wrap:wrap;
  gap:9px;
  margin:17px 0;
}

.chip{
  display:inline-flex;
  align-items:center;
  gap:7px;
  border:1px solid #e1e1e1!important;
  border-radius:60px;
  padding:10px 14px;
  font-size:14px!important;
  line-height:1.3;
  background:white!important;
  transition:.2s;
}

.chip.selected{
  background:#f6f0fc!important;
  color:#8053ad!important;
  border-color:#b693d4!important;
}

.chip:active{transform:scale(.96)}

.chosenBadge{
  display:inline-flex;
  align-items:center;
  gap:9px;
  font-size:16px;
  font-weight:700;
  color:#8657ae;
  border:1px solid #ae88ce;
  border-radius:70px;
  padding:11px 19px;
  margin:5px 0 15px;
  animation:stepEnter .35s ease;
}

.aiButton{
  display:inline-flex;
  align-items:center;
  gap:9px;
  padding:13px 17px;
  border-radius:13px;
  background:#f5effb!important;
  color:#8253ad!important;
  font-size:14px!important;
  font-weight:600!important;
  margin-top:14px;
}

.characterCount{
  text-align:right;
  color:#888;
  font-size:12px;
  margin-top:6px!important;
}

.interest{
  border-bottom:1px solid #eee;
  padding:13px 0;
}

.interest summary{
  display:flex;
  justify-content:space-between;
  align-items:center;
  cursor:pointer;
  font-size:15px;
  font-weight:600;
  padding:6px 0;
}

.interest summary span{
  color:#888;
  font-size:13px;
  font-weight:400;
}

.interest summary::-webkit-details-marker{display:none}

.inline,.bottomActions,.between{
  display:flex;
  align-items:center;
  gap:12px;
  margin-top:17px;
}

.between{justify-content:space-between;margin:0}
.inline input{margin-top:0!important;flex:1;min-width:0}

.primary,.secondary{
  min-height:51px;
  border-radius:15px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  padding:0 20px;
  gap:9px;
  font-size:15px!important;
  font-weight:600!important;
  transition:transform .2s;
}

.primary{background:#171717!important;color:white!important}
.secondary{border:1px solid #e4e4e4!important;background:white!important}
.primary:active,.secondary:active{transform:scale(.97)}

.linkItem{
  border-bottom:1px solid #eee;
  padding:19px 0;
}

.linkTitle{display:flex;align-items:center;gap:13px}
.linkTitle>i{width:30px;text-align:center;font-size:20px}
.linkTitle img{width:42px;height:42px;border-radius:11px;object-fit:cover}

.linkActions{
  display:flex;
  flex-wrap:wrap;
  gap:16px;
  margin-top:13px;
}

.linkActions button{
  padding:4px 0;
  font-size:13px;
  color:#7954a0;
}

.completion{
  display:flex;
  align-items:baseline;
  gap:12px;
  margin:25px 0 12px;
}

.completion strong{
  font:800 35px var(--heading);
  letter-spacing:-.055em;
}

.completion span{font-size:14px;color:#777}

.review{margin:23px 0}

.review button{
  width:100%;
  display:grid;
  grid-template-columns:85px minmax(0,1fr) 15px;
  align-items:center;
  text-align:left;
  gap:10px;
  padding:18px 0;
  border-bottom:1px solid #eee;
  font-size:14px;
}

.review span{color:#777;overflow-wrap:anywhere;line-height:1.6}
.review i{font-size:11px;color:#aaa}

.bottomActions{
  margin-top:34px;
  padding-top:24px;
  border-top:1px solid #eee;
}

.cancelEdit{
  display:block;
  margin:18px auto;
  color:#777!important;
  font-size:14px!important;
}

.error,.notice{
  font-size:14px;
  line-height:1.6;
  margin-top:18px!important;
  overflow-wrap:anywhere;
}

.error,.danger{color:#b34444!important}
.notice{color:#77509c;text-align:center}

.danger{
  padding:13px 0;
  font-size:14px!important;
  font-weight:600!important;
}

.ownerPhoto{
  width:106px;
  height:106px;
  border-radius:50%;
  object-fit:cover;
  margin-bottom:22px;
}

.dashboardActions{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:11px;
  margin-top:23px;
}

.qr{text-align:center;margin:28px 0}
.qr img{max-width:100%;height:auto}
.qr p{font-size:14px;margin-top:10px;color:#888}

.stats{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:12px;
  margin-top:18px;
}

.stats>div{
  background:#f8f7fa;
  border-radius:16px;
  padding:19px 13px;
}

.stats strong{display:block;font-size:25px;letter-spacing:-.045em}
.stats small{display:block;margin-top:6px;color:#777;font-size:12px}

.editor footer{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  border-top:1px solid #eee;
  padding:22px 0 max(35px,env(safe-area-inset-bottom));
  margin-top:50px;
  font-size:12px;
  color:#888;
}

.loading{padding:100px 0;text-align:center;color:#777}

@media(max-width:600px){
  .wrap{padding:0 20px}
  .editor header{padding:24px 0}
  .logo{font-size:28px}
  .saved{font-size:12px}
  .editorTitle{padding:31px 0 25px}
  .editor h1{font-size:35px}
  .address{font-size:14px}
  .steps button{font-size:11px;gap:8px}
  .steps i{font-size:17px}
  .stepBody{padding-top:29px}
  .editor h2{font-size:28px}
  .editor h3{font-size:20px}
  .description{font-size:15px}
  .photo{width:128px;height:128px}
  .photoArea{margin-top:29px}
  .chip{font-size:13px!important;padding:9px 12px}
  .primary,.secondary{padding:0 15px}
  .stats{grid-template-columns:repeat(2,1fr)}
  .dashboardActions{gap:9px}
}

@media(max-width:355px){
  .wrap{padding:0 15px}
  .editor h1{font-size:31px}
  .editor h2{font-size:25px}
  .steps button{font-size:10px}
  .primary,.secondary{padding:0 12px;font-size:14px!important}
}

@media(prefers-reduced-motion:reduce){
  .editor *{animation:none!important;transition:none!important}
}
`;
