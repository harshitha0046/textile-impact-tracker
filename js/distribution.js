
// =====================================================
// DISTRIBUTION MANAGEMENT (MANUAL ENTRY ENABLED)
// =====================================================

const DISTRIBUTION_CONFIG = {
    school: {
        pageTitle: "School Distribution",
        nameLabel: "School Name",
        namePlaceholder: "Enter school name",
        recipientLabel: "Recipient / Contact Person",
        recipientPlaceholder: "Enter principal, coordinator, or recipient name",
        table: "schools",
        nameColumn: "school_name",
        fkColumn: "school_id",
        fallbackLabel: "Unknown School"
    },
    vendor: {
        pageTitle: "Vendor Distribution",
        nameLabel: "Vendor / Company Name",
        namePlaceholder: "Enter vendor or company name",
        recipientLabel: "Recipient / Contact Person",
        recipientPlaceholder: "Enter vendor contact or recipient name",
        table: "vendors",
        nameColumn: "vendor_name",
        fkColumn: "vendor_id",
        fallbackLabel: "Unknown Vendor"
    },
    corporate: {
        pageTitle: "Corporate Distribution",
        nameLabel: "Company Name",
        namePlaceholder: "Enter company name",
        recipientLabel: "Recipient / Contact Person",
        recipientPlaceholder: "Enter CSR lead, buyer, or recipient name",
        table: "corporate_customers",
        nameColumn: "company_name",
        fkColumn: "corporate_customer_id",
        fallbackLabel: "Unknown Company"
    }
};


// -----------------------------------------------------
// RENDER DISTRIBUTION PAGE
// -----------------------------------------------------

