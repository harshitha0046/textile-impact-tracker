
// =======================================
// TEXTILE IMPACT TRACKER DASHBOARD
// =======================================

// Chart instances
let productionChartInstance;
let distributionChartInstance;
let revenueChartInstance;
let environmentChartInstance;


// =======================================
// INITIALIZE DASHBOARD
// =======================================

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeDashboard);
} else {
    initializeDashboard();
}


async function initializeDashboard() {

    try {

        const authorized = await checkUserPermission();

        if (!authorized) return;

        const userNameElement = document.getElementById("userName");
        const userRoleElement = document.getElementById("userRole");
        const logoutButton = document.getElementById("logoutButton");

        if (userNameElement) {
            userNameElement.textContent =
                currentUser.user_metadata?.full_name ||
                currentUser.email ||
                "User";
        }

        if (userRoleElement) {
            userRoleElement.textContent = getUserRole();
        }

        // Hide admin-only navigation for non-admin users
        if (!isAdmin()) {

            document.querySelectorAll(".admin-only").forEach(element => {
                element.style.display = "none";
            });

        }

        if (logoutButton) {
            logoutButton.addEventListener("click", logoutUser);
        }

        await loadDashboardData();

    } catch (error) {

        console.error("Dashboard initialization failed:", error);

        updateLiveStatus("● Dashboard initialization failed", "#dc3545");

    }

}


// =======================================
// HELPER FUNCTIONS
// =======================================

// Safely convert database values into numbers
function toNumber(value) {

    const number = Number(value);

    return Number.isFinite(number) ? number : 0;

}


// Format numbers using Indian number system
function formatNumber(value) {

    return toNumber(value).toLocaleString("en-IN");

}


// Update dashboard live status
function updateLiveStatus(message, color = "#198754") {

    const status = document.querySelector(".live-status");

    if (status) {
        status.textContent = message;
        status.style.color = color;
    }

}


// Get month from database date
function getMonthKey(dateValue) {

    if (!dateValue) return null;

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return null;

    return dateValue.substring(0, 7);

}


// Sort monthly data chronologically
function sortMonthlyData(monthlyData) {

    return Object.keys(monthlyData).sort();

}


// Safely destroy an existing chart
function destroyChart(chartInstance) {

    if (chartInstance) {
        chartInstance.destroy();
    }

}


// =======================================
// FETCH SUPABASE RECORDS
// =======================================

async function fetchRecords(table, columns = "*") {

    const { data, error } = await supabaseClient
        .from(table)
        .select(columns);

    if (error) {

        console.error(`Error loading ${table}:`, error);

        throw error;

    }

    return data || [];

}


// =======================================
// MAIN DASHBOARD LOADER
// =======================================

async function loadDashboardData() {

    try {

        updateLiveStatus("● Loading dashboard data...", "#198754");

        const [
            production,
            distribution,
            sales,
            environment
        ] = await Promise.all([

            fetchRecords(
                "production_records",
                "production_date, quantity_produced, textile_material_kg, product_id"
            ),

            fetchRecords(
                "distribution_records",
                "channel, quantity_delivered, quantity_sold"
            ),

            fetchRecords(
                "sales_transactions",
                "transaction_date, total_amount, quantity_sold"
            ),

            fetchRecords(
                "environmental_impact_records",
                "record_date, textile_waste_reused_kg, plastic_bags_replaced"
            )

        ]);


        // =======================================
        // CALCULATE DASHBOARD TOTALS
        // =======================================

        const totalProduced = production.reduce(
            (sum, item) =>
                sum + toNumber(item.quantity_produced),
            0
        );


        const totalDistributed = distribution.reduce(
            (sum, item) =>
                sum + toNumber(item.quantity_delivered),
            0
        );


        const totalSold = sales.reduce(
            (sum, item) =>
                sum + toNumber(item.quantity_sold),
            0
        );


        const totalRevenue = sales.reduce(
            (sum, item) =>
                sum + toNumber(item.total_amount),
            0
        );


        const totalMaterial = production.reduce(
            (sum, item) =>
                sum + toNumber(item.textile_material_kg),
            0
        );


        const totalPlastic = environment.reduce(
            (sum, item) =>
                sum + toNumber(item.plastic_bags_replaced),
            0
        );


        // =======================================
        // UPDATE DASHBOARD CARDS
        // =======================================

        const producedElement =
            document.getElementById("totalProduced");

        const distributedElement =
            document.getElementById("totalDistributed");

        const soldElement =
            document.getElementById("totalSold");

        const revenueElement =
            document.getElementById("totalRevenue");

        const materialElement =
            document.getElementById("totalMaterial");

        const plasticElement =
            document.getElementById("plasticReplaced");


        if (producedElement) {
            producedElement.textContent =
                formatNumber(totalProduced);
        }

        if (distributedElement) {
            distributedElement.textContent =
                formatNumber(totalDistributed);
        }

        if (soldElement) {
            soldElement.textContent =
                formatNumber(totalSold);
        }

        if (revenueElement) {
            revenueElement.textContent =
                "₹" + formatNumber(totalRevenue);
        }

        if (materialElement) {
            materialElement.textContent =
                totalMaterial.toFixed(2) + " kg";
        }

        if (plasticElement) {
            plasticElement.textContent =
                formatNumber(totalPlastic);
        }


        // =======================================
        // CREATE DASHBOARD CHARTS
        // =======================================

        createProductionChart(production);

        createDistributionChart(distribution);

        createRevenueChart(sales);

        createEnvironmentChart(environment);


        updateLiveStatus("● Live data connected", "#198754");

    } catch (error) {

        console.error("Dashboard loading failed:", error);

        updateLiveStatus("● Data loading error", "#dc3545");

    }

}


