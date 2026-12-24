from collections import defaultdict
from decimal import Decimal
from django.db import transaction
from django.db.models import Count
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.models import User
from accounts.permissions import IsAdminRole
from cart.models import Cart
from products.models import Product
from restaurants.models import FoodItem, Restaurant
from .models import Order, OrderItem
from .serializers import CreateOrderSerializer, OrderSerializer, UpdateOrderStatusSerializer


DELIVERY_FEE_PRODUCT = Decimal('0.00')
DELIVERY_FEE_RESTAURANT = Decimal('40.00')
FREE_DELIVERY_THRESHOLD = Decimal('999.00')


class OrderCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        shipping = serializer.validated_data

        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_items = list(
            cart.items.select_related('product', 'food_item__restaurant').all()
        )
        if not cart_items:
            return Response({'detail': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        product_items = [i for i in cart_items if i.item_type == 'product']
        food_items_by_restaurant = defaultdict(list)
        for item in cart_items:
            if item.item_type == 'food':
                food_items_by_restaurant[item.food_item.restaurant_id].append(item)

        created_orders = []

        # Validate & create Product Order if any
        if product_items:
            subtotal = Decimal('0.00')
            order_items_to_create = []
            for item in product_items:
                product = Product.objects.select_for_update().get(pk=item.product_id)
                if not product.is_active:
                    return Response(
                        {'detail': f'Product "{product.name}" is unavailable.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if product.stock < item.quantity:
                    return Response(
                        {'detail': f'Insufficient stock for "{product.name}". Only {product.stock} left.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                line_total = product.price * item.quantity
                subtotal += line_total
                product.stock -= item.quantity
                product.save(update_fields=['stock', 'updated_at'])
                order_items_to_create.append({
                    'item_type': OrderItem.ItemType.PRODUCT,
                    'product': product,
                    'item_name': product.name,
                    'unit_price': product.price,
                    'quantity': item.quantity,
                    'line_total': line_total,
                })

            delivery_fee = Decimal('0.00') if subtotal >= FREE_DELIVERY_THRESHOLD else DELIVERY_FEE_PRODUCT
            order = Order.objects.create(
                user=request.user,
                order_type=Order.OrderType.PRODUCT,
                subtotal=subtotal,
                delivery_fee=delivery_fee,
                total_amount=subtotal + delivery_fee,
                payment_method=Order.PaymentMethod.COD,
                **shipping,
            )
            for oi in order_items_to_create:
                OrderItem.objects.create(order=order, **oi)
            created_orders.append(order)

        # Validate & create separate Restaurant Order(s) per restaurant
        for rest_id, items in food_items_by_restaurant.items():
            subtotal = Decimal('0.00')
            order_items_to_create = []
            restaurant = None
            for item in items:
                food = item.food_item
                restaurant = food.restaurant
                if not food.is_available or not restaurant.is_available:
                    return Response(
                        {'detail': f'Food item "{food.name}" from {restaurant.name} is unavailable.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                line_total = food.price * item.quantity
                subtotal += line_total
                order_items_to_create.append({
                    'item_type': OrderItem.ItemType.FOOD,
                    'food_item': food,
                    'item_name': food.name,
                    'unit_price': food.price,
                    'quantity': item.quantity,
                    'line_total': line_total,
                })

            delivery_fee = Decimal('0.00') if subtotal >= Decimal('500.00') else DELIVERY_FEE_RESTAURANT
            order = Order.objects.create(
                user=request.user,
                order_type=Order.OrderType.RESTAURANT,
                restaurant=restaurant,
                subtotal=subtotal,
                delivery_fee=delivery_fee,
                total_amount=subtotal + delivery_fee,
                payment_method=Order.PaymentMethod.COD,
                **shipping,
            )
            for oi in order_items_to_create:
                OrderItem.objects.create(order=order, **oi)
            created_orders.append(order)

        # Clear cart after successful order creation
        cart.items.all().delete()

        return Response(
            OrderSerializer(created_orders, many=True).data,
            status=status.HTTP_201_CREATED,
        )


class MyOrdersListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['order_type', 'status']

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items').select_related('restaurant')


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Order.objects.prefetch_related('items').select_related('restaurant', 'user')
        if getattr(self.request.user, 'is_admin_user', False):
            return qs
        return qs.filter(user=self.request.user)


class OrderCancelView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):
        try:
            order = Order.objects.select_for_update().prefetch_related('items').get(pk=pk, user=request.user)
        except Order.DoesNotExist:
            return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        if order.status not in (Order.Status.PENDING, Order.Status.CONFIRMED):
            return Response(
                {'detail': 'Only pending or confirmed orders can be cancelled.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if order.order_type == Order.OrderType.PRODUCT:
            for item in order.items.all():
                if item.product_id:
                    product = Product.objects.select_for_update().get(pk=item.product_id)
                    product.stock += item.quantity
                    product.save(update_fields=['stock', 'updated_at'])

        order.status = Order.Status.CANCELLED
        order.save(update_fields=['status', 'updated_at'])
        return Response(OrderSerializer(order).data)


class AdminOrderListView(generics.ListAPIView):
    queryset = Order.objects.select_related('user', 'restaurant').prefetch_related('items').all()
    serializer_class = OrderSerializer
    permission_classes = [IsAdminRole]
    filterset_fields = ['order_type', 'status']
    search_fields = ['order_number', 'customer_name', 'customer_phone', 'user__email']


class AdminOrderStatusUpdateView(APIView):
    permission_classes = [IsAdminRole]

    @transaction.atomic
    def patch(self, request, pk):
        try:
            order = Order.objects.select_for_update().prefetch_related('items').get(pk=pk)
        except Order.DoesNotExist:
            return Response({'detail': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = UpdateOrderStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data['status']

        if order.status != Order.Status.CANCELLED and new_status == Order.Status.CANCELLED:
            if order.order_type == Order.OrderType.PRODUCT:
                for item in order.items.all():
                    if item.product_id:
                        product = Product.objects.select_for_update().get(pk=item.product_id)
                        product.stock += item.quantity
                        product.save(update_fields=['stock', 'updated_at'])

        order.status = new_status
        order.save(update_fields=['status', 'updated_at'])
        return Response(OrderSerializer(order).data)


class AdminDashboardStatsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        status_counts = {
            row['status']: row['count']
            for row in Order.objects.values('status').annotate(count=Count('id'))
        }
        recent_orders = Order.objects.select_related('user', 'restaurant').prefetch_related('items')[:8]
        return Response({
            'total_users': User.objects.count(),
            'total_products': Product.objects.count(),
            'total_restaurants': Restaurant.objects.count(),
            'total_food_items': FoodItem.objects.count(),
            'total_orders': Order.objects.count(),
            'product_orders': Order.objects.filter(order_type=Order.OrderType.PRODUCT).count(),
            'restaurant_orders': Order.objects.filter(order_type=Order.OrderType.RESTAURANT).count(),
            'order_status_overview': status_counts,
            'recent_orders': OrderSerializer(recent_orders, many=True).data,
        })
