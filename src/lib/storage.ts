import { createBrowserClient } from "@/lib/supabase";

/**
 * Upload a file to Supabase Storage and return the public URL.
 * Browser-only (uses createBrowserClient). Returns null on failure without throwing.
 * Intended for client-side uploads (UPI screenshots, match proofs, etc.).
 */
export async function uploadToStorage(input: {
  bucket: string;
  file: File;
  path?: string;
}): Promise<{ url: string | null; error: string | null }> {
  const supabase = createBrowserClient();
  if (!supabase) {
    return { url: null, error: "Supabase not configured for file upload" };
  }

  const fileName = input.path ?? `${Date.now()}-${input.file.name.replace(/\s+/g, "_")}`;

  const { error } = await supabase.storage.from(input.bucket).upload(fileName, input.file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (error) {
    return { url: null, error: error.message ?? "Upload failed" };
  }

  const { data } = supabase.storage.from(input.bucket).getPublicUrl(fileName);
  return { url: data.publicUrl, error: null };
}
