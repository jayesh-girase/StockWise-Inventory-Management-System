
import frappe


@frappe.whitelist()
def get_dashboard_data():

    # Total Products
    total_products = frappe.db.count("SW Product")

    # Stock Summary
    stock_data = frappe.db.sql("""
        SELECT
            COALESCE(SUM(total_stock_in), 0) AS total_stock_in,
            COALESCE(SUM(total_stock_out), 0) AS total_stock_out,
            COALESCE(SUM(available_stock), 0) AS total_stock
        FROM `tabSW Stock Balance`
    """, as_dict=True)[0]

    # Low Stock Count
    low_stock = frappe.db.count(
        "SW Stock Balance",
        {"stock_status": "Low Stock"}
    )

    # Out of Stock Count
    out_of_stock = frappe.db.count(
        "SW Stock Balance",
        {"stock_status": "Out of Stock"}
    )

    # Product Stock Details
    stock_items = frappe.db.sql("""
        SELECT
            b.product,
            p.product_name,
            b.available_stock,
            b.minimum_stock,
            b.stock_status
        FROM `tabSW Stock Balance` b
        LEFT JOIN `tabSW Product` p
            ON p.name = b.product
        ORDER BY p.product_name
    """, as_dict=True)

    # Category-wise Stock
    category_data = frappe.db.sql("""
        SELECT
            COALESCE(p.category, 'Uncategorized') AS category,
            SUM(b.available_stock) AS total_stock
        FROM `tabSW Stock Balance` b
        LEFT JOIN `tabSW Product` p
            ON p.name = b.product
        GROUP BY p.category
    """, as_dict=True)

    # Recent Stock Transactions
    recent_transactions = frappe.db.sql("""
        SELECT
            name,
            product,
            entry_type,
            quantity,
            posting_date
        FROM `tabSW Stock Entry`
        WHERE docstatus = 1
        ORDER BY posting_date DESC
        LIMIT 10
    """, as_dict=True)

    # Dashboard Response
    return {
        "total_products": total_products,
        "total_stock": stock_data.total_stock,
        "total_stock_in": stock_data.total_stock_in,
        "total_stock_out": stock_data.total_stock_out,
        "low_stock": low_stock,
        "out_of_stock": out_of_stock,
        "stock_items": stock_items,
        "category_data": category_data,
        "recent_transactions": recent_transactions
    }
