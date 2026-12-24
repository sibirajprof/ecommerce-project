from rest_framework import serializers
from products.models import Product
from restaurants.models import FoodItem
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()
    unit_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    line_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    restaurant_id = serializers.SerializerMethodField()
    restaurant_name = serializers.SerializerMethodField()
    available = serializers.SerializerMethodField()
    max_stock = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            'id', 'item_type', 'product', 'food_item', 'name', 'image',
            'restaurant_id', 'restaurant_name', 'unit_price', 'quantity',
            'line_total', 'available', 'max_stock', 'updated_at',
        ]
        read_only_fields = ['id', 'unit_price', 'line_total', 'updated_at']

    def get_name(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.name
        if obj.item_type == 'food' and obj.food_item:
            return obj.food_item.name
        return ''

    def get_image(self, obj):
        request = self.context.get('request')
        img = None
        if obj.item_type == 'product' and obj.product and obj.product.image:
            img = obj.product.image.url
        elif obj.item_type == 'food' and obj.food_item and obj.food_item.image:
            img = obj.food_item.image.url
        if img and request:
            return request.build_absolute_uri(img)
        return img

    def get_restaurant_id(self, obj):
        return obj.food_item.restaurant_id if obj.food_item else None

    def get_restaurant_name(self, obj):
        return obj.food_item.restaurant.name if obj.food_item else None

    def get_available(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.is_active and obj.product.stock >= obj.quantity
        if obj.item_type == 'food' and obj.food_item:
            return obj.food_item.is_available and obj.food_item.restaurant.is_available
        return False

    def get_max_stock(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.stock
        return 50


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    product_subtotal = serializers.SerializerMethodField()
    food_subtotal = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'items', 'total_items', 'product_subtotal', 'food_subtotal', 'subtotal', 'updated_at']

    def get_product_subtotal(self, obj):
        return sum(i.line_total for i in obj.items.all() if i.item_type == 'product')

    def get_food_subtotal(self, obj):
        return sum(i.line_total for i in obj.items.all() if i.item_type == 'food')


class AddCartItemSerializer(serializers.Serializer):
    item_type = serializers.ChoiceField(choices=CartItem.ItemType.choices)
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all(), required=False, allow_null=True)
    food_item = serializers.PrimaryKeyRelatedField(queryset=FoodItem.objects.all(), required=False, allow_null=True)
    quantity = serializers.IntegerField(min_value=1, default=1)

    def validate(self, attrs):
        item_type = attrs['item_type']
        product = attrs.get('product')
        food_item = attrs.get('food_item')
        qty = attrs['quantity']

        if item_type == 'product':
            if not product:
                raise serializers.ValidationError({'product': 'Product is required.'})
            if food_item:
                raise serializers.ValidationError({'food_item': 'Do not pass food_item for product type.'})
            if not product.is_active:
                raise serializers.ValidationError('This product is no longer available.')
            if product.stock < qty:
                raise serializers.ValidationError(f'Only {product.stock} left in stock.')
        else:
            if not food_item:
                raise serializers.ValidationError({'food_item': 'Food item is required.'})
            if product:
                raise serializers.ValidationError({'product': 'Do not pass product for food type.'})
            if not food_item.is_available or not food_item.restaurant.is_available:
                raise serializers.ValidationError('This food item or restaurant is currently unavailable.')
        return attrs
