
// ======================================================
// TEXTILE COLLECTION & SORTING MANAGEMENT
// ======================================================

let textileCollections = [];
let textileSortingRecords = [];
let textileCorporateCustomers = [];

let editingCollectionId = null;
let editingSortingId = null;
let currentTextilePage = "collection";

// ======================================================
// PAGE RENDERING
// ======================================================

async function renderTextileManagementPage(content, page = "collection") {
    currentTextilePage = page === "sorting" ? "sorting" : "collection";

    content.innerHTML = `
        <div class="dashboard-heading">
            <div>
                <h2>Textile ${currentTextilePage === "sorting" ? "Sorting" : "Collection"}</h2>
                <p>Manage textile collections and corporate sorting batches.</p>
            </div>
            <span class="live-status">● Supabase Connected</span>
        </div>

        <div class="d-flex flex-wrap gap-2 mb-4">
            <button type="button"
                class="btn ${currentTextilePage === "collection" ? "btn-primary" : "btn-outline-primary"}"
                id="textileCollectionTab">
                Textile Collection
            </button>

            <button type="button"
                class="btn ${currentTextilePage === "sorting" ? "btn-primary" : "btn-outline-primary"}"
                id="textileSortingTab">
                Textile Sorting
            </button>
        </div>

        <div id="textileManagementContent"></div>
    `;

    document.getElementById("textileCollectionTab")
        .addEventListener("click", () => showPage("textile-collection"));

    document.getElementById("textileSortingTab")
        .addEventListener("click", () => showPage("textile-sorting"));

    try {
        if (currentTextilePage === "collection") {
            await loadTextileCorporateCustomers();
            renderTextileCollectionContent();
            await loadTextileCollections();
        } else {
            renderTextileSortingContent();
            await loadTextileSortingRecords();
        }
    } catch (error) {
        console.error("Textile page loading error:", error);

        const container = document.getElementById("textileManagementContent");

        if (container) {
            container.innerHTML = `
                <div class="alert alert-danger">
                    Unable to load textile data:
                    ${escapeTextileHTML(error.message)}
                </div>
            `;
        }
    }
}

// ======================================================
// LOAD CORPORATE CUSTOMERS
// ======================================================

async function loadTextileCorporateCustomers() {
    const { data, error } = await supabaseClient
        .from("corporate_customers")
        .select("id, company_name")
        .order("company_name");

    if (error) throw error;

    textileCorporateCustomers = data || [];
}

// ======================================================
// CUSTOMER OPTIONS
// ======================================================

function getTextileCustomerOptions(selectedId = "") {
    return textileCorporateCustomers.map(customer => `
        <option value="${escapeTextileHTML(customer.id)}"
            ${customer.id === selectedId ? "selected" : ""}>
            ${escapeTextileHTML(customer.company_name)}
        </option>
    `).join("");
}

// ======================================================
// COLLECTION PAGE
// ======================================================