// =======================================
// MONTHLY PRODUCTION CHART
// =======================================

function createProductionChart(records) {

    const canvas = document.getElementById("productionChart");

    if (!canvas) {
        console.warn("productionChart element not found.");
        return;
    }

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not loaded.");
        return;
    }


    const monthly = {};

    records.forEach(item => {

        const month = getMonthKey(item.production_date);

        if (!month) return;

        monthly[month] =
            (monthly[month] || 0) +
            toNumber(item.quantity_produced);

    });


    const labels = sortMonthlyData(monthly);

    const values = labels.map(month => monthly[month]);


    destroyChart(productionChartInstance);

    productionChartInstance = new Chart(canvas, {

        type: "line",

        data: {

            labels: labels,

            datasets: [{

                label: "Products Produced",

                data: values,

                borderColor: "#198754",

                backgroundColor: "rgba(25,135,84,0.12)",

                fill: true,

                tension: 0.3

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {
                    display: true
                }

            },

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

}


// =======================================
// DISTRIBUTION CHART
// =======================================

function createDistributionChart(records) {

    const canvas = document.getElementById("distributionChart");

    if (!canvas) {
        console.warn("distributionChart element not found.");
        return;
    }

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not loaded.");
        return;
    }


    const channels = {

        school: 0,

        vendor: 0,

        corporate: 0

    };


    records.forEach(item => {

        const channel = item.channel;

        if (!Object.prototype.hasOwnProperty.call(channels, channel)) {
            return;
        }

        channels[channel] +=
            toNumber(item.quantity_delivered);

    });


    destroyChart(distributionChartInstance);

    distributionChartInstance = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: [
                "Schools",
                "Vendors",
                "Corporate"
            ],

            datasets: [{

                data: [

                    channels.school,

                    channels.vendor,

                    channels.corporate

                ],

                backgroundColor: [

                    "#198754",

                    "#70ad47",

                    "#b7d7a8"

                ]

            }]

        },

        options: {

            responsive: true,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });

}


// =======================================
// MONTHLY REVENUE CHART
// =======================================

function createRevenueChart(records) {

    const canvas = document.getElementById("revenueChart");

    if (!canvas) {
        console.warn("revenueChart element not found.");
        return;
    }

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not loaded.");
        return;
    }


    const monthly = {};


    records.forEach(item => {

        const month = getMonthKey(item.transaction_date);

        if (!month) return;

        monthly[month] =
            (monthly[month] || 0) +
            toNumber(item.total_amount);

    });


    const labels = sortMonthlyData(monthly);

    const values = labels.map(month => monthly[month]);


    destroyChart(revenueChartInstance);

    revenueChartInstance = new Chart(canvas, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [{

                label: "Revenue (₹)",

                data: values,

                backgroundColor: "#198754"

            }]

        },

        options: {

            responsive: true,

            plugins: {

                legend: {
                    display: true
                }

            },

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

}


// =======================================
// ENVIRONMENTAL IMPACT CHART
// =======================================

function createEnvironmentChart(records) {

    const canvas = document.getElementById("environmentChart");

    if (!canvas) {
        console.warn("environmentChart element not found.");
        return;
    }

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not loaded.");
        return;
    }


    const totalTextile = records.reduce(

        (sum, item) =>
            sum + toNumber(item.textile_waste_reused_kg),

        0

    );


    const totalPlastic = records.reduce(

        (sum, item) =>
            sum + toNumber(item.plastic_bags_replaced),

        0

    );


    destroyChart(environmentChartInstance);

    environmentChartInstance = new Chart(canvas, {

        type: "bar",

        data: {

            labels: [

                "Textile reused (kg)",

                "Plastic bags replaced"

            ],

            datasets: [{

                label: "Environmental Impact",

                data: [

                    totalTextile,

                    totalPlastic

                ],

                backgroundColor: [

                    "#198754",

                    "#70ad47"

                ]

            }]

        },

        options: {

            responsive: true,

            plugins: {

                legend: {
                    display: false
                }

            },

            scales: {

                y: {
                    beginAtZero: true
                }

            }

        }

    });

}
