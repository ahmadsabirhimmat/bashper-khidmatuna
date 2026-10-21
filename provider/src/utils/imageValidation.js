// MAX_IMAGE_BYTES is the largest photo the form will accept: 5 MB. The API uses the same limit.
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

// ALLOWED_IMAGE_MIME_TYPES is the list of image types the browser may report for an accepted file.
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/pjpeg",
  "image/jfif",
  "image/png",
  "image/webp",
  "image/gif",
];

// ALLOWED_IMAGE_ACCEPT is the accept attribute on the file input.
// It lists MIME types and extensions so the file picker offers JPG, PNG, WEBP, GIF, and JFIF.
export const ALLOWED_IMAGE_ACCEPT =
  "image/jpeg,image/jpg,image/pjpeg,image/jfif,image/png,image/webp,image/gif,.jpg,.jpeg,.jfif,.png,.webp,.gif";

// validateProviderImage checks a chosen photo before it is uploaded.
// file is the File from the input. translate picks the English, Pashto, or Dari error text.
// The result is { ok: true } or { ok: false, message }.
export const validateProviderImage = (file, translate = (en) => en) => {
  // No file is valid. The photo is optional on the contact form.
  if (!file) {
    return { ok: true };
  }

  // mime represents the MIME type of the file, which is a standardized way to indicate the nature and format of a file (e.g., 'image/png', 'image/jpeg').
  // The browser provides this information via the file.type property.
  // name is the file name (lowercased); it's used for .jfif because MIME detection for this extension is unreliable in some browsers.
  const mime = (file.type || "").toLowerCase();
  const name = (file.name || "").toLowerCase();
  // isJfif becomes true if the file name ends with '.jfif'; this is a workaround for browsers that don't report the correct MIME type.
  const isJfif = name.endsWith(".jfif");
  // isAllowedMime checks if the MIME type is included in the list of types that are allowed for upload.
  const isAllowedMime = ALLOWED_IMAGE_MIME_TYPES.includes(mime);

  if (!isAllowedMime && !isJfif) {
    return {
      ok: false,
      message: translate(
        "Only JPG, JPEG, JFIF, PNG, WEBP, or GIF images are allowed.",
        "یوازې JPG، JPEG، JFIF، PNG، WEBP یا GIF انځورونه اجازه لري.",
        "فقط تصاویر JPG، JPEG، JFIF، PNG، WEBP یا GIF مجاز هستند."
      ),
    };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      message: translate(
        "The image size must be under 5 MB.",
        "د انځور اندازه باید تر ۵ مېګابایټ لږه وي.",
        "حجم تصویر باید کمتر از ۵ مگابایت باشد."
      ),
    };
  }

  return { ok: true };
};
