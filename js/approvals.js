
const Approvals = {

    repository: null,

    filter: "Pending Approval",

    records() {

        const workspaceId = App.state.workspace?.id;

        if (!workspaceId || !ContentBank.loaded) {
            return [];
        }

        return ContentBank.records.filter(record =>
            record.workspace_id === workspaceId
        );

    },

    count(status) {

        return this.records().filter(
            record => record.status === status
        ).length;

    },

    render(state) {

        return `

            <div class="page-toolbar">

                <div class="page-header">

                    <h1>Content Approvals</h1>

                    <p>
                        Review content, manage revisions
                        and track approval decisions.
                    </p>

                </div>

            </div>

            ${!state.connected ? `

                <div class="notice">

                    Connect Supabase to manage
                    content approvals and review history.

                </div>

            ` : ""}

            <div class="metrics-grid">

                ${ContentBank.summaryCard(
                    "Pending Approval",
                    this.count("Pending Approval"),
                    "beige"
                )}

                ${ContentBank.summaryCard(
                    "Revision Requested",
                    this.count("Revision Requested"),
                    "pink"
                )}

                ${ContentBank.summaryCard(
                    "Approved",
                    this.count("Approved"),
                    "sage"
                )}

                ${ContentBank.summaryCard(
                    "Scheduled",
                    this.count("Scheduled"),
                    "blue"
                )}

            </div>

            <section class="panel">

                <div class="approval-toolbar">

                    <h2>Review Queue</h2>

                    <select
                        id="approval-filter"
                        class="form-control"
                        aria-label="Filter approvals">

                        <option value="">
                            All Review Records
                        </option>

                        ${ContentBank.options(
                            [
                                "Pending Approval",
                                "Revision Requested",
                                "Approved",
                                "Scheduled",
                                "Published"
                            ],
                            this.filter
                        )}

                    </select>

                </div>

                <div id="approval-records">

                    ${this.renderRecords()}

                </div>

            </section>

        `;

    },

    renderRecords() {

        const statuses = [
            "Pending Approval",
            "Revision Requested",
            "Approved",
            "Scheduled",
            "Published"
        ];

        const records = this.records().filter(record =>

            statuses.includes(record.status) &&

            (
                !this.filter ||
                record.status === this.filter
            )

        );

        if (!records.length) {

            return Utils.emptyState(

                "No review records available",

                ContentBank.loaded
                    ? "Content submitted for approval will appear here."
                    : "Connect your database to retrieve approval records."

            );

        }

        return `

            <div class="approval-grid">

                ${records.map(record => `

                    <article class="approval-card">

                        <div class="approval-card-header">

                            ${Utils.statusBadge(record.status)}

                            <span class="approval-format">

                                ${Utils.escapeHTML(
                                    record.content_format || ""
                                )}

                            </span>

                        </div>

                        <h3>

                            ${Utils.escapeHTML(record.title)}

                        </h3>

                        <p class="approval-platforms">

                            ${Utils.escapeHTML(
                                (record.platforms || []).join(", ")
                            )}

                        </p>

                        <p class="approval-caption">

                            ${Utils.escapeHTML(
                                record.caption || "No caption"
                            )}

                        </p>

                        <div class="approval-card-footer">

                            <button
                                class="btn btn-secondary"
                                data-review-id="${Utils.escapeHTML(record.id)}">

                                View Content

                            </button>

                        </div>

                    </article>

                `).join("")}

            </div>

        `;

    },

    // Safely display external asset links.

    assetLink(value, label) {

        if (!value) return "";

        try {

            const url = new URL(value);

            if (url.protocol !== "https:") {
                return "";
            }

            return `

                <a
                    class="btn btn-secondary"
                    href="${Utils.escapeHTML(url.href)}"
                    target="_blank"
                    rel="noopener noreferrer">

                    ${Utils.escapeHTML(label)}

                </a>

            `;

        } catch {

            return "";

        }

    },

    openReview(id) {

        const record = this.records().find(
            item => String(item.id) === String(id)
        );

        if (!record) return;

        const workspaceId = App.state.workspace?.id;

        const ready = Boolean(

            App.state.connected &&

            App.state.user &&

            workspaceId &&

            this.repository &&

            record.status === "Pending Approval"

        );

        Utils.openDialog(

            "Content Review",

            `

                <div class="review-content">

                    <h2>

                        ${Utils.escapeHTML(record.title)}

                    </h2>

                    ${Utils.statusBadge(record.status)}

                    <div class="form-group">

                        <label>Platforms</label>

                        <p>

                            ${Utils.escapeHTML(
                                (record.platforms || []).join(", ")
                            )}

                        </p>

                    </div>

                    <div class="form-group">

                        <label>Caption</label>

                        <div class="review-caption">

                            ${Utils.escapeHTML(
                                record.caption || "No caption"
                            )}

                        </div>

                    </div>

                    <div class="form-group">

                        <label>Hashtags</label>

                        <p>

                            ${Utils.escapeHTML(
                                record.hashtags || "None"
                            )}

                        </p>

                    </div>

                    <div class="form-group">

                        <label>Content Assets</label>

                        <div class="review-assets">

                            ${this.assetLink(
                                record.canva_url,
                                "Open Canva"
                            )}

                            ${this.assetLink(
                                record.media_url,
                                "View Media"
                            )}

                            ${this.assetLink(
                                record.reference_url,
                                "View Reference"
                            )}

                        </div>

                    </div>

                    <form id="approval-form">

                        <fieldset class="review-checklist">

                            <legend>Quality Checklist</legend>

                            ${[
                                ["caption", "Caption is accurate"],
                                ["grammar", "Grammar and spelling checked"],
                                ["visuals", "Visuals match the business"],
                                ["vehicles", "Vehicle and truck details are correct"],
                                ["branding", "Brand guidelines followed"],
                                ["links", "Links and contact details verified"],
                                ["hashtags", "Hashtags are relevant"]
                            ].map(([key, label]) => `

                                <label class="review-check">

                                    <input
                                        type="checkbox"
                                        name="checks"
                                        value="${key}"
                                        ${ready ? "" : "disabled"}>

                                    ${label}

                                </label>

                            `).join("")}

                        </fieldset>

                        <div class="form-group">

                            <label for="review-feedback">

                                Review Feedback

                            </label>

                            <textarea
                                id="review-feedback"
                                name="feedback"
                                class="form-control"
                                maxlength="5000"
                                placeholder="Enter feedback or revision instructions..."
                                ${ready ? "" : "disabled"}></textarea>

                        </div>

                        <div class="form-actions">

                            <button
                                type="button"
                                id="request-revision"
                                class="btn btn-secondary"
                                ${ready ? "" : "disabled"}>

                                Request Revision

                            </button>

                            <button
                                type="button"
                                id="approve-content"
                                class="btn btn-primary"
                                ${ready ? "" : "disabled"}>

                                Approve Content

                            </button>

                        </div>

                    </form>

                    <section class="review-history">

                        <h3>Review History</h3>

                        <div id="review-history-records">

                            ${Utils.emptyState(

                                "Review history unavailable",

                                "Review history requires database integration."

                            )}

                        </div>

                    </section>

                </div>

            `

        );

        document.getElementById("approve-content")
            ?.addEventListener("click", () => {

                this.submitReview(
                    record,
                    workspaceId,
                    "Approved"
                );

            });

        document.getElementById("request-revision")
            ?.addEventListener("click", () => {

                this.submitReview(
                    record,
                    workspaceId,
                    "Revision Requested"
                );

            });

    },

    async submitReview(record, workspaceId, decision) {

        if (

            !this.repository ||

            !App.state.user ||

            !App.state.connected ||

            App.state.workspace?.id !== workspaceId ||

            record.status !== "Pending Approval" ||

            !["Approved", "Revision Requested"].includes(decision)

        ) {

            Utils.notify(
                "Review action unavailable.",
                "error"
            );

            return;

        }

        const form =
            document.getElementById("approval-form");

        if (!form) return;

        const formData = new FormData(form);

        const checks = formData.getAll("checks");

        const feedback = String(
            formData.get("feedback") || ""
        ).trim();

        if (decision === "Approved" && checks.length !== 7) {

            Utils.notify(
                "Complete all quality checks before approval.",
                "error"
            );

            return;

        }

        if (decision === "Revision Requested" && !feedback) {

            Utils.notify(
                "Please provide revision instructions.",
                "error"
            );

            return;

        }

        const buttons = form.querySelectorAll("button");

        buttons.forEach(button => button.disabled = true);

        try {

            // Backend must update content status and
            // insert review history in one transaction.

            await this.repository.review({

                content_id: record.id,

                workspace_id: workspaceId,

                decision: decision,

                checklist: checks,

                feedback: feedback

            });

        } catch (error) {

            console.error(error);

            Utils.notify(
                "Unable to save review.",
                "error"
            );

            buttons.forEach(
                button => button.disabled = false
            );

            return;

        }

        Utils.closeDialog();

        Utils.notify("Review saved successfully.");

        try {

            await ContentBank.load(workspaceId);

            App.renderPage();

        } catch (error) {

            console.error(error);

            Utils.notify(
                "Review saved, but records could not refresh.",
                "error"
            );

        }

    },

    bindEvents() {

        document.getElementById("approval-filter")
            ?.addEventListener("change", event => {

                this.filter = event.target.value;

                document.getElementById("approval-records")
                    .innerHTML = this.renderRecords();

            });

        document.getElementById("approval-records")
            ?.addEventListener("click", event => {

                const button = event.target.closest(
                    "[data-review-id]"
                );

                if (!button) return;

                this.openReview(button.dataset.reviewId);

            });

    }

};
