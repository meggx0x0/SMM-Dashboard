
const ContentCalendar = {

    view: "month",

    currentDate: new Date(),

    platform: "",

    records() {

        const workspaceId = App.state.workspace?.id;

        if (!workspaceId || !ContentBank.loaded) {
            return [];
        }

        return ContentBank.records.filter(record =>

            record.workspace_id === workspaceId &&

            (
                !this.platform ||
                (record.platforms || []).includes(this.platform)
            )

        );

    },

    render(state) {

        return `

            <div class="page-toolbar">

                <div class="page-header">

                    <h1>Content Calendar</h1>

                    <p>
                        Plan, organize and schedule
                        your social media content.
                    </p>

                </div>

                <button
                    id="calendar-new-content"
                    class="btn btn-primary"
                    ${state.connected &&
                      state.workspace &&
                      ContentBank.loaded &&
                      ContentBank.repository
                        ? "" : "disabled"}>

                    + New Content

                </button>

            </div>

            <div class="calendar-integration">

                <div>

                    <strong>Google Calendar</strong>

                    <p>
                        Calendar synchronization
                        is not connected.
                    </p>

                </div>

                <button
                    class="btn btn-secondary"
                    disabled>

                    Connect Google Calendar

                </button>

            </div>

            <section class="panel">

                <div class="calendar-toolbar">

                    <div class="calendar-view-switch">

                        ${["month", "pipeline", "list"]
                            .map(view => `

                                <button
                                    class="calendar-view-btn
                                    ${this.view === view
                                        ? "active" : ""}"
                                    data-calendar-view="${view}"
                                    aria-pressed="${this.view === view}">

                                    ${view.charAt(0).toUpperCase()
                                        + view.slice(1)}

                                </button>

                            `).join("")}

                    </div>

                    <select
                        id="calendar-platform"
                        class="form-control"
                        aria-label="Filter calendar by platform">

                        <option value="">
                            All Platforms
                        </option>

                        ${ContentBank.options(
                            CONFIG.PLATFORMS,
                            this.platform
                        )}

                    </select>

                </div>

                ${!state.connected ? `

                    <div class="notice">
                        Connect Supabase to retrieve
                        and schedule content.
                    </div>

                ` : ""}

                <div id="calendar-view">

                    ${this.renderView()}

                </div>

                <div class="calendar-footer">

                    Time zone: ${CONFIG.TIMEZONE}

                </div>

            </section>

        `;

    },

    renderView() {

        switch (this.view) {

            case "pipeline":
                return this.renderPipeline();

            case "list":
                return this.renderList();

            default:
                return this.renderMonth();

        }

    },

    // Convert a timestamp to an Eastern Time date key.

    dateKey(value) {

        const date = new Date(value);

        if (!value || Number.isNaN(date.getTime())) {
            return "";
        }

        const parts = new Intl.DateTimeFormat("en-US", {

            timeZone: CONFIG.TIMEZONE,

            year: "numeric",

            month: "2-digit",

            day: "2-digit"

        }).formatToParts(date);

        const get = type =>
            parts.find(part => part.type === type)?.value;

        return `${get("year")}-${get("month")}-${get("day")}`;

    },

    // Month view

    renderMonth() {

        const year = this.currentDate.getFullYear();

        const month = this.currentDate.getMonth();

        const firstDay =
            new Date(year, month, 1).getDay();

        const daysInMonth =
            new Date(year, month + 1, 0).getDate();

        const totalCells =
            Math.ceil((firstDay + daysInMonth) / 7) * 7;

        const monthName =
            new Intl.DateTimeFormat("en-US", {

                month: "long",

                year: "numeric"

            }).format(this.currentDate);

        const today = this.dateKey(new Date());

        const records = this.records();

        let cells = "";

        for (let i = 0; i < totalCells; i++) {

            const day = i - firstDay + 1;

            const valid =
                day > 0 && day <= daysInMonth;

            if (!valid) {

                cells += `
                    <div class="calendar-day outside-month">
                    </div>
                `;

                continue;

            }

            const dateKey = [

                year,

                String(month + 1).padStart(2, "0"),

                String(day).padStart(2, "0")

            ].join("-");

            const events = records.filter(record =>

                this.dateKey(record.scheduled_at) === dateKey

            );

            cells += `

                <div class="calendar-day
                    ${dateKey === today ? "today" : ""}">

                    <span class="calendar-day-number">

                        ${day}

                    </span>

                    ${events.map(record =>

                        this.renderEvent(record)

                    ).join("")}

                </div>

            `;

        }

        return `

            <div class="calendar-month-header">

                <div class="calendar-month-navigation">

                    <button
                        class="btn btn-secondary"
                        data-calendar-action="previous"
                        aria-label="Previous month">

                        &#8249;

                    </button>

                    <h2>${monthName}</h2>

                    <button
                        class="btn btn-secondary"
                        data-calendar-action="next"
                        aria-label="Next month">

                        &#8250;

                    </button>

                </div>

                <button
                    class="btn btn-secondary"
                    data-calendar-action="today">

                    Today

                </button>

            </div>

            <div class="calendar-scroll">

                <div class="calendar-grid">

                    ${[
                        "Sun", "Mon", "Tue", "Wed",
                        "Thu", "Fri", "Sat"
                    ].map(day => `

                        <div class="calendar-weekday">

                            ${day}

                        </div>

                    `).join("")}

                    ${cells}

                </div>

            </div>

        `;

    },

    // Calendar content item

    renderEvent(record) {

        return `

            <button

                class="calendar-event
                    ${Utils.statusClass(record.status)}"

                data-calendar-record="${Utils.escapeHTML(record.id)}">

                <strong>

                    ${Utils.escapeHTML(record.title)}

                </strong>

                <small>

                    ${Utils.escapeHTML(
                        (record.platforms || []).join(", ")
                    )}

                </small>

            </button>

        `;

    },

    // Pipeline view

    renderPipeline() {

        const records = this.records();

        return `

            <div class="pipeline-board">

                ${CONFIG.CONTENT_STATUSES.map(status => {

                    const items = records.filter(

                        record => record.status === status

                    );

                    return `

                        <section class="pipeline-column">

                            <div class="pipeline-heading">

                                ${Utils.statusBadge(status)}

                                <span>
                                    ${ContentBank.loaded
                                        ? items.length : "—"}
                                </span>

                            </div>

                            ${items.length

                                ? items.map(record =>
                                    this.renderEvent(record)
                                  ).join("")

                                : `<p class="pipeline-empty">
                                    No content available
                                   </p>`

                            }

                        </section>

                    `;

                }).join("")}

            </div>

        `;

    },

    // List view

    renderList() {

        const records = this.records()

            .filter(record => record.scheduled_at)

            .sort((a, b) =>

                new Date(a.scheduled_at) -
                new Date(b.scheduled_at)

            );

        return `

            <div class="table-container">

                <table class="data-table">

                    <thead>

                        <tr>

                            <th>Content Title</th>

                            <th>Platforms</th>

                            <th>Scheduled Date</th>

                            <th>Status</th>

                            <th>Action</th>

                        </tr>

                    </thead>

                    <tbody>

                        ${records.length

                            ? records.map(record => `

                                <tr>

                                    <td>

                                        ${Utils.escapeHTML(
                                            record.title
                                        )}

                                    </td>

                                    <td>

                                        ${Utils.escapeHTML(
                                            (record.platforms || [])
                                                .join(", ")
                                        )}

                                    </td>

                                    <td>

                                        ${Utils.formatDateTime(
                                            record.scheduled_at
                                        )}

                                    </td>

                                    <td>

                                        ${Utils.statusBadge(
                                            record.status
                                        )}

                                    </td>

                                    <td>

                                        <button
                                            class="btn btn-secondary"
                                            data-calendar-record="${Utils.escapeHTML(record.id)}">

                                            View

                                        </button>

                                    </td>

                                </tr>

                            `).join("")

                            : `

                                <tr>

                                    <td colspan="5">

                                        ${Utils.emptyState(

                                            "No scheduled content",

                                            "Scheduled content will appear here."

                                        )}

                                    </td>

                                </tr>

                            `

                        }

                    </tbody>

                </table>

            </div>

        `;

    },

    // Calendar navigation

    changeMonth(amount) {

        this.currentDate = new Date(

            this.currentDate.getFullYear(),

            this.currentDate.getMonth() + amount,

            1

        );

        this.refresh();

    },

    refresh() {

        App.renderPage();

    },

    // Open content details

    openRecord(id) {

        const record = this.records().find(

            item => String(item.id) === String(id)

        );

        if (!record) return;

        Utils.openDialog(

            record.title,

            `

                <div class="form-group">

                    <label>Status</label>

                    ${Utils.statusBadge(record.status)}

                </div>

                <div class="form-group">

                    <label>Scheduled Date</label>

                    <p>

                        ${Utils.formatDateTime(
                            record.scheduled_at
                        )}

                    </p>

                </div>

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

                    <p class="calendar-caption">

                        ${Utils.escapeHTML(
                            record.caption || "No caption"
                        )}

                    </p>

                </div>

                <div class="form-actions">

                    <button
                        id="calendar-edit-content"
                        class="btn btn-primary">

                        Edit Content

                    </button>

                </div>

            `

        );

        document.getElementById("calendar-edit-content")

            .addEventListener("click", () => {

                Utils.closeDialog();

                ContentBank.openForm(record);

            });

    },

    // Bind events

    bindEvents() {

        document.querySelectorAll("[data-calendar-view]")

            .forEach(button => {

                button.addEventListener("click", () => {

                    this.view = button.dataset.calendarView;

                    this.refresh();

                });

            });

        document.getElementById("calendar-platform")

            ?.addEventListener("change", event => {

                this.platform = event.target.value;

                this.refresh();

            });

        document.getElementById("calendar-new-content")

            ?.addEventListener("click", () => {

                ContentBank.openForm();

            });

        document.getElementById("calendar-view")

            ?.addEventListener("click", event => {

                const action = event.target.closest(
                    "[data-calendar-action]"
                );

                const record = event.target.closest(
                    "[data-calendar-record]"
                );

                if (action) {

                    switch (action.dataset.calendarAction) {

                        case "previous":

                            this.changeMonth(-1);

                            break;

                        case "next":

                            this.changeMonth(1);

                            break;

                        case "today":

                            const [year, month] =
                                this.dateKey(new Date())
                                    .split("-")
                                    .map(Number);

                            this.currentDate =
                                new Date(year, month - 1, 1);

                            this.refresh();

                            break;

                    }

                }

                if (record) {

                    this.openRecord(
                        record.dataset.calendarRecord
                    );

                }

            });

    }

};
