// ==========================================
// PRODUCTION MANAGEMENT MODULE
// ==========================================

let productionRecords = [];
let productionMaterialBatches = [];
let editingProductionId = null;
let editingMaterialAllocations = [];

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

                    <!-- MATERIAL SOURCE ALLOCATION -->

                    <div class="col-12 mt-4">
                        <div class="d-flex justify-content-between
                            align-items-center flex-wrap gap-2">

                            <div>
                                <h6 class="mb-1">Material Source Allocation</h6>
                                <small class="text-muted">
                                    Search and select the sorting batches
                                    used for this production.
                                </small>
                            </div>

                            <button type="button"
                                class="btn btn-outline-primary btn-sm"
                                id="addMaterialBatchButton">
                                + Add Batch
                            </button>
                        </div>

                        <div id="materialAllocationContainer"
                            class="mt-3">
                        </div>

                        <div class="mt-3 p-3 rounded border">
                            <div class="d-flex justify-content-between">
                                <strong>Total Allocated Material</strong>
                                <strong id="allocatedMaterialTotal">
                                    0.00 kg
                                </strong>
                            </div>

                            <div class="d-flex justify-content-between mt-2">
                                <span>Material Required</span>
                                <span id="requiredMaterialTotal">
                                    0.00 kg
                                </span>
                            </div>

                            <div id="allocationValidationMessage"
                                class="mt-2 small"
                                aria-live="polite">
                                Add sorting batches to allocate material.
                            </div>
                        </div>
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

    document.getElementById("addMaterialBatchButton")
        .addEventListener("click", () => addMaterialAllocationRow());

    const allocationContainer = document.getElementById(
        "materialAllocationContainer"
    );

    allocationContainer.addEventListener(
        "click",
        handleAllocationActions
    );

    allocationContainer.addEventListener(
        "input",
        handleAllocationInput
    );

    allocationContainer.addEventListener(
        "focusout",
        handleAllocationFocusOut
    );

    document.getElementById("materialUsed")
        .addEventListener("input", updateAllocationTotals);

    await loadProductionRecords();
    await loadProductionMaterialBatches();

    addMaterialAllocationRow();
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
// LOAD SORTING BATCHES AND MATERIAL USAGE
// ==========================================

async function loadProductionMaterialBatches() {
    const message = document.getElementById(
        "allocationValidationMessage"
    );

    try {
        const { data: batches, error: batchError } =
            await supabaseClient
                .from("textile_sorting_records")
                .select(`
                    id,
                    collection_id,
                    batch_code,
                    sorting_date,
                    clothing_category,
                    material_type,
                    condition,
                    input_weight_kg,
                    recoverable_weight_kg,
                    unusable_weight_kg
                `)
                .order("sorting_date", { ascending: false });

        if (batchError) throw batchError;

        const { data: usages, error: usageError } =
            await supabaseClient
                .from("production_material_usage")
                .select(`
                    id,
                    production_record_id,
                    sorting_record_id,
                    textile_used_kg
                `);

        if (usageError) throw usageError;

        productionMaterialBatches = (batches || []).map(batch => {
            const used = (usages || [])
                .filter(item =>
                    item.sorting_record_id === batch.id
                )
                .reduce((sum, item) =>
                    sum + Number(item.textile_used_kg || 0), 0);

            return {
                ...batch,
                totalUsed: used
            };
        });

        refreshMaterialAllocationRows();

        if (productionMaterialBatches.length === 0 && message) {
            message.className = "mt-2 small text-warning";
            message.textContent =
                "No sorting batches found. Add sorting records before production.";
        }

    } catch (error) {
        console.error("Material batch loading error:", error);

        if (message) {
            message.className = "mt-2 small text-danger";
            message.textContent =
                "Unable to load sorting batches: " + error.message;
        }
    }
}

// ==========================================
// GET BATCH CODE
// ==========================================

function getBatchCode(batch) {
    return batch.batch_code || "Missing batch number";
}

// ==========================================
// BATCH DISPLAY NAME
// ==========================================