function renderTextileCollectionContent() {
    const container = document.getElementById("textileManagementContent");
    if (!container) return;

    container.innerHTML = `
        <div class="chart-card">
            <h5 id="collectionFormTitle">Add Textile Collection</h5>

            <form id="textileCollectionForm">
                <div class="row g-3">

                    <div class="col-md-6">
                        <label class="form-label" for="collectionBatchCode">
                            Collection Reference Code *
                        </label>
                        <input type="text"
                            class="form-control"
                            id="collectionBatchCode"
                            maxlength="100"
                            required
                            placeholder="Enter collection reference">
                    </div>

                    <div class="col-md-6">
                            <label class="form-label" for="collectionCorporate">
                                    Corporate Customer *
                            </label>
                            <input type="text"
                                    class="form-control"
                                    id="collectionCorporate"
                                    maxlength="255"
                                    placeholder="Enter corporate customer name"
                                    required>
                    </div>

                    <div class="col-md-6">
                        <label class="form-label" for="collectionDate">
                            Collection Date *
                        </label>
                        <input type="date"
                            class="form-control"
                            id="collectionDate"
                            required>
                    </div>

                    <div class="col-md-6">
                        <label class="form-label" for="collectionLocation">
                            Collection Location
                        </label>
                        <input type="text"
                            class="form-control"
                            id="collectionLocation"
                            maxlength="255">
                    </div>

                    <div class="col-md-4">
                        <label class="form-label" for="employeesParticipated">
                            Employees Participated
                        </label>
                        <input type="number"
                            class="form-control"
                            id="employeesParticipated"
                            min="0"
                            step="1"
                            value="0">
                    </div>

                    <div class="col-md-4">
                        <label class="form-label" for="totalClothesReceived">
                            Total Clothes Received
                        </label>
                        <input type="number"
                            class="form-control"
                            id="totalClothesReceived"
                            min="0"
                            step="1"
                            value="0">
                    </div>

                    <div class="col-md-4">
                        <label class="form-label" for="collectionWeight">
                            Total Weight (kg) *
                        </label>
                        <input type="number"
                            class="form-control"
                            id="collectionWeight"
                            min="0.01"
                            step="0.01"
                            required>
                    </div>

                    <div class="col-12">
                        <label class="form-label" for="collectionRemarks">
                            Remarks
                        </label>
                        <textarea class="form-control"
                            id="collectionRemarks"
                            rows="3"></textarea>
                    </div>
                </div>

                <div class="mt-4 d-flex gap-2 flex-wrap">
                    <button type="submit"
                        class="btn btn-primary"
                        id="saveCollectionButton">
                        Save Collection
                    </button>

                    <button type="button"
                        class="btn btn-outline-secondary"
                        id="cancelCollectionEdit"
                        style="display:none">
                        Cancel Edit
                    </button>
                </div>

                <div id="collectionMessage"
                    class="mt-3"
                    aria-live="polite"></div>
            </form>
        </div>

        <div class="chart-card mt-4">
            <h5>Textile Collection History</h5>

            <div class="row g-3 mt-2">
                <div class="col-md-6">
                    <input type="search"
                        class="form-control"
                        id="collectionSearch"
                        placeholder="Search collection or company...">
                </div>
            </div>

            <div class="table-responsive mt-3">
                <table class="table table-hover align-middle">
                    <thead>
                        <tr>
                            <th>Collection Code</th>
                            <th>Corporate</th>
                            <th>Date</th>
                            <th>Clothes</th>
                            <th>Weight (kg)</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody id="collectionTableBody">
                        <tr>
                            <td colspan="6" class="text-center">
                                Loading collections...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("textileCollectionForm")
        .addEventListener("submit", saveTextileCollection);

    document.getElementById("cancelCollectionEdit")
        .addEventListener("click", resetTextileCollectionForm);

    document.getElementById("collectionSearch")
        .addEventListener("input", filterTextileCollections);

    document.getElementById("collectionTableBody")
        .addEventListener("click", handleCollectionActions);

    document.getElementById("collectionDate").value = getTextileToday();
}

// ======================================================
// LOAD COLLECTIONS
// ======================================================

async function loadTextileCollections() {
    const { data, error } = await supabaseClient
        .from("corporate_textile_collections")
        .select(`
            id,
            batch_code,
            corporate_customer_id,
            collection_date,
            collection_location,
            employees_participated,
            total_clothes_received,
            total_weight_kg,
            remarks,
            corporate_customers (
                company_name
            )
        `)
        .order("collection_date", { ascending: false });

    if (error) {
        console.error("Collection loading error:", error);

        const tableBody = document.getElementById("collectionTableBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-danger text-center">
                        ${escapeTextileHTML(error.message)}
                    </td>
                </tr>
            `;
        }

        throw error;
    }

    textileCollections = data || [];

    displayTextileCollections(textileCollections);
}

// ======================================================
// DISPLAY COLLECTIONS
// ======================================================

