// Phone photos are often 4-12 MB. On mobile data that blows through the 15 s request
// timeout (or the server's size limit), which showed up as "Failed to upload image".
// Shrinks to max 1280px JPEG (~200-500 KB). Falls back to the original file on any problem.
export async function compressImage(file, { maxSize = 1280, quality = 0.82 } = {}) {
  try {
    if (!file?.type?.startsWith("image/") || file.type === "image/gif") return file;
    if (file.size < 400 * 1024) return file; // already small

    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();

    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
    if (!blob || blob.size >= file.size) return file;
    const name = (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], name, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

// Pulls the most useful message out of an axios error.
export function apiErrorMessage(err, fallback = "Something went wrong") {
  if (err?.code === "ECONNABORTED") return "The upload timed out. Check your connection and try again.";
  if (!err?.response) return "No connection to the server. Check your internet and try again.";
  const raw = err.response.data;
  const msg =
    raw?.message?.[0] && Array.isArray(raw.message) ? raw.message.join(", ")
    : raw?.message || raw?.error || (typeof raw === "string" && raw.length < 200 ? raw : null) || fallback;
  return `${msg} (${err.response.status})`;
}
