// ============================================
// SALES, SOCIAL, ENVIRONMENT AND FEEDBACK
// ============================================


// ============================================
// COMMON PAGE HEADER
// ============================================

function moduleHeader(title, description) {

    return `

        <div class="dashboard-heading">

            <div>
                <h2>${title}</h2>
                <p>${description}</p>
            </div>

            <span class="live-status">● Connected</span>

        </div>

    `;

}


// ============================================
// COMMON MESSAGE
// ============================================

function showModuleMessage(id, text, type = "success") {

    const element = document.getElementById(id);

    if (!element) return;

    element.innerHTML = `
        <div class="alert alert-${type}">
            ${escapeHTML(text)}
        </div>
    `;

}


// ============================================
// SALES AND REVENUE
// ============================================

async function renderSalesPage(content) {

    content.innerHTML = `

        ${moduleHeader(
            "Sales & Revenue",
            "Record and monitor product sales and payments."
        )}

        <div class="chart-card">

            <h5>Add Sales Transaction</h5>

            <form id="salesForm">

                <div class="row">

                    <div class="col-md-6 mb-3">
                        <label class="form-label">Transaction Date</label>
                        <input type="date" id="salesDate" class="form-control" required>
                    </div>

                    <div class="col-md-6 mb-3">
                        <label class="form-label">Customer Name</label>
                        <input type="text" id="salesCustomer" class="form-control" required>
                    </div>

                    <div class="col-md-6 mb-3">
                        <label class="form-label">Product</label>
                        <select id="salesProduct" class="form-select" required>
                            <option value="">Loading...</option>
                        </select>
                    </div>

                    <div class="col-md-6 mb-3">
                        <label class="form-label">Channel</label>
                        <select id="salesChannel" class="form-select" required>
                            <option value="school">School</option>
                            <option value="vendor">Vendor</option>
                            <option value="corporate">Corporate</option>
                        </select>
                    </div>

                    <div class="col-md-6 mb-3">
                        <label class="form-label">Quantity Sold</label>
                        <input type="number" id="salesQuantity" class="form-control" min="1" required>
                    </div>

                    <div class="col-md-6 mb-3">
                        <label class="form-label">Unit Selling Price (₹)</label>
                        <input type="number" id="salesPrice" class="form-control" min="0" step="0.01" required>
                    </div>

                    <div class="col-md-6 mb-3">
                        <label class="form-label">Payment Method</label>
                        <select id="salesMethod" class="form-select">
                            <option value="">Select Method</option>
                            <option value="cash">Cash</option>
                            <option value="upi">UPI</option>
                            <option value="bank_transfer">Bank Transfer</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div class="col-md-6 mb-3">
                        <label class="form-label">Payment Status</label>
                        <select id="salesStatus" class="form-select">
                            <option value="pending">Pending</option>
                            <option value="partial">Partial</option>
                            <option value="paid">Paid</option>
                        </select>
                    </div>

                </div>

                <button class="btn btn-success" type="submit">
                    Save Sales Transaction
                </button>

                <div id="salesMessage" class="mt-3"></div>

            </form>

        </div>

        <div class="chart-card mt-4">

            <h5>Sales Transactions</h5>

            <div class="table-responsive">

                <table class="table table-striped">

                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Customer</th>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Total</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody id="salesTable"></tbody>

                </table>

            </div>

        </div>

    `;

    document.getElementById("salesDate").value =
        new Date().toISOString().split("T")[0];

    await loadProductOptions("salesProduct");

    document.getElementById("salesForm")
        .addEventListener("submit", saveSalesRecord);

    await loadSalesRecords();

}


async function saveSalesRecord(event) {

    event.preventDefault();

    const quantity = Number(
        document.getElementById("salesQuantity").value
    );

    const price = Number(
        document.getElementById("salesPrice").value
    );

    if (
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(price) ||
        price < 0
    ) {

        showModuleMessage(
            "salesMessage",
            "Enter a valid quantity and price.",
            "danger"
        );

        return;

    }

    const record = {

        transaction_date:
            document.getElementById("salesDate").value,

        customer_name:
            document.getElementById("salesCustomer").value.trim(),

        product_id:
            document.getElementById("salesProduct").value,

        channel:
            document.getElementById("salesChannel").value,

        quantity_sold: quantity,

        unit_selling_price: price,

        total_amount: quantity * price,

        payment_method:
            document.getElementById("salesMethod").value || null,

        payment_status:
            document.getElementById("salesStatus").value,

        created_by: currentUser.id,

        updated_by: currentUser.id

    };

    if (!record.product_id || !record.customer_name || !record.transaction_date) {

        showModuleMessage(
            "salesMessage",
            "Please complete all required fields.",
            "warning"
        );

        return;

    }

    const { error } = await supabaseClient
        .from("sales_transactions")
        .insert([record]);

    if (error) {

        showModuleMessage("salesMessage", error.message, "danger");

        return;

    }

    showModuleMessage(
        "salesMessage",
        "Sales transaction saved successfully."
    );

    document.getElementById("salesForm").reset();

    await loadSalesRecords();

}


