let currentUser = null;
let currentUserProfile = null;

// Check whether the user is logged in and active
async function checkUserPermission() {

    const { data: { session }, error } =
        await supabaseClient.auth.getSession();

    if (error || !session) {
        window.location.href = "login.html";
        return false;
    }

    // Get the user's profile from Supabase
    const { data: profile, error: profileError } =
        await supabaseClient
            .from("profiles")
            .select("id, role, is_active")
            .eq("id", session.user.id)
            .single();

    if (profileError || !profile || !profile.is_active) {
        console.error("Profile error:", profileError);

        await supabaseClient.auth.signOut();

        alert("Your account is inactive or your profile could not be found.");

        window.location.href = "login.html";
        return false;
    }

    currentUser = session.user;
    currentUserProfile = profile;

    return true;
}


// Check administrator role
function isAdmin() {
    return currentUserProfile?.role === "admin";
}


// Check data-entry role
function isDataEntry() {
    return currentUserProfile?.role === "data_entry";
}


// Restrict admin-only pages
function requireAdmin() {

    if (!isAdmin()) {
        alert("Access denied. Administrator permission required.");

        window.location.href = "index.html";

        return false;
    }

    return true;
}


// Display role
function getUserRole() {

    if (isAdmin()) {
        return "Administrator";
    }

    if (isDataEntry()) {
        return "Data Entry User";
    }

    return "Unknown";
}


// Logout
async function logoutUser() {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Unable to log out. Please try again.");
        return;
    }

    window.location.href = "login.html";
}