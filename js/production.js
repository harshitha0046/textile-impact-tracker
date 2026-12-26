// ==========================================
// PRODUCTION MANAGEMENT MODULE
// ==========================================

let productionRecords = [];
let editingProductionId = null;

// ==========================================
// DISPLAY PRODUCTION MANAGEMENT PAGE
// ==========================================

async function renderProductionPage(content) {
    content.innerHTML = `
        <div class="dashboard-heading">
            <div>
                <h2>Production Management</h2>
                <p>Record and monitor textile product manufacturing.</p>
            </div>
            <span class="live-status">● Connected</span>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-info">
                    <p>Total Produced</p>
                    <h3 id="productionTotal">0</h3>
                    <small>Products</small>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <p>Material Used</p>
                    <h3 id="materialTotal">0 kg</h3>
                    <small>Textile material</small>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <p>Workers Involved</p>
                    <h3 id="workersTotal">0</h3>
                    <small>Worker involvements</small>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <p>Production Cost</p>
                    <h3 id="costTotal">₹0</h3>
                    <small>Total expenditure</small>
                </div>
            </div>
        </div>

        <div class="chart-card production-form-card">
            <h5 id="productionFormTitle">Add Production Record</h5>

            <form id="productionForm">
                <div class="row g-3">

                    <div class="col-md-6">
                        <label for="productionDate" class="form-label">
                            Production Date *
                        </label>
                        <input type="date" class="form-control"
                            id="productionDate" required>
                    </div>

                    <div class="col-md-6">
                        <label for="productName" class="form-label">
                            Product Name *
                        </label>
                        <input type="text" class="form-control"
                            id="productName"
                            placeholder="Enter product name (e.g. Laptop Bag)"
                            required>
                    </div>

                    <div class="col-md-6">
                        <label for="productCategory" class="form-label">
                            Product Category *
                        </label>
                        <input type="text" class="form-control"
                            id="productCategory"
                            placeholder="Enter product category"
                            required>
                    </div>

                    <div class="col-md-6">
                        <label for="quantityProduced" class="form-label">
                            Quantity Produced *
                        </label>
                        <input type="number" class="form-control"
                            id="quantityProduced"
                            min="1" step="1" required>
                    </div>

                    <div class="col-md-6">
                        <label for="materialUsed" class="form-label">
                            Textile Material Used (kg) *
                        </label>
                        <input type="number" class="form-control"
                            id="materialUsed"
                            min="0.01" step="0.01" required>
                    </div>

                    <div class="col-md-6">
                        <label for="workersInvolved" class="form-label">
                            Workers Involved
                        </label>
                        <input type="number" class="form-control"
                            id="workersInvolved"
                            min="0" step="1" value="0">
                    </div>

                    <div class="col-md-6">
                        <label for="productionCost" class="form-label">
                            Production Cost (₹)
                        </label>
                        <input type="number" class="form-control"
                            id="productionCost"
                            min="0" step="0.01" value="0">
                    </div>

                    <div class="col-md-6">
                        <label for="productionStatus" class="form-label">
                            Completion Status
                        </label>
                        <select class="form-select"
                            id="productionStatus" required>
                            <option value="planned">Planned</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    <div class="col-md-12">
                        <label for="productionRemarks" class="form-label">
                            Remarks
                        </label>
                        <textarea class="form-control"
                            id="productionRemarks"
                            rows="3"
                            placeholder="Enter additional details..."></textarea>
                    </div>
                </div>

                <div class="mt-4">
                    <button type="submit"
                        class="btn btn-success"
                        id="saveProductionButton">
                        Save Production Record
                    </button>

                    <button type="button"
                        class="btn btn-secondary"
                        id="cancelEditButton"
                        style="display: none;">
                        Cancel Edit
                    </button>
                </div>

                <div id="productionMessage"
                    class="mt-3" aria-live="polite"></div>
            </form>
        </div>

        <!-- PRODUCTION HISTORY -->

        <div class="chart-card mt-4">
            <h5>Production History</h5>

            <div class="row g-3 mt-2">
                <div class="col-md-4">
                    <label for="productionSearch"
                        class="visually-hidden">
                        Search product name
                    </label>
                    <input type="text"
                        id="productionSearch"
                        class="form-control"
                        placeholder="Search product name...">
                </div>

                <div class="col-md-3">
                    <label for="filterStartDate"
                        class="visually-hidden">
                        Start date
                    </label>
                    <input type="date"
                        id="filterStartDate"
                        class="form-control"
                        title="Start date">
                </div>

                <div class="col-md-3">
                    <label for="filterEndDate"
                        class="visually-hidden">
                        End date
                    </label>
                    <input type="date"
                        id="filterEndDate"
                        class="form-control"
                        title="End date">
                </div>

                <div class="col-md-2">
                    <button type="button"
                        class="btn btn-outline-secondary w-100"
                        id="clearProductionFilters">
                        Clear
                    </button>
                </div>
            </div>

            <div class="table-responsive mt-4">
                <table class="table table-hover align-middle">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Material (kg)</th>
                            <th>Workers</th>
                            <th>Cost</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody id="productionTableBody">
                        <tr>
                            <td colspan="8" class="text-center">
                                Loading records...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("productionForm")
        .addEventListener("submit", saveProductionRecord);

    document.getElementById("cancelEditButton")
        .addEventListener("click", resetProductionForm);

    document.getElementById("productionSearch")
        .addEventListener("input", filterProductionRecords);

    document.getElementById("filterStartDate")
        .addEventListener("change", filterProductionRecords);

    document.getElementById("filterEndDate")
        .addEventListener("change", filterProductionRecords);

    document.getElementById("clearProductionFilters")
        .addEventListener("click", clearProductionFilters);

    document.getElementById("productionTableBody")
        .addEventListener("click", handleProductionActions);

    await loadProductionRecords();
}

// ==========================================
// LOAD PRODUCTION HISTORY
// ==========================================

async function loadProductionRecords() {
    const tableBody = document.getElementById("productionTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center">Loading records...</td>
        </tr>
    `;

    try {
        const { data, error } = await supabaseClient
            .from("production_records")
            .select(`
                id,
                production_date,
                product_id,
                quantity_produced,
                textile_material_kg,
                workers_involved,
                production_cost,
                status,
                remarks,
                products (
                    product_name,
                    category
                )
            `)
            .order("production_date", { ascending: false });

        if (error) throw error;

        productionRecords = data || [];

        updateProductionSummary();
        displayProductionRecords(productionRecords);

    } catch (error) {
        console.error("Production loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger">
                    Unable to load production records:
                    ${escapeProductionHTML(error.message)}
                </td>
            </tr>
        `;
    }
}
// ==========================================
// UPDATE SUMMARY CARDS
// ==========================================

function updateProductionSummary() {
    const totalQuantity = productionRecords.reduce(
        (sum, record) =>
            sum + Number(record.quantity_produced || 0),
        0
    );

    const totalMaterial = productionRecords.reduce(
        (sum, record) =>
            sum + Number(record.textile_material_kg || 0),
        0
    );

    const totalWorkers = productionRecords.reduce(
        (sum, record) =>
            sum + Number(record.workers_involved || 0),
        0
    );

    const totalCost = productionRecords.reduce(
        (sum, record) =>
            sum + Number(record.production_cost || 0),
        0
    );

    document.getElementById("productionTotal").textContent =
        totalQuantity.toLocaleString("en-IN");

    document.getElementById("materialTotal").textContent =
        totalMaterial.toFixed(2) + " kg";

    document.getElementById("workersTotal").textContent =
        totalWorkers.toLocaleString("en-IN");

    document.getElementById("costTotal").textContent =
        "₹" + totalCost.toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
}

// ==========================================
// DISPLAY PRODUCTION HISTORY
// ==========================================

function displayProductionRecords(records) {
    const tableBody = document.getElementById(
        "productionTableBody"
    );

    if (!tableBody) return;

    if (!records || records.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No production records found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = records.map(record => {
        const productName =
            record.products?.product_name || "Unknown Product";

        const date = new Date(
            record.production_date + "T00:00:00"
        ).toLocaleDateString("en-IN");

        const status = record.status || "planned";

        const statusLabels = {
            planned: "Planned",
            in_progress: "In Progress",
            completed: "Completed",
            cancelled: "Cancelled"
        };

        const statusClasses = {
            planned: "secondary",
            in_progress: "warning",
            completed: "success",
            cancelled: "danger"
        };

        const statusLabel = statusLabels[status] || status;
        const statusClass = statusClasses[status] || "secondary";

        return `
            <tr>
                <td>${date}</td>

                <td>${escapeProductionHTML(productName)}</td>

                <td>${Number(record.quantity_produced)}</td>

                <td>${Number(record.textile_material_kg).toFixed(2)}</td>

                <td>${Number(record.workers_involved || 0)}</td>

                <td>₹${Number(record.production_cost || 0).toFixed(2)}</td>

                <td>
                    <span class="badge bg-${statusClass}">
                        ${escapeProductionHTML(statusLabel)}
                    </span>
                </td>

                <td>
                    <button type="button"
                        class="btn btn-sm btn-outline-primary"
                        data-action="edit"
                        data-id="${record.id}">
                        Edit
                    </button>

                    ${
                        typeof isAdmin === "function" && isAdmin()
                            ? `
                                <button type="button"
                                    class="btn btn-sm btn-outline-danger"
                                    data-action="delete"
                                    data-id="${record.id}">
                                    Delete
                                </button>
                            `
                            : ""
                    }
                </td>
            </tr>
        `;
    }).join("");
}

// ==========================================
// SAVE OR UPDATE PRODUCTION RECORD
// ==========================================

async function saveProductionRecord(event) {
    event.preventDefault();

    const message = document.getElementById("productionMessage");
    const saveButton = document.getElementById("saveProductionButton");

    if (typeof currentUser === "undefined" || !currentUser?.id) {
        message.innerHTML = `
            <div class="alert alert-danger">
                Your login session could not be verified. Please log in again.
            </div>
        `;
        return;
    }

    const productName = document.getElementById("productName").value.trim();
    const productCategory = document.getElementById("productCategory").value.trim();
    const productionDate = document.getElementById("productionDate").value;
    const quantityProduced = Number(document.getElementById("quantityProduced").value);
    const materialUsed = Number(document.getElementById("materialUsed").value);
    const workersInvolved = Number(document.getElementById("workersInvolved").value || 0);
    const productionCost = Number(document.getElementById("productionCost").value || 0);
    const status = document.getElementById("productionStatus").value;
    const remarks = document.getElementById("productionRemarks").value.trim();

    if (
        !productionDate ||
        !productName ||
        !productCategory ||
        !Number.isInteger(quantityProduced) ||
        quantityProduced <= 0 ||
        !Number.isFinite(materialUsed) ||
        materialUsed <= 0 ||
        !Number.isInteger(workersInvolved) ||
        workersInvolved < 0 ||
        !Number.isFinite(productionCost) ||
        productionCost < 0 ||
        !["planned", "in_progress", "completed", "cancelled"].includes(status)
    ) {
        message.innerHTML = `
            <div class="alert alert-danger">
                Please complete all required fields with valid values.
            </div>
        `;
        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = editingProductionId ? "Updating..." : "Saving...";
    message.innerHTML = "";

    try {
        // Find an existing product by name.
        const { data: existingProducts, error: searchError } =
            await supabaseClient
                .from("products")
                .select("id")
                .ilike("product_name", productName)
                .limit(1);

        if (searchError) throw searchError;

        let productId;

        if (existingProducts && existingProducts.length > 0) {
            productId = existingProducts[0].id;
        } else {
            const { data: newProduct, error: productError } =
                await supabaseClient
                    .from("products")
                    .insert([{
                        product_name: productName,
                        category: productCategory,
                        is_active: true,
                        created_by: currentUser.id
                    }])
                    .select("id")
                    .single();

            if (productError) throw productError;
            productId = newProduct.id;
        }

        const record = {
            production_date: productionDate,
            product_id: productId,
            quantity_produced: quantityProduced,
            textile_material_kg: materialUsed,
            workers_involved: workersInvolved,
            production_cost: productionCost,
            status: status,
            remarks: remarks,
            updated_by: currentUser.id,
            updated_at: new Date().toISOString()
        };

        if (editingProductionId) {
            const { error: updateError } = await supabaseClient
                .from("production_records")
                .update(record)
                .eq("id", editingProductionId);

            if (updateError) throw updateError;

        } else {
            record.created_by = currentUser.id;

            const { error: insertError } = await supabaseClient
                .from("production_records")
                .insert([record]);

            if (insertError) throw insertError;
        }

        message.innerHTML = `
            <div class="alert alert-success">
                Production record ${editingProductionId ? "updated" : "saved"} successfully!
            </div>
        `;

        resetProductionForm();
        await loadProductionRecords();

    } catch (error) {
        console.error("Production save error:", error);

        message.innerHTML = `
            <div class="alert alert-danger">
                Unable to save production record:
                ${escapeProductionHTML(error.message)}
            </div>
        `;
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = editingProductionId
            ? "Update Production Record"
            : "Save Production Record";
    }
}

// ==========================================
// EDIT PRODUCTION RECORD
// ==========================================

async function editProductionRecord(id) {
    const record = productionRecords.find(item => item.id === id);

    if (!record) return;

    editingProductionId = id;

    document.getElementById("productionDate").value =
        record.production_date || "";

    document.getElementById("productName").value =
        record.products?.product_name || "";

    document.getElementById("productCategory").value =
        record.products?.category || "";

    document.getElementById("quantityProduced").value =
        record.quantity_produced ?? "";

    document.getElementById("materialUsed").value =
        record.textile_material_kg ?? "";

    document.getElementById("workersInvolved").value =
        record.workers_involved ?? 0;

    document.getElementById("productionCost").value =
        record.production_cost ?? 0;

    document.getElementById("productionStatus").value =
        record.status || "planned";

    document.getElementById("productionRemarks").value =
        record.remarks || "";

    document.getElementById("productionFormTitle").textContent =
        "Edit Production Record";

    document.getElementById("saveProductionButton").textContent =
        "Update Production Record";

    document.getElementById("cancelEditButton").style.display =
        "inline-block";

    document.getElementById("productionForm").scrollIntoView({
        behavior: "smooth"
    });
}
// ==========================================
// DELETE PRODUCTION RECORD
// ==========================================

async function deleteProductionRecord(id) {
    if (typeof isAdmin !== "function" || !isAdmin()) {
        alert("Only administrators can delete records.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete this production record?"
    );

    if (!confirmed) return;

    try {
        // Remove any legacy allocation rows created before this section
        // was removed, so existing foreign-key constraints do not block deletion.
        const { error: usageError } = await supabaseClient
            .from("production_material_usage")
            .delete()
            .eq("production_record_id", id);

        if (usageError) throw usageError;

        const { error } = await supabaseClient
            .from("production_records")
            .delete()
            .eq("id", id);

        if (error) throw error;

        alert("Production record deleted successfully.");

        await loadProductionRecords();

    } catch (error) {
        console.error("Delete error:", error);
        alert("Unable to delete record: " + error.message);
    }
}

// ==========================================
// HANDLE TABLE ACTIONS
// ==========================================

function handleProductionActions(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        editProductionRecord(id);
    } else if (action === "delete") {
        deleteProductionRecord(id);
    }
}

// ==========================================
// SEARCH AND DATE FILTERS
// ==========================================

function filterProductionRecords() {
    const search = document.getElementById("productionSearch")
        .value.toLowerCase().trim();

    const startDate =
        document.getElementById("filterStartDate").value;

    const endDate =
        document.getElementById("filterEndDate").value;

    const filteredRecords = productionRecords.filter(record => {
        const productName =
            record.products?.product_name?.toLowerCase() || "";

        const matchesSearch = productName.includes(search);

        const matchesStart =
            !startDate || record.production_date >= startDate;

        const matchesEnd =
            !endDate || record.production_date <= endDate;

        return matchesSearch && matchesStart && matchesEnd;
    });

    displayProductionRecords(filteredRecords);
}

function clearProductionFilters() {
    document.getElementById("productionSearch").value = "";
    document.getElementById("filterStartDate").value = "";
    document.getElementById("filterEndDate").value = "";

    displayProductionRecords(productionRecords);
}

// ==========================================
// RESET PRODUCTION FORM
// ==========================================

function resetProductionForm() {
    editingProductionId = null;

    const form = document.getElementById("productionForm");

    if (!form) return;

    form.reset();

    document.getElementById("productionStatus").value = "planned";
    document.getElementById("workersInvolved").value = "0";
    document.getElementById("productionCost").value = "0";

    document.getElementById("productionFormTitle").textContent =
        "Add Production Record";

    document.getElementById("saveProductionButton").textContent =
        "Save Production Record";

    document.getElementById("cancelEditButton").style.display =
        "none";

    document.getElementById("productionMessage").innerHTML = "";
}

// ==========================================
// ESCAPE HTML
// ==========================================

function escapeProductionHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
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