
const Dashboard = {

    render(state) {

        const workspaceName = state.workspace
            ? state.workspace.name
            : "No workspace selected";

        return `

            <div class="page-header">

                <h1>Overview</h1>

                <p>
                    Monitor social media performance,
                    content production and upcoming activities.
                </p>

                <p>
                    ${Utils.escapeHTML(workspaceName)}
                </p>

            </div>

            ${!state.connected ? `
                <div class="notice">
                    The database is not connected.
                    Business records and analytics will
                    become available after Supabase setup.
                </div>
            ` : ""}

            <div class="metrics-grid">

                ${this.metricCard(
                    "Total Followers",
                    null,
                    "No analytics available",
                    "pink"
                )}

                ${this.metricCard(
                    "Total Reach",
                    null,
                    "No analytics available",
                    "sage"
                )}

                ${this.metricCard(
                    "Engagement Rate",
                    null,
                    "No analytics available",
                    "beige"
                )}

                ${this.metricCard(
                    "Scheduled Posts",
                    null,
                    "No content data available",
                    "blue"
                )}

            </div>

            <div class="dashboard-grid">

                <section class="panel">

                    <h2>Performance Overview</h2>

                    ${Utils.emptyState(
                        "No performance data",
                        "Connect an authorized analytics source " +
                        "or import actual performance records."
                    )}

                </section>

                <section class="panel">

                    <h2>AI Insights</h2>

                    ${Utils.emptyState(
                        "No insights available",
                        "Insights will appear when sufficient " +
                        "performance data is available and " +
                        "an AI service is configured."
                    )}

                </section>

            </div>

            <div class="dashboard-grid">

                <section class="panel">

                    <h2>Upcoming Content</h2>

                    ${Utils.emptyState(
                        "No content data available",
                        "Scheduled content will appear here " +
                        "after the database is connected."
                    )}

                </section>

                <section class="panel">

                    <h2>Pending Approvals</h2>

                    ${Utils.emptyState(
                        "No approval data available",
                        "Content submitted for review " +
                        "will appear here."
                    )}

                </section>

            </div>

            <section class="panel">

                <h2>Trending Topics</h2>

                ${Utils.emptyState(
                    "No trend data available",
                    "Saved research and verified trend " +
                    "references will appear here."
                )}

            </section>

        `;

    },

    metricCard(title, value, description, color) {

        return `
            <article class="metric-card ${color}">

                <h3>${Utils.escapeHTML(title)}</h3>

                <div class="metric-value">
                    ${Utils.formatNumber(value)}
                </div>

                <div class="metric-change">
                    ${Utils.escapeHTML(description)}
                </div>

            </article>
        `;

    }

};
