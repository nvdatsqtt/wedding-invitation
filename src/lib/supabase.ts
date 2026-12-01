import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const SUPABASE_MEDIA_BUCKET = "wedding-media";

/**
 * Kiểm tra hệ thống đã được cấu hình đủ biến môi trường Supabase để dùng chế độ Production hay chưa.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(url && serviceKey);
}

/**
 * Tạo Supabase Client với quyền Service Role dùng riêng ở phía Server (Route Handlers & Server Components).
 * Không bao giờ import module này vào Client Component.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}