async function loadSalesRecords() {

    const body = document.getElementById("salesTable");

    const { data, error } = await supabaseClient
        .from("sales_transactions")
        .select(`
            id,
            transaction_date,
            customer_name,
            quantity_sold,
            total_amount,
            payment_status,
            products(product_name)
        `)
        .order("transaction_date", { ascending: false });

    if (error) {

        body.innerHTML = `
            <tr><td colspan="6">${escapeHTML(error.message)}</td></tr>
        `;

        return;

    }

    if (!data.length) {

        body.innerHTML = `
            <tr><td colspan="6">No sales records found.</td></tr>
        `;

        return;

    }

    body.innerHTML = data.map(item => `

        <tr>
            <td>${item.transaction_date}</td>
            <td>${escapeHTML(item.customer_name)}</td>
            <td>${escapeHTML(item.products?.product_name || "-")}</td>
            <td>${item.quantity_sold}</td>
            <td>₹${Number(item.total_amount || 0).toFixed(2)}</td>
            <td>${escapeHTML(item.payment_status)}</td>
        </tr>

    `).join("");

}


// ============================================
// SOCIAL IMPACT
// ============================================

async function renderSocialPage(content) {

    content.innerHTML = `

        ${moduleHeader(
            "Social Impact",
            "Document workers, beneficiaries and community outcomes."
        )}

        <div class="chart-card">

            <h5>Add Social Impact Record</h5>

            <form id="socialForm">

                <div class="row">

                    ${numberField("socialDate", "Record Date", "date")}

                    ${numberField("womenInvolved", "Women Involved")}

                    ${numberField("workersSupported", "Workers Supported")}

                    ${numberField("employmentOpportunities", "Employment Opportunities")}

                    ${numberField("schoolsReached", "Schools Reached")}

                    ${numberField("studentsBenefited", "Students Benefited")}

                    ${numberField("vendorsSupported", "Vendors Supported")}

                    ${numberField("communitiesReached", "Communities Reached")}

                    <div class="col-12 mb-3">

                        <label class="form-label">Other Contributions</label>

                        <textarea
                            id="otherContributions"
                            class="form-control"
                        ></textarea>

                    </div>

                    <div class="col-12 mb-3">

                        <label class="form-label">Remarks</label>

                        <textarea
                            id="socialRemarks"
                            class="form-control"
                        ></textarea>

                    </div>

                </div>

                <button type="submit" class="btn btn-success">
                    Save Social Impact
                </button>

                <div id="socialMessage" class="mt-3"></div>

            </form>

        </div>

        <div class="chart-card mt-4">

            <h5>Social Impact Records</h5>

            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Women</th>
                            <th>Workers</th>
                            <th>Students</th>
                            <th>Schools</th>
                        </tr>
                    </thead>
                    <tbody id="socialTable"></tbody>
                </table>
            </div>

        </div>

    `;

    document.getElementById("socialDate").value =
        new Date().toISOString().split("T")[0];

    document.getElementById("socialForm")
        .addEventListener("submit", saveSocialRecord);

    await loadSocialRecords();

}


function numberField(id, label, type = "number") {

    return `

        <div class="col-md-6 mb-3">

            <label class="form-label">${label}</label>

            <input
                type="${type}"
                id="${id}"
                class="form-control"
                min="${type === "number" ? "0" : ""}"
                value="${type === "number" ? "0" : ""}"
                ${type === "date" ? "required" : ""}
            >

        </div>

    `;

}