function getBatchDisplayName(batch) {
    return [
        getBatchCode(batch),
        batch.clothing_category || "Unspecified category",
        batch.material_type || "Unspecified material",
        batch.condition || "Unspecified condition"
    ].join(" | ");
}

// ==========================================
// GET AVAILABLE WEIGHT FOR A BATCH
// ==========================================

function getAvailableBatchWeight(batchId) {
    const batch = productionMaterialBatches.find(
        item => item.id === batchId
    );

    if (!batch) return 0;

    let usedWeight = Number(batch.totalUsed || 0);

    // When editing, exclude the current record's old allocations.
    if (editingProductionId) {
        const currentUsage = editingMaterialAllocations
            .filter(item => item.sorting_record_id === batchId)
            .reduce((sum, item) =>
                sum + Number(item.textile_used_kg || 0), 0);

        usedWeight -= currentUsage;
    }

    return Math.max(
        0,
        Number(batch.recoverable_weight_kg || 0) - usedWeight
    );
}

// ==========================================
// ADD MATERIAL ALLOCATION ROW
// ==========================================

function addMaterialAllocationRow(batchId = "", weight = "") {
    const container = document.getElementById(
        "materialAllocationContainer"
    );

    if (!container) return;

    const row = document.createElement("div");

    row.className =
        "row g-2 align-items-end mb-3 material-allocation-row";

    row.innerHTML = `
        <div class="col-md-7 position-relative">
            <label class="form-label">Search Sorting Batch</label>

            <input type="text"
                class="form-control material-batch-search"
                placeholder="Type batch ID, category or material..."
                autocomplete="off">

            <input type="hidden"
                class="material-batch-id">

            <div class="list-group material-batch-suggestions"
                style="
                    display:none;
                    position:absolute;
                    top:100%;
                    left:12px;
                    right:12px;
                    z-index:1000;
                    max-height:220px;
                    overflow-y:auto;
                ">
            </div>
        </div>

        <div class="col-md-3">
            <label class="form-label">Material Used (kg)</label>

            <input type="number"
                class="form-control material-batch-weight"
                min="0.01"
                step="0.01"
                value="${escapeProductionHTML(weight)}"
                placeholder="Enter kg">
        </div>

        <div class="col-md-2">
            <button type="button"
                class="btn btn-outline-danger w-100 remove-material-row">
                Remove
            </button>
        </div>

        <div class="col-12">
            <small class="text-muted batch-availability">
                Search and select a sorting batch.
            </small>
        </div>
    `;

    container.appendChild(row);

    if (batchId) {
        const batch = productionMaterialBatches.find(
            item => item.id === batchId
        );

        if (batch) {
            row.querySelector(".material-batch-search").value =
                getBatchDisplayName(batch);

            row.querySelector(".material-batch-id").value =
                batch.id;
        }
    }

    updateAllocationRowAvailability(row);
    updateAllocationTotals();
}

// ==========================================
// SEARCH SORTING BATCHES
// ==========================================

function searchMaterialBatches(row) {
    const input = row.querySelector(".material-batch-search");

    const hidden = row.querySelector(".material-batch-id");

    const suggestions = row.querySelector(
        ".material-batch-suggestions"
    );

    const search = input.value.trim().toLowerCase();

    // Typing a new value clears the previous selection.
    hidden.value = "";

    updateAllocationRowAvailability(row);
    updateAllocationTotals();

    if (!search) {
        suggestions.style.display = "none";
        suggestions.innerHTML = "";
        return;
    }

    const matches = productionMaterialBatches.filter(batch => {
        const available = getAvailableBatchWeight(batch.id);

        const searchableText = [
            batch.id,
            getBatchCode(batch),
            batch.clothing_category,
            batch.material_type,
            batch.condition,
            batch.sorting_date
        ].join(" ").toLowerCase();

        return searchableText.includes(search) && available > 0;
    });

    suggestions.innerHTML = "";

    if (matches.length === 0) {
        const empty = document.createElement("div");

        empty.className = "list-group-item text-muted";
        empty.textContent =
            "No available matching batches found.";

        suggestions.appendChild(empty);

    } else {
        matches.forEach(batch => {
            const button = document.createElement("button");

            button.type = "button";
            button.className =
                "list-group-item list-group-item-action";

            const available = getAvailableBatchWeight(batch.id);

            button.textContent =
                `${getBatchDisplayName(batch)} | Available: ${available.toFixed(2)} kg`;

            // Prevent the input losing focus before selection.
            button.addEventListener("mousedown", event => {
                event.preventDefault();
            });

            button.addEventListener("click", () => {
                input.value = getBatchDisplayName(batch);
                hidden.value = batch.id;

                suggestions.style.display = "none";

                updateAllocationRowAvailability(row);
                updateAllocationTotals();
            });

            suggestions.appendChild(button);
        });
    }

    suggestions.style.display = "block";
}

