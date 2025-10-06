"use client";

import { useEffect, useRef, useState } from "react";

export default function Page() {
  // State for meme configuration
  const [imageSrc, setImageSrc] = useState(null); // File upload (DataURL)
  const [position, setPosition] = useState("center"); // left | center | right
  const [textTop, setTextTop] = useState("");
  const [textCenter, setTextCenter] = useState("");
  const [textBottom, setTextBottom] = useState("");
  const [textLeft, setTextLeft] = useState("");
  const [textRight, setTextRight] = useState("");
  const [renderKey, setRenderKey] = useState(0); // trigger re-render of canvas drawing
  const [showGallery, setShowGallery] = useState(false);
  const [selectingSrc, setSelectingSrc] = useState(null);
  const [fontFamily, setFontFamily] = useState("Impact, Arial Black, system-ui, sans-serif");
  const fontOptions = [
    { label: "Impact (Default)", value: "Impact, Arial Black, system-ui, sans-serif" },
    { label: "Arial Black", value: "'Arial Black', Impact, Arial, sans-serif" },
    { label: "Comic Sans MS", value: "'Comic Sans MS', 'Comic Sans', cursive, system-ui, sans-serif" },
    { label: "Arial", value: "Arial, Helvetica, system-ui, sans-serif" },
    { label: "Times New Roman", value: "'Times New Roman', Times, serif" }
  ];
  const [textColor, setTextColor] = useState("#ffffff");
  const colorOptions = [
    { label: "White", value: "#ffffff" },
    { label: "Black", value: "#000000" },
    { label: "Red", value: "#ff0000" },
    { label: "Blue", value: "#0000ff" },
    { label: "Green", value: "#008000" },
    { label: "Yellow", value: "#ffff00" },
    { label: "Orange", value: "#ffa500" },
    { label: "Purple", value: "#800080" },
    { label: "Pink", value: "#ffc0cb" },
    { label: "Cyan", value: "#00ffff" },
    { label: "Magenta", value: "#ff00ff" }
  ];
  const [aspect, setAspect] = useState(1);
  const presetImages = ["/images/G.png", "/images/gawgwa.png", "/images/me.png", "/images/mind.jpg","/images/army.jpg","/images/com.jpg","/images/com.jpg","/images/f.jpg"
    ,"/images/G.jpg","/images/l.jpg","/images/ok.jpg","/images/op.jpg","/images/sh.jpg","/images/sigm.jpg","/images/sigma.jpg","/images/tok.jpg","/images/willem.jpg"
  ];  // from public/images
  const uniquePresetImages = Array.from(new Set(presetImages));

  const canvasRef = useRef(null);
  const uploadRef = useRef(null);
  const topInputRef = useRef(null);

  // Load image from chosen source
  const loadImage = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.crossOrigin = "anonymous"; // keep canvas untainted when possible
      img.src = src;
    });

  // Draw meme to canvas
  const drawMeme = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background color when no image yet
    ctx.fillStyle = "#e5e7eb"; // gray-200
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (imageSrc) {
      try {
        const img = await loadImage(imageSrc);
        // Fit image into canvas preserving aspect ratio
        const cw = canvas.width;
        const ch = canvas.height;
        const ir = img.width / img.height;
        const cr = cw / ch;
        let dw, dh, dx, dy;
        if (ir > cr) {
          // image is wider than canvas
          dh = ch;
          dw = dh * ir;
          dx = (cw - dw) / 2;
          dy = 0;
        } else {
          // image is taller than canvas
          dw = cw;
          dh = dw / ir;
          dx = 0;
          dy = (ch - dh) / 2;
        }
        ctx.drawImage(img, dx, dy, dw, dh);
      } catch (e) {
        // If external URL blocks CORS, keep the gray background
        console.warn("Image load failed:", e);
      }
    }

    // Draw text with meme style
    const base = Math.max(canvas.width, canvas.height);
    const topSize = Math.floor(base * 0.07);
    const midSize = Math.floor(base * 0.06);
    const bottomSize = Math.floor(base * 0.07);

    const effFamily = fontFamily === "none" ? "Impact, Arial Black, system-ui, sans-serif" : fontFamily;
    const effColor = textColor === "none" ? "#ffffff" : textColor;

    const drawOutlinedText = (text, x, y, size, align = "center") => {
      if (!text) return;
      ctx.save();
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.font = `700 ${size}px ${effFamily}`;
      // stroke for outline
      ctx.lineWidth = Math.ceil(size / 10);
      ctx.strokeStyle = "#000";
      ctx.miterLimit = 2;
      ctx.lineJoin = "round";
      ctx.strokeText(text, x, y);
      // fill
      ctx.fillStyle = effColor;
      ctx.fillText(text, x, y);
      ctx.restore();
    };

    const pad = Math.floor(canvas.height * 0.06);
    const alignX = (() => {
      if (position === "left") return { x: pad, align: "left" };
      if (position === "right") return { x: canvas.width - pad, align: "right" };
      return { x: canvas.width / 2, align: "center" };
    })();
    const drawAligned = position !== "none";

    // Top text
    if (drawAligned && textTop.trim()) {
      const lines = wrapText(ctx, textTop.toUpperCase(), canvas.width * 0.9, `700 ${topSize}px ${effFamily}`);
      lines.forEach((line, i) =>
        drawOutlinedText(line, alignX.x, pad + i * (topSize + 6), topSize, alignX.align)
      );
    }

    // Center text
    if (drawAligned && textCenter.trim()) {
      drawOutlinedText(textCenter, alignX.x, canvas.height / 2, midSize, alignX.align);
    }

    // Bottom text
    if (drawAligned && textBottom.trim()) {
      drawOutlinedText(textBottom, alignX.x, canvas.height - pad, bottomSize, alignX.align);
    }

    // Left/Right labels (fixed positions)
    const lrY = Math.min(canvas.height - pad - midSize * 0.2, Math.max(pad + midSize, Math.floor(canvas.height * 0.65)));
    if (textLeft.trim()) {
      drawOutlinedText(textLeft, Math.floor(canvas.width * 0.25), lrY, midSize, "center");
    }
    if (textRight.trim()) {
      drawOutlinedText(textRight, Math.floor(canvas.width * 0.75), lrY, midSize, "center");
    }
  };

  // Utility: wrap text to fit width
  function wrapText(ctx, text, maxWidth, font) {
    ctx.save();
    ctx.font = font;
    const words = text.split(/\s+/);
    const lines = [];
    let current = "";
    for (let w of words) {
      const test = current ? `${current} ${w}` : w;
      const { width } = ctx.measureText(test);
      if (width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    ctx.restore();
    return lines;
  }

  // Redraw on changes via renderKey
  useEffect(() => {
    drawMeme();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [renderKey]);

  // Update canvas aspect ratio based on image
  useEffect(() => {
    let cancelled = false;
    if (!imageSrc) {
      setAspect(1);
      return;
    }
    loadImage(imageSrc)
      .then((img) => {
        if (!cancelled && img && img.width && img.height) {
          setAspect(img.width / img.height || 1);
        }
      })
      .catch(() => setAspect(1));
    return () => {
      cancelled = true;
    };
  }, [imageSrc]);

  // Keep canvas resolution crisp on resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const baseWidth = 600; // logical drawing width
      const ratio = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
      const container = canvas.parentElement;
      const cssWidth = Math.min(baseWidth, container?.clientWidth || baseWidth);
      const cssHeight = Math.max(1, Math.round(cssWidth / aspect)); // keep image aspect
      canvas.style.width = cssWidth + "px";
      canvas.style.height = cssHeight + "px";
      canvas.width = Math.floor(cssWidth * ratio);
      canvas.height = Math.floor(cssHeight * ratio);
      setRenderKey((k) => k + 1);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [aspect]);

  // Close gallery on Escape
  useEffect(() => {
    if (!showGallery) return;
    const onKey = (e) => {
      if (e.key === "Escape") setShowGallery(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showGallery]);

  // Handlers
  const onUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImageSrc(ev.target.result);
      setRenderKey((k) => k + 1);
    };
    reader.readAsDataURL(file);
  };

  const onSelectPreset = (src) => {
    setSelectingSrc(src);
    setImageSrc(src);
    setRenderKey((k) => k + 1);
    // brief delay so the click animation is visible
    setTimeout(() => {
      setShowGallery(false);
      setSelectingSrc(null);
    }, 180);
  };

  const onGenerate = (e) => {
    e?.preventDefault?.();
    setRenderKey((k) => k + 1);
  };

  const onReset = () => {
    setImageSrc(null);
    setPosition("center");
    setTextTop("");
    setTextCenter("");
    setTextBottom("");
    setTextLeft("");
    setTextRight("");
    if (uploadRef.current) uploadRef.current.value = "";
    setRenderKey((k) => k + 1);
  };

  const onDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "meme.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const onEdit = () => {
    try {
      topInputRef.current?.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {}
  };

  return (
    <main className="min-h-screen w-full">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-center text-3xl font-bold tracking-tight text-white">Meme Maker</h1>
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Left control panel */}
          <section className="meme-surface bg-white/80 ring-1 ring-gray-200 p-6">
            <form onSubmit={onGenerate} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-700">Controls</h2>
              </div>

              <div>
                <input
                  ref={uploadRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onUpload}
                />
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => uploadRef.current?.click()}
                    className="w-full rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-white shadow hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Upload Image
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGallery((s) => !s)}
                    className="w-full rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-white shadow hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Memes Images
                  </button>
                </div>
                {showGallery && (
                  <div className="fixed inset-0 z-50">
                    <div
                      className="absolute inset-0 bg-black/50"
                      onClick={() => setShowGallery(false)}
                    />
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                      <div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-gray-200">
                        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                          <h3 className="text-sm font-semibold text-gray-800">Choose a meme image</h3>
                          <button
                            type="button"
                            onClick={() => setShowGallery(false)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                            title="Close"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <path d="M6 6l12 12M18 6l-12 12" strokeLinecap="round" />
                            </svg>
                            <span className="sr-only">Close</span>
                          </button>
                        </div>
                        <div className="p-4 max-h-96 overflow-y-auto">
                          <div className="grid grid-cols-3 gap-3">
                            {uniquePresetImages.map((src) => (
                              <button
                                key={src}
                                type="button"
                                onClick={() => onSelectPreset(src)}
                                className={`relative overflow-hidden rounded-md ring-1 ring-gray-200 transition-all duration-200 ease-out hover:ring-blue-500 hover:shadow-md transform hover:scale-95 ${selectingSrc === src ? 'ring-blue-500 scale-95' : ''}`}
                                title={src.split('/')?.pop?.() || 'image'}
                                aria-selected={selectingSrc === src}
                              >
                                <img src={src} alt={src.split('/')?.pop?.() || 'image'} className="h-24 w-full object-cover" />
                                {selectingSrc === src && (
                                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                    <span className="h-10 w-10 rounded-full bg-blue-500/40 animate-ping" />
                                  </span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">Text Position</label>
                  <select
                    value={position}
                    onChange={(e) => { setPosition(e.target.value); setRenderKey((k) => k + 1); }}
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="none">None</option>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">Font Style</label>
                  <select
                    value={fontFamily}
                    onChange={(e) => { setFontFamily(e.target.value); setRenderKey((k) => k + 1); }}
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="none">None</option>
                    {fontOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">Text Color</label>
                  <select
                    value={textColor}
                    onChange={(e) => { setTextColor(e.target.value); setRenderKey((k) => k + 1); }}
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="none">None</option>
                    {colorOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="sr-only">Text Top</label>
                <input
                  ref={topInputRef}
                  value={textTop}
                  onChange={(e) => setTextTop(e.target.value)}
                  placeholder="Text Top"
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="sr-only">Text Center</label>
                <input
                  value={textCenter}
                  onChange={(e) => setTextCenter(e.target.value)}
                  placeholder="Text Center"
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="sr-only">Text Bottom</label>
                <input
                  value={textBottom}
                  onChange={(e) => setTextBottom(e.target.value)}
                  placeholder="Text Bottom"
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="sr-only">Left Text</label>
                  <input
                    value={textLeft}
                    onChange={(e) => setTextLeft(e.target.value)}
                    placeholder="Left Text"
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="sr-only">Right Text</label>
                  <input
                    value={textRight}
                    onChange={(e) => setTextRight(e.target.value)}
                    placeholder="Right Text"
                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-white shadow hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Generate Meme
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="rounded-md bg-gray-300 px-4 py-2 text-gray-800 shadow hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400"
                >
                  Reset
                </button>
              </div>
            </form>
          </section>

          {/* Right preview panel */}
          <section className="meme-surface bg-white/80 ring-1 ring-gray-200 p-6">
            <h2 className="text-center text-lg font-semibold text-gray-700">Display Meme</h2>
            <div className="mt-4 flex flex-col items-center gap-4">
              <div className="w-full max-w-lg">
                <div className="relative mx-auto w-full overflow-hidden rounded-xl bg-gray-200">
                  <canvas ref={canvasRef} className="block h-full w-full" />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <IconButton label="Download" onClick={onDownload}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-blue-600 group-hover:text-blue-700">
                    <path d="M12 3a1 1 0 0 1 1 1v8.586l2.293-2.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4A1 1 0 0 1 8.293 10.293L10.586 12.586V4a1 1 0 0 1 1-1Z"/>
                    <path d="M4 15a1 1 0 0 1 1 1v2h14v-2a1 1 0 1 1 2 0v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z"/>
                  </svg>
                </IconButton>
                <IconButton label="Edit" onClick={onEdit}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-amber-600 group-hover:text-amber-700">
                    <path d="M12 20h8" />
                    <path d="M16.5 3.5l4 4-11 11-4.5 1.5 1.5-4.5 10-10z" />
                  </svg>
                </IconButton>
                <IconButton label="Reset" onClick={onReset}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-red-600 group-hover:text-red-700">
                    <path d="M3 2v6h6" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M3 13a9 9 0 1 0 3-7.3L3 8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </IconButton>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className="inline-flex items-center justify-center group rounded-full bg-white p-3 text-gray-700 shadow ring-1 ring-gray-200 hover:bg-gray-50"
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  );
}