function renderDistributionPage(content, page) {
    const channelMap = {
        schools: "school",
        vendors: "vendor",
        corporate: "corporate"
    };

    const channel = channelMap[page];
    const cfg = DISTRIBUTION_CONFIG[channel];

    if (!channel || !cfg) {
        content.innerHTML = "<h3>Invalid distribution page</h3>";
        return;
    }

    const today = new Date().toISOString().split("T")[0];

    content.innerHTML = `
        <div class="container-fluid">
            <h3 class="mb-4">${escapeHTML(cfg.pageTitle)}</h3>

            <div class="card mb-4">
                <div class="card-header">
                    <h5>Add Distribution Record</h5>
                </div>

                <div class="card-body">
                    <form id="distributionForm" onsubmit="saveDistributionRecord(event, '${channel}')">
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label" for="distributionDate">Distribution Date</label>
                                <input type="date" class="form-control" id="distributionDate" value="${today}" required>
                            </div>

                            <div class="col-md-6 mb-3">
                                <label class="form-label" for="distributionProduct">Product</label>
                                <select class="form-select" id="distributionProduct" required>
                                    <option value="">Loading products...</option>
                                </select>
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label" for="recipientNameInput">${escapeHTML(cfg.nameLabel)}</label>
                                <input
                                    type="text"
                                    class="form-control"
                                    id="recipientNameInput"
                                    list="recipientSuggestions"
                                    placeholder="${escapeHTML(cfg.namePlaceholder)}"
                                    required
                                >
                                <datalist id="recipientSuggestions"></datalist>
                            </div>

                            <div class="col-md-6 mb-3">
                                <label class="form-label" for="recipientPersonInput">${escapeHTML(cfg.recipientLabel)}</label>
                                <input
                                    type="text"
                                    class="form-control"
                                    id="recipientPersonInput"
                                    placeholder="${escapeHTML(cfg.recipientPlaceholder)}"
                                >
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-md-4 mb-3">
                                <label class="form-label" for="quantityOrdered">Quantity Ordered</label>
                                <input type="number" class="form-control" id="quantityOrdered" min="0" value="0">
                            </div>

                            <div class="col-md-4 mb-3">
                                <label class="form-label" for="quantityDelivered">Quantity Delivered</label>
                                <input type="number" class="form-control" id="quantityDelivered" min="0" value="0" required>
                            </div>

                            <div class="col-md-4 mb-3">
                                <label class="form-label" for="quantitySold">Quantity Sold</label>
                                <input type="number" class="form-control" id="quantitySold" min="0" value="0">
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-md-4 mb-3">
                                <label class="form-label" for="unitSellingPrice">Unit Selling Price (₹)</label>
                                <input type="number" class="form-control" id="unitSellingPrice" min="0" step="0.01" value="0">
                            </div>

                            <div class="col-md-4 mb-3">
                                <label class="form-label" for="amountReceived">Amount Received (₹)</label>
                                <input type="number" class="form-control" id="amountReceived" min="0" step="0.01" value="0">
                            </div>

                            <div class="col-md-4 mb-3">
                                <label class="form-label" for="paymentStatus">Payment Status</label>
                                <select class="form-select" id="paymentStatus">
                                    <option value="pending">Pending</option>
                                    <option value="partial">Partial</option>
                                    <option value="paid">Paid</option>
                                    <option value="not_applicable">Not Applicable</option>
                                </select>
                            </div>
                        </div>

                        <div class="row">
                            ${channel === "school" ? `
                                <div class="col-md-4 mb-3">
                                    <label class="form-label" for="studentsBenefited">Students Benefited</label>
                                    <input
                                        type="number"
                                        class="form-control"
                                        id="studentsBenefited"
                                        min="0"
                                        value="0"
                                    >
                                </div>
                            ` : ""}

                            <div class="col-md-4 mb-3">
                                <label class="form-label" for="plasticBagsReplaced">Estimated Plastic Bags Replaced</label>
                                <input type="number" class="form-control" id="plasticBagsReplaced" min="0" value="0">
                            </div>

                            <div class="col-md-4 mb-3">
                                <label class="form-label" for="distributionPurpose">Purpose</label>
                                <input type="text" class="form-control" id="distributionPurpose" placeholder="Enter purpose">
                            </div>
                        </div>

                        <div class="mb-3">
                            <label class="form-label" for="distributionRemarks">Remarks</label>
                            <textarea
                                class="form-control"
                                id="distributionRemarks"
                                rows="3"
                                placeholder="Additional information, address, contact notes"
                            ></textarea>
                        </div>

                        <div id="distributionMessage" class="mb-3"></div>

                        <button type="submit" class="btn btn-primary" id="saveDistributionButton">
                            Save Distribution Record
                        </button>
                    </form>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h5>Distribution Records</h5>
                </div>

                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-bordered table-striped">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Product</th>
                                    <th>Company / Organization</th>
                                    <th>Recipient</th>
                                    <th>Ordered</th>
                                    <th>Delivered</th>
                                    <th>Sold</th>
                                    <th>Total Amount</th>
                                    <th>Payment</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="distributionTableBody">
                                <tr>
                                    <td colspan="10" class="text-center">Loading records...</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    loadDistributionDropdowns(channel);
    loadDistributionRecords(channel);
}


// -----------------------------------------------------
// LOAD PRODUCTS AND SUGGESTIONS (DATALIST)
// -----------------------------------------------------

async function loadDistributionDropdowns(channel) {
    const cfg = DISTRIBUTION_CONFIG[channel];
    const productDropdown = document.getElementById("distributionProduct");
    const suggestionsList = document.getElementById("recipientSuggestions");

    try {
        const { data: products, error: productError } = await supabaseClient
            .from("products")
            .select("id, product_name")
            .eq("is_active", true)
            .order("product_name");

        if (productError) throw productError;

        productDropdown.innerHTML = '<option value="">Select Product</option>';
        (products || []).forEach(product => {
            productDropdown.innerHTML += `
                <option value="${escapeHTML(product.id)}">
                    ${escapeHTML(product.product_name)}
                </option>
            `;
        });

        if (suggestionsList && cfg) {
            const { data: recipients, error: recipientError } = await supabaseClient
                .from(cfg.table)
                .select(cfg.nameColumn)
                .order(cfg.nameColumn);

            if (!recipientError && Array.isArray(recipients)) {
                suggestionsList.innerHTML = recipients
                    .map(r => `<option value="${escapeHTML(r[cfg.nameColumn] || "")}"></option>`)
                    .join("");
            }
        }
    } catch (error) {
        console.error("Dropdown loading error:", error);
        const message = document.getElementById("distributionMessage");
        if (message) {
            message.innerHTML = `
                <div class="alert alert-danger">
                    Unable to load products or suggestions: ${escapeHTML(error.message)}
                </div>
            `;
        }
    }
}

// -----------------------------------------------------
// FIND OR CREATE RECIPIENT ENTITIES
// -----------------------------------------------------

async function getCurrentUserId() {
    if (typeof currentUser !== "undefined" && currentUser?.id) {
        return currentUser.id;
    }

    const { data: { session } } = await supabaseClient.auth.getSession();
    return session?.user?.id || null;
}

async function findOrCreateRecipient(channel, entityName, contactPerson = "") {
    const cfg = DISTRIBUTION_CONFIG[channel];
    const cleanName = (entityName || "").trim();
    const cleanPerson = (contactPerson || "").trim();

    if (!cleanName) {
        throw new Error(`Please enter ${cfg.nameLabel.toLowerCase()}.`);
    }

    const { data: existing, error: searchError } = await supabaseClient
        .from(cfg.table)
        .select(`id, ${cfg.nameColumn}`)
        .ilike(cfg.nameColumn, cleanName)
        .limit(1);

    if (searchError) throw searchError;

    if (existing && existing.length > 0) {
        return existing[0].id;
    }

    const userId = await getCurrentUserId();
    const payload = { [cfg.nameColumn]: cleanName };

    if (userId) payload.created_by = userId;

    // Try inserting with contact_person if the table has it;
    // fallback cleanly if the column is unavailable.
    let insertResult = await supabaseClient
        .from(cfg.table)
        .insert(cleanPerson ? { ...payload, contact_person: cleanPerson } : payload)
        .select("id")
        .single();

    if (insertResult.error && cleanPerson) {
        insertResult = await supabaseClient
            .from(cfg.table)
            .insert(payload)
            .select("id")
            .single();
    }

    if (insertResult.error) throw insertResult.error;

    return insertResult.data.id;
}


// -----------------------------------------------------
// SAVE DISTRIBUTION RECORD
// -----------------------------------------------------

async function saveDistributionRecord(event, channel) {
    event.preventDefault();

    const cfg = DISTRIBUTION_CONFIG[channel];
    const message = document.getElementById("distributionMessage");
    const saveButton = document.getElementById("saveDistributionButton");

    try {
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";
        message.innerHTML = "";

        const distributionDate = document.getElementById("distributionDate").value;
        const productId = document.getElementById("distributionProduct").value;
        const entityName = document.getElementById("recipientNameInput").value.trim();
        const recipientPerson = document.getElementById("recipientPersonInput").value.trim();

        const quantityOrdered = Number(document.getElementById("quantityOrdered").value || 0);
        const quantityDelivered = Number(document.getElementById("quantityDelivered").value);
        const quantitySold = Number(document.getElementById("quantitySold").value || 0);
        const unitSellingPrice = Number(document.getElementById("unitSellingPrice").value || 0);
        const amountReceived = Number(document.getElementById("amountReceived").value || 0);
        const paymentStatus = document.getElementById("paymentStatus").value;

        // Students Benefited applies only to School Distribution.
        const studentsBenefited = channel === "school"
            ? Number(document.getElementById("studentsBenefited").value || 0)
            : 0;

        const plasticBagsReplaced = Number(document.getElementById("plasticBagsReplaced").value || 0);
        const purpose = document.getElementById("distributionPurpose").value.trim();
        const rawRemarks = document.getElementById("distributionRemarks").value.trim();

        if (!distributionDate) {
            throw new Error("Please select a distribution date.");
        }

        if (!productId) {
            throw new Error("Please select a product.");
        }

        if (!entityName) {
            throw new Error(`Please enter ${cfg.nameLabel.toLowerCase()}.`);
        }

        const numericValues = [
            quantityOrdered,
            quantityDelivered,
            quantitySold,
            unitSellingPrice,
            amountReceived,
            studentsBenefited,
            plasticBagsReplaced
        ];

        if (numericValues.some(v => !Number.isFinite(v) || v < 0)) {
            throw new Error("Please enter valid non-negative numbers.");
        }

        if (
            !Number.isInteger(quantityOrdered) ||
            !Number.isInteger(quantityDelivered) ||
            !Number.isInteger(quantitySold) ||
            !Number.isInteger(studentsBenefited) ||
            !Number.isInteger(plasticBagsReplaced)
        ) {
            throw new Error("Quantity and beneficiary fields must be whole numbers.");
        }

        if (quantitySold > quantityDelivered) {
            throw new Error("Quantity sold cannot be greater than quantity delivered.");
        }

        const recipientId = await findOrCreateRecipient(
            channel,
            entityName,
            recipientPerson
        );

        const userId = await getCurrentUserId();

        // Store recipient contact in remarks if not separately persisted.
        const remarksWithRecipient = recipientPerson
            ? `[Recipient: ${recipientPerson}]${rawRemarks ? " " + rawRemarks : ""}`
            : rawRemarks;

        const totalAmount = quantitySold * unitSellingPrice;

        const record = {
            channel,
            school_id: channel === "school" ? recipientId : null,
            vendor_id: channel === "vendor" ? recipientId : null,
            corporate_customer_id: channel === "corporate" ? recipientId : null,
            product_id: productId,
            distribution_date: distributionDate,
            quantity_ordered: quantityOrdered,
            quantity_delivered: quantityDelivered,
            quantity_sold: quantitySold,
            students_benefited: channel === "school" ? studentsBenefited : 0,
            unit_selling_price: unitSellingPrice,
            total_amount: totalAmount,
            amount_received: amountReceived,
            payment_status: paymentStatus,
            purpose,
            estimated_plastic_bags_replaced: plasticBagsReplaced,
            remarks: remarksWithRecipient,
            created_by: userId,
            updated_by: userId
        };

        const { error } = await supabaseClient
            .from("distribution_records")
            .insert(record);

        if (error) throw error;

        message.innerHTML = `
            <div class="alert alert-success">
                Distribution record saved successfully!
            </div>
        `;

        document.getElementById("distributionForm").reset();

        document.getElementById("distributionDate").value =
            new Date().toISOString().split("T")[0];

        await loadDistributionDropdowns(channel);
        await loadDistributionRecords(channel);

    } catch (error) {
        console.error("Save distribution error:", error);

        message.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(error.message)}
            </div>
        `;
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Distribution Record";
    }
}

