export default defineNuxtRouteMiddleware(async (to) => {
  // 🚫 Supabase client does not exist on server
  if (process.server) return;

  const { $supabase } = useNuxtApp();

  // Only guard admin routes
  if (!to.path.startsWith("/admin")) return;

  // Allow public access to /admin (login page)
  if (to.path === "/admin") return;

  // Get auth session (client-side only)
  const {
    data: { session },
  } = await $supabase.auth.getSession();

  // Not logged in → redirect to admin login
  if (!session) {
    return navigateTo("/admin");
  }

  // Check admin flag
  const { data: user, error } = await $supabase
    .from("users")
    .select("admin")
    .eq("user_id", session.user.id)
    .single();

  // Not admin → kick out
  if (error || user?.admin !== true) {
    return navigateTo("/");
  }
});
