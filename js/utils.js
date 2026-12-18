
const Utils = {

    escapeHTML(value) {

        const element = document.createElement("div");

        element.textContent = String(value ?? "");

        return element.innerHTML
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    },

    formatNumber(value) {

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return "—";
        }

        const number = Number(value);

        if (!Number.isFinite(number)) {
            return "—";
        }

        return new Intl.NumberFormat("en-US")
            .format(number);

    },

    formatDate(value) {

        if (!value) {
            return "Not scheduled";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Invalid date";
        }

        return new Intl.DateTimeFormat("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            timeZone: CONFIG.TIMEZONE
        }).format(date);

    },

    formatDateTime(value) {

        if (!value) {
            return "Not scheduled";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Invalid date";
        }

        return new Intl.DateTimeFormat("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            timeZone: CONFIG.TIMEZONE,
            timeZoneName: "short"
        }).format(date);

    },

    statusClass(status) {

        const classes = {
            "Draft": "status-draft",
            "In Production": "status-production",
            "Pending Approval": "status-pending",
            "Revision Requested": "status-revision",
            "Approved": "status-approved",
            "Scheduled": "status-scheduled",
            "Published": "status-published"
        };

        return classes[status] || "status-draft";

    },

    statusBadge(status) {

        return `
            <span class="status ${this.statusClass(status)}">
                ${this.escapeHTML(status)}
            </span>
        `;

    },

    emptyState(title, description) {

        return `
            <div class="empty-state">
                <h3>${this.escapeHTML(title)}</h3>
                <p>${this.escapeHTML(description)}</p>
            </div>
        `;

    },

    notify(message, type = "success") {

        const container =
            document.getElementById("toast-container");

        const toast = document.createElement("div");

        toast.className =
            type === "error" ? "toast error" : "toast";

        toast.textContent = message;

        container.appendChild(toast);

        setTimeout(function () {
            toast.remove();
        }, 4000);

    },

    openDialog(title, content) {

        const dialog =
            document.getElementById("app-dialog");

        document.getElementById("dialog-title")
            .textContent = title;

        document.getElementById("dialog-content")
            .innerHTML = content;

        if (!dialog.open) {
            dialog.showModal();
        }

    },

    closeDialog() {

        document.getElementById("app-dialog").close();

    }

};