// -----------------------------------------------------
// LOAD DISTRIBUTION RECORDS
// -----------------------------------------------------

function extractRecipientFromRemarks(remarks) {
    if (!remarks) return "—";

    const match = remarks.match(/^\[Recipient:\s*([^\]]+)\]/i);

    return match ? match[1].trim() : "—";
}

async function loadDistributionRecords(channel) {
    const cfg = DISTRIBUTION_CONFIG[channel];
    const tableBody = document.getElementById("distributionTableBody");

    if (!tableBody || !cfg) return;

    try {
        const { data: records, error } = await supabaseClient
            .from("distribution_records")
            .select(`
                *,
                products(product_name),
                schools(school_name),
                vendors(vendor_name),
                corporate_customers(company_name)
            `)
            .eq("channel", channel)
            .order("distribution_date", { ascending: false });

        if (error) throw error;

        if (!records || records.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="10" class="text-center">
                        No distribution records found.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = "";

        records.forEach(record => {
            let companyOrOrgName = cfg.fallbackLabel;

            if (channel === "school") {
                companyOrOrgName =
                    record.schools?.school_name || cfg.fallbackLabel;
            } else if (channel === "vendor") {
                companyOrOrgName =
                    record.vendors?.vendor_name || cfg.fallbackLabel;
            } else {
                companyOrOrgName =
                    record.corporate_customers?.company_name || cfg.fallbackLabel;
            }

            const recipientPerson =
                record.contact_person ||
                record.recipient_name ||
                extractRecipientFromRemarks(record.remarks);

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(record.distribution_date)}</td>
                <td>${escapeHTML(record.products?.product_name || "N/A")}</td>
                <td>${escapeHTML(companyOrOrgName)}</td>
                <td>${escapeHTML(recipientPerson)}</td>
                <td>${record.quantity_ordered ?? 0}</td>
                <td>${record.quantity_delivered}</td>
                <td>${record.quantity_sold ?? 0}</td>
                <td>₹${Number(record.total_amount || 0).toFixed(2)}</td>
                <td>${escapeHTML(record.payment_status || "N/A")}</td>
                <td>
                    ${
                        typeof isAdmin === "function" && isAdmin()
                            ? `<button class="btn btn-danger btn-sm" onclick="deleteDistributionRecord('${record.id}', '${channel}')">Delete</button>`
                            : "—"
                    }
                </td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Load distribution error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="10" class="text-danger text-center">
                    Unable to load records: ${escapeHTML(error.message)}
                </td>
            </tr>
        `;
    }
}


// -----------------------------------------------------
// DELETE DISTRIBUTION RECORD
// -----------------------------------------------------

async function deleteDistributionRecord(id, channel) {
    if (typeof isAdmin !== "function" || !isAdmin()) {
        alert("Only administrators can delete records.");
        return;
    }

    if (!confirm("Are you sure you want to delete this distribution record?")) {
        return;
    }

    try {
        const { error } = await supabaseClient
            .from("distribution_records")
            .delete()
            .eq("id", id);

        if (error) throw error;

        alert("Distribution record deleted successfully!");

        await loadDistributionRecords(channel);

    } catch (error) {
        console.error("Delete distribution error:", error);

        alert("Unable to delete record: " + error.message);
    }
}
