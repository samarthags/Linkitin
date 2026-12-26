
import Head from "next/head";
import { useRouter } from "next/router";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";

import { publicUser } from "../lib/publicUser";
import clientPromise from "../lib/mongodb";
import ItinScoreBadge from "../components/ItinScoreBadge";
import QR from "../components/QR";

import {
  PLAT,
  socialUrl,
  roleInfo,
  moods,
  visibleLink,
} from "../lib/design";

/* =========================================================
   LINKITIN — PROFILE EXPERIENCE
   Carbon Magic / Premium Responsive Edition
   ========================================================= */

const BASE = (
  process.env.NEXT_PUBLIC_BASE_URL ||
  "https://linkitin.site"
).replace(/\/$/, "");

const delay = (n) => ({
  "--delay": `${Math.min(n, 10) * 55}ms`,
});

const safeUrl = (value = "") =>
  /^(https?:|mailto:|tel:|sms:)/i.test(value)
    ? value
    : "#";

/* =========================================================
   ANALYTICS
   ========================================================= */

function track(username, event) {
  fetch("/api/track", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username,
      event,
    }),
    keepalive: true,
  }).catch(() => {});
}

/* =========================================================
   HELPERS
   ========================================================= */

function linkIcon(title = "") {
  if (/shop|store|buy/i.test(title))
    return "fas fa-bag-shopping";

  if (/portfolio|work/i.test(title))
    return "fas fa-briefcase";

  if (/video|watch/i.test(title))
    return "fas fa-play";

  if (/contact|book/i.test(title))
    return "fas fa-envelope";

  if (/music|song/i.test(title))
    return "fas fa-music";

  return "fas fa-link";
}

function calcAge(dob) {
  if (!dob) return null;

  const now = new Date();
  const birth = new Date(dob + "T00:00:00");

  if (!Number.isFinite(birth.getTime())) {
    return null;
  }

  let age =
    now.getFullYear() - birth.getFullYear();

  if (
    now.getMonth() < birth.getMonth() ||
    (
      now.getMonth() === birth.getMonth() &&
      now.getDate() < birth.getDate()
    )
  ) {
    age--;
  }

  return age > 0 ? age : null;
}

/* =========================================================
   MINIMAL SVG ICONS
   ========================================================= */

function Icon({ type }) {
  const paths = {
    share: (
      <>
        <path d="M12 15V3m-5 5 5-5 5 5" />
        <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
      </>
    ),

    close: (
      <path d="m6 6 12 12M18 6 6 18" />
    ),

    copy: (
      <>
        <rect
          x="8"
          y="8"
          width="12"
          height="13"
          rx="3"
        />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </>
    ),

    check: (
      <path d="m5 12 4 4L19 6" />
    ),

    download: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5" />
        <path d="M5 16v4h14v-4" />
      </>
    ),
  };

  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[type]}
    </svg>
  );
}

/* =========================================================
   PROFILE RESOURCE LOADING
   ========================================================= */

function useReady(avatar) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timeout;
    let minimum;
    let loadHandler;

    const img = new Image();

    const portrait = new Promise((resolve) => {
      if (!avatar) {
        resolve();
        return;
      }

      img.onload = resolve;
      img.onerror = resolve;
      img.src = avatar;

      if (img.complete) resolve();
    });

    const fonts =
      document.fonts?.ready ||
      Promise.resolve();

    const page = new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        loadHandler = resolve;

        window.addEventListener(
          "load",
          loadHandler,
          { once: true }
        );
      }
    });

    Promise.all([
      new Promise((resolve) => {
        minimum = setTimeout(resolve, 450);
      }),

      Promise.race([
        Promise.allSettled([
          portrait,
          fonts,
          page,
        ]),

        new Promise((resolve) => {
          timeout = setTimeout(resolve, 2800);
        }),
      ]),
    ]).then(() => {
      clearTimeout(timeout);

      if (!cancelled) {
        setReady(true);
      }
    });

    return () => {
      cancelled = true;

      clearTimeout(timeout);
      clearTimeout(minimum);

      img.onload = null;
      img.onerror = null;

      if (loadHandler) {
        window.removeEventListener(
          "load",
          loadHandler
        );
      }
    };
  }, [avatar]);

  return ready;
}

/* =========================================================
   THREE DOT LOADER
   ========================================================= */

function Loader({ ready }) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!ready) return;

    const id = setTimeout(() => {
      setGone(true);
    }, 500);

    return () => clearTimeout(id);
  }, [ready]);

  if (gone) return null;

  return (
    <div
      className={
        "lt-loader" + (ready ? " done" : "")
      }
      role="status"
      aria-label="Loading profile"
      aria-hidden={ready}
    >
      <div className="lt-loader-center">
        <strong>
          linkitin<span>.</span>
        </strong>

        <div
          className="lt-dots"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>
      </div>

      <small>
        Dev by <b>Samarth</b>
      </small>
    </div>
  );
}

/* =========================================================
   MAGIC — PROCEDURAL CARBON SCULPTURE

   Lightweight 3D-style rendering using Canvas.
   No Three.js or additional animation packages.
   ========================================================= */

