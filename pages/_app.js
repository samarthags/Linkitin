import "@fortawesome/fontawesome-free/css/all.min.css";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/sora";

import "../styles/fraame.css";

import Head from "next/head";

const palette = `
(function () {
  const themes = [
    "sky",
    "lilac",
    "mint",
    "rose",
    "ice",
    "periwinkle","peach","lemon","sage","orchid","sand"
  ];

  const key = "fraame_palette";
  const root = document.documentElement;

  let index = -1;

  try {
    index = themes.indexOf(
      sessionStorage.getItem(key)
    );
  } catch {}

  if (index < 0) {
    index = Math.floor(
      Math.random() * themes.length
    );
  } else {
    const navigation =
      performance.getEntriesByType?.("navigation")[0];

    if (navigation?.type === "reload") {
      index = (
        index +
        1 +
        Math.floor(
          Math.random() * (themes.length - 1)
        )
      ) % themes.length;
    }
  }

  root.dataset.palette = themes[index];

  try {
    sessionStorage.setItem(
      key,
      themes[index]
    );
  } catch {}

  function updateThemeColor() {
    const meta = document.querySelector(
      'meta[name="theme-color"]'
    );

    const color = getComputedStyle(root)
      .getPropertyValue("--surface")
      .trim();

    if (meta && color) {
      meta.content = color;
    }
  }

  window.addEventListener(
    "DOMContentLoaded",
    updateThemeColor
  );

  window.addEventListener(
    "pageshow",
    function (event) {
      if (event.persisted) {
        try {
          const saved = sessionStorage.getItem(key);

          if (themes.includes(saved)) {
            root.dataset.palette = saved;
          }
        } catch {}
      }

      updateThemeColor();
    }
  );
})();
`;

export default function App({
  Component,
  pageProps,
}) {
  return (
    <>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />

        <meta
          name="theme-color"
          content="#f4f9ff"
        />

        <meta
          name="color-scheme"
          content="light"
        />

        <script
          id="fraame-palette"
          dangerouslySetInnerHTML={{
            __html: palette,
          }}
        />
      </Head>

      <style jsx global>{`
        [data-palette=peach]{--surface:#fff6ef;--soft:#ffe6d5;--light:#ffbf97;--toneInk:#512634;--toneAccent:#993e27}
[data-palette=lemon]{--surface:#fffced;--soft:#fff2b9;--light:#efd77a;--toneInk:#39321b;--toneAccent:#795911}
[data-palette=sage]{--surface:#f4faf0;--soft:#dfefd5;--light:#accf98;--toneInk:#203822;--toneAccent:#356135}
[data-palette=orchid]{--surface:#fdf6ff;--soft:#f5e4fc;--light:#e5b1f0;--toneInk:#44204e;--toneAccent:#82438c}
[data-palette=sand]{--surface:#fcf8f0;--soft:#f1e7d7;--light:#e4cca6;--toneInk:#392a24;--toneAccent:#80523c}
        :root,
        html[data-palette] {
          --face: "DM Sans Variable",
            -apple-system,
            BlinkMacSystemFont,
            sans-serif;

          --mono: "Sora Variable",
            "DM Sans Variable",
            sans-serif;
        }

        html {
          color-scheme: light;
          -webkit-text-size-adjust: 100%;
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          background: var(--surface, #f4f9ff);
          color: var(--toneInk, #102d52);
          font-family: var(--face);
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          text-rendering: optimizeLegibility;
        }

        *,
        *::before,
        *::after {
          box-sizing: border-box;
        }

        button,
        input,
        textarea,
        select {
          font-family: inherit;
        }

        button,
        a {
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }

        button {
          cursor: pointer;
        }

        button:disabled {
          cursor: not-allowed;
        }

        img {
          max-width: 100%;
        }

        ::selection {
          background: var(--light, #b7d7ff);
          color: var(--toneInk, #102d52);
        }

        :focus-visible {
          outline: 2px solid
            var(--toneAccent, #23558e);
          outline-offset: 4px;
        }

        @media (max-width: 768px) {
          input,
          textarea,
          select {
            font-size: 16px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          html {
            scroll-behavior: auto;
          }
        }
      `}</style>

      <Component {...pageProps} />
    </>
  );
}