// ==========================================
// ALLOCATION INPUT EVENTS
// ==========================================

function handleAllocationInput(event) {
    const row = event.target.closest(
        ".material-allocation-row"
    );

    if (!row) return;

    if (event.target.classList.contains("material-batch-search")) {
        searchMaterialBatches(row);
        return;
    }

    if (event.target.classList.contains("material-batch-weight")) {
        updateAllocationTotals();
    }
}

// ==========================================
// HIDE SEARCH SUGGESTIONS
// ==========================================

function handleAllocationFocusOut(event) {
    if (!event.target.classList.contains("material-batch-search")) {
        return;
    }

    const row = event.target.closest(
        ".material-allocation-row"
    );

    if (!row) return;

    setTimeout(() => {
        const suggestions = row.querySelector(
            ".material-batch-suggestions"
        );

        if (suggestions) {
            suggestions.style.display = "none";
        }
    }, 180);
}

// ==========================================
// REMOVE MATERIAL ALLOCATION ROW
// ==========================================

function handleAllocationActions(event) {
    const button = event.target.closest(
        ".remove-material-row"
    );

    if (!button) return;

    const row = button.closest(
        ".material-allocation-row"
    );

    if (row) row.remove();

    updateAllocationTotals();
}

// ==========================================
// UPDATE AVAILABLE WEIGHT TEXT
// ==========================================

function updateAllocationRowAvailability(row) {
    if (!row) return;

    const batchId = row.querySelector(
        ".material-batch-id"
    ).value;

    const info = row.querySelector(".batch-availability");

    if (!batchId) {
        info.textContent =
            "Search and select a sorting batch.";
        return;
    }

    const batch = productionMaterialBatches.find(
        item => item.id === batchId
    );

    if (!batch) {
        info.textContent = "Batch information unavailable.";
        return;
    }

    info.textContent =
        `Recoverable material remaining: ${
            getAvailableBatchWeight(batchId).toFixed(2)
        } kg`;
}

// ==========================================
// REFRESH ALLOCATION ROWS
// ==========================================

function refreshMaterialAllocationRows() {
    const container = document.getElementById(
        "materialAllocationContainer"
    );

    if (!container) return;

    const rows = container.querySelectorAll(
        ".material-allocation-row"
    );

    rows.forEach(row => {
        updateAllocationRowAvailability(row);
    });

    updateAllocationTotals();
}

// ==========================================
// COLLECT ALLOCATIONS FROM FORM
// ==========================================

function getMaterialAllocations() {
    const rows = document.querySelectorAll(
        "#materialAllocationContainer .material-allocation-row"
    );

    const allocations = [];

    rows.forEach(row => {
        const batchId = row.querySelector(
            ".material-batch-id"
        ).value;

        const weightInput = row.querySelector(
            ".material-batch-weight"
        );

        const weight = Number(weightInput.value);

        if (
            batchId &&
            weightInput.value !== "" &&
            Number.isFinite(weight) &&
            weight > 0
        ) {
            allocations.push({
                sorting_record_id: batchId,
                textile_used_kg: weight
            });
        }
    });

    return allocations;
}

// ==========================================
// VALIDATE AND UPDATE ALLOCATION TOTALS
// ==========================================

