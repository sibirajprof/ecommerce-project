from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q


class Cart(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='cart',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'carts'

    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())

    @property
    def subtotal(self):
        return sum(item.line_total for item in self.items.all())

    def __str__(self):
        return f'Cart ({self.user.email})'


class CartItem(models.Model):
    class ItemType(models.TextChoices):
        PRODUCT = 'product', 'Product'
        FOOD = 'food', 'Food Item'

    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items',
    )
    item_type = models.CharField(max_length=20, choices=ItemType.choices)
    product = models.ForeignKey(
        'products.Product',
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='cart_items',
    )
    food_item = models.ForeignKey(
        'restaurants.FoodItem',
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name='cart_items',
    )
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'cart_items'
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(item_type='product', product__isnull=False, food_item__isnull=True)
                    | Q(item_type='food', food_item__isnull=False, product__isnull=True)
                ),
                name='cart_item_exactly_one_reference',
            ),
            models.UniqueConstraint(
                fields=['cart', 'product'],
                name='unique_cart_product',
            ),
            models.UniqueConstraint(
                fields=['cart', 'food_item'],
                name='unique_cart_food_item',
            ),
        ]

    @property
    def unit_price(self):
        if self.item_type == self.ItemType.PRODUCT and self.product:
            return self.product.price
        if self.item_type == self.ItemType.FOOD and self.food_item:
            return self.food_item.price
        return 0

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    def clean(self):
        if self.item_type == self.ItemType.PRODUCT:
            if not self.product or self.food_item:
                raise ValidationError('Product cart items must reference only a product.')
        elif self.item_type == self.ItemType.FOOD:
            if not self.food_item or self.product:
                raise ValidationError('Food cart items must reference only a food item.')
        if self.quantity < 1:
            raise ValidationError('Quantity must be at least 1.')

    def __str__(self):
        target = self.product.name if self.product else (self.food_item.name if self.food_item else 'Unknown')
        return f'{self.quantity} x {target}'
