// ============================================
// TEXTILE IMPACT TRACKER - APPLICATION
// ============================================

document.addEventListener("DOMContentLoaded", () => {

    const navigationLinks = document.querySelectorAll(".nav-link");

    navigationLinks.forEach(link => {

        link.addEventListener("click", function (event) {

            event.preventDefault();

            const selectedPage = this.dataset.page;

            if (
                (selectedPage === "users" || selectedPage === "activity")
                && !isAdmin()
            ) {
                alert("Administrator permission required.");
                return;
            }

            navigationLinks.forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");

            showPage(selectedPage);

        });

    });

    document.getElementById("logoutButton")
        ?.addEventListener("click", logoutUser);

});


// ============================================
// PAGE NAVIGATION
// ============================================

function showPage(page) {

    const content = document.getElementById("pageContent");

    if (!content) return;

    if (page === "dashboard") {
        window.location.reload();
        return;
    }

    if (page === "production") {
        renderProductionPage(content);
        return;
    }

    if (page === "textile-collection") {
    renderTextileManagementPage(content, "collection");
    }

     if (page === "textile-sorting") {
     renderTextileManagementPage(content, "sorting");
    }

    if (
        page === "schools" ||
        page === "vendors" ||
        page === "corporate"
    ) {
        renderDistributionPage(content, page);
        return;
    }

    if (page === "sales") {
        renderSalesPage(content);
        return;
    }

    if (page === "social") {
        renderSocialPage(content);
        return;
    }

    if (page === "environment") {
        renderEnvironmentPage(content);
        return;
    }

    if (page === "feedback") {
        renderFeedbackPage(content);
        return;
    }

    if (page === "reports") {
        renderReportsPage(content);
        return;
    }

    if (page === "users") {
        renderUsersPage(content);
        return;
    }

    if (page === "activity") {
        renderActivityPage(content);
        return;
    }


}

// ============================================
// HTML ESCAPE FUNCTION
// ============================================

function escapeHTML(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value).replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}