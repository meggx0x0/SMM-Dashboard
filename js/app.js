
const App = {

    state: {

        page: "overview",

        workspace: null,

        workspaces: [],

        connected: false,

        user: null

    },

    pageTitles: {

        overview: "Overview",

        platforms: "Platforms",

        content: "Content Bank",

        calendar: "Content Calendar",

        approvals: "Approvals",

        trends: "Trending Topics",

        engagement: "Engagement",

        reports: "Reports",

        settings: "Settings"

    },

    init() {

        this.bindEvents();

        this.renderWorkspaceOptions();

        this.updateConnectionStatus();

        this.renderPage();

    },

    bindEvents() {

        document.querySelectorAll(".nav-link")
            .forEach(button => {

                button.addEventListener("click", () => {

                    this.navigate(button.dataset.page);

                });

            });

        document.getElementById("brand-switcher")
            .addEventListener("change", event => {

                this.switchWorkspace(event.target.value);

            });

        document.getElementById("dialog-close")
            .addEventListener("click", () => {

                Utils.closeDialog();

            });

        document.getElementById("menu-toggle")
            .addEventListener("click", event => {

                const sidebar =
                    document.getElementById("sidebar");

                const expanded =
                    sidebar.classList.toggle("is-open");

                event.currentTarget.setAttribute(
                    "aria-expanded",
                    String(expanded)
                );

            });

    },

    navigate(page) {

        if (!Object.hasOwn(this.pageTitles, page)) {
            return;
        }

        this.state.page = page;

        document.querySelectorAll(".nav-link")
            .forEach(button => {

                const active =
                    button.dataset.page === page;

                button.classList.toggle("active", active);

                if (active) {

                    button.setAttribute(
                        "aria-current",
                        "page"
                    );

                } else {

                    button.removeAttribute("aria-current");

                }

            });

        document.getElementById("breadcrumb")
            .textContent = this.pageTitles[page];

        this.renderPage();

        document.getElementById("sidebar")
            .classList.remove("is-open");

        document.getElementById("menu-toggle")
            .setAttribute("aria-expanded", "false");

    },

    renderWorkspaceOptions() {

        const select =
            document.getElementById("brand-switcher");

        select.replaceChildren();

        const placeholder =
            document.createElement("option");

        placeholder.value = "";

        placeholder.textContent =
            "Select workspace";

        select.appendChild(placeholder);

        this.state.workspaces.forEach(workspace => {

            const option =
                document.createElement("option");

            option.value = workspace.id;

            option.textContent = workspace.name;

            select.appendChild(option);

        });

        select.value = this.state.workspace?.id || "";

        select.disabled =
            this.state.workspaces.length === 0;

    },

    switchWorkspace(workspaceId) {

        this.state.workspace =
            this.state.workspaces.find(
                workspace => workspace.id === workspaceId
            ) || null;

        document.getElementById("workspace-name")
            .textContent = this.state.workspace
                ? this.state.workspace.name
                : "No workspace selected";

        this.renderPage();

    },

    updateConnectionStatus() {

        const dot =
            document.getElementById("connection-dot");

        const text =
            document.getElementById("connection-text");

        dot.className = this.state.connected
            ? "connection-dot connected"
            : "connection-dot disconnected";

        text.textContent = this.state.connected
            ? "Database connected"
            : "Database not connected";

    },

    renderPage() {

        const container =
            document.getElementById("page-content");

        switch (this.state.page) {

            case "overview":

                container.innerHTML =
                    Dashboard.render(this.state);

                break;


                case "content":

                container.innerHTML =
                ContentBank.render(this.state);

                ContentBank.bindEvents();

               break; 

               case "calendar":

              container.innerHTML =
              ContentCalendar.render(this.state);

               ContentCalendar.bindEvents();

             break;

             case "approvals":

               container.innerHTML =
               Approvals.render(this.state);

               Approvals.bindEvents();

              break;

            case "settings":

                container.innerHTML =
                    this.renderSettings();

                break;

            default:

                container.innerHTML =
                    this.renderModulePlaceholder();

        }

    },

    renderModulePlaceholder() {

        const title =
            this.pageTitles[this.state.page];

        return `

            <div class="page-header">
                <h1>${Utils.escapeHTML(title)}</h1>
                <p>Manage your business workspace.</p>
            </div>

            <section class="panel">

                ${Utils.emptyState(
                    "Module under development",
                    "This module has not been implemented yet."
                )}

            </section>

        `;

    },

    renderSettings() {

        return `

            <div class="page-header">
                <h1>Settings</h1>
                <p>Application configuration and integrations.</p>
            </div>

            <section class="panel">

                <h2>Application Information</h2>

                <div class="content-row">
                    <strong>Application</strong>
                    <span>
                        ${Utils.escapeHTML(CONFIG.APP_NAME)}
                    </span>
                </div>

                <div class="content-row">
                    <strong>Version</strong>
                    <span>${CONFIG.VERSION}</span>
                </div>

                <div class="content-row">
                    <strong>Primary Timezone</strong>
                    <span>${CONFIG.TIMEZONE}</span>
                </div>

                <div class="content-row">
                    <strong>Database</strong>
                    <span>
                        ${this.state.connected
                            ? "Connected"
                            : "Not connected"}
                    </span>
                </div>

                <div class="content-row">
                    <strong>Notion Integration</strong>
                    <span>Not connected</span>
                </div>

                <div class="content-row">
                    <strong>Metricool Integration</strong>
                    <span>Not connected</span>
                </div>

                <div class="content-row">
                    <strong>AI Integration</strong>
                    <span>Not connected</span>
                </div>

            </section>

        `;

    }

};

document.addEventListener("DOMContentLoaded", function () {

    App.init();

});
