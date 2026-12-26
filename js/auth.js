// Check whether the user already has a valid session
async function checkSession() {

    const { data: { session }, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        return;
    }

    if (session) {

        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("role, is_active")
                .eq("id", session.user.id)
                .single();

        if (profileError || !profile || !profile.is_active) {

            await supabaseClient.auth.signOut();

            return;
        }

        window.location.href = "index.html";
    }
}

checkSession();


// Login form
document.getElementById("loginForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const button = document.getElementById("loginButton");
    const message = document.getElementById("loginMessage");

    button.disabled = true;
    button.textContent = "Signing in...";

    message.innerHTML = "";

    try {

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) {
            throw error;
        }

        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("role, is_active")
                .eq("id", data.user.id)
                .single();

        if (profileError || !profile || !profile.is_active) {

            await supabaseClient.auth.signOut();

            throw new Error("Your account is not authorized or is inactive.");
        }

        message.innerHTML =
            '<div class="alert alert-success">Login successful! Redirecting...</div>';

        window.location.href = "index.html";

    } catch (error) {

        message.innerHTML =
            `<div class="alert alert-danger">${escapeHTML(error.message)}</div>`;

        button.disabled = false;
        button.textContent = "Sign In";
    }

});


// Escape error messages before displaying them
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];

    });
}


// Password recovery
document.getElementById("forgotPassword").addEventListener("click", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    const message = document.getElementById("loginMessage");

    if (!email) {

        message.innerHTML =
            '<div class="alert alert-warning">Enter your email address first.</div>';

        return;
    }

    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/reset-password.html"
    });

    if (error) {

        message.innerHTML =
            `<div class="alert alert-danger">${escapeHTML(error.message)}</div>`;

    } else {

        message.innerHTML =
            '<div class="alert alert-success">Password recovery email sent. Check your inbox.</div>';

    }

});