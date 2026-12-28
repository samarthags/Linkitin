import { useEffect, useState } from "react";

export default function QR({ url }) {
  const [image, setImage] = useState("");
  useEffect(() => {
    let live = true;
    setImage("");
    (async () => {
      const qr = await import("qrcode");
      const ink = "#16191d";
      const symbol = await qr.default.toCanvas(url, {
        width: 720,
        margin: 5,
        errorCorrectionLevel: "H",
        color: { dark: ink, light: "#ffffff" },
      });
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 960;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 800, 960);
      ctx.drawImage(symbol, 40, 110);
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.font = "bold 64px sans-serif";
      ctx.fillText("Linkitin", 400, 92);
      ctx.font = "bold 35px sans-serif";
      ctx.fillText(url.split("://").pop(), 400, 881, 720);
      if (live) setImage(canvas.toDataURL());
    })().catch(() => {
      if (live) setImage("error");
    });
    return () => {
      live = false;
    };
  }, [url]);
  return (
    <div
      style={{
        display: "grid",
        justifyItems: "center",
        gap: 12,
        padding: "18px 0",
      }}
    >
      {!image ? (
        "Drawing code…"
      ) : image === "error" ? (
        "Couldn’t draw the QR code. Copy the link instead."
      ) : (
        <>
          <img
            alt="Profile QR code"
            src={image}
            style={{ width: 230, maxWidth: "100%", height: "auto" }}
          />
          <a
            href={image}
            download="Linkitin.png"
            style={{
              fontWeight: 650,
              display: "inline-flex",
              gap: 10,
              alignItems: "center",
              background: "#1b2028",
              borderRadius: 32,
              color: "white",
              padding: "14px 22px",
              fontSize: 14,
              textDecoration: "none",
            }}
          >
            <i className="fas fa-download" /> Download QR · PNG
          </a>
        </>
      )}
    </div>
  );
}
