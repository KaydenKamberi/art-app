// Photo processing in the browser: orientation, rotation, crop, compression, thumbnails.

export type Rotation = 0 | 90 | 180 | 270;
// Crop box as fractions (0–1) of the rotated image.
export type Crop = { x: number; y: number; w: number; h: number };

export const FULL_MAX_EDGE = 2000;
export const THUMB_MAX_EDGE = 480;

// Loads a photo file. Browsers apply the camera's EXIF orientation when an <img>
// is drawn to a canvas, so sideways phone photos come out upright.
export function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error(
          "This phone can't open that photo format. Try taking the photo again, or pick a JPEG.",
        ),
      );
    };
    img.src = url;
  });
}

export function rotatedSize(img: HTMLImageElement, rotation: Rotation) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  return rotation === 90 || rotation === 270 ? { width: h, height: w } : { width: w, height: h };
}

// Draws the rotated, cropped photo onto a new canvas no bigger than maxEdge.
export function renderEdited(
  img: HTMLImageElement,
  rotation: Rotation,
  crop: Crop,
  maxEdge: number,
): HTMLCanvasElement {
  const { width: rw, height: rh } = rotatedSize(img, rotation);
  const cropW = Math.max(1, crop.w * rw);
  const cropH = Math.max(1, crop.h * rh);
  const scale = Math.min(1, maxEdge / Math.max(cropW, cropH));

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(cropW * scale));
  canvas.height = Math.max(1, Math.round(cropH * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Couldn't process the photo on this device.");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.scale(scale, scale);
  ctx.translate(-crop.x * rw, -crop.y * rh);
  ctx.translate(rw / 2, rh / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return canvas;
}

// Shrinks an already-edited canvas (used for thumbnails).
export function downscale(source: HTMLCanvasElement, maxEdge: number): HTMLCanvasElement {
  const scale = Math.min(1, maxEdge / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Couldn't process the photo on this device.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Couldn't compress the photo."))),
      "image/jpeg",
      quality,
    );
  });
}

export const FULL_CROP: Crop = { x: 0, y: 0, w: 1, h: 1 };

// Rotating 90° turns the crop box with the photo, so the same area stays selected.
export function rotateCrop(crop: Crop, direction: "left" | "right"): Crop {
  if (direction === "right") {
    return { x: 1 - crop.y - crop.h, y: crop.x, w: crop.h, h: crop.w };
  }
  return { x: crop.y, y: 1 - crop.x - crop.w, w: crop.h, h: crop.w };
}

export function nextRotation(rotation: Rotation, direction: "left" | "right"): Rotation {
  const step = direction === "right" ? 90 : 270;
  return ((rotation + step) % 360) as Rotation;
}