function displayTextileCollections(records) {
    const tableBody = document.getElementById("collectionTableBody");
    if (!tableBody) return;

    if (!records.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No textile collection records found.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = records.map(record => `
        <tr>
            <td>${escapeTextileHTML(record.batch_code)}</td>

            <td>${escapeTextileHTML(
                record.corporate_customers?.company_name || "Unknown"
            )}</td>

            <td>${formatTextileDate(record.collection_date)}</td>

            <td>${Number(record.total_clothes_received || 0)}</td>

            <td>${Number(record.total_weight_kg || 0).toFixed(2)}</td>

            <td>
                <button type="button"
                    class="btn btn-sm btn-outline-primary"
                    data-action="edit"
                    data-id="${record.id}">
                    Edit
                </button>

                ${isAdmin() ? `
                    <button type="button"
                        class="btn btn-sm btn-outline-danger"
                        data-action="delete"
                        data-id="${record.id}">
                        Delete
                    </button>
                ` : ""}
            </td>
        </tr>
    `).join("");
}

// ======================================================
// SAVE COLLECTION
// ======================================================

async function saveTextileCollection(event) {
    event.preventDefault();

    const message = document.getElementById("collectionMessage");
    const button = document.getElementById("saveCollectionButton");

    const batchCode = document.getElementById("collectionBatchCode")
        .value.trim();

    const corporateId = document.getElementById("collectionCorporate").value;
    const collectionDate = document.getElementById("collectionDate").value;

    const collectionLocation = document.getElementById("collectionLocation")
        .value.trim();

    const employees = Number(
        document.getElementById("employeesParticipated").value || 0
    );

    const clothes = Number(
        document.getElementById("totalClothesReceived").value || 0
    );

    const weight = Number(
        document.getElementById("collectionWeight").value
    );

    const remarks = document.getElementById("collectionRemarks").value.trim();

    if (
        !batchCode ||
        !corporateId ||
        !collectionDate ||
        !Number.isInteger(employees) ||
        employees < 0 ||
        !Number.isInteger(clothes) ||
        clothes < 0 ||
        !Number.isFinite(weight) ||
        weight <= 0
    ) {
        message.innerHTML = `
            <div class="alert alert-danger">
                Please enter valid collection details.
            </div>
        `;
        return;
    }

    const wasEditing = Boolean(editingCollectionId);

    const payload = {
        batch_code: batchCode,
        corporate_customer_id: corporateId,
        collection_date: collectionDate,
        collection_location: collectionLocation || null,
        employees_participated: employees,
        total_clothes_received: clothes,
        total_weight_kg: weight,
        remarks: remarks || null,
        updated_by: currentUser.id,
        updated_at: new Date().toISOString()
    };

    button.disabled = true;
    button.textContent = wasEditing ? "Updating..." : "Saving...";

    try {
        let result;

        if (wasEditing) {
            result = await supabaseClient
                .from("corporate_textile_collections")
                .update(payload)
                .eq("id", editingCollectionId);
        } else {
            payload.created_by = currentUser.id;

            result = await supabaseClient
                .from("corporate_textile_collections")
                .insert([payload]);
        }

        if (result.error) throw result.error;

        resetTextileCollectionForm();

        message.innerHTML = `
            <div class="alert alert-success">
                Collection ${wasEditing ? "updated" : "saved"} successfully.
            </div>
        `;

        await loadTextileCollections();

    } catch (error) {
        console.error("Collection save error:", error);

        message.innerHTML = `
            <div class="alert alert-danger">
                Unable to save collection:
                ${escapeTextileHTML(error.message)}
            </div>
        `;
    } finally {
        button.disabled = false;
        button.textContent = editingCollectionId
            ? "Update Collection"
            : "Save Collection";
    }
}

// ======================================================
// EDIT COLLECTION
// ======================================================

function editTextileCollection(id) {
    const record = textileCollections.find(item => item.id === id);
    if (!record) return;

    editingCollectionId = id;

    document.getElementById("collectionBatchCode").value =
        record.batch_code || "";

    document.getElementById("collectionCorporate").value =
        record.corporate_customer_id || "";

    document.getElementById("collectionDate").value =
        record.collection_date || "";

    document.getElementById("collectionLocation").value =
        record.collection_location || "";

    document.getElementById("employeesParticipated").value =
        record.employees_participated ?? 0;

    document.getElementById("totalClothesReceived").value =
        record.total_clothes_received ?? 0;

    document.getElementById("collectionWeight").value =
        record.total_weight_kg ?? "";

    document.getElementById("collectionRemarks").value =
        record.remarks || "";

    document.getElementById("collectionFormTitle").textContent =
        "Edit Textile Collection";

    document.getElementById("saveCollectionButton").textContent =
        "Update Collection";

    document.getElementById("cancelCollectionEdit").style.display =
        "inline-block";

    document.getElementById("textileCollectionForm").scrollIntoView({
        behavior: "smooth"
    });
}

// ======================================================
// DELETE COLLECTION
// ======================================================

async function deleteTextileCollection(id) {
    if (!isAdmin()) {
        alert("Only administrators can delete collection records.");
        return;
    }

    const { data: sortingRecords, error: sortingError } =
        await supabaseClient
            .from("textile_sorting_records")
            .select("id")
            .eq("collection_id", id)
            .limit(1);

    if (sortingError) {
        alert("Unable to check sorting records: " + sortingError.message);
        return;
    }

    if (sortingRecords?.length) {
        alert(
            "This collection has sorting records. Delete or reassign those records first."
        );
        return;
    }

    if (!confirm("Delete this textile collection record?")) return;

    const { error } = await supabaseClient
        .from("corporate_textile_collections")
        .delete()
        .eq("id", id);

    if (error) {
        alert("Unable to delete collection: " + error.message);
        return;
    }

    await loadTextileCollections();
}

// ======================================================
// COLLECTION ACTIONS
// ======================================================

function handleCollectionActions(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "edit") {
        editTextileCollection(id);
    }

    if (button.dataset.action === "delete") {
        deleteTextileCollection(id);
    }
}