function Carbon({ opening }) {
  const canvasRef = useRef(null);
  const openedAt = useRef(null);

  useEffect(() => {
    openedAt.current = opening
      ? performance.now()
      : null;
  }, [opening]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!ctx) return;

    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf;
    let last = 0;
    let time = 0;
    let dirty = true;
    let visible = true;

    function resize() {
      const rect =
        canvas.getBoundingClientRect();

      width = rect.width;
      height = rect.height;

      dpr = Math.min(
        window.devicePixelRatio || 1,
        1.5
      );

      canvas.width = Math.max(
        1,
        Math.round(width * dpr)
      );

      canvas.height = Math.max(
        1,
        Math.round(height * dpr)
      );

      dirty = true;
    }

    resize();

    const ro =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(resize)
        : null;

    ro?.observe(canvas);

    window.addEventListener("resize", resize);

    const io =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
              dirty = true;
            },
            {
              rootMargin: "60px",
            }
          )
        : null;

    io?.observe(canvas);

    const motionChange = () => {
      dirty = true;
    };

    media.addEventListener?.(
      "change",
      motionChange
    );

    function draw(now) {
      const reduced = media.matches;

      const t = reduced
        ? 0
        : time * 0.00045;

      const p =
        openedAt.current === null || reduced
          ? 0
          : Math.min(
              1,
              Math.max(
                0,
                (now - openedAt.current) / 780
              )
            );

      const expand =
        1 - Math.pow(1 - p, 3);

      const cx =
        width * (0.8 - 0.3 * expand);

      const cy = height * 0.49;

      const scale =
        height * (0.68 + 0.72 * expand);

      const angle =
        t * 0.8 + expand * 2.7;

      const tilt =
        0.42 * Math.sin(t);

      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
      );

      const glow = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        height * 1.6
      );

      glow.addColorStop(0, "#303035");
      glow.addColorStop(0.55, "#121214");
      glow.addColorStop(1, "#080808");

      ctx.fillStyle = glow;

      ctx.fillRect(
        0,
        0,
        width,
        height
      );

      const cols = width < 390 ? 26 : 34;
      const rows = width < 390 ? 12 : 15;

      const points = [];
      const faces = [];

      for (let i = 0; i <= cols; i++) {
        points[i] = [];

        for (let j = 0; j <= rows; j++) {
          const u =
            (i / cols) * Math.PI * 2;

          const v =
            (j / rows) * Math.PI * 2;

          const r =
            1 +
            0.23 * Math.cos(5 * u + 2 * t) +
            0.13 * Math.sin(3 * v + t);

          const q =
            r * (0.58 + 0.42 * Math.cos(v));

          let x = Math.cos(u) * q;

          let y =
            0.92 * Math.sin(v) +
            0.16 * Math.sin(3 * u + t);

          let z = Math.sin(u) * q;

          [x, z] = [
            x * Math.cos(angle) -
              z * Math.sin(angle),

            x * Math.sin(angle) +
              z * Math.cos(angle),
          ];

          [y, z] = [
            y * Math.cos(tilt) -
              z * Math.sin(tilt),

            y * Math.sin(tilt) +
              z * Math.cos(tilt),
          ];

          points[i][j] = {
            x,
            y,
            z,
          };
        }
      }

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const a = points[i][j];
          const b = points[i + 1][j];
          const c = points[i + 1][j + 1];
          const d = points[i][j + 1];

          const ux = b.x - a.x;
          const uy = b.y - a.y;
          const uz = b.z - a.z;

          const vx = c.x - a.x;
          const vy = c.y - a.y;
          const vz = c.z - a.z;

          const nx = uy * vz - uz * vy;
          const ny = uz * vx - ux * vz;
          const nz = ux * vy - uy * vx;

          const light = Math.min(
            1,
            Math.abs(
              (
                0.45 * nx -
                0.65 * ny +
                0.5 * nz
              ) /
                (Math.hypot(nx, ny, nz) || 1)
            )
          );

          faces.push({
            vertices: [a, b, c, d],

            light,

            depth:
              (a.z + b.z + c.z + d.z) / 4,
          });
        }
      }

      faces.sort(
        (a, b) => a.depth - b.depth
      );

      for (const face of faces) {
        ctx.beginPath();

        face.vertices.forEach((q, i) => {
          const perspective =
            3.5 / (3.5 - q.z);

          const x =
            cx + q.x * scale * perspective;

          const y =
            cy + q.y * scale * perspective;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });

        ctx.closePath();

        const s = Math.round(
          13 +
          Math.pow(face.light, 2.5) * 120
        );

        ctx.fillStyle =
          `rgb(${s},${s},${s + 3})`;

        ctx.fill();

        ctx.strokeStyle =
          `rgba(220,220,235,${
            0.02 + face.light * 0.08
          })`;

        ctx.lineWidth = 0.45;

        ctx.stroke();
      }
    }

    function tick(now) {
      raf = requestAnimationFrame(tick);

      if (
        !visible ||
        document.hidden ||
        !width ||
        !height
      ) {
        last = now;
        return;
      }

      if (
        now - last < 1000 / 30 &&
        !dirty
      ) {
        return;
      }

      time += Math.min(now - last, 50);
      last = now;

      if (media.matches && !dirty) {
        return;
      }

      draw(now);
      dirty = false;
    }

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);

      ro?.disconnect();
      io?.disconnect();

      window.removeEventListener(
        "resize",
        resize
      );

      media.removeEventListener?.(
        "change",
        motionChange
      );
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="lt-carbon"
      aria-hidden="true"
    />
  );
}

/* =========================================================
   MAGIC CARD
   ========================================================= */

function MagicCard({ username, name }) {
  const router = useRouter();

  const timer = useRef(null);
  const lock = useRef(false);

  const [opening, setOpening] =
    useState(false);

  const href =
    "/" +
    encodeURIComponent(username) +
    "/magic";

  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
    };
  }, []);

  function open(event) {
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      event.defaultPrevented
    ) {
      return;
    }

    event.preventDefault();

    if (lock.current) return;

    lock.current = true;

    track(username, "link_click");

    async function go() {
      try {
        const success = await router.push(href);

        if (!success) {
          lock.current = false;
          setOpening(false);
        }
      } catch {
        window.location.assign(href);
      }
    }

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      go();
      return;
    }

    setOpening(true);

    timer.current = setTimeout(
      go,
      780
    );
  }

  const prefetch = () => {
    router.prefetch(href).catch(() => {});
  };

  return (
    <a
      href={href}
      onClick={open}
      onFocus={prefetch}
      onMouseEnter={prefetch}
      className={
        "lt-magic rise" +
        (opening ? " opening" : "")
      }
      style={delay(5)}
      aria-label={
        "Explore Magic, artwork made for " +
        name
      }
    >
      <Carbon opening={opening} />

      <div
        className="lt-magic-shade"
        aria-hidden="true"
      />

      <div
        className="lt-magic-words"
        aria-hidden="true"
      >
        <span>Heyyyy.</span>
        <span>Wooow.</span>
        <span>Ohhhh.</span>
        <span>Magicc.</span>
      </div>

      <div className="lt-magic-caption">
        <span>MADE FOR {name}</span>
        <span>MAGIC®</span>
      </div>

      <div
        className="lt-magic-reveal"
        aria-hidden="true"
      >
        <small>THE ART OF</small>

        <strong>{name}</strong>
      </div>
    </a>
  );
}

/* =========================================================
   CLIPBOARD
   ========================================================= */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);

    return true;
  } catch {
    const field =
      document.createElement("textarea");

    const old =
      document.activeElement;

    field.value = text;

    field.setAttribute("readonly", "");

    field.style.cssText =
      "position:fixed;left:0;top:0;opacity:0";

    document.body.appendChild(field);

    field.focus();
    field.select();
    field.setSelectionRange(
      0,
      text.length
    );

    let result = false;

    try {
      result =
        document.execCommand("copy");
    } catch {
      result = false;
    }

    field.remove();

    old?.focus?.();

    return result;
  }
}

/* =========================================================
   QR DOWNLOAD
   Supports Canvas, SVG and image QR components.
   ========================================================= */

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);

  const a =
    document.createElement("a");

  a.href = url;
  a.download = filename;

  document.body.appendChild(a);

  a.click();

  a.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 30000);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => resolve(img);
    img.onerror = reject;

    img.src = src;
  });
}

async function saveQR(root, username) {
  const source =
    root?.querySelector("canvas") ||
    root?.querySelector("svg") ||
    root?.querySelector("img");

  if (!source) {
    throw new Error(
      "QR artwork is not available yet."
    );
  }

  let bitmap = source;
  let svgBlob = null;
  let svgUrl = null;

  try {
    const tag =
      source.tagName.toLowerCase();

    if (tag === "svg") {
      const clone =
        source.cloneNode(true);

      const rect =
        source.getBoundingClientRect();

      clone.setAttribute(
        "xmlns",
        "http://www.w3.org/2000/svg"
      );

      if (!clone.getAttribute("viewBox")) {
        clone.setAttribute(
          "viewBox",
          `0 0 ${rect.width || 256} ${
            rect.height || 256
          }`
        );
      }

      clone.setAttribute("width", "1024");
      clone.setAttribute("height", "1024");

      clone.style.width = "1024px";
      clone.style.height = "1024px";

      clone.style.color =
        getComputedStyle(source).color;

      svgBlob = new Blob(
        [
          new XMLSerializer()
            .serializeToString(clone),
        ],
        {
          type: "image/svg+xml;charset=utf-8",
        }
      );

      svgUrl =
        URL.createObjectURL(svgBlob);

      bitmap =
        await loadImage(svgUrl);
    } else if (
      tag === "img" &&
      !source.complete
    ) {
      bitmap = await loadImage(
        source.currentSrc ||
        source.src
      );
    }

    const w =
      bitmap.naturalWidth ||
      bitmap.width;

    const h =
      bitmap.naturalHeight ||
      bitmap.height;

    if (!w || !h) {
      throw new Error("QR is not ready.");
    }

    const canvas =
      document.createElement("canvas");

    canvas.width = 1024;
    canvas.height = 1024;

    const ctx =
      canvas.getContext("2d");

    if (!ctx) {
      throw new Error(
        "Canvas is unavailable."
      );
    }

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
      0,
      0,
      1024,
      1024
    );

    ctx.imageSmoothingEnabled = false;

    const scale =
      928 / Math.max(w, h);

    const dw = w * scale;
    const dh = h * scale;

    ctx.drawImage(
      bitmap,
      (1024 - dw) / 2,
      (1024 - dh) / 2,
      dw,
      dh
    );

    const blob = await new Promise(
      (resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) {
              resolve(result);
            } else {
              reject(
                new Error("Export failed.")
              );
            }
          },
          "image/png"
        );
      }
    );

    downloadBlob(
      blob,
      username + "-linkitin-qr.png"
    );

    return "PNG download started.";
  } catch (error) {
    if (svgBlob) {
      downloadBlob(
        svgBlob,
        username + "-linkitin-qr.svg"
      );

      return "SVG download started.";
    }

    throw error;
  } finally {
    if (svgUrl) {
      URL.revokeObjectURL(svgUrl);
    }
  }
}

