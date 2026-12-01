import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

let publicClient = null;
let adminClient = null;

export function isSupabaseConfigured() {
  return Boolean(env.supabaseUrl && env.supabaseAnonKey);
}

export function getSupabasePublicClient() {
  if (!isSupabaseConfigured()) return null;
  if (!publicClient) {
    publicClient = createClient(env.supabaseUrl, env.supabaseAnonKey);
  }
  return publicClient;
}

export function getSupabaseAdminClient() {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) return null;
  if (!adminClient) {
    adminClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return adminClient;
}

/**
 * Verify a Supabase JWT when Supabase is configured.
 */
export async function verifySupabaseToken(token) {
  const client = getSupabaseAdminClient() || getSupabasePublicClient();
  if (!client || !token) return null;

  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
}

const CROP_BUCKET = 'crop-doctor-images';

export async function uploadCropImageAndSaveAnalysis({ file, crop, description, result, isDemo }) {
  const admin = getSupabaseAdminClient();
  if (!admin || !file) {
    return { uploaded: false, dbSaved: false, reason: 'Supabase admin client not configured.' };
  }

  let uploaded = false;
  let publicUrl = null;
  let storagePath = null;
  let dbSaved = false;

  try {
    // Ensure bucket exists
    const { data: bucketInfo } = await admin.storage.getBucket(CROP_BUCKET);
    if (!bucketInfo) {
      await admin.storage.createBucket(CROP_BUCKET, { public: true });
    }

    const safeName = String(file.originalname || 'crop.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
    storagePath = `uploads/${Date.now()}-${safeName}`;

    const { error: uploadErr } = await admin.storage
      .from(CROP_BUCKET)
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (!uploadErr) {
      uploaded = true;
      const { data: urlData } = admin.storage.from(CROP_BUCKET).getPublicUrl(storagePath);
      publicUrl = urlData?.publicUrl || null;
    }
  } catch (err) {
    console.warn('Supabase storage upload skipped:', err?.message || err);
  }

  try {
    const { error: dbErr } = await admin.from('crop_doctor_analyses').insert({
      crop,
      description: description || '',
      image_bucket: CROP_BUCKET,
      image_path: storagePath,
      image_url: publicUrl,
      analysis_result: result,
      is_demo: Boolean(isDemo),
    });
    if (!dbErr) {
      dbSaved = true;
    }
  } catch (err) {
    console.warn('Supabase crop_doctor_analyses insert skipped:', err?.message || err);
  }

  return {
    uploaded,
    dbSaved,
    bucket: CROP_BUCKET,
    path: storagePath,
    publicUrl,
  };
}
