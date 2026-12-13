"use client";

import { useEffect, useRef } from "react";
import { type Crop, type Rotation, renderEdited, FULL_CROP } from "@/lib/image";

const MIN_SIZE = 0.1; // smallest crop box: 10% of the photo each way
const PREVIEW_MAX_EDGE = 1200;

type Handle = "move" | "nw" | "ne" | "sw" | "se";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// Shows the rotated photo with a crop box you can drag by its corners or middle.
export function PhotoEditor({
  img,
  rotation,
  crop,
  onCropChange,
  disabled,
}: {
  img: HTMLImageElement;
  rotation: Rotation;
  crop: Crop;
  onCropChange: (crop: Crop) => void;
  disabled?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: Handle; startX: number; startY: number; start: Crop } | null>(null);

  // Draw the whole rotated photo (uncropped) as the preview.
  useEffect(() => {
    const preview = renderEdited(img, rotation, FULL_CROP, PREVIEW_MAX_EDGE);
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = preview.width;
    canvas.height = preview.height;
    canvas.getContext("2d")?.drawImage(preview, 0, 0);
  }, [img, rotation]);

  function onPointerDown(handle: Handle) {
    return (e: React.PointerEvent) => {
      if (disabled) return;
      e.preventDefault();
      e.stopPropagation();
      (e.target as Element).setPointerCapture(e.pointerId);
      drag.current = { handle, startX: e.clientX, startY: e.clientY, start: crop };
    };
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    const frame = frameRef.current;
    if (!d || !frame) return;
    const rect = frame.getBoundingClientRect();
    const dx = (e.clientX - d.startX) / rect.width;
    const dy = (e.clientY - d.startY) / rect.height;
    const s = d.start;
    let { x, y, w, h } = s;

    if (d.handle === "move") {
      x = clamp(s.x + dx, 0, 1 - s.w);
      y = clamp(s.y + dy, 0, 1 - s.h);
    } else {
      const right = s.x + s.w;
      const bottom = s.y + s.h;
      if (d.handle === "nw" || d.handle === "sw") {
        x = clamp(s.x + dx, 0, right - MIN_SIZE);
        w = right - x;
      } else {
        w = clamp(s.w + dx, MIN_SIZE, 1 - s.x);
      }
      if (d.handle === "nw" || d.handle === "ne") {
        y = clamp(s.y + dy, 0, bottom - MIN_SIZE);
        h = bottom - y;
      } else {
        h = clamp(s.h + dy, MIN_SIZE, 1 - s.y);
      }
    }
    onCropChange({ x, y, w, h });
  }

  function onPointerUp() {
    drag.current = null;
  }

  const handleBase: React.CSSProperties = {
    position: "absolute",
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
    touchAction: "none",
    display: "grid",
    placeItems: "center",
    cursor: "nwse-resize",
  };
  const dot = (
    <span
      aria-hidden="true"
      style={{
        width: 18,
        height: 18,
        borderRadius: "50%",
        background: "#fffbf2",
        border: "3px solid #2e2a26",
        boxShadow: "0 1px 4px rgba(0,0,0,0.35)",
      }}
    />
  );

  return (
    <div
      ref={frameRef}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ position: "relative", width: "fit-content", maxWidth: "100%", margin: "0 auto", touchAction: "none", userSelect: "none", lineHeight: 0 }}
    >
      <div style={{ position: "relative", overflow: "hidden", border: "var(--line) solid var(--ink)" }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Preview of your sketch photo"
          // Capped at 60% of the screen height so there's room to scroll one-handed.
          style={{ maxWidth: "100%", maxHeight: "60vh", width: "auto", height: "auto", display: "block" }}
        />
        {/* The crop box; everything outside it is dimmed. */}
        <div
          data-testid="crop-box"
          onPointerDown={onPointerDown("move")}
          style={{
            position: "absolute",
            left: `${crop.x * 100}%`,
            top: `${crop.y * 100}%`,
            width: `${crop.w * 100}%`,
            height: `${crop.h * 100}%`,
            boxShadow: "0 0 0 9999px rgba(20,18,16,0.55)",
            outline: "2px dashed #fffbf2",
            outlineOffset: -2,
            cursor: disabled ? "default" : "move",
            touchAction: "none",
          }}
        />
      </div>
      {!disabled
        ? (["nw", "ne", "sw", "se"] as const).map((hnd) => (
            <div
              key={hnd}
              data-testid={`crop-${hnd}`}
              aria-label={`Drag to crop (${hnd} corner)`}
              onPointerDown={onPointerDown(hnd)}
              style={{
                ...handleBase,
                left: `${(hnd === "nw" || hnd === "sw" ? crop.x : crop.x + crop.w) * 100}%`,
                top: `${(hnd === "nw" || hnd === "ne" ? crop.y : crop.y + crop.h) * 100}%`,
                cursor: hnd === "nw" || hnd === "se" ? "nwse-resize" : "nesw-resize",
              }}
            >
              {dot}
            </div>
          ))
        : null}
    </div>
  );
}
