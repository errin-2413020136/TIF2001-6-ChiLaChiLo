const crypto = require("node:crypto");
const multer = require("multer");
const { getSupabaseStorage, getBucketName } = require("../config/supabase-storage");

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const SIGNED_URL_TTL = Math.min(
  Math.max(Number(process.env.SUPABASE_SIGNED_URL_TTL) || 300, 60),
  3600
);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return callback(new Error("FORMAT_FILE_TIDAK_DIDUKUNG"));
    }
    return callback(null, true);
  },
});

function detectImageExtension(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpg";
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) return "webp";
  return null;
}

async function uploadImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "Pilih satu file gambar untuk diunggah." });
  }

  const extension = detectImageExtension(req.file.buffer);
  if (!extension) {
    return res.status(415).json({ message: "Isi file bukan gambar JPEG, PNG, atau WebP yang valid." });
  }

  const storage = getSupabaseStorage();
  const bucket = getBucketName();
  const objectPath = `uploads/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;

  try {
    const { error: uploadError } = await storage
      .from(bucket)
      .upload(objectPath, req.file.buffer, {
        contentType: `image/${extension === "jpg" ? "jpeg" : extension}`,
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase Storage upload failed:", uploadError.message);
      return res.status(502).json({ message: "Gagal menyimpan gambar ke Supabase Storage." });
    }

    const { data, error: signedUrlError } = await storage
      .from(bucket)
      .createSignedUrl(objectPath, SIGNED_URL_TTL);

    if (signedUrlError) {
      console.error("Supabase signed URL failed:", signedUrlError.message);
      return res.status(502).json({ message: "Gambar tersimpan, tetapi URL sementara gagal dibuat.", path: objectPath });
    }

    return res.status(201).json({
      message: "Gambar berhasil diunggah.",
      bucket,
      path: objectPath,
      signedUrl: data.signedUrl,
      expiresIn: SIGNED_URL_TTL,
    });
  } catch (error) {
    console.error("Supabase Storage error:", error.message);
    return res.status(500).json({ message: "Layanan penyimpanan belum dapat digunakan." });
  }
}

module.exports = { upload, uploadImage, detectImageExtension };