// ======================================================
// COLLECTION SEARCH
// ======================================================

function filterTextileCollections() {
    const search = document.getElementById("collectionSearch")
        .value.toLowerCase().trim();

    const filtered = textileCollections.filter(record => {
        const text = [
            record.batch_code,
            record.corporate_customers?.company_name,
            record.collection_location
        ].join(" ").toLowerCase();

        return text.includes(search);
    });

    displayTextileCollections(filtered);
}

// ======================================================
// RESET COLLECTION FORM
// ======================================================

function resetTextileCollectionForm() {
    editingCollectionId = null;

    const form = document.getElementById("textileCollectionForm");
    if (!form) return;

    form.reset();

    document.getElementById("collectionDate").value = getTextileToday();

    document.getElementById("collectionFormTitle").textContent =
        "Add Textile Collection";

    document.getElementById("saveCollectionButton").textContent =
        "Save Collection";

    document.getElementById("cancelCollectionEdit").style.display =
        "none";

    document.getElementById("collectionMessage").innerHTML = "";
}

// ======================================================
// SORTING PAGE
// ======================================================

function renderTextileSortingContent() {
    const container = document.getElementById("textileManagementContent");
    if (!container) return;

    container.innerHTML = `
        <div class="chart-card">
            <h5 id="sortingFormTitle">Add Textile Sorting Record</h5>

            <form id="textileSortingForm">
                <div class="row g-3">

                    <div class="col-md-6">
                        <label class="form-label" for="sortingCorporateCustomer">
                            Corporate Customer Name *
                        </label>
                        <input type="text"
                            class="form-control"
                            id="sortingCorporateCustomer"
                            maxlength="255"
                            placeholder="Enter corporate customer name"
                            required>
                    </div>

                    <div class="col-md-6">
                        <label class="form-label" for="sortingBatchCode">
                            Unique Sorting Batch Number *
                        </label>

                        <input type="text"
                            class="form-control"
                            id="sortingBatchCode"
                            maxlength="100"
                            placeholder="Enter your own batch number"
                            required>

                        <small class="text-muted">
                            Enter a unique batch number manually.
                        </small>
                    </div>

                    <div class="col-md-6">
                        <label class="form-label" for="sortingDate">
                            Sorting Date *
                        </label>

                        <input type="date"
                            class="form-control"
                            id="sortingDate"
                            required>
                    </div>

                    <div class="col-md-6">
                        <label class="form-label" for="clothingCategory">
                            Clothing Category *
                        </label>

                        <input type="text"
                            class="form-control"
                            id="clothingCategory"
                            placeholder="e.g. Shirts, Jeans, Sarees"
                            required>
                    </div>

                    <div class="col-md-6">
                        <label class="form-label" for="materialType">
                            Material Type
                        </label>

                        <input type="text"
                            class="form-control"
                            id="materialType"
                            placeholder="e.g. Cotton, Polyester, Mixed">
                    </div>

                    <div class="col-md-6">
                        <label class="form-label" for="sortingCondition">
                            Condition *
                        </label>

                        <select class="form-select"
                            id="sortingCondition"
                            required>
                            <option value="wearable">Wearable</option>
                            <option value="damaged_recoverable">
                                Damaged - Recoverable
                            </option>
                            <option value="unusable">Unusable</option>
                        </select>
                    </div>

                    <div class="col-md-4">
                        <label class="form-label" for="quantityPieces">
                            Quantity (Pieces)
                        </label>

                        <input type="number"
                            class="form-control"
                            id="quantityPieces"
                            min="0"
                            step="1"
                            value="0">
                    </div>

                    <div class="col-md-4">
                        <label class="form-label" for="inputWeight">
                            Input Weight (kg) *
                        </label>

                        <input type="number"
                            class="form-control"
                            id="inputWeight"
                            min="0.01"
                            step="0.01"
                            required>
                    </div>

                    <div class="col-md-4">
                        <label class="form-label" for="recoverableWeight">
                            Recoverable Weight (kg)
                        </label>

                        <input type="number"
                            class="form-control"
                            id="recoverableWeight"
                            min="0"
                            step="0.01"
                            value="0">
                    </div>

                    <div class="col-md-6">
                        <label class="form-label" for="unusableWeight">
                            Unusable Weight (kg)
                        </label>

                        <input type="number"
                            class="form-control"
                            id="unusableWeight"
                            min="0"
                            step="0.01"
                            value="0">
                    </div>

                    <div class="col-md-6">
                        <label class="form-label" for="storageLocation">
                            Storage Location
                        </label>

                        <input type="text"
                            class="form-control"
                            id="storageLocation">
                    </div>

                    <div class="col-12">
                        <label class="form-label" for="sortingRemarks">
                            Remarks
                        </label>

                        <textarea class="form-control"
                            id="sortingRemarks"
                            rows="3"></textarea>
                    </div>
                </div>

                <div class="mt-4 d-flex gap-2 flex-wrap">
                    <button type="submit"
                        class="btn btn-primary"
                        id="saveSortingButton">
                        Save Sorting Record
                    </button>

                    <button type="button"
                        class="btn btn-outline-secondary"
                        id="cancelSortingEdit"
                        style="display:none">
                        Cancel Edit
                    </button>
                </div>

                <div id="sortingMessage"
                    class="mt-3"
                    aria-live="polite"></div>
            </form>
        </div>

        <div class="chart-card mt-4">
            <h5>Textile Sorting History</h5>

            <div class="row g-3 mt-2">
                <div class="col-md-6">
                    <input type="search"
                        class="form-control"
                        id="sortingSearch"
                        placeholder="Search batch, category, material or company...">
                </div>
            </div>

            <div class="table-responsive mt-3">
                <table class="table table-hover align-middle">
                    <thead>
                        <tr>
                            <th>Batch Number</th>
                            <th>Corporate Customer</th>
                            <th>Date</th>
                            <th>Category</th>
                            <th>Condition</th>
                            <th>Input (kg)</th>
                            <th>Recoverable (kg)</th>
                            <th>Unusable (kg)</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody id="sortingTableBody">
                        <tr>
                            <td colspan="9" class="text-center">
                                Loading sorting records...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById("textileSortingForm")
        .addEventListener("submit", saveTextileSortingRecord);

    document.getElementById("cancelSortingEdit")
        .addEventListener("click", resetTextileSortingForm);

    document.getElementById("sortingSearch")
        .addEventListener("input", filterTextileSortingRecords);

    document.getElementById("sortingTableBody")
        .addEventListener("click", handleSortingActions);

    document.getElementById("sortingDate").value = getTextileToday();
}

// ======================================================
// LOAD SORTING RECORDS
// ======================================================

async function loadTextileSortingRecords() {
    const { data, error } = await supabaseClient
        .from("textile_sorting_records")
        .select(`
            id,
            corporate_customer_name,
            batch_code,
            sorting_date,
            clothing_category,
            material_type,
            condition,
            quantity_pieces,
            input_weight_kg,
            recoverable_weight_kg,
            unusable_weight_kg,
            storage_location,
            remarks
        `)
        .order("sorting_date", { ascending: false });

    if (error) {
        console.error("Sorting loading error:", error);

        const tableBody = document.getElementById("sortingTableBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-danger text-center">
                        ${escapeTextileHTML(error.message)}
                    </td>
                </tr>
            `;
        }

        throw error;
    }

    textileSortingRecords = data || [];

    displayTextileSortingRecords(textileSortingRecords);
}

