const { createClient } = require("@supabase/supabase-js");

let supabase;

function getSupabaseStorage() {
  const { SUPABASE_URL } = process.env;
  // Prefer the current secret key; keep legacy service_role as a migration fallback.
  const secretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !secretKey) {
    throw new Error("Konfigurasi Supabase Storage belum lengkap.");
  }

  if (!supabase) {
    supabase = createClient(SUPABASE_URL, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return supabase.storage;
}

function getBucketName() {
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;
  if (!bucket) throw new Error("SUPABASE_STORAGE_BUCKET belum diatur.");
  return bucket;
}

module.exports = { getSupabaseStorage, getBucketName };
