
const ContentBank = {

    records: [],

    loaded: false,

    filters: {
        search: "",
        platform: "",
        status: ""
    },

    // Main page

    render(state) {

        const ready =
            state.connected &&
            state.workspace &&
            typeof this.repository?.create === "function" &&
            this.loaded;

        return `

            <div class="page-toolbar">

                <div class="page-header">

                    <h1>Content Bank</h1>

                    <p>
                        Create, organize and manage
                        your social media content.
                    </p>

                </div>

                <div class="toolbar-actions">

                    <button
                        id="new-content-btn"
                        class="btn btn-primary"
                        ${ready ? "" : "disabled"}>

                        + New Content

                    </button>

                </div>

            </div>

            ${!state.connected ? `
                <div class="notice">
                    Connect Supabase to create,
                    edit and save content records.
                </div>
            ` : ""}

            <div class="metrics-grid">

                ${this.summaryCard(
                    "Total Content",
                    this.records.length,
                    "pink"
                )}

                ${this.summaryCard(
                    "In Production",
                    this.countStatus("In Production"),
                    "blue"
                )}

                ${this.summaryCard(
                    "Pending Approval",
                    this.countStatus("Pending Approval"),
                    "beige"
                )}

                ${this.summaryCard(
                    "Approved",
                    this.countStatus("Approved"),
                    "sage"
                )}

            </div>

            <section class="panel">

                <div class="filter-bar">

                    <input
                        type="search"
                        id="content-search"
                        class="form-control"
                        aria-label="Search content"
                        placeholder="Search content..."
                        value="${Utils.escapeHTML(
                            this.filters.search
                        )}">

                    <select
                        id="platform-filter"
                        aria-label="Filter by platform"
                        class="form-control">

                        <option value="">
                            All Platforms
                        </option>

                        ${this.options(
                            CONFIG.PLATFORMS,
                            this.filters.platform
                        )}

                    </select>

                    <select
                        id="status-filter"
                        aria-label="Filter by status"
                        class="form-control">

                        <option value="">
                            All Statuses
                        </option>

                        ${this.options(
                            CONFIG.CONTENT_STATUSES,
                            this.filters.status
                        )}

                    </select>

                </div>

                <div id="content-table">

                    ${this.renderTable()}

                </div>

            </section>

        `;

    },

    // Database interface
    // Implemented during Supabase setup

    repository: null,

    setRepository(repository) {

        this.repository = repository;

    },

    // Retrieve workspace records

    async load(workspaceId) {

        this.records = [];
        this.loaded = false;

        if (!this.repository || !workspaceId) {
            return;
        }

        const records =
            await this.repository.list(workspaceId);

        // Ignore responses for a previous workspace.

        if (App.state.workspace?.id !== workspaceId) {
            return;
        }

        this.records = records;
        this.loaded = true;

    },

    // Summary cards

    summaryCard(title, value, color) {

        return `

            <article class="metric-card ${color}">

                <h3>${Utils.escapeHTML(title)}</h3>

                <div class="metric-value">

                    ${this.loaded
                        ? Utils.formatNumber(value)
                        : "—"}

                </div>

                <div class="metric-change">

                    ${this.loaded
                        ? "Content records"
                        : "No data available"}

                </div>

            </article>

        `;

    },

    countStatus(status) {

        return this.records.filter(
            record => record.status === status
        ).length;

    },

    // Dropdown options

    options(values, selected = "") {

        return values.map(value => `

            <option
                value="${Utils.escapeHTML(value)}"
                ${value === selected ? "selected" : ""}>

                ${Utils.escapeHTML(value)}

            </option>

        `).join("");

    },

    // Search and filtering

    filteredRecords() {

        const search =
            this.filters.search.toLowerCase().trim();

        return this.records.filter(record => {

            const searchable = [

                record.title,

                record.caption,

                record.hashtags,

                record.content_pillar

            ].join(" ").toLowerCase();

            const matchesSearch =
                !search || searchable.includes(search);

            const matchesPlatform =
                !this.filters.platform ||
                (record.platforms || []).includes(
                    this.filters.platform
                );

            const matchesStatus =
                !this.filters.status ||
                record.status === this.filters.status;

            return (
                matchesSearch &&
                matchesPlatform &&
                matchesStatus
            );

        });

    },

    // Content table

    renderTable() {

        const records = this.filteredRecords();

        return `

            <div class="table-container">

                <table class="data-table">

                    <thead>

                        <tr>

                            <th>Content Title</th>

                            <th>Platform</th>

                            <th>Format</th>

                            <th>Content Pillar</th>

                            <th>Scheduled Date</th>

                            <th>Status</th>

                            <th>Actions</th>

                        </tr>

                    </thead>

                    <tbody>

                        ${records.length === 0 ? `

                            <tr>

                                <td colspan="7">

                                    ${Utils.emptyState(

                                        this.loaded
                                            ? "No matching content"
                                            : "No content data available",

                                        this.loaded
                                            ? "Create content or adjust your filters."
                                            : "Content records will appear after database setup."

                                    )}

                                </td>

                            </tr>

                        ` : records.map(record =>
                            this.renderRow(record)
                        ).join("")}

                    </tbody>

                </table>

            </div>

        `;

    },

    renderRow(record) {

        return `

            <tr>

                <td>
                    <strong>
                        ${Utils.escapeHTML(record.title)}
                    </strong>
                </td>

                <td>

                    ${Utils.escapeHTML(
                        (record.platforms || []).join(", ")
                    )}

                </td>

                <td>

                    ${Utils.escapeHTML(
                        record.content_format || "—"
                    )}

                </td>

                <td>

                    ${Utils.escapeHTML(
                        record.content_pillar || "—"
                    )}

                </td>

                <td>

                    ${Utils.formatDateTime(
                        record.scheduled_at
                    )}

                </td>

                <td>

                    ${Utils.statusBadge(record.status)}

                </td>

                <td>

                    <div class="table-actions">

                        <button
                            class="btn btn-secondary"
                            data-action="edit"
                            data-id="${Utils.escapeHTML(record.id)}">

                            Edit

                        </button>

                        <button
                            class="btn btn-danger"
                            data-action="delete"
                            data-id="${Utils.escapeHTML(record.id)}">

                            Delete

                        </button>

                    </div>

                </td>

            </tr>

        `;

    },

    // Page events

    bindEvents() {

        document.getElementById("new-content-btn")
            ?.addEventListener("click", () => {

                this.openForm();

            });

        document.getElementById("content-search")
            ?.addEventListener("input", event => {

                this.filters.search = event.target.value;

                this.refreshTable();

            });

        document.getElementById("platform-filter")
            ?.addEventListener("change", event => {

                this.filters.platform = event.target.value;

                this.refreshTable();

            });

        document.getElementById("status-filter")
            ?.addEventListener("change", event => {

                this.filters.status = event.target.value;

                this.refreshTable();

            });

        document.getElementById("content-table")
            ?.addEventListener("click", event => {

                const button =
                    event.target.closest("[data-action]");

                if (!button) return;

                const record = this.records.find(
                    item => item.id === button.dataset.id
                );

                if (!record) return;

                if (button.dataset.action === "edit") {

                    this.openForm(record);

                }

                if (button.dataset.action === "delete") {

                    this.deleteRecord(record);

                }

            });

    },

    refreshTable() {

        const container =
            document.getElementById("content-table");

        if (container) {

            container.innerHTML = this.renderTable();

        }

    },

    // Content creation and editing

    openForm(record = null) {

        const state = App.state;

        if (!state.connected ||
            !state.workspace ||
            !this.repository) {

            Utils.notify(
                "Database connection required.",
                "error"
            );

            return;

        }

        // Approved or published content must use
        // a separate revision workflow.

        if (record && ![
            "Draft",
            "In Production",
            "Revision Requested"
        ].includes(record.status)) {

            Utils.notify(
                "This content is locked for editing.",
                "error"
            );

            return;

        }

        const workspaceId = state.workspace.id;

        Utils.openDialog(

            record ? "Edit Content" : "New Content",

            this.renderForm(record)

        );

        document.getElementById("content-form")
            .addEventListener("submit", event => {

                event.preventDefault();

                this.saveRecord(
                    event.currentTarget,
                    workspaceId,
                    record
                );

            });

        document.getElementById("cancel-content")
            .addEventListener("click", () => {

                Utils.closeDialog();

            });

    },

    renderForm(record = null) {

        const item = record || {};

        return `

            <form id="content-form">

                <div class="form-group">

                    <label for="content-title">
                        Content Title *
                    </label>

                    <input
                        id="content-title"
                        name="title"
                        class="form-control"
                        maxlength="200"
                        value="${Utils.escapeHTML(item.title)}"
                        required>

                </div>

                <fieldset class="platform-fieldset">

                    <legend>Platforms *</legend>

                    <div class="checkbox-grid">

                        ${CONFIG.PLATFORMS.map(platform => `

                            <label class="checkbox-option">

                                <input
                                    type="checkbox"
                                    name="platforms"
                                    value="${Utils.escapeHTML(platform)}"
                                    ${(item.platforms || [])
                                        .includes(platform)
                                        ? "checked"
                                        : ""}>

                                ${Utils.escapeHTML(platform)}

                            </label>

                        `).join("")}

                    </div>

                </fieldset>

                <div class="form-grid">

                    <div class="form-group">

                        <label for="content-format">
                            Content Format *
                        </label>

                        <select
                            id="content-format"
                            name="content_format"
                            class="form-control"
                            required>

                            <option value="">
                                Select format
                            </option>

                            ${this.options(
                                CONFIG.CONTENT_FORMATS,
                                item.content_format
                            )}

                        </select>

                    </div>

                    <div class="form-group">

                        <label for="content-pillar">
                            Content Pillar *
                        </label>

                        <select
                            id="content-pillar"
                            name="content_pillar"
                            class="form-control"
                            required>

                            <option value="">
                                Select pillar
                            </option>

                            ${this.options(
                                CONFIG.CONTENT_PILLARS,
                                item.content_pillar
                            )}

                        </select>

                    </div>

                </div>

                <div class="form-group">

                    <label for="caption">
                        Caption
                    </label>

                    <textarea
                        id="caption"
                        name="caption"
                        class="form-control"
                        maxlength="20000"
                        placeholder="Write your caption...">${Utils.escapeHTML(item.caption)}</textarea>

                </div>

                <div class="form-group">

                    <label for="hashtags">
                        Hashtags
                    </label>

                    <input
                        id="hashtags"
                        name="hashtags"
                        class="form-control"
                        maxlength="2000"
                        value="${Utils.escapeHTML(item.hashtags)}">

                </div>

                <div class="form-group">

                    <label for="canva-url">
                        Canva Link
                    </label>

                    <input
                        type="url"
                        id="canva-url"
                        name="canva_url"
                        class="form-control"
                        placeholder="https://"
                        value="${Utils.escapeHTML(item.canva_url)}">

                </div>

                <div class="form-group">

                    <label for="media-url">
                        Media Asset Link
                    </label>

                    <input
                        type="url"
                        id="media-url"
                        name="media_url"
                        class="form-control"
                        placeholder="https://"
                        value="${Utils.escapeHTML(item.media_url)}">

                </div>

                <div class="form-group">

                    <label for="reference-url">
                        Reference Link
                    </label>

                    <input
                        type="url"
                        id="reference-url"
                        name="reference_url"
                        class="form-control"
                        placeholder="https://"
                        value="${Utils.escapeHTML(item.reference_url)}">

                </div>

                <div class="form-group">

                    <label for="content-status">
                        Production Status
                    </label>

                    <select
                        id="content-status"
                        name="status"
                        class="form-control">

                        ${this.options(

                            [
                                "Draft",
                                "In Production",
                                "Pending Approval"
                            ],

                            item.status === "Revision Requested"
                                ? "In Production"
                                : item.status || "Draft"

                        )}

                    </select>

                </div>

                <div class="form-group">

                    <label for="content-notes">
                        Internal Notes
                    </label>

                    <textarea
                        id="content-notes"
                        name="notes"
                        maxlength="10000"
                        class="form-control">${Utils.escapeHTML(item.notes)}</textarea>

                </div>

                <div class="form-actions">

                    <button
                        type="button"
                        id="cancel-content"
                        class="btn btn-secondary">

                        Cancel

                    </button>

                    <button
                        type="submit"
                        class="btn btn-primary">

                        Save Content

                    </button>

                </div>

            </form>

        `;

    },

    // Save content through database repository

    async saveRecord(form, workspaceId, record) {

        if (!this.repository ||
            App.state.workspace?.id !== workspaceId) {

            Utils.notify(
                "Workspace or database unavailable.",
                "error"
            );

            return;

        }

        const formData = new FormData(form);

        const platforms =
            formData.getAll("platforms");

        const title =
            String(formData.get("title") || "").trim();

        if (!title || platforms.length === 0) {

            Utils.notify(
                "Enter a title and select at least one platform.",
                "error"
            );

            return;

        }

        const allowedStatuses = [
            "Draft",
            "In Production",
            "Pending Approval"
        ];

        if (
            platforms.some(
                platform => !CONFIG.PLATFORMS.includes(platform)
            ) ||
            !CONFIG.CONTENT_FORMATS.includes(
                formData.get("content_format")
            ) ||
            !CONFIG.CONTENT_PILLARS.includes(
                formData.get("content_pillar")
            ) ||
            !allowedStatuses.includes(formData.get("status"))
        ) {

            Utils.notify("Invalid content options.", "error");

            return;

        }

        const payload = {

            workspace_id: workspaceId,

            title: title,

            platforms: platforms,

            content_format:
                formData.get("content_format"),

            content_pillar:
                formData.get("content_pillar"),

            caption:
                formData.get("caption"),

            hashtags:
                formData.get("hashtags"),

            canva_url:
                formData.get("canva_url") || null,

            media_url:
                formData.get("media_url") || null,

            reference_url:
                formData.get("reference_url") || null,

            status:
                formData.get("status"),

            notes:
                formData.get("notes")

        };

        const urls = [
            payload.canva_url,
            payload.media_url,
            payload.reference_url
        ];

        for (const value of urls) {

            if (!value) continue;

            try {

                const url = new URL(value);

                if (!["https:", "http:"].includes(url.protocol)) {

                    throw new Error("Invalid URL");

                }

            } catch {

                Utils.notify(
                    "Please enter valid HTTP or HTTPS links.",
                    "error"
                );

                return;

            }

        }

        const submitButton =
            form.querySelector('button[type="submit"]');

        submitButton.disabled = true;

        try {

            if (record) {

                await this.repository.update(
                    record.id,
                    workspaceId,
                    payload
                );

            } else {

                await this.repository.create(payload);

            }

        } catch (error) {

            console.error(error);

            Utils.notify(
                "Unable to save content.",
                "error"
            );

            submitButton.disabled = false;

            return;

        }

        Utils.closeDialog();

        Utils.notify("Content saved successfully.");

        try {

            await this.load(workspaceId);

            App.renderPage();

        } catch (error) {

            console.error(error);

            Utils.notify(
                "Content was saved, but the list could not refresh.",
                "error"
            );

        }

    },

    // Delete content

    async deleteRecord(record) {

        const workspaceId = App.state.workspace?.id;

        if (!this.repository || !workspaceId) {

            return;

        }

        if (record.status !== "Draft") {

            Utils.notify(
                "Only draft content can be deleted here.",
                "error"
            );

            return;

        }

        const confirmed = window.confirm(
            `Delete "${record.title}"?`
        );

        if (!confirmed) return;

        try {

            await this.repository.remove(
                record.id,
                workspaceId
            );

        } catch (error) {

            console.error(error);

            Utils.notify(
                "Unable to delete content.",
                "error"
            );

            return;

        }

        Utils.notify("Content deleted.");

        try {

            await this.load(workspaceId);

            App.renderPage();

        } catch (error) {

            console.error(error);

            Utils.notify(
                "Content was deleted, but the list could not refresh.",
                "error"
            );

        }

    }

};
