from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Cart, CartItem
from .serializers import AddCartItemSerializer, CartSerializer


def get_or_create_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart = get_or_create_cart(request.user)
        cart = Cart.objects.prefetch_related(
            'items__product', 'items__food_item__restaurant'
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={'request': request}).data)


class CartItemAddView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AddCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        cart = get_or_create_cart(request.user)
        item_type = data['item_type']
        qty = data['quantity']

        if item_type == 'product':
            product = data['product']
            item, created = CartItem.objects.get_or_create(
                cart=cart,
                product=product,
                defaults={'item_type': 'product', 'quantity': qty},
            )
            if not created:
                new_qty = item.quantity + qty
                if new_qty > product.stock:
                    return Response(
                        {'detail': f'Cannot exceed available stock ({product.stock}).'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                item.quantity = new_qty
                item.save(update_fields=['quantity', 'updated_at'])
        else:
            food_item = data['food_item']
            item, created = CartItem.objects.get_or_create(
                cart=cart,
                food_item=food_item,
                defaults={'item_type': 'food', 'quantity': qty},
            )
            if not created:
                item.quantity += qty
                item.save(update_fields=['quantity', 'updated_at'])

        cart = Cart.objects.prefetch_related(
            'items__product', 'items__food_item__restaurant'
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={'request': request}).data, status=status.HTTP_201_CREATED)


class CartItemDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        cart = get_or_create_cart(request.user)
        try:
            item = CartItem.objects.select_related('product', 'food_item__restaurant').get(pk=pk, cart=cart)
        except CartItem.DoesNotExist:
            return Response({'detail': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)

        quantity = request.data.get('quantity')
        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response({'detail': 'Quantity must be an integer.'}, status=status.HTTP_400_BAD_REQUEST)

        if quantity < 1:
            item.delete()
        else:
            if item.item_type == 'product' and quantity > item.product.stock:
                return Response(
                    {'detail': f'Only {item.product.stock} in stock.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            item.quantity = quantity
            item.save(update_fields=['quantity', 'updated_at'])

        cart = Cart.objects.prefetch_related(
            'items__product', 'items__food_item__restaurant'
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={'request': request}).data)

    def delete(self, request, pk):
        cart = get_or_create_cart(request.user)
        deleted, _ = CartItem.objects.filter(pk=pk, cart=cart).delete()
        if not deleted:
            return Response({'detail': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)
        cart = Cart.objects.prefetch_related(
            'items__product', 'items__food_item__restaurant'
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={'request': request}).data)


class CartClearView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        cart = get_or_create_cart(request.user)
        cart.items.all().delete()
        return Response(CartSerializer(cart, context={'request': request}).data)