/* =========================================================
   SHARE APPLICATIONS
   ========================================================= */

function shareItems(url, avatar) {
  const u = encodeURIComponent(url);

  return [
    [
      "WhatsApp",
      "fab fa-whatsapp",
      "https://wa.me/?text=" + u,
      "#168a46",
    ],
    [
      "Instagram",
      "fab fa-instagram",
      null,
      "#c13584",
    ],
    [
      "Telegram",
      "fab fa-telegram",
      "https://t.me/share/url?url=" + u,
      "#1689bf",
    ],
    [
      "Snapchat",
      "fab fa-snapchat",
      "https://www.snapchat.com/scan?attachmentUrl=" +
        u,
      "#8c7500",
    ],
    [
      "X",
      "fab fa-x-twitter",
      "https://twitter.com/intent/tweet?url=" +
        u,
      "#111111",
    ],
    [
      "Facebook",
      "fab fa-facebook-f",
      "https://www.facebook.com/sharer/sharer.php?u=" +
        u,
      "#1877f2",
    ],
    [
      "LinkedIn",
      "fab fa-linkedin-in",
      "https://www.linkedin.com/sharing/share-offsite/?url=" +
        u,
      "#0a66c2",
    ],
    [
      "Reddit",
      "fab fa-reddit-alien",
      "https://www.reddit.com/submit?url=" +
        u,
      "#ff4500",
    ],
    [
      "Bluesky",
      "fas fa-cloud",
      "https://bsky.app/intent/compose?text=" +
        u,
      "#0877dd",
    ],
    [
      "Discord",
      "fab fa-discord",
      null,
      "#5865f2",
    ],
    [
      "Email",
      "fas fa-envelope",
      "mailto:?body=" + u,
      "#555555",
    ],
    [
      "SMS",
      "fas fa-comment-sms",
      "sms:?body=" + u,
      "#33875d",
    ],

    ...(
      avatar &&
      /^https?:/i.test(avatar)
        ? [
            [
              "Pinterest",
              "fab fa-pinterest",
              "https://www.pinterest.com/pin/create/button/?url=" +
                u +
                "&media=" +
                encodeURIComponent(avatar),
              "#bd081c",
            ],
          ]
        : []
    ),
  ];
}

/* =========================================================
   SHARE DIALOG
   ========================================================= */

