from django.urls import path
from .views import (
    AdminDashboardStatsView,
    AdminOrderListView,
    AdminOrderStatusUpdateView,
    MyOrdersListView,
    OrderCancelView,
    OrderCreateView,
    OrderDetailView,
)

urlpatterns = [
    path('', MyOrdersListView.as_view(), name='my_orders'),
    path('create/', OrderCreateView.as_view(), name='order_create'),
    path('<int:pk>/', OrderDetailView.as_view(), name='order_detail'),
    path('<int:pk>/cancel/', OrderCancelView.as_view(), name='order_cancel'),
    path('admin/stats/', AdminDashboardStatsView.as_view(), name='admin_stats'),
    path('admin/all/', AdminOrderListView.as_view(), name='admin_order_list'),
    path('admin/<int:pk>/status/', AdminOrderStatusUpdateView.as_view(), name='admin_order_status'),
]
