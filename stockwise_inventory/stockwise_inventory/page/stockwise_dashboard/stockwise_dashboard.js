
frappe.pages["stockwise-dashboard"].on_page_load = function (wrapper) {
    let page = frappe.ui.make_app_page({
        parent: wrapper,
        title: "StockWise Dashboard",
        single_column: true
    });

    page.set_primary_action("Refresh", function () {
        load_dashboard_data();
    }, "refresh");

    $(wrapper).find(".layout-main-section").html(`
        <div class="sw-dashboard">
            <style>
                .sw-dashboard {
                    background: #f4f7fb;
                    padding: 20px;
                    border-radius: 10px;
                }
                .sw-header {
                    margin-bottom: 22px;
                }
                .sw-header h2 {
                    color: #172554;
                    font-weight: 700;
                }
                .sw-header p {
                    color: #64748b;
                }
                .sw-card {
                    background: white;
                    padding: 20px;
                    border-radius: 12px;
                    margin-bottom: 18px;
                    box-shadow: 0 2px 8px rgba(0,0,0,.06);
                    border-left: 5px solid #2563eb;
                }
                .sw-card h5 {
                    color: #475569;
                    font-size: 14px;
                    margin: 0 0 12px;
                }
                .sw-card h2 {
                    color: #0f172a;
                    font-size: 30px;
                    font-weight: 700;
                    margin: 0;
                }
                .sw-blue { border-left-color: #2563eb; }
                .sw-green { border-left-color: #16a34a; }
                .sw-orange { border-left-color: #ea580c; }
                .sw-red { border-left-color: #dc2626; }
                .sw-panel {
                    background: white;
                    padding: 22px;
                    border-radius: 12px;
                    margin-bottom: 20px;
                    box-shadow: 0 2px 8px rgba(0,0,0,.06);
                }
                .sw-panel h4 {
                    color: #172554;
                    font-weight: 700;
                    margin-bottom: 20px;
                }
                .sw-table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .sw-table th {
                    background: #eff6ff;
                    color: #1e3a8a;
                    padding: 12px;
                    text-align: left;
                }
                .sw-table td {
                    padding: 12px;
                    color: #334155;
                    border-bottom: 1px solid #e2e8f0;
                }
                .sw-status {
                    padding: 5px 10px;
                    border-radius: 20px;
                    font-weight: 600;
                    font-size: 12px;
                }
                .sw-available {
                    background: #dcfce7;
                    color: #166534;
                }
                .sw-low {
                    background: #fef3c7;
                    color: #92400e;
                }
                .sw-out {
                    background: #fee2e2;
                    color: #991b1b;
                }
                .sw-alert-title {
                    color: #b45309 !important;
                }
                .sw-empty {
                    text-align: center;
                    padding: 18px;
                    color: #64748b;
                }
            </style>

            <div class="sw-header">
                <h2>StockWise Inventory</h2>
                <p>Inventory Management Dashboard</p>
            </div>

            <!-- KPI Cards -->
            <div class="row">
                <div class="col-md-3">
                    <div class="sw-card sw-blue">
                        <h5>Total Products</h5>
                        <h2 id="total-products">0</h2>
                    </div>
                </div>

                <div class="col-md-3">
                    <div class="sw-card sw-green">
                        <h5>Total Available Stock</h5>
                        <h2 id="total-stock">0</h2>
                    </div>
                </div>

                <div class="col-md-3">
                    <div class="sw-card sw-orange">
                        <h5>Low Stock</h5>
                        <h2 id="low-stock">0</h2>
                    </div>
                </div>

                <div class="col-md-3">
                    <div class="sw-card sw-red">
                        <h5>Out of Stock</h5>
                        <h2 id="out-of-stock">0</h2>
                    </div>
                </div>
            </div>

            <!-- Stock IN / OUT Chart -->
            <div class="row">
                <div class="col-md-12">
                    <div class="sw-panel">
                        <h4>Stock IN / OUT Overview</h4>
                        <div id="stock-chart"></div>
                    </div>
                </div>
            </div>

            <!-- Category Chart -->
            <div class="row">
                <div class="col-md-12">
                    <div class="sw-panel">
                        <h4>Category-wise Stock Overview</h4>
                        <div id="category-chart"></div>
                    </div>
                </div>
            </div>

            <!-- Low Stock Alerts -->
            <div class="row">
                <div class="col-md-12">
                    <div class="sw-panel">
                        <h4 class="sw-alert-title">
                            ⚠️ Low Stock Alerts
                        </h4>
                        <div class="table-responsive">
                            <table class="sw-table">
                                <thead>
                                    <tr>
                                        <th>Product ID</th>
                                        <th>Product Name</th>
                                        <th>Available Stock</th>
                                        <th>Minimum Stock</th>
                                    </tr>
                                </thead>
                                <tbody id="low-stock-table-body">
                                    <tr>
                                        <td colspan="4">Loading...</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Product Stock Details -->
            <div class="row">
                <div class="col-md-12">
                    <div class="sw-panel">
                        <h4>Product Stock Details</h4>
                        <div class="table-responsive">
                            <table class="sw-table">
                                <thead>
                                    <tr>
                                        <th>Product ID</th>
                                        <th>Product Name</th>
                                        <th>Available Stock</th>
                                        <th>Minimum Stock</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody id="stock-table-body">
                                    <tr>
                                        <td colspan="5">Loading...</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
         <!-- Recent Stock Transactions -->
<div class="row">
    <div class="col-md-12">
        <div class="sw-panel">
            <h4>Recent Stock Transactions</h4>
            <div class="table-responsive">
                <table class="sw-table">
                    <thead>
                        <tr>
                            <th>Entry ID</th>
                            <th>Product</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody id="recent-transactions-body">
                        <tr>
                            <td colspan="5">Loading...</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
    `);

    function load_dashboard_data() {
        frappe.call({
            method: "stockwise_inventory.stockwise_inventory.page.stockwise_dashboard.stockwise_dashboard.get_dashboard_data",

            callback: function (response) {
                if (response.message) {
                    render_dashboard(response.message);
                }
            },

            error: function () {
                frappe.msgprint("Unable to load dashboard data.");
            }
        });
    }

    function render_dashboard(data) {
        $("#total-products").text(data.total_products || 0);
        $("#total-stock").text(data.total_stock || 0);
        $("#low-stock").text(data.low_stock || 0);
        $("#out-of-stock").text(data.out_of_stock || 0);

        $("#stock-chart").empty();
        $("#category-chart").empty();

        // Stock IN / OUT Chart
        new frappe.Chart("#stock-chart", {
            data: {
                labels: ["Stock IN", "Stock OUT"],
                datasets: [{
                    name: "Quantity",
                    values: [
                        Number(data.total_stock_in || 0),
                        Number(data.total_stock_out || 0)
                    ]
                }]
            },
            type: "bar",
            height: 250,
            colors: ["#2563eb"]
        });

        // Category-wise Chart
        if (data.category_data && data.category_data.length) {
            new frappe.Chart("#category-chart", {
                data: {
                    labels: data.category_data.map(
                        item => item.category
                    ),
                    datasets: [{
                        name: "Available Stock",
                        values: data.category_data.map(
                            item => Number(item.total_stock || 0)
                        )
                    }]
                },
                type: "bar",
                height: 250,
                colors: ["#16a34a"]
            });
        } else {
            $("#category-chart").html(
                '<p class="sw-empty">No category data available</p>'
            );
        }
        // Product Stock Details
        let rows = "";

        if (data.stock_items && data.stock_items.length) {
            data.stock_items.forEach(item => {
                let statusClass = "sw-available";

                if (item.stock_status === "Low Stock") {
                    statusClass = "sw-low";
                } else if (item.stock_status === "Out of Stock") {
                    statusClass = "sw-out";
                }

                rows += `
                    <tr>
                        <td>${frappe.utils.escape_html(item.product || "")}</td>
                        <td>${frappe.utils.escape_html(item.product_name || "")}</td>
                        <td>${item.available_stock || 0}</td>
                        <td>${item.minimum_stock || 0}</td>
                        <td>
                            <span class="sw-status ${statusClass}">
                                ${frappe.utils.escape_html(item.stock_status || "")}
                            </span>
                        </td>
                    </tr>
                `;
            });
        } else {
            rows = `
                <tr>
                    <td colspan="5" class="sw-empty">
                        No stock records found
                    </td>
                </tr>
            `;
        }

        $("#stock-table-body").html(rows);

        // Low Stock Alerts
        let lowStockRows = "";

        let lowStockItems = (data.stock_items || []).filter(item =>
            item.stock_status === "Low Stock" ||
            item.stock_status === "Out of Stock"
        );

        if (lowStockItems.length) {
            lowStockItems.forEach(item => {
                lowStockRows += `
                    <tr>
                        <td>${frappe.utils.escape_html(item.product || "")}</td>
                        <td>${frappe.utils.escape_html(item.product_name || "")}</td>
                        <td>${item.available_stock || 0}</td>
                        <td>${item.minimum_stock || 0}</td>
                    </tr>
                `;
            });
        } else {
            lowStockRows = `
                <tr>
                    <td colspan="4" class="sw-empty">
                        No low stock alerts
                    </td>
                </tr>
            `;
        }
        // Recent Stock Transactions
        let transactionRows = "";

        if (data.recent_transactions && data.recent_transactions.length) {
            data.recent_transactions.forEach(item => {
                transactionRows += `
                    <tr>
                        <td>${frappe.utils.escape_html(item.name || "")}</td>
                        <td>${frappe.utils.escape_html(item.product || "")}</td>
                        <td>${frappe.utils.escape_html(item.entry_type || "")}</td>
                        <td>${item.quantity || 0}</td>
                        <td>${frappe.utils.escape_html(item.entry_type || "")}</td>
                    </tr>
                `;
            });
        } else {
            transactionRows = `
                <tr>
                    <td colspan="5" class="sw-empty">
                        No recent transactions
                    </td>
                </tr>
            `;
        }

        $("#recent-transactions-body").html(transactionRows);

        $("#low-stock-table-body").html(lowStockRows);
    }

    load_dashboard_data();
};