function updateAllocationTotals() {
    const totalElement = document.getElementById(
        "allocatedMaterialTotal"
    );

    const requiredElement = document.getElementById(
        "requiredMaterialTotal"
    );

    const message = document.getElementById(
        "allocationValidationMessage"
    );

    if (!totalElement || !requiredElement || !message) {
        return false;
    }

    const required = Number(
        document.getElementById("materialUsed").value || 0
    );

    const allocations = getMaterialAllocations();

    const total = allocations.reduce(
        (sum, item) => sum + item.textile_used_kg,
        0
    );

    totalElement.textContent = total.toFixed(2) + " kg";
    requiredElement.textContent = required.toFixed(2) + " kg";

    let valid = true;
    let messageText = "";

    // Group repeated allocations from the same batch.
    const grouped = {};

    allocations.forEach(item => {
        grouped[item.sorting_record_id] =
            (grouped[item.sorting_record_id] || 0) +
            item.textile_used_kg;
    });

    for (const [batchId, allocated] of Object.entries(grouped)) {
        const available = getAvailableBatchWeight(batchId);

        if (allocated > available + 0.000001) {
            valid = false;

            messageText =
                "Allocated weight exceeds available recoverable material in a batch.";

            break;
        }
    }

    if (valid && allocations.length === 0) {
        valid = false;

        messageText =
            "Please select at least one sorting batch and enter its material weight.";
    }

    if (valid && Math.abs(total - required) > 0.000001) {
        valid = false;

        messageText =
            "Total allocated material must exactly match Textile Material Used.";
    }

    if (valid) {
        message.className = "mt-2 small text-success";
        message.textContent = "Material allocation is valid.";
    } else {
        message.className = "mt-2 small text-danger";
        message.textContent = messageText;
    }

    return valid;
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

    const productName =
        document.getElementById("productName").value.trim();

    const productCategory =
        document.getElementById("productCategory").value.trim();

    const productionDate =
        document.getElementById("productionDate").value;

    const quantityProduced = Number(
        document.getElementById("quantityProduced").value
    );

    const materialUsed = Number(
        document.getElementById("materialUsed").value
    );

    const workersInvolved = Number(
        document.getElementById("workersInvolved").value || 0
    );

    const productionCost = Number(
        document.getElementById("productionCost").value || 0
    );

    const status =
        document.getElementById("productionStatus").value;

    const remarks =
        document.getElementById("productionRemarks").value.trim();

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

    if (!updateAllocationTotals()) {
        message.innerHTML = `
            <div class="alert alert-danger">
                Please correct the material batch allocation before saving.
            </div>
        `;

        return;
    }

    const allocations = getMaterialAllocations();

    saveButton.disabled = true;

    saveButton.textContent =
        editingProductionId ? "Updating..." : "Saving...";

    message.innerHTML = "";

    let newProductionId = null;
    let oldAllocations = [];
    let oldProductionRecord = null;
    let productionWasUpdated = false;

    try {
        // Find existing product.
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

        let productionId = editingProductionId;

        if (editingProductionId) {
            // Keep the old record and allocations for recovery.
            const { data: oldRecord, error: oldRecordError } =
                await supabaseClient
                    .from("production_records")
                    .select("*")
                    .eq("id", editingProductionId)
                    .single();

            if (oldRecordError) throw oldRecordError;

            oldProductionRecord = oldRecord;

            const { data: oldUsage, error: oldUsageError } =
                await supabaseClient
                    .from("production_material_usage")
                    .select("sorting_record_id,textile_used_kg")
                    .eq("production_record_id", editingProductionId);

            if (oldUsageError) throw oldUsageError;

            oldAllocations = oldUsage || [];

            const { error: updateError } =
                await supabaseClient
                    .from("production_records")
                    .update(record)
                    .eq("id", editingProductionId);

            if (updateError) throw updateError;

            productionWasUpdated = true;

            const { error: deleteUsageError } =
                await supabaseClient
                    .from("production_material_usage")
                    .delete()
                    .eq("production_record_id", editingProductionId);

            if (deleteUsageError) throw deleteUsageError;

        } else {
            record.created_by = currentUser.id;

            const { data: newRecord, error: insertError } =
                await supabaseClient
                    .from("production_records")
                    .insert([record])
                    .select("id")
                    .single();

            if (insertError) throw insertError;

            productionId = newRecord.id;
            newProductionId = newRecord.id;
        }

        // Save new batch allocations.
        const usageRows = allocations.map(item => ({
            production_record_id: productionId,
            sorting_record_id: item.sorting_record_id,
            textile_used_kg: item.textile_used_kg,
            created_by: currentUser.id
        }));

        const { error: usageInsertError } =
            await supabaseClient
                .from("production_material_usage")
                .insert(usageRows);

        if (usageInsertError) throw usageInsertError;

        message.innerHTML = `
            <div class="alert alert-success">
                Production record ${editingProductionId ? "updated" : "saved"}
                successfully!
            </div>
        `;

        resetProductionForm();

        await loadProductionRecords();
        await loadProductionMaterialBatches();

    } catch (error) {
        console.error("Production save error:", error);

        // Best-effort recovery of previous edit data.
        if (editingProductionId && productionWasUpdated) {
            try {
                await supabaseClient
                    .from("production_records")
                    .update({
                        production_date: oldProductionRecord.production_date,
                        product_id: oldProductionRecord.product_id,
                        quantity_produced: oldProductionRecord.quantity_produced,
                        textile_material_kg: oldProductionRecord.textile_material_kg,
                        workers_involved: oldProductionRecord.workers_involved,
                        production_cost: oldProductionRecord.production_cost,
                        status: oldProductionRecord.status,
                        remarks: oldProductionRecord.remarks
                    })
                    .eq("id", editingProductionId);

                await supabaseClient
                    .from("production_material_usage")
                    .delete()
                    .eq("production_record_id", editingProductionId);

                if (oldAllocations.length > 0) {
                    const restoreRows = oldAllocations.map(item => ({
                        production_record_id: editingProductionId,
                        sorting_record_id: item.sorting_record_id,
                        textile_used_kg: item.textile_used_kg,
                        created_by: currentUser.id
                    }));

                    const { error: restoreError } =
                        await supabaseClient
                            .from("production_material_usage")
                            .insert(restoreRows);

                    if (restoreError) throw restoreError;
                }

            } catch (restoreError) {
                console.error(
                    "Production recovery error:",
                    restoreError
                );
            }
        }

        // Clean up a newly created record if allocation insert failed.
        if (newProductionId) {
            try {
                await supabaseClient
                    .from("production_material_usage")
                    .delete()
                    .eq("production_record_id", newProductionId);

                await supabaseClient
                    .from("production_records")
                    .delete()
                    .eq("id", newProductionId);

            } catch (cleanupError) {
                console.error("Production cleanup error:", cleanupError);
            }
        }

        message.innerHTML = `
            <div class="alert alert-danger">
                Unable to save production record:
                ${escapeProductionHTML(error.message)}
            </div>
        `;

        await loadProductionRecords();
        await loadProductionMaterialBatches();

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

    try {
        const { data, error } = await supabaseClient
            .from("production_material_usage")
            .select("sorting_record_id,textile_used_kg")
            .eq("production_record_id", id);

        if (error) throw error;

        editingMaterialAllocations = data || [];

        const container = document.getElementById(
            "materialAllocationContainer"
        );

        container.innerHTML = "";

        if (editingMaterialAllocations.length > 0) {
            editingMaterialAllocations.forEach(item => {
                addMaterialAllocationRow(
                    item.sorting_record_id,
                    item.textile_used_kg
                );
            });
        } else {
            addMaterialAllocationRow();
        }

        updateAllocationTotals();

    } catch (error) {
        console.error("Material allocation loading error:", error);

        document.getElementById("productionMessage").innerHTML = `
            <div class="alert alert-danger">
                Unable to load existing material allocations:
                ${escapeProductionHTML(error.message)}
            </div>
        `;
    }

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
        "Are you sure you want to delete this production record and its material allocations?"
    );

    if (!confirmed) return;

    try {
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
        await loadProductionMaterialBatches();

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
    editingMaterialAllocations = [];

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

    const container = document.getElementById(
        "materialAllocationContainer"
    );

    if (container) {
        container.innerHTML = "";
        addMaterialAllocationRow();
    }

    updateAllocationTotals();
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