function ShareDialog({
  user,
  pageUrl,
  onClose,
  profileRef,
}) {
  const panel = useRef(null);
  const closeRef = useRef(null);
  const qrRef = useRef(null);
  const inputRef = useRef(null);
  const timer = useRef(null);
  const closingRef = useRef(false);

  const [closing, setClosing] =
    useState(false);

  const [showQR, setShowQR] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [copied, setCopied] =
    useState(false);

  const [manual, setManual] =
    useState(false);

  const [notice, setNotice] =
    useState("");

  const [app, setApp] =
    useState(null);

  const native =
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function";

  function dismiss() {
    if (closingRef.current) return;

    closingRef.current = true;

    setClosing(true);

    timer.current = setTimeout(
      onClose,
      180
    );
  }

  useEffect(() => {
    const old =
      document.activeElement;

    const overflow =
      document.body.style.overflow;

    const profile =
      profileRef.current;

    document.body.style.overflow =
      "hidden";

    profile?.setAttribute(
      "inert",
      ""
    );

    closeRef.current?.focus();

    function keys(event) {
      if (event.key === "Escape") {
        event.preventDefault();

        dismiss();
      }

      if (event.key !== "Tab") return;

      const list = Array.from(
        panel.current?.querySelectorAll(
          'button:not([disabled]),a[href],input:not([disabled]),[tabindex="0"]'
        ) || []
      );

      if (!list.length) return;

      const first = list[0];

      const last =
        list[list.length - 1];

      const outside =
        !panel.current.contains(
          document.activeElement
        );

      if (
        event.shiftKey &&
        (
          document.activeElement === first ||
          outside
        )
      ) {
        event.preventDefault();

        last.focus();
      } else if (
        !event.shiftKey &&
        (
          document.activeElement === last ||
          outside
        )
      ) {
        event.preventDefault();

        first.focus();
      }
    }

    document.addEventListener(
      "keydown",
      keys
    );

    return () => {
      clearTimeout(timer.current);

      document.removeEventListener(
        "keydown",
        keys
      );

      document.body.style.overflow =
        overflow;

      profile?.removeAttribute("inert");

      old?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (manual) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [manual]);

  async function copy(destination = null) {
    const ok =
      await copyText(pageUrl);

    setCopied(ok);
    setManual(!ok);
    setApp(destination);

    setNotice(
      ok
        ? destination
          ? `Link copied. Open ${destination} and paste it into your chat.`
          : "Profile link copied."
        : "Select the URL below and copy it manually."
    );
  }

  async function nativeShare() {
    try {
      await navigator.share({
        title:
          user.name + " on Linkitin",

        url: pageUrl,
      });
    } catch (error) {
      if (error?.name !== "AbortError") {
        await copy();
      }
    }
  }

  async function download() {
    if (saving) return;

    setSaving(true);

    try {
      const message = await saveQR(
        qrRef.current,
        user.username
      );

      setNotice(message);
    } catch {
      setNotice(
        "Could not export this QR. Try again or save a screenshot."
      );
    } finally {
      setSaving(false);
    }
  }

  return createPortal(
    <div
      className={
        "lt-overlay" +
        (closing ? " closing" : "")
      }
      onClick={dismiss}
    >
      <section
        ref={panel}
        className="lt-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lt-share-title"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <div className="lt-handle" />

        {/* Header */}

        <header className="lt-share-head">
          <h2 id="lt-share-title">
            Share profile
          </h2>

          <button
            ref={closeRef}
            type="button"
            className="lt-close"
            onClick={dismiss}
            aria-label="Close"
          >
            <Icon type="close" />
          </button>
        </header>

        {/* Profile preview */}

        <div className="lt-share-person">
          <div className="lt-mini-photo">
            {user.name
              ?.charAt(0)
              ?.toUpperCase()}

            {user.avatar && (
              <img
                src={user.avatar}
                alt=""
                onError={(event) => {
                  event.currentTarget.style.display =
                    "none";
                }}
              />
            )}
          </div>

          <div>
            <strong>{user.name}</strong>

            <small>@{user.username}</small>
          </div>
        </div>

        {/* Copy link */}

        <button
          type="button"
          className="lt-copy"
          onClick={() => copy()}
        >
          <Icon
            type={copied ? "check" : "copy"}
          />

          {copied
            ? "Link copied"
            : "Copy profile link"}
        </button>

        {/* Native sharing and QR */}

        <div className="lt-actions">
          {native && (
            <button
              type="button"
              onClick={nativeShare}
            >
              <Icon type="share" />
              More options
            </button>
          )}

          <button
            type="button"
            aria-expanded={showQR}
            onClick={() => {
              setShowQR((value) => !value);
            }}
          >
            <i
              className="fas fa-qrcode"
              aria-hidden="true"
            />

            {showQR
              ? "Hide QR"
              : "QR code"}
          </button>
        </div>

        {/* Downloadable QR */}

        {showQR && (
          <div className="lt-qr">
            <div
              className="lt-qr-art"
              ref={qrRef}
            >
              <QR
                url={pageUrl}
                mood={user.mood}
              />
            </div>

            <button
              type="button"
              className="lt-save"
              disabled={saving}
              onClick={download}
            >
              <Icon type="download" />

              {saving
                ? "Saving…"
                : "Save QR code"}
            </button>
          </div>
        )}

        {/* Clipboard fallback */}

        {manual && (
          <input
            ref={inputRef}
            className="lt-manual"
            readOnly
            aria-label="Profile URL"
            value={pageUrl}
            onClick={(event) => {
              event.currentTarget.select();
            }}
          />
        )}

        {/* Instagram and Discord */}

        {app && (
          <a
            className="lt-open-app"
            href={
              app === "Instagram"
                ? "https://www.instagram.com/direct/inbox/"
                : "https://discord.com/app"
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Open {app}
          </a>
        )}

        {notice && (
          <p
            className="lt-status"
            role="status"
          >
            {notice}
          </p>
        )}

        {/* Social sharing applications */}

        <h3>Share via</h3>

        <div className="lt-share-grid">
          {shareItems(
            pageUrl,
            user.avatar
          ).map(
            ([
              label,
              icon,
              href,
              color,
            ]) => {
              const content = (
                <>
                  <span
                    className="lt-app-icon"
                    style={{ color }}
                  >
                    <i
                      className={icon}
                      aria-hidden="true"
                    />
                  </span>

                  <span>{label}</span>
                </>
              );

              return href ? (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {content}
                </a>
              ) : (
                <button
                  key={label}
                  type="button"
                  onClick={() => copy(label)}
                  aria-label={
                    "Copy profile link for " +
                    label
                  }
                >
                  {content}
                </button>
              );
            }
          )}
        </div>
      </section>
    </div>,
    document.body
  );
}

/* =========================================================
   MAIN PROFILE
   ========================================================= */

function Profile({ user, pageUrl }) {
  const name =
    user.name ||
    user.username;

  const bio =
    user.aboutme ||
    user.bio ||
    "";

  const ready =
    useReady(user.avatar);

  const [broken, setBroken] =
    useState(false);

  const [birthday, setBirthday] =
    useState(false);

  const [share, setShare] =
    useState(false);

  const [clock, setClock] =
    useState(null);

  const profileRef = useRef(null);

  const [, b, ink] =
    moods[user.mood] || [
      "#e9effa",
      "#a8ccff",
      "#174987",
    ];

  const [, role, badgeIcon] =
    roleInfo(user.interests?.role);

  const age =
    clock && calcAge(user.dob);

  const socials = Object.entries(
    user.socialProfiles || {}
  ).filter(
    ([key, value]) =>
      PLAT[key] &&
      typeof value === "string" &&
      value.trim()
  );

  const title =
    name +
    " (@" +
    user.username +
    ") | Linkitin";

  const description =
    bio.slice(0, 150) ||
    name + " on Linkitin";

  const validTrack =
    typeof user.favSongTrackId === "string" &&
    /^[A-Za-z0-9]+$/.test(
      user.favSongTrackId
    );

  useEffect(() => {
    track(user.username, "view");
  }, [user.username]);

  useEffect(() => {
    setBroken(false);
  }, [user.avatar]);

  useEffect(() => {
    const media = window.matchMedia(
      "(max-width:767px)"
    );

    const update = () => {
      setClock({
        date: new Date(),
        small: media.matches,
      });
    };

    update();

    media.addEventListener?.(
      "change",
      update
    );

    document.addEventListener(
      "visibilitychange",
      update
    );

    const id = setInterval(
      update,
      15000
    );

    return () => {
      clearInterval(id);

      media.removeEventListener?.(
        "change",
        update
      );

      document.removeEventListener(
        "visibilitychange",
        update
      );
    };
  }, []);

  const hour =
    clock?.date.getHours();

  const hello =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",

    url: pageUrl,

    mainEntity: {
      "@type": "Person",

      name,

      alternateName:
        "@" + user.username,

      image:
        user.avatar || undefined,

      description: bio,

      sameAs: socials
        .filter(
          ([key, value]) =>
            key !== "email" &&
            key !== "whatsapp" &&
            socialUrl(key, value) !== "#"
        )
        .map(
          ([key, value]) =>
            socialUrl(key, value)
        ),
    },
  };

  return (
    <>
      <Head>
        <title>{title}</title>

        <meta
          name="description"
          content={description}
        />

        <meta
          name="viewport"
          content="width=device-width,initial-scale=1,viewport-fit=cover"
        />

        <meta
          name="theme-color"
          content="#ffffff"
        />

        <link
          rel="canonical"
          href={pageUrl}
        />

        <meta
          property="og:type"
          content="profile"
        />

        <meta
          property="og:title"
          content={title}
        />

        <meta
          property="og:description"
          content={description}
        />

        <meta
          property="og:url"
          content={pageUrl}
        />

        {user.avatar && (
          <meta
            property="og:image"
            content={user.avatar}
          />
        )}

        <meta
          name="twitter:card"
          content="summary_large_image"
        />

        {/* Premium clean fonts */}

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
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Syne:wght@700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
        />

        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"
        />

        {validTrack && (
          <link
            rel="preconnect"
            href="https://open.spotify.com"
          />
        )}

        {user.avatar && (
          <link
            rel="preload"
            as="image"
            href={user.avatar}
          />
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              jsonLd
            ).replace(/</g, "\\u003c"),
          }}
        />

        <style
          dangerouslySetInnerHTML={{
            __html: CSS,
          }}
        />
      </Head>

      <noscript>
        <style>{`
          .lt-loader {
            display: none !important;
          }

          .lt-profile {
            visibility: visible !important;
            opacity: 1 !important;
          }
        `}</style>
      </noscript>

      <Loader ready={ready} />

      <main
        ref={profileRef}
        className={
          "lt-profile" +
          (ready ? " ready" : "")
        }
        style={{
          "--b": b,
          "--ink": ink,
        }}
        aria-busy={!ready}
      >
        {/* ===============================================
            PROFILE IDENTITY
            =============================================== */}

        <section className="lt-identity">
          <div
            className={
              "lt-photo" +
              (
                !user.avatar || broken
                  ? " no-photo"
                  : ""
              )
            }
          >
            {user.avatar && !broken ? (
              <img
                src={user.avatar}
                alt={name}
                fetchPriority="high"
                loading="eager"
                onError={() => {
                  setBroken(true);
                }}
              />
            ) : (
              <span className="lt-initial">
                {name
                  .charAt(0)
                  .toUpperCase()}
              </span>
            )}

            <button
              type="button"
              className="lt-share"
              aria-label="Share profile"
              aria-haspopup="dialog"
              aria-expanded={share}
              onClick={() => {
                setShare(true);

                track(
                  user.username,
                  "share"
                );
              }}
            >
              <Icon type="share" />
            </button>
          </div>

          {/* =============================================
              DISPLAY NAME AND BADGES
              ============================================= */}

          <div
            className="lt-name-area rise"
            style={delay(1)}
          >
            <h1
              className={
                name.length > 22
                  ? "long"
                  : ""
              }
            >
              {name}
            </h1>

            {user.greeting && clock && (
              <p className="lt-hello">
                {hello}
              </p>
            )}

            <div className="lt-pills">
              {user.location && (
                <span className="lt-pill">
                  <i
                    className="fas fa-location-dot"
                    aria-hidden="true"
                  />

                  {user.location}
                </span>
              )}

              {age && (
                <button
                  type="button"
                  className="lt-pill"
                  onClick={() => {
                    setBirthday(
                      (value) => !value
                    );
                  }}
                  aria-label={
                    birthday
                      ? "Show age"
                      : "Show date of birth"
                  }
                >
                  <i
                    className="fas fa-cake-candles"
                    aria-hidden="true"
                  />

                  {birthday
                    ? new Date(
                        user.dob +
                        "T00:00:00"
                      ).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }
                      )
                    : age + " years"}
                </button>
              )}

              {role && (
                <span className="lt-pill role">
                  <i
                    className={
                      "fas fa-" + badgeIcon
                    }
                    aria-hidden="true"
                  />

                  {role}
                </span>
              )}

              <div className="lt-score">
                <ItinScoreBadge
                  username={user.username}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ===============================================
            PROFILE CONTENT
            =============================================== */}

        <section className="lt-content">
          {bio && (
            <p
              className="lt-bio rise"
              style={delay(2)}
            >
              {bio}
            </p>
          )}

          {/* Social profiles */}

          {socials.length > 0 && (
            <div
              className="lt-socials rise"
              style={delay(3)}
            >
              {socials.map(
                ([key, value]) => (
                  <a
                    className="lt-social"
                    key={key}
                    href={safeUrl(
                      socialUrl(key, value)
                    )}
                    aria-label={
                      PLAT[key][3] || key
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      track(
                        user.username,
                        "link_click"
                      );
                    }}
                  >
                    <i
                      className={PLAT[key][0]}
                      aria-hidden="true"
                    />
                  </a>
                )
              )}
            </div>
          )}

          {/* =============================================
              MAGIC ARTWORK
              ============================================= */}

          <MagicCard
            username={user.username}
            name={name}
          />

          {/* =============================================
              CUSTOM LINKS
              ============================================= */}

          <div className="lt-links">
            {(user.links || [])
              .filter((link) =>
                visibleLink(
                  link,
                  clock?.date,
                  clock?.small
                )
              )
              .map((link, index) => (
                <a
                  key={link.id || index}
                  className="lt-link rise"
                  style={delay(index + 6)}
                  href={safeUrl(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    track(
                      user.username,
                      "link_click"
                    );
                  }}
                >
                  <span className="lt-link-icon">
                    {/^(https:|data:)/.test(
                      link.icon || ""
                    ) ? (
                      <img
                        src={link.icon}
                        alt=""
                        loading="lazy"
                      />
                    ) : (
                      <i
                        aria-hidden="true"
                        className={
                          /^fa[sb] /.test(
                            link.icon || ""
                          ) &&
                          link.icon !== "fas fa-link"
                            ? link.icon
                            : linkIcon(link.title)
                        }
                      />
                    )}
                  </span>

                  <strong>{link.title}</strong>
                </a>
              ))}
          </div>

          {/* =============================================
              SPOTIFY
              Always visible. No music animation.
              ============================================= */}

          {validTrack && (
            <section
              className="lt-spotify rise"
              style={delay(8)}
              aria-label="Favourite music"
            >
              <iframe
                src={
                  "https://open.spotify.com/embed/track/" +
                  user.favSongTrackId +
                  "?utm_source=generator"
                }
                width="100%"
                height="152"
                loading="eager"
                title={
                  user.favSong ||
                  "Favourite song"
                }
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
              />
            </section>
          )}

          {/* Footer */}

          <a
            className="lt-foot rise"
            style={delay(10)}
            href="/"
          >
            <strong>
              linkitin<span>.</span>
            </strong>

            <small>
              Create your own profile — it's free
            </small>
          </a>
        </section>
      </main>

      {share && (
        <ShareDialog
          user={user}
          pageUrl={pageUrl}
          profileRef={profileRef}
          onClose={() => {
            setShare(false);
          }}
        />
      )}
    </>
  );
}