async function saveSocialRecord(event) {

    event.preventDefault();

    const fields = {

        women_involved: "womenInvolved",
        workers_supported: "workersSupported",
        employment_opportunities: "employmentOpportunities",
        schools_reached: "schoolsReached",
        students_benefited: "studentsBenefited",
        vendors_supported: "vendorsSupported",
        communities_reached: "communitiesReached"

    };

    const record = {

        record_date:
            document.getElementById("socialDate").value,

        other_contributions:
            document.getElementById("otherContributions").value.trim(),

        remarks:
            document.getElementById("socialRemarks").value.trim(),

        created_by: currentUser.id,
        updated_by: currentUser.id

    };

    for (const [column, id] of Object.entries(fields)) {

        const value = Number(document.getElementById(id).value);

        if (!Number.isInteger(value) || value < 0) {

            showModuleMessage(
                "socialMessage",
                "All social impact counts must be non-negative whole numbers.",
                "danger"
            );

            return;

        }

        record[column] = value;

    }

    const { error } = await supabaseClient
        .from("social_impact_records")
        .insert([record]);

    if (error) {

        showModuleMessage("socialMessage", error.message, "danger");

        return;

    }

    showModuleMessage(
        "socialMessage",
        "Social impact record saved successfully."
    );

    document.getElementById("socialForm").reset();

    await loadSocialRecords();

}


async function loadSocialRecords() {

    const body = document.getElementById("socialTable");

    const { data, error } = await supabaseClient
        .from("social_impact_records")
        .select("*")
        .order("record_date", { ascending: false });

    if (error) {

        body.innerHTML = `
            <tr><td colspan="5">${escapeHTML(error.message)}</td></tr>
        `;

        return;

    }

    body.innerHTML = data.length
        ? data.map(item => `

            <tr>
                <td>${item.record_date}</td>
                <td>${item.women_involved}</td>
                <td>${item.workers_supported}</td>
                <td>${item.students_benefited}</td>
                <td>${item.schools_reached}</td>
            </tr>

        `).join("")
        : `<tr><td colspan="5">No records found.</td></tr>`;

}


// ============================================
// ENVIRONMENTAL IMPACT
// ============================================

async function renderEnvironmentPage(content) {

    content.innerHTML = `

        ${moduleHeader(
            "Environmental Impact",
            "Measure textile reuse and plastic reduction."
        )}

        <div class="chart-card">

            <h5>Add Environmental Impact Record</h5>

            <form id="environmentForm">

                <div class="row">

                    ${numberField("environmentDate", "Record Date", "date")}

                    ${numberField("textileWasteReused", "Textile Waste Reused (kg)")}

                    ${numberField("discardedProductsReused", "Discarded Textile Products Reused")}

                    ${numberField("productsManufactured", "Reusable Products Manufactured")}

                    ${numberField("plasticBagsReplaced", "Plastic Bags Replaced")}

                    ${numberField("plasticWeightAvoided", "Plastic Weight Avoided (kg)")}

                    ${numberField("textileWasteDiverted", "Textile Waste Diverted (kg)")}

                    <div class="col-md-6 mb-3">

                        <label class="form-label">Measurement Type</label>

                        <select id="measurementType" class="form-select">

                            <option value="measured">Measured</option>

                            <option value="estimated">Estimated</option>

                        </select>

                    </div>

                    <div class="col-12 mb-3">

                        <label class="form-label">Calculation Notes</label>

                        <textarea id="calculationNotes" class="form-control"></textarea>

                    </div>

                    <div class="col-12 mb-3">

                        <label class="form-label">Remarks</label>

                        <textarea id="environmentRemarks" class="form-control"></textarea>

                    </div>

                </div>

                <button type="submit" class="btn btn-success">
                    Save Environmental Record
                </button>

                <div id="environmentMessage" class="mt-3"></div>

            </form>

        </div>

        <div class="chart-card mt-4">

            <h5>Environmental Impact Records</h5>

            <div class="table-responsive">

                <table class="table table-striped">

                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Textile Reused (kg)</th>
                            <th>Products Reused</th>
                            <th>Plastic Replaced</th>
                        </tr>
                    </thead>

                    <tbody id="environmentTable"></tbody>

                </table>

            </div>

        </div>

    `;

    document.getElementById("environmentDate").value =
        new Date().toISOString().split("T")[0];

    document.getElementById("environmentForm")
        .addEventListener("submit", saveEnvironmentRecord);

    await loadEnvironmentRecords();

}


