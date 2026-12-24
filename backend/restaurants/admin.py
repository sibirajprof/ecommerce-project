from django.contrib import admin
from .models import FoodCategory, FoodItem, Restaurant


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ('name', 'cuisine_type', 'rating', 'is_available', 'is_featured')
    list_filter = ('is_available', 'is_featured', 'cuisine_type')
    search_fields = ('name', 'cuisine_type')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(FoodCategory)
class FoodCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(FoodItem)
class FoodItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'restaurant', 'category', 'price', 'is_veg', 'is_available')
    list_filter = ('restaurant', 'category', 'is_veg', 'is_available')
    search_fields = ('name', 'description')
    prepopulated_fields = {'slug': ('name',)}