/* =========================================================
   PAGE EXPORT
   ========================================================= */

export default function ProfilePage({
  user,
  pageUrl,
}) {
  return user ? (
    <Profile
      key={user.username}
      user={user}
      pageUrl={pageUrl}
    />
  ) : null;
}

/* =========================================================
   SERVER-SIDE PROFILE DATA
   ========================================================= */

export async function getServerSideProps({
  params,
}) {
  const username = String(
    params?.username || ""
  ).toLowerCase();

  if (!username) {
    return {
      notFound: true,
    };
  }

  const pageUrl =
    BASE +
    "/" +
    encodeURIComponent(username);

  const db = (
    await clientPromise
  ).db(process.env.DB_NAME);

  const fields =
    "username name location dob aboutme socialProfiles interests.role favSong favArtist favSongImage favSongTrackId links avatar greeting mood".split(
      " "
    );

  const projection = {
    _id: 0,

    ...Object.fromEntries(
      fields.map(
        (field) => [field, 1]
      )
    ),
  };

  const user = await db
    .collection("users")
    .findOne(
      publicUser(username),
      { projection }
    );

  if (!user) {
    return {
      notFound: true,
    };
  }

  user.interests = {
    role: user.interests?.role || "",
  };

  delete user.bio;

  return {
    props: {
      pageUrl,

      user: JSON.parse(
        JSON.stringify(user)
      ),
    },
  };
}

/* =========================================================
   GLOBAL CSS — PREMIUM UI SYSTEM
   ========================================================= */