async function saveEnvironmentRecord(event) {

    event.preventDefault();

    const record = {

        record_date:
            document.getElementById("environmentDate").value,

        textile_waste_reused_kg:
            Number(document.getElementById("textileWasteReused").value),

        discarded_textile_products_reused:
            Number(document.getElementById("discardedProductsReused").value),

        reusable_products_manufactured:
            Number(document.getElementById("productsManufactured").value),

        plastic_bags_replaced:
            Number(document.getElementById("plasticBagsReplaced").value),

        plastic_weight_avoided_kg:
            Number(document.getElementById("plasticWeightAvoided").value),

        textile_waste_diverted_kg:
            Number(document.getElementById("textileWasteDiverted").value),

        measurement_type:
            document.getElementById("measurementType").value,

        calculation_notes:
            document.getElementById("calculationNotes").value.trim(),

        remarks:
            document.getElementById("environmentRemarks").value.trim(),

        created_by: currentUser.id,

        updated_by: currentUser.id

    };

    const numericFields = [
        "textile_waste_reused_kg",
        "discarded_textile_products_reused",
        "reusable_products_manufactured",
        "plastic_bags_replaced",
        "plastic_weight_avoided_kg",
        "textile_waste_diverted_kg"
    ];

    for (const field of numericFields) {

        if (!Number.isFinite(record[field]) || record[field] < 0) {

            showModuleMessage(
                "environmentMessage",
                "Enter valid non-negative environmental measurements.",
                "danger"
            );

            return;

        }

    }

    const { error } = await supabaseClient
        .from("environmental_impact_records")
        .insert([record]);

    if (error) {

        showModuleMessage(
            "environmentMessage",
            error.message,
            "danger"
        );

        return;

    }

    showModuleMessage(
        "environmentMessage",
        "Environmental impact record saved successfully."
    );

    document.getElementById("environmentForm").reset();

    await loadEnvironmentRecords();

}


async function loadEnvironmentRecords() {

    const body = document.getElementById("environmentTable");

    const { data, error } = await supabaseClient
        .from("environmental_impact_records")
        .select("*")
        .order("record_date", { ascending: false });

    if (error) {

        body.innerHTML = `
            <tr><td colspan="4">${escapeHTML(error.message)}</td></tr>
        `;

        return;

    }

    body.innerHTML = data.length
        ? data.map(item => `

            <tr>
                <td>${item.record_date}</td>
                <td>${Number(item.textile_waste_reused_kg || 0).toFixed(2)}</td>
                <td>${item.discarded_textile_products_reused}</td>
                <td>${item.plastic_bags_replaced}</td>
            </tr>

        `).join("")
        : `<tr><td colspan="4">No records found.</td></tr>`;

}


// ============================================
// FEEDBACK MANAGEMENT
// ============================================

async function renderFeedbackPage(content) {

    content.innerHTML = `

        ${moduleHeader(
            "Feedback Management",
            "Collect and review customer and beneficiary feedback."
        )}

        <div class="chart-card">

            <h5>Add Feedback</h5>

            <form id="feedbackForm">

                <div class="row">

                    <div class="col-md-6 mb-3">

                        <label class="form-label">Feedback Date</label>

                        <input
                            type="date"
                            id="feedbackDate"
                            class="form-control"
                            required
                        >

                    </div>

                    <div class="col-md-6 mb-3">

                        <label class="form-label">Source Type</label>

                        <select id="feedbackSource" class="form-select" required>

                            <option value="">Select Source</option>
                            <option value="school">School</option>
                            <option value="vendor">Vendor</option>
                            <option value="corporate">Corporate</option>
                            <option value="customer">Customer</option>
                            <option value="worker">Worker</option>
                            <option value="other">Other</option>

                        </select>

                    </div>

                    <div class="col-md-6 mb-3">

                        <label class="form-label">Person / Organization</label>

                        <input
                            type="text"
                            id="feedbackPerson"
                            class="form-control"
                            required
                        >

                    </div>

                    <div class="col-md-6 mb-3">

                        <label class="form-label">Product</label>

                        <select id="feedbackProduct" class="form-select">

                            <option value="">No Product Selected</option>

                        </select>

                    </div>

                    <div class="col-md-6 mb-3">

                        <label class="form-label">Rating (1 to 5)</label>

                        <select id="feedbackRating" class="form-select">

                            <option value="">Not Rated</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                            <option value="4">4</option>
                            <option value="5">5</option>

                        </select>

                    </div>

                    <div class="col-12 mb-3">

                        <label class="form-label">Feedback Description</label>

                        <textarea
                            id="feedbackDescription"
                            class="form-control"
                            rows="3"
                        ></textarea>

                    </div>

                    <div class="col-12 mb-3">

                        <label class="form-label">Suggestions</label>

                        <textarea
                            id="feedbackSuggestions"
                            class="form-control"
                            rows="3"
                        ></textarea>

                    </div>

                </div>

                <button type="submit" class="btn btn-success">
                    Save Feedback
                </button>

                <div id="feedbackMessage" class="mt-3"></div>

            </form>

        </div>

        <div class="chart-card mt-4">

            <h5>Feedback Records</h5>

            <div class="table-responsive">

                <table class="table table-striped">

                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Source</th>
                            <th>Organization</th>
                            <th>Rating</th>
                            <th>Feedback</th>
                        </tr>
                    </thead>

                    <tbody id="feedbackTable"></tbody>

                </table>

            </div>

        </div>

    `;

    document.getElementById("feedbackDate").value =
        new Date().toISOString().split("T")[0];

    await loadProductOptions("feedbackProduct");

    document.getElementById("feedbackForm")
        .addEventListener("submit", saveFeedbackRecord);

    await loadFeedbackRecords();

}


