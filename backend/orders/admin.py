from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('item_name', 'unit_price', 'quantity', 'line_total')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user', 'order_type', 'status', 'total_amount', 'created_at')
    list_filter = ('order_type', 'status', 'payment_method')
    search_fields = ('order_number', 'customer_name', 'user__email')
    inlines = [OrderItemInline]