const CSS = `

:root {
  --ease: cubic-bezier(.22,1,.36,1);
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;

  background: #f1f2f3;
  color: #17181a;

  font: 500 15px/1.55 Manrope, system-ui, sans-serif;

  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

button,
input {
  font: inherit;
}

button,
a {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

button {
  cursor: pointer;
}

a {
  color: inherit;
  text-decoration: none;
}

button:focus-visible,
a:focus-visible,
input:focus-visible {
  outline: 2px solid #53627a;
  outline-offset: 4px;
}

/* =========================================================
   PROFILE
   ========================================================= */

.lt-profile {
  --tone: #eaf0f9;

  --tone: color-mix(
    in srgb,
    var(--b) 24%,
    white
  );

  width: 100%;
  max-width: 540px;
  min-height: 100svh;

  margin: auto;

  background: white;

  text-align: center;
  overflow-wrap: anywhere;

  visibility: hidden;
  opacity: 0;

  transition:
    opacity .5s var(--ease);
}

.lt-profile.ready {
  visibility: visible;
  opacity: 1;
}

.lt-profile h1,
.lt-profile p {
  margin: 0;
}

.lt-profile button {
  border: 0;
  color: inherit;
}

.lt-profile :is(a, button),
.lt-sheet :is(a, button) {
  transition:
    transform .35s var(--ease),
    background .25s,
    border-color .25s,
    box-shadow .35s;
}

.lt-profile :is(a, button):active,
.lt-sheet :is(a, button):active {
  transform: scale(.97);
}

/* =========================================================
   MINIMAL LOADER
   ========================================================= */

.lt-loader {
  position: fixed;
  inset: 0;

  z-index: 10000;

  display: grid;
  place-items: center;

  background: white;

  transition:
    opacity .45s var(--ease),
    visibility .45s;
}

.lt-loader.done {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.lt-loader-center {
  text-align: center;

  animation:
    loaderEntrance .6s var(--ease) both;
}

.lt-loader-center strong {
  font: 800 48px/1 Manrope, sans-serif;
  letter-spacing: -.10em;
}

.lt-loader-center strong span,
.lt-foot strong span {
  color: #a0a0a0;
}

.lt-loader > small {
  position: absolute;

  bottom: max(
    26px,
    env(safe-area-inset-bottom)
  );

  color: #96979a;
  font-size: 10px;
}

.lt-loader > small b {
  color: #555;
}

.lt-dots {
  display: flex;
  justify-content: center;

  gap: 6px;
  margin-top: 21px;
}

.lt-dots i {
  width: 6px;
  height: 6px;

  border-radius: 50%;
  background: #171717;

  animation:
    dot 1.2s ease-in-out infinite;
}

.lt-dots i:nth-child(2) {
  animation-delay: .14s;
}

.lt-dots i:nth-child(3) {
  animation-delay: .28s;
}

@keyframes dot {
  0%, 80%, 100% {
    opacity: .3;
    transform: translateY(0);
  }

  40% {
    opacity: 1;
    transform: translateY(-5px);
  }
}

@keyframes loaderEntrance {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* =========================================================
   PORTRAIT
   ========================================================= */

.lt-identity {
  min-width: 0;
  position: relative;
}

.lt-photo {
  position: relative;

  height: clamp(
    290px,
    86vw,
    420px
  );

  overflow: hidden;

  display: grid;
  place-items: center;

  background: var(--tone);
  color: var(--ink);
}

.lt-photo img {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  object-fit: cover;
  object-position: 50% 28%;
}

.ready .lt-photo img {
  animation:
    portrait 1.15s var(--ease) both;
}

.lt-photo:after {
  content: "";

  position: absolute;
  inset: 0;

  pointer-events: none;

  background: linear-gradient(
    180deg,
    transparent 50%,
    #ffffff14 65%,
    #ffffff80 80%,
    #ffffff 100%
  );
}

.lt-photo.no-photo {
  height: 230px;
}

.lt-initial {
  font-size: 90px;
  font-weight: 800;
  z-index: 1;
}

/* =========================================================
   SHARE BUTTON
   ========================================================= */

.lt-profile .lt-share {
  position: absolute;

  z-index: 4;

  right: 17px;

  top: max(
    17px,
    env(safe-area-inset-top)
  );

  display: grid;
  place-items: center;

  width: 46px;
  height: 46px;

  border-radius: 50%;

  background: #ffffffe0;
  color: #191919;

  box-shadow:
    0 4px 20px #00000012;

  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

/* =========================================================
   CLEAN DISPLAY NAME
   No Black Ops typography.
   ========================================================= */

.lt-name-area {
  position: relative;
  z-index: 2;

  margin: -14px 0 0;

  padding: 8px 19px 0;
}

.lt-profile h1 {
  font-family:
    Manrope,
    system-ui,
    sans-serif;

  font-size: clamp(
    30px,
    9vw,
    48px
  );

  font-weight: 800;
  font-style: normal;

  line-height: 1.08;
  letter-spacing: -.052em;

  color: #131416;

  text-wrap: balance;
  overflow-wrap: anywhere;
}

.lt-profile h1.long {
  font-size: clamp(
    25px,
    7.6vw,
    37px
  );
}

.lt-profile .lt-hello {
  font-size: 13px;
  font-weight: 500;

  color: #777980;

  margin-top: 7px;
}

/* =========================================================
   LOCATION, AGE, ROLE, ITINSCORE
   ========================================================= */

.lt-pills {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;

  gap: 6px;

  margin-top: 13px;
  min-height: 30px;
}

.lt-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 6px;

  min-height: 32px;

  padding: 7px 11px;

  border-radius: 30px;

  background: #f3f4f5;
  color: #46494d;

  font-size: 11px;
  font-weight: 700;

  line-height: 1.3;

  max-width: 100%;
}

.lt-profile button.lt-pill {
  min-height: 36px;
}

.lt-pill i {
  font-size: 11px;
  color: #71757c;
}

.lt-pill.role {
  background: var(--tone);
  color: var(--ink);
}

.lt-pill.role i {
  color: inherit;
}

.lt-score {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  max-width: 100%;
  min-width: 0;

  font-size: 12px;

  border-radius: 30px;
}

/* =========================================================
   MAIN CONTENT
   ========================================================= */

.lt-content {
  min-width: 0;

  padding:
    0
    clamp(17px,5vw,32px)
    max(
      30px,
      env(safe-area-inset-bottom)
    );
}

.lt-profile .lt-bio {
  max-width: 42ch;

  margin: 20px auto 0;

  color: #575b62;

  font-size: 15px;
  font-weight: 500;
  line-height: 1.7;

  white-space: pre-line;
  text-wrap: pretty;
}

/* =========================================================
   SOCIAL ICONS
   ========================================================= */

.lt-socials {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;

  gap: 9px;

  margin: 21px 0 0;
}

.lt-social {
  display: grid;
  place-items: center;

  width: 46px;
  height: 46px;
  flex: none;

  background: #f5f6f7;

  border: 1px solid #edeef0;
  border-radius: 16px;

  font-size: 19px;

  color: #232427;
}

/* =========================================================
   MAGIC — SMALL CARBON SCULPTURE CARD
   ========================================================= */

.lt-magic {
  display: block;

  position: relative;
  isolation: isolate;

  overflow: hidden;

  container-type: inline-size;

  height: clamp(
    112px,
    31vw,
    140px
  );

  border-radius: 18px;

  margin-top: 21px;

  background: #080808;
  color: #fafafa;

  text-align: left;

  border: 1px solid #282828;
}

.lt-carbon,
.lt-magic-shade {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  pointer-events: none;
}

.lt-magic-shade {
  background: linear-gradient(
    90deg,
    #080808 0%,
    #080808ce 27%,
    #08080820 65%,
    transparent 90%
  );

  transition: opacity .5s;
}

.lt-magic-words {
  position: absolute;

  inset: 1px 14px 28px;

  display: flex;
  align-items: center;

  font-family:
    Syne,
    Manrope,
    sans-serif;

  font-size: clamp(
    30px,
    13.5cqw,
    62px
  );

  font-weight: 800;
  font-style: normal;

  line-height: 1.03;
  letter-spacing: -.075em;

  transition:
    opacity .25s,
    transform .5s var(--ease);
}

.lt-magic-words span {
  position: absolute;

  white-space: nowrap;

  opacity: 0;

  animation:
    magicWord 16s var(--ease) infinite;

  animation-delay: -.8s;
}

.lt-magic-words span:nth-child(2) {
  animation-delay: -12.8s;
}

.lt-magic-words span:nth-child(3) {
  animation-delay: -8.8s;
}

.lt-magic-words span:nth-child(4) {
  animation-delay: -4.8s;
}

@keyframes magicWord {
  0% {
    opacity: 0;

    transform:
      translateY(20px)
      scale(.88,1.2);

    filter: blur(5px);
  }

  5%,20% {
    opacity: 1;

    transform:
      translateY(0)
      scale(1);

    filter: blur(0);
  }

  25%,100% {
    opacity: 0;

    transform:
      translateY(-20px)
      scale(1.04,.82);

    filter: blur(5px);
  }
}

.lt-magic-caption {
  position: absolute;

  bottom: 12px;
  left: 15px;
  right: 15px;

  display: flex;
  justify-content: space-between;
  align-items: flex-end;

  gap: 9px;

  font:
    600 8px/1.35
    "Space Grotesk",
    sans-serif;

  letter-spacing: 1.15px;

  text-transform: uppercase;

  color: #e0e0e0;

  transition: opacity .3s;
}

.lt-magic-caption span:first-child {
  min-width: 0;
  overflow-wrap: anywhere;
}

.lt-magic-caption span:last-child {
  flex: none;
  white-space: nowrap;
}

/* =========================================================
   MAGIC CLICK REVEAL
   ========================================================= */

.lt-magic-reveal {
  position: absolute;
  inset: 0;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 4px;

  opacity: 0;

  pointer-events: none;

  background: radial-gradient(
    ellipse,
    #080808d9,
    transparent
  );

  text-align: center;

  padding: 12px;
}

.lt-magic-reveal small {
  font-size: 8px;
  letter-spacing: 2px;
  color: #bbb;
}

.lt-magic-reveal strong {
  font-family:
    Manrope,
    sans-serif;

  font-size: clamp(
    20px,
    7cqw,
    35px
  );

  font-weight: 800;
  font-style: normal;

  line-height: 1.12;
  letter-spacing: -.04em;

  text-transform: uppercase;

  max-width: 95%;
  overflow-wrap: anywhere;
}

.lt-magic.opening .lt-magic-words {
  opacity: 0;

  transform:
    translateY(-20px)
    scale(.94);
}

.lt-magic.opening .lt-magic-caption {
  opacity: 0;
}

.lt-magic.opening .lt-magic-shade {
  opacity: .2;
}

.lt-magic.opening .lt-magic-reveal {
  animation:
    magicReveal .78s var(--ease) both;
}

@keyframes magicReveal {
  0%,15% {
    opacity: 0;
    transform: scale(.86);
    filter: blur(7px);
  }

  60%,100% {
    opacity: 1;
    transform: scale(1);
    filter: blur(0);
  }
}

/* =========================================================
   CUSTOM LINKS
   ========================================================= */

.lt-links {
  display: grid;

  grid-template-columns:
    minmax(0,1fr);

  gap: 9px;

  margin-top: 13px;
}

.lt-links:empty {
  display: none;
}

.lt-link {
  display: flex;
  align-items: center;

  min-height: 65px;

  gap: 12px;

  padding:
    10px
    15px
    10px
    11px;

  text-align: left;

  border: 1px solid #eeeef0;
  border-radius: 18px;

  background: #f6f6f7;

  font-size: 14px;
  letter-spacing: -.02em;
}

.lt-link:first-child {
  background: var(--tone);

  border-color: transparent;
}

.lt-link strong {
  min-width: 0;
  flex: 1;

  font-weight: 700;
}

.lt-link-icon {
  display: grid;
  place-items: center;

  width: 42px;
  height: 42px;

  flex: none;

  border-radius: 13px;

  background: white;

  overflow: hidden;

  font-size: 17px;
}

.lt-link-icon img {
  width: 100%;
  height: 100%;

  object-fit: cover;
}

/* =========================================================
   SPOTIFY
   ========================================================= */

.lt-spotify {
  margin-top: 15px;

  overflow: hidden;

  border-radius: 15px;

  background: #efefef;
}

.lt-spotify iframe {
  display: block;

  width: 100%;
  height: 152px;

  border: 0;
}

/* =========================================================
   FOOTER
   ========================================================= */

.lt-foot {
  display: flex;
  flex-direction: column;
  align-items: center;

  gap: 5px;

  padding-top: 11px;

  margin-top: 23px;
}

.lt-foot strong {
  font-family: Manrope, sans-serif;
  font-size: 24px;
  font-weight: 800;

  letter-spacing: -.085em;
  line-height: 1.1;
}

.lt-foot small {
  font-size: 11px;
  color: #7a7d81;
}

/* =========================================================
   SMOOTH ENTRANCE ANIMATIONS
   ========================================================= */

.ready .rise {
  animation:
    rise
    .65s
    var(--ease)
    var(--delay,0ms)
    backwards;
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes portrait {
  from {
    opacity: .65;
    transform: scale(1.035);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* =========================================================
   SHARE OVERLAY
   ========================================================= */

.lt-overlay {
  position: fixed;
  inset: 0;

  z-index: 9999;

  display: flex;

  justify-content: center;
  align-items: flex-end;

  background: #12151c63;

  backdrop-filter: blur(13px);
  -webkit-backdrop-filter: blur(13px);

  animation: fade .22s both;
}

.lt-sheet {
  width: min(100%,480px);

  max-height: 92svh;

  overflow-y: auto;
  overscroll-behavior: contain;

  padding:
    12px
    20px
    max(
      24px,
      env(safe-area-inset-bottom)
    );

  background: white;
  color: #17181a;

  border-radius: 27px 27px 0 0;

  box-shadow:
    0 -10px 60px #0002;

  animation:
    sheet .4s var(--ease) both;
}

.lt-handle {
  width: 33px;
  height: 4px;

  background: #dadbde;
  border-radius: 10px;

  margin: 0 auto 16px;
}

/* =========================================================
   SHARE HEADER
   ========================================================= */

.lt-share-head {
  display: flex;

  justify-content: space-between;
  align-items: center;

  gap: 12px;
}

.lt-share-head h2 {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -.055em;
  line-height: 1.2;

  margin: 0;
}

.lt-close {
  display: grid;
  place-items: center;

  width: 44px;
  height: 44px;

  flex: none;

  border-radius: 50%;
  border: 0;

  background: #f1f2f4;
  color: #191919;
}

/* =========================================================
   SHARE PROFILE PREVIEW
   ========================================================= */

.lt-share-person {
  display: flex;
  align-items: center;

  gap: 12px;

  padding: 12px;

  background: #f5f6f7;

  border-radius: 16px;

  margin-top: 16px;
}

.lt-mini-photo {
  position: relative;

  display: grid;
  place-items: center;

  width: 48px;
  height: 48px;

  flex: none;

  border-radius: 14px;

  overflow: hidden;

  background: #dddfe3;

  font-weight: 800;
  font-size: 21px;
}

.lt-mini-photo img {
  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;

  object-fit: cover;
}

.lt-share-person > div:last-child {
  min-width: 0;
}

.lt-share-person strong,
.lt-share-person small {
  display: block;
  overflow-wrap: anywhere;
}

.lt-share-person small {
  color: #74777e;
  font-size: 11px;
}

/* =========================================================
   SHARE ACTION BUTTONS
   ========================================================= */

.lt-copy,
.lt-save {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 9px;

  width: 100%;
  min-height: 48px;

  border: 0;
  border-radius: 14px;

  background: #141414;
  color: #ffffff;

  font-size: 13px;
  font-weight: 700;

  margin-top: 10px;
}

.lt-actions {
  display: flex;

  gap: 8px;
  margin-top: 8px;
}

.lt-actions button {
  display: flex;
  align-items: center;
  justify-content: center;

  flex: 1;

  min-height: 45px;

  gap: 8px;

  border: 1px solid #eceef0;
  border-radius: 13px;

  background: #f6f7f8;
  color: #2d3035;

  font-size: 12px;
  font-weight: 700;
}

.lt-actions svg {
  width: 17px;
  height: 17px;
}

/* =========================================================
   SHARE APPLICATION GRID
   ========================================================= */

.lt-sheet h3 {
  margin: 19px 0 12px;

  font-size: 12px;
  font-weight: 800;

  color: #60636a;
}

.lt-share-grid {
  display: grid;

  grid-template-columns:
    repeat(4,minmax(0,1fr));

  gap: 14px 6px;
}

.lt-share-grid > a,
.lt-share-grid > button {
  display: flex;
  flex-direction: column;
  align-items: center;

  gap: 6px;

  min-width: 0;

  padding: 0;

  border: 0;
  background: none;

  color: #54565b;

  font-size: 10px;
  font-weight: 700;
}

.lt-app-icon {
  display: grid;
  place-items: center;

  width: 44px;
  height: 44px;

  border-radius: 15px;

  background: #f3f4f5;

  font-size: 19px;

  transition:
    background .25s,
    transform .3s var(--ease);
}

/* =========================================================
   QR CODE DOWNLOAD AREA
   ========================================================= */

.lt-qr {
  margin-top: 12px;

  border: 1px solid #e8eaee;

  border-radius: 17px;

  padding: 14px;

  text-align: center;

  animation:
    rise .35s var(--ease) both;
}

.lt-qr-art {
  display: grid;
  place-items: center;

  max-width: 100%;

  overflow: auto;
}

.lt-qr-art :is(svg,canvas,img) {
  max-width: 100%;
  height: auto;
}

.lt-save {
  margin-top: 12px;
}

.lt-save:disabled {
  opacity: .55;
  cursor: wait;
}

/* =========================================================
   SHARE FALLBACK AND APP ACTIONS
   ========================================================= */

.lt-manual {
  width: 100%;

  margin-top: 10px;
  padding: 11px;

  border: 1px solid #ddd;
  border-radius: 10px;

  font-size: 12px;
}

.lt-status {
  font-size: 12px;
  color: #565a61;

  line-height: 1.5;

  margin: 10px 0 0;

  overflow-wrap: anywhere;
}

.lt-open-app {
  display: block;

  text-align: center;

  background: #edf0f5;

  border-radius: 13px;

  padding: 10px;

  font-size: 12px;
  font-weight: 700;

  margin-top: 9px;
}

/* =========================================================
   SHARE OPENING AND CLOSING
   ========================================================= */

.lt-overlay.closing {
  animation:
    fadeOut .18s both;
}

.lt-overlay.closing .lt-sheet {
  animation:
    sheetOut .18s both;
}

@keyframes fade {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes fadeOut {
  to {
    opacity: 0;
  }
}

@keyframes sheet {
  from {
    opacity: 0;
    transform: translateY(40px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes sheetOut {
  to {
    opacity: 0;
    transform: translateY(30px);
  }
}

/* =========================================================
   DESKTOP HOVER EFFECTS
   ========================================================= */

@media (hover:hover) {
  .lt-social:hover {
    background: var(--tone);

    transform: translateY(-3px);

    box-shadow:
      0 6px 15px #00000009;
  }

  button.lt-pill:hover {
    background: var(--tone);

    transform: translateY(-2px);
  }

  .lt-link:hover {
    transform: translateY(-2px);

    box-shadow:
      0 8px 22px #00000010;
  }

  .lt-magic:hover {
    transform: translateY(-3px);

    border-color: #565656;

    box-shadow:
      0 12px 28px #00000024;
  }

  .lt-share:hover {
    background: white;

    transform: translateY(-2px);
  }

  .lt-copy:hover,
  .lt-save:hover {
    background: #333333;
  }

  .lt-share-grid > a:hover .lt-app-icon,
  .lt-share-grid > button:hover .lt-app-icon {
    background: #e8ebee;

    transform: translateY(-3px);
  }

  .lt-foot:hover {
    opacity: .7;
  }
}

/* =========================================================
   SMALL MOBILE DEVICES
   ========================================================= */

@media (max-width:370px) {
  .lt-content {
    padding-inline: 14px;
  }

  .lt-name-area {
    padding-inline: 14px;
  }

  .lt-profile h1 {
    font-size: 32px;
  }

  .lt-profile h1.long {
    font-size: 27px;
  }

  .lt-socials {
    gap: 7px;
  }

  .lt-social {
    width: 44px;
    height: 44px;

    font-size: 18px;
  }

  .lt-pill {
    padding: 7px 9px;

    font-size: 10px;
  }

  .lt-magic-caption {
    font-size: 7.5px;

    letter-spacing: .8px;
  }

  .lt-sheet {
    padding-inline: 16px;
  }

  .lt-share-grid {
    gap: 13px 5px;
  }
}

/* =========================================================
   TABLET
   ========================================================= */

@media (min-width:581px) {
  .lt-profile {
    width: min(92vw,540px);

    min-height: 0;

    margin: 4vh auto;

    border-radius: 30px;

    overflow: hidden;

    box-shadow:
      0 16px 65px #0000000a;
  }

  .lt-overlay {
    align-items: center;

    padding: 20px;
  }

  .lt-sheet {
    border-radius: 24px;

    padding-top: 23px;
  }

  .lt-handle {
    display: none;
  }
}

/* =========================================================
   FULL DESKTOP LAYOUT
   ========================================================= */

@media (min-width:960px) {
  .lt-profile {
    display: grid;

    grid-template-columns:
      minmax(0,45%)
      minmax(0,55%);

    align-items: center;

    width: min(92vw,1030px);

    max-width: none;

    margin: 5vh auto;
  }

  .lt-identity {
    align-self: stretch;

    display: flex;
    flex-direction: column;

    padding-bottom: 35px;

    border-right:
      1px solid #f5f5f5;
  }

  .lt-photo {
    flex: 1;

    min-height: 435px;
    max-height: 620px;
  }

  .lt-photo.no-photo {
    min-height: 300px;
  }

  .lt-profile h1 {
    font-size: clamp(
      34px,
      4vw,
      47px
    );
  }

  .lt-profile h1.long {
    font-size: 33px;
  }

  .lt-content {
    padding:
      35px
      clamp(26px,4vw,46px);
  }

  .lt-profile .lt-bio {
    margin-top: 0;
  }
}

/* =========================================================
   REDUCED MOTION ACCESSIBILITY
   ========================================================= */

@media (prefers-reduced-motion:reduce) {
  html {
    scroll-behavior: auto;
  }

  .lt-profile *,
  .lt-profile *::before,
  .lt-profile *::after,
  .lt-loader *,
  .lt-sheet,
  .lt-overlay {
    animation: none !important;
    transition: none !important;
  }

  .lt-magic-words span {
    opacity: 0;
  }

  .lt-magic-words span:last-child {
    opacity: 1;
  }

  .lt-dots i {
    opacity: .8;
  }
}

`;