async function saveFeedbackRecord(event) {

    event.preventDefault();

    const ratingValue =
        document.getElementById("feedbackRating").value;

    const record = {

        feedback_date:
            document.getElementById("feedbackDate").value,

        source_type:
            document.getElementById("feedbackSource").value,

        person_or_organization:
            document.getElementById("feedbackPerson").value.trim(),

        product_id:
            document.getElementById("feedbackProduct").value || null,

        rating:
            ratingValue ? Number(ratingValue) : null,

        feedback_description:
            document.getElementById("feedbackDescription").value.trim(),

        suggestions:
            document.getElementById("feedbackSuggestions").value.trim(),

        created_by: currentUser.id,

        updated_by: currentUser.id

    };

    if (
        record.rating !== null &&
        (!Number.isInteger(record.rating) ||
        record.rating < 1 ||
        record.rating > 5)
    ) {

        showModuleMessage(
            "feedbackMessage",
            "Rating must be between 1 and 5.",
            "danger"
        );

        return;

    }

    const { error } = await supabaseClient
        .from("feedback_records")
        .insert([record]);

    if (error) {

        showModuleMessage(
            "feedbackMessage",
            error.message,
            "danger"
        );

        return;

    }

    showModuleMessage(
        "feedbackMessage",
        "Feedback saved successfully."
    );

    document.getElementById("feedbackForm").reset();

    await loadFeedbackRecords();

}


async function loadFeedbackRecords() {

    const body = document.getElementById("feedbackTable");

    const { data, error } = await supabaseClient
        .from("feedback_records")
        .select("*")
        .order("feedback_date", { ascending: false });

    if (error) {

        body.innerHTML = `
            <tr><td colspan="5">${escapeHTML(error.message)}</td></tr>
        `;

        return;

    }

    body.innerHTML = data.length
        ? data.map(item => `

            <tr>
                <td>${item.feedback_date}</td>
                <td>${escapeHTML(item.source_type)}</td>
                <td>${escapeHTML(item.person_or_organization)}</td>
                <td>${item.rating ?? "-"}</td>
                <td>${escapeHTML(item.feedback_description || "-")}</td>
            </tr>

        `).join("")
        : `<tr><td colspan="5">No feedback found.</td></tr>`;

}


// ============================================
// COMMON PRODUCT DROPDOWN
// ============================================

async function loadProductOptions(elementId) {

    const select = document.getElementById(elementId);

    if (!select) return;

    const { data, error } = await supabaseClient
        .from("products")
        .select("id, product_name")
        .eq("is_active", true)
        .order("product_name");

    if (error) {

        console.error(error);

        select.innerHTML =
            '<option value="">Unable to load products</option>';

        return;

    }

    const defaultOption =
        elementId === "feedbackProduct"
        ? "No Product Selected"
        : "Select Product";

    select.innerHTML =
        `<option value="">${defaultOption}</option>`;

    data.forEach(product => {

        select.innerHTML += `

            <option value="${product.id}">
                ${escapeHTML(product.product_name)}
            </option>

        `;

    });

}


