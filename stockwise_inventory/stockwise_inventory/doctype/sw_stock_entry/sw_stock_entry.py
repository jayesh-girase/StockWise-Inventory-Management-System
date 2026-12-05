import frappe
from frappe.model.document import Document
from frappe.utils import now_datetime


class SWStockEntry(Document):

    def validate(self):
        if self.quantity is None or self.quantity <= 0:
            frappe.throw("Quantity must be greater than zero")

        if self.entry_type not in ["Stock IN", "Stock OUT"]:
            frappe.throw("Select a valid Entry Type")

        product = frappe.get_doc("SW Product", self.product)

        if not product.is_active:
            frappe.throw("This product is inactive")

    def on_submit(self):
        self.update_stock(1)

    def on_cancel(self):
        self.update_stock(-1)

    def update_stock(self, multiplier):

        product = frappe.get_doc("SW Product", self.product)

        balance_name = frappe.db.get_value(
            "SW Stock Balance",
            {"product": self.product},
            "name"
        )

        if balance_name:
            balance = frappe.get_doc("SW Stock Balance", balance_name)
        else:
            balance = frappe.new_doc("SW Stock Balance")
            balance.product = self.product
            balance.total_stock_in = 0
            balance.total_stock_out = 0
            balance.available_stock = 0

        qty = self.quantity * multiplier

        if self.entry_type == "Stock IN":
            balance.total_stock_in = (balance.total_stock_in or 0) + qty
        else:
            balance.total_stock_out = (balance.total_stock_out or 0) + qty

        available = (
            (balance.total_stock_in or 0)
            - (balance.total_stock_out or 0)
        )

        if available < 0:
            frappe.throw("Insufficient stock! Stock OUT is not allowed.")

        balance.available_stock = available
        balance.minimum_stock = product.minimum_stock or 0

        if available <= 0:
            balance.stock_status = "Out of Stock"
        elif available <= balance.minimum_stock:
            balance.stock_status = "Low Stock"
        else:
            balance.stock_status = "Available"

        balance.last_updated = now_datetime()
        balance.save(ignore_permissions=True)