// ======================================================
// DISPLAY SORTING RECORDS
// ======================================================

function displayTextileSortingRecords(records) {
    const tableBody = document.getElementById("sortingTableBody");
    if (!tableBody) return;

    if (!records.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center">
                    No textile sorting records found.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = records.map(record => `
        <tr>
            <td>
                <strong>
                    ${escapeTextileHTML(record.batch_code || "Missing")}
                </strong>
            </td>

            <td>
                ${escapeTextileHTML(
                    record.corporate_customer_name || ""
                )}
            </td>

            <td>${formatTextileDate(record.sorting_date)}</td>

            <td>${escapeTextileHTML(record.clothing_category)}</td>

            <td>
                ${escapeTextileHTML(
                    formatSortingCondition(record.condition)
                )}
            </td>

            <td>${Number(record.input_weight_kg || 0).toFixed(2)}</td>

            <td>${Number(record.recoverable_weight_kg || 0).toFixed(2)}</td>

            <td>${Number(record.unusable_weight_kg || 0).toFixed(2)}</td>

            <td>
                <button type="button"
                    class="btn btn-sm btn-outline-primary"
                    data-action="edit"
                    data-id="${record.id}">
                    Edit
                </button>

                ${isAdmin() ? `
                    <button type="button"
                        class="btn btn-sm btn-outline-danger"
                        data-action="delete"
                        data-id="${record.id}">
                        Delete
                    </button>
                ` : ""}
            </td>
        </tr>
    `).join("");
}

// ======================================================
// SAVE SORTING RECORD
// ======================================================

async function saveTextileSortingRecord(event) {
    event.preventDefault();

    const message = document.getElementById("sortingMessage");
    const button = document.getElementById("saveSortingButton");

    const corporateCustomerName =
        document.getElementById("sortingCorporateCustomer").value.trim();

    const batchCode =
        document.getElementById("sortingBatchCode").value.trim();

    const sortingDate =
        document.getElementById("sortingDate").value;

    const category =
        document.getElementById("clothingCategory").value.trim();

    const materialType =
        document.getElementById("materialType").value.trim();

    const condition =
        document.getElementById("sortingCondition").value;

    const quantity =
        Number(document.getElementById("quantityPieces").value || 0);

    const inputWeight =
        Number(document.getElementById("inputWeight").value);

    const recoverable =
        Number(document.getElementById("recoverableWeight").value || 0);

    const unusable =
        Number(document.getElementById("unusableWeight").value || 0);

    const storage =
        document.getElementById("storageLocation").value.trim();

    const remarks =
        document.getElementById("sortingRemarks").value.trim();

    if (
        !corporateCustomerName ||
        !batchCode ||
        !sortingDate ||
        !category ||
        !["wearable", "damaged_recoverable", "unusable"].includes(condition) ||
        !Number.isInteger(quantity) ||
        quantity < 0 ||
        !Number.isFinite(inputWeight) ||
        inputWeight <= 0 ||
        !Number.isFinite(recoverable) ||
        recoverable < 0 ||
        !Number.isFinite(unusable) ||
        unusable < 0
    ) {
        message.innerHTML = `
            <div class="alert alert-danger">
                Please enter valid sorting details.
            </div>
        `;
        return;
    }

    if (recoverable + unusable > inputWeight + 0.000001) {
        message.innerHTML = `
            <div class="alert alert-danger">
                Recoverable and unusable weights cannot exceed input weight.
            </div>
        `;
        return;
    }

    if (condition === "unusable" && recoverable > 0) {
        message.innerHTML = `
            <div class="alert alert-danger">
                An unusable batch cannot have recoverable weight.
            </div>
        `;
        return;
    }

    const wasEditing = Boolean(editingSortingId);

    button.disabled = true;
    button.textContent = wasEditing ? "Updating..." : "Checking batch number...";

    try {
        // Check whether the manually entered batch code already exists.
        let duplicateQuery = supabaseClient
            .from("textile_sorting_records")
            .select("id")
            .ilike("batch_code", batchCode)
            .limit(1);

        if (editingSortingId) {
            duplicateQuery = duplicateQuery.neq("id", editingSortingId);
        }

        const { data: duplicates, error: duplicateError } =
            await duplicateQuery;

        if (duplicateError) throw duplicateError;

        if (duplicates?.length) {
            message.innerHTML = `
                <div class="alert alert-danger">
                    This sorting batch number already exists.
                    Please enter a different batch number.
                </div>
            `;
            return;
        }

        const payload = {
            corporate_customer_name: corporateCustomerName,
            batch_code: batchCode,
            sorting_date: sortingDate,
            clothing_category: category,
            material_type: materialType || null,
            condition: condition,
            quantity_pieces: quantity,
            input_weight_kg: inputWeight,
            recoverable_weight_kg: recoverable,
            unusable_weight_kg: unusable,
            storage_location: storage || null,
            remarks: remarks || null,
            updated_by: currentUser.id,
            updated_at: new Date().toISOString()
        };

        button.textContent = wasEditing ? "Updating..." : "Saving...";

        let result;

        if (wasEditing) {
            result = await supabaseClient
                .from("textile_sorting_records")
                .update(payload)
                .eq("id", editingSortingId);
        } else {
            payload.created_by = currentUser.id;

            result = await supabaseClient
                .from("textile_sorting_records")
                .insert([payload]);
        }

        if (result.error) throw result.error;

        resetTextileSortingForm();

        message.innerHTML = `
            <div class="alert alert-success">
                Sorting record ${wasEditing ? "updated" : "saved"} successfully.
            </div>
        `;

        await loadTextileSortingRecords();

    } catch (error) {
        console.error("Sorting save error:", error);

        message.innerHTML = `
            <div class="alert alert-danger">
                Unable to save sorting record:
                ${escapeTextileHTML(error.message)}
            </div>
        `;
    } finally {
        button.disabled = false;

        button.textContent = editingSortingId
            ? "Update Sorting Record"
            : "Save Sorting Record";
    }
}

// ======================================================
// EDIT SORTING RECORD
// ======================================================

function editTextileSortingRecord(id) {
    const record = textileSortingRecords.find(item => item.id === id);
    if (!record) return;

    editingSortingId = id;

    document.getElementById("sortingCorporateCustomer").value =
        record.corporate_customer_name || "";

    document.getElementById("sortingBatchCode").value =
        record.batch_code || "";

    document.getElementById("sortingDate").value =
        record.sorting_date || "";

    document.getElementById("clothingCategory").value =
        record.clothing_category || "";

    document.getElementById("materialType").value =
        record.material_type || "";

    document.getElementById("sortingCondition").value =
        record.condition || "wearable";

    document.getElementById("quantityPieces").value =
        record.quantity_pieces ?? 0;

    document.getElementById("inputWeight").value =
        record.input_weight_kg ?? "";

    document.getElementById("recoverableWeight").value =
        record.recoverable_weight_kg ?? 0;

    document.getElementById("unusableWeight").value =
        record.unusable_weight_kg ?? 0;

    document.getElementById("storageLocation").value =
        record.storage_location || "";

    document.getElementById("sortingRemarks").value =
        record.remarks || "";

    document.getElementById("sortingFormTitle").textContent =
        "Edit Textile Sorting Record";

    document.getElementById("saveSortingButton").textContent =
        "Update Sorting Record";

    document.getElementById("cancelSortingEdit").style.display =
        "inline-block";

    document.getElementById("textileSortingForm").scrollIntoView({
        behavior: "smooth"
    });
}

// ======================================================
// DELETE SORTING RECORD
// ======================================================

async function deleteTextileSortingRecord(id) {
    if (!isAdmin()) {
        alert("Only administrators can delete sorting records.");
        return;
    }

    const { data: usages, error: usageError } = await supabaseClient
        .from("production_material_usage")
        .select("id")
        .eq("sorting_record_id", id)
        .limit(1);

    if (usageError) {
        alert("Unable to check production usage: " + usageError.message);
        return;
    }

    if (usages?.length) {
        alert(
            "This sorting batch has already been used in production. It cannot be deleted."
        );
        return;
    }

    if (!confirm("Delete this textile sorting record?")) return;

    const { error } = await supabaseClient
        .from("textile_sorting_records")
        .delete()
        .eq("id", id);

    if (error) {
        alert("Unable to delete sorting record: " + error.message);
        return;
    }

    await loadTextileSortingRecords();
}

// ======================================================
// SORTING ACTIONS
// ======================================================

function handleSortingActions(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "edit") {
        editTextileSortingRecord(id);
    }

    if (button.dataset.action === "delete") {
        deleteTextileSortingRecord(id);
    }
}