// ============================================
// REPORTS
// ============================================

async function renderReportsPage(content) {

    content.innerHTML = `

        ${moduleHeader(
            "Reports & Analytics",
            "View summary information from your records."
        )}

        <div class="chart-card">

            <h5>Generate Summary Report</h5>

            <button
                class="btn btn-success"
                onclick="generateSummaryReport()"
            >
                Generate Report
            </button>

            <button
                class="btn btn-outline-success ms-2"
                onclick="window.print()"
            >
                Print Report
            </button>

            <div id="reportOutput" class="mt-4"></div>

        </div>

    `;

}


async function generateSummaryReport() {

    const output = document.getElementById("reportOutput");

    output.innerHTML = "Generating report...";

    try {

        const tables = [
            "production_records",
            "distribution_records",
            "sales_transactions",
            "social_impact_records",
            "environmental_impact_records",
            "feedback_records"
        ];

        const results = await Promise.all(

            tables.map(async table => {

                const { count, error } = await supabaseClient
                    .from(table)
                    .select("*", { count: "exact", head: true });

                if (error) throw error;

                return { table, count };

            })

        );

        output.innerHTML = `

            <h5>Textile Impact Tracker Summary</h5>

            <p>Generated: ${new Date().toLocaleString("en-IN")}</p>

            <table class="table table-bordered">

                <thead>
                    <tr>
                        <th>Module</th>
                        <th>Total Records</th>
                    </tr>
                </thead>

                <tbody>

                    ${results.map(item => `

                        <tr>
                            <td>${item.table.replaceAll("_", " ")}</td>
                            <td>${item.count ?? 0}</td>
                        </tr>

                    `).join("")}

                </tbody>

            </table>

        `;

    }

    catch(error) {

        output.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(error.message)}
            </div>
        `;

    }

}


// ============================================
// ADMIN USER MANAGEMENT
// ============================================

async function renderUsersPage(content) {

    if (!requireAdmin()) return;

    content.innerHTML = `

        ${moduleHeader(
            "User Management",
            "View registered application users."
        )}

        <div class="chart-card">

            <h5>Registered Users</h5>

            <div class="table-responsive">

                <table class="table table-striped">

                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody id="usersTable"></tbody>

                </table>

            </div>

        </div>

    `;

    const { data, error } = await supabaseClient
        .from("profiles")
        .select("id, full_name, role, is_active")
        .order("full_name");

    const body = document.getElementById("usersTable");

    if (error) {

        body.innerHTML = `
            <tr><td colspan="3">${escapeHTML(error.message)}</td></tr>
        `;

        return;

    }

    body.innerHTML = data.map(user => `

        <tr>
            <td>${escapeHTML(user.full_name)}</td>
            <td>${escapeHTML(user.role)}</td>
            <td>${user.is_active ? "Active" : "Inactive"}</td>
        </tr>

    `).join("");

}


// ============================================
// ADMIN ACTIVITY HISTORY
// ============================================

async function renderActivityPage(content) {

    if (!requireAdmin()) return;

    content.innerHTML = `

        ${moduleHeader(
            "Activity History",
            "Review recorded application activities."
        )}

        <div class="chart-card">

            <h5>Activity Records</h5>

            <div class="table-responsive">

                <table class="table table-striped">

                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Operation</th>
                            <th>Table</th>
                            <th>Record ID</th>
                        </tr>
                    </thead>

                    <tbody id="activityTable"></tbody>

                </table>

            </div>

        </div>

    `;

    const { data, error } = await supabaseClient
        .from("activity_logs")
        .select("performed_at, operation, table_name, record_id")
        .order("performed_at", { ascending: false })
        .limit(100);

    const body = document.getElementById("activityTable");

    if (error) {

        body.innerHTML = `
            <tr><td colspan="4">${escapeHTML(error.message)}</td></tr>
        `;

        return;

    }

    body.innerHTML = data.length
        ? data.map(item => `

            <tr>
                <td>${new Date(item.performed_at).toLocaleString("en-IN")}</td>
                <td>${escapeHTML(item.operation || "-")}</td>
                <td>${escapeHTML(item.table_name || "-")}</td>
                <td>${escapeHTML(item.record_id || "-")}</td>
            </tr>

        `).join("")
        : `<tr><td colspan="4">No activity records found.</td></tr>`;

}