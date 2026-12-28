import { useRef, useEffect } from "react";
export default function CarbonSculpture({ opening }) {
  const canvasRef = useRef(null);
  const openingRef = useRef(false);
  const openingTimeRef = useRef(0);

  useEffect(() => {
    openingRef.current = opening;

    if (opening) {
      openingTimeRef.current = performance.now();
    }
  }, [opening]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d", {
      alpha: false,
    });

    if (!ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let reduced = motion.matches;
    let frameId = 0;
    let visible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let lastFrame = 0;
    let animationTime = 0;
    let destroyed = false;

    function resize() {
      const bounds = canvas.getBoundingClientRect();

      width = bounds.width;
      height = bounds.height;

      dpr = Math.min(window.devicePixelRatio || 1, 1.75);

      canvas.width = Math.max(1, Math.round(width * dpr));

      canvas.height = Math.max(1, Math.round(height * dpr));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;

    resizeObserver?.observe(canvas);

    window.addEventListener("resize", resize);

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
            },
            {
              rootMargin: "100px",
            },
          )
        : null;

    observer?.observe(canvas);

    function updateMotion(event) {
      reduced = event.matches;
    }

    motion.addEventListener?.("change", updateMotion);

    function projectPoint(u, v, t, expansion) {
      const radius =
        1 + 0.24 * Math.cos(5 * u + t * 2) + 0.14 * Math.sin(v * 3 + t);

      let x = Math.cos(u) * radius * (0.55 + 0.45 * Math.cos(v));

      let y = Math.sin(v) * 0.95 + 0.17 * Math.sin(3 * u + t);

      let z = Math.sin(u) * radius * (0.55 + 0.45 * Math.cos(v));

      const rotation = t * 0.8 + expansion * 2.8;

      const rotatedX = x * Math.cos(rotation) - z * Math.sin(rotation);

      z = x * Math.sin(rotation) + z * Math.cos(rotation);

      x = rotatedX;

      const tilt = 0.45 * Math.sin(t);

      const rotatedY = y * Math.cos(tilt) - z * Math.sin(tilt);

      z = y * Math.sin(tilt) + z * Math.cos(tilt);

      y = rotatedY;

      return { x, y, z };
    }

    function draw(now) {
      if (!width || !height) return;

      const elapsed = now - openingTimeRef.current;

      const openingProgress = openingRef.current
        ? Math.min(elapsed / 850, 1)
        : 0;

      const expansion = reduced ? 0 : 1 - Math.pow(1 - openingProgress, 3);

      const t = reduced ? 0 : animationTime * 0.00045;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = "#080808";

      ctx.fillRect(0, 0, width, height);

      const centerX = width * (0.79 - 0.29 * expansion);

      const centerY = height * 0.48;

      const scale = height * (0.68 + 0.85 * expansion);

      const glow = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        height * 1.4,
      );

      glow.addColorStop(0, "#252527");
      glow.addColorStop(0.5, "#111113");
      glow.addColorStop(1, "#080808");

      ctx.fillStyle = glow;

      ctx.fillRect(0, 0, width, height);

      const columns = width < 380 ? 28 : 36;
      const rows = width < 380 ? 12 : 15;

      const points = [];
      const faces = [];

      for (let i = 0; i <= columns; i++) {
        points[i] = [];

        for (let j = 0; j <= rows; j++) {
          points[i][j] = projectPoint(
            (i / columns) * Math.PI * 2,
            (j / rows) * Math.PI * 2,
            t,
            expansion,
          );
        }
      }

      for (let i = 0; i < columns; i++) {
        for (let j = 0; j < rows; j++) {
          const p = [
            points[i][j],
            points[i + 1][j],
            points[i + 1][j + 1],
            points[i][j + 1],
          ];

          const a = p[1];
          const b = p[0];
          const c = p[2];

          const ax = a.x - b.x;
          const ay = a.y - b.y;
          const az = a.z - b.z;

          const bx = c.x - b.x;
          const by = c.y - b.y;
          const bz = c.z - b.z;

          const nx = ay * bz - az * by;
          const ny = az * bx - ax * bz;
          const nz = ax * by - ay * bx;

          const length = Math.hypot(nx, ny, nz) || 1;

          const light = Math.abs((nx * 0.5 - ny * 0.65 + nz * 0.55) / length);

          faces.push({
            points: p,
            light,
            depth: p.reduce((sum, item) => sum + item.z, 0) / 4,
          });
        }
      }

      faces.sort((a, b) => a.depth - b.depth);

      for (const face of faces) {
        ctx.beginPath();

        face.points.forEach((p, index) => {
          const perspective = 3.5 / (3.5 - p.z);

          const x = centerX + p.x * scale * perspective;

          const y = centerY + p.y * scale * perspective;

          if (index === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });

        ctx.closePath();

        const shade = Math.round(12 + Math.pow(face.light, 2.6) * 110);

        ctx.fillStyle = `rgb(${shade},${shade},${shade + 2})`;

        ctx.fill();

        ctx.strokeStyle = `rgba(220,220,230,${0.025 + face.light * 0.08})`;

        ctx.lineWidth = 0.5;

        ctx.stroke();
      }
    }

    function frame(now) {
      if (destroyed) return;

      frameId = requestAnimationFrame(frame);

      if (!visible || document.hidden || !width || !height) {
        lastFrame = now;
        return;
      }

      // Limit rendering to approximately 30 FPS.
      // This reduces mobile CPU and battery usage.
      const delta = now - lastFrame;

      if (delta < 1000 / 30) return;

      animationTime += Math.min(delta, 50);
      lastFrame = now;

      draw(now);
    }

    frameId = requestAnimationFrame(frame);

    return () => {
      destroyed = true;

      cancelAnimationFrame(frameId);

      resizeObserver?.disconnect();
      observer?.disconnect();

      window.removeEventListener("resize", resize);

      motion.removeEventListener?.("change", updateMotion);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="carbon-canvas" aria-hidden="true" />
  );
}
