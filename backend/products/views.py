from rest_framework import viewsets
from accounts.permissions import IsAdminOrReadOnly
from .models import Product, ProductCategory
from .serializers import ProductCategorySerializer, ProductSerializer


class ProductCategoryViewSet(viewsets.ModelViewSet):
    queryset = ProductCategory.objects.all()
    serializer_class = ProductCategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name', 'description']
    filterset_fields = ['is_active']
    pagination_class = None

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not (user.is_authenticated and getattr(user, 'is_admin_user', False)):
            qs = qs.filter(is_active=True)
        return qs


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related('category').all()
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name', 'description', 'category__name']
    filterset_fields = ['category', 'is_featured', 'is_active']
    ordering_fields = ['price', 'created_at', 'stock', 'name']

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not (user.is_authenticated and getattr(user, 'is_admin_user', False)):
            qs = qs.filter(is_active=True)
        featured = self.request.query_params.get('featured')
        if featured in ('true', '1'):
            qs = qs.filter(is_featured=True)
        in_stock = self.request.query_params.get('in_stock')
        if in_stock in ('true', '1'):
            qs = qs.filter(stock__gt=0)
        return qs
