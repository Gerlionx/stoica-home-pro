/**
 * Re-encode an image in the browser so EXIF orientation is applied into the
 * pixel data (phone photos often look flipped/rotated until this runs).
 */
export async function normalizeImageFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file, {
      // Apply EXIF orientation into the bitmap pixels.
      imageOrientation: "from-image",
    } as ImageBitmapOptions);

    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();

    const preferJpeg = file.type === "image/jpeg" || file.type === "image/jpg" || file.type === "image/heic" || file.type === "image/heif";
    const mime = preferJpeg ? "image/jpeg" : file.type === "image/png" ? "image/png" : "image/webp";
    const quality = mime === "image/png" ? undefined : 0.92;

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), mime, quality);
    });
    if (!blob) return file;

    const base = file.name.replace(/\.[^.]+$/, "") || "photo";
    const ext = mime === "image/jpeg" ? ".jpg" : mime === "image/png" ? ".png" : ".webp";
    return new File([blob], `${base}${ext}`, { type: mime, lastModified: Date.now() });
  } catch {
    return file;
  }
}

export async function normalizeImageFiles(files: FileList | File[]): Promise<File[]> {
  const list = Array.from(files);
  return Promise.all(list.map((f) => normalizeImageFile(f)));
}
