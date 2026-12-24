from rest_framework import serializers
from .models import FoodCategory, FoodItem, Restaurant


class FoodCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodCategory
        fields = ['id', 'name', 'slug', 'description', 'created_at', 'updated_at']
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']


class FoodItemSerializer(serializers.ModelSerializer):
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)
    restaurant_available = serializers.BooleanField(source='restaurant.is_available', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = FoodItem
        fields = [
            'id', 'restaurant', 'restaurant_name', 'restaurant_available',
            'category', 'category_name', 'name', 'slug', 'description',
            'price', 'image', 'is_veg', 'is_available', 'is_featured',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']


class RestaurantSerializer(serializers.ModelSerializer):
    menu_count = serializers.IntegerField(source='menu_items.count', read_only=True)

    class Meta:
        model = Restaurant
        fields = [
            'id', 'name', 'slug', 'cuisine_type', 'description', 'address',
            'phone', 'image', 'opening_time', 'closing_time', 'rating',
            'is_available', 'is_featured', 'menu_count', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']