// ======================================================
// SORTING SEARCH
// ======================================================

function filterTextileSortingRecords() {
    const search = document.getElementById("sortingSearch")
        .value.toLowerCase().trim();

    const filtered = textileSortingRecords.filter(record => {
        const text = [
            record.batch_code,
            record.corporate_customer_name,
            record.clothing_category,
            record.material_type,
            record.condition
        ].join(" ").toLowerCase();

        return text.includes(search);
    });

    displayTextileSortingRecords(filtered);
}

// ======================================================
// RESET SORTING FORM
// ======================================================

function resetTextileSortingForm() {
    editingSortingId = null;

    const form = document.getElementById("textileSortingForm");
    if (!form) return;

    form.reset();

    document.getElementById("sortingDate").value = getTextileToday();

    document.getElementById("sortingFormTitle").textContent =
        "Add Textile Sorting Record";

    document.getElementById("saveSortingButton").textContent =
        "Save Sorting Record";

    document.getElementById("cancelSortingEdit").style.display =
        "none";

    document.getElementById("sortingMessage").innerHTML = "";
}

// ======================================================
// HELPERS
// ======================================================

function getTextileToday() {
    const now = new Date();

    const local = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 10);
}

function formatTextileDate(value) {
    if (!value) return "-";

    return new Date(value + "T00:00:00")
        .toLocaleDateString("en-IN");
}

function formatSortingCondition(value) {
    const labels = {
        wearable: "Wearable",
        damaged_recoverable: "Damaged - Recoverable",
        unusable: "Unusable"
    };

    return labels[value] || value || "-";
}

function escapeTextileHTML(value) {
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
