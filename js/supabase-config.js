const SUPABASE_URL = "https://qdilnwzyoioihathjlqp.supabase.co/";

const SUPABASE_PUBLIC_KEY = "sb_publishable_jjpvxn46wRR0R-GUXS6Z7g_O1At42Hs";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLIC_KEY,
    {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
        }
    }
);















