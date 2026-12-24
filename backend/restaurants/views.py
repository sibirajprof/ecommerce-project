from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from accounts.permissions import IsAdminOrReadOnly
from .models import FoodCategory, FoodItem, Restaurant
from .serializers import FoodCategorySerializer, FoodItemSerializer, RestaurantSerializer


class FoodCategoryViewSet(viewsets.ModelViewSet):
    queryset = FoodCategory.objects.all()
    serializer_class = FoodCategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name']
    pagination_class = None


class FoodItemViewSet(viewsets.ModelViewSet):
    queryset = FoodItem.objects.select_related('restaurant', 'category').all()
    serializer_class = FoodItemSerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name', 'description', 'restaurant__name', 'category__name']
    filterset_fields = ['restaurant', 'category', 'is_veg', 'is_available', 'is_featured']
    ordering_fields = ['price', 'name', 'created_at']

    def get_queryset(self):
        qs = super().get_queryset()
        featured = self.request.query_params.get('featured')
        if featured in ('true', '1'):
            qs = qs.filter(is_featured=True)
        available = self.request.query_params.get('available')
        if available in ('true', '1'):
            qs = qs.filter(is_available=True)
        return qs


class RestaurantViewSet(viewsets.ModelViewSet):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name', 'cuisine_type', 'description', 'address']
    filterset_fields = ['is_available', 'is_featured']
    ordering_fields = ['rating', 'name', 'created_at']

    def get_queryset(self):
        qs = super().get_queryset()
        cuisine = self.request.query_params.get('cuisine')
        if cuisine:
            qs = qs.filter(cuisine_type__icontains=cuisine)
        featured = self.request.query_params.get('featured')
        if featured in ('true', '1'):
            qs = qs.filter(is_featured=True)
        return qs

    @action(detail=True, methods=['get'], url_path='menu')
    def menu(self, request, pk=None):
        restaurant = self.get_object()
        items = restaurant.menu_items.select_related('category').all()
        category = request.query_params.get('category')
        if category:
            items = items.filter(category_id=category)
        is_veg = request.query_params.get('is_veg')
        if is_veg in ('true', '1'):
            items = items.filter(is_veg=True)
        search = request.query_params.get('search')
        if search:
            items = items.filter(name__icontains=search)
        serializer = FoodItemSerializer(items, many=True, context={'request': request})
        return Response(serializer.data)
