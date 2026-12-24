from decimal import Decimal
from django.core.management.base import BaseCommand
from accounts.models import User
from products.models import Product, ProductCategory
from restaurants.models import FoodCategory, FoodItem, Restaurant


class Command(BaseCommand):
    help = 'Seed sample users, products, restaurants, and food items into MySQL.'

    def handle(self, *args, **options):
        # Users
        admin_user, created = User.objects.get_or_create(
            email='admin@omnimarket.local',
            defaults={
                'username': 'admin',
                'first_name': 'Admin',
                'last_name': 'User',
                'role': User.Role.ADMIN,
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if created:
            admin_user.set_password('Admin@12345')
            admin_user.save()

        customer_user, created = User.objects.get_or_create(
            email='customer@omnimarket.local',
            defaults={
                'username': 'demo_customer',
                'first_name': 'Aarav',
                'last_name': 'Kumar',
                'role': User.Role.CUSTOMER,
            },
        )
        if created:
            customer_user.set_password('Customer@12345')
            customer_user.save()
            customer_user.profile.phone = '9876543210'
            customer_user.profile.address_line = '42 Anna Salai'
            customer_user.profile.city = 'Chennai'
            customer_user.profile.state = 'Tamil Nadu'
            customer_user.profile.postal_code = '600002'
            customer_user.profile.save()

        # Product Categories
        cat_data = [
            ('Electronics', 'Smartphones, headphones, and everyday tech essentials.'),
            ('Home & Kitchen', 'Modern appliances, cookware, and living essentials.'),
            ('Fashion', 'Minimal apparel, footwear, and daily accessories.'),
            ('Books & Stationery', 'Curated reads, notebooks, and desk tools.'),
        ]
        cats = {}
        for name, desc in cat_data:
            obj, _ = ProductCategory.objects.get_or_create(name=name, defaults={'description': desc})
            cats[name] = obj

        products_data = [
            ('Electronics', 'Noise-Canceling Wireless Headphones', 'Over-ear Bluetooth headphones with 40-hour battery life and clear mic.', '2999.00', 25, True),
            ('Electronics', 'Portable Bluetooth Speaker', 'Compact waterproof speaker with rich bass and USB-C fast charging.', '1499.00', 40, True),
            ('Electronics', 'Ergonomic Wireless Mouse', 'Silent click precision mouse compatible with laptops and tablets.', '899.00', 60, False),
            ('Home & Kitchen', 'Insulated Stainless Flask 1L', 'Double-wall vacuum bottle that keeps drinks cold 24h or hot 12h.', '749.00', 50, True),
            ('Home & Kitchen', 'Minimal Ceramic Coffee Mug Set', 'Set of 4 matte-finish stoneware mugs ideal for morning brews.', '999.00', 30, False),
            ('Fashion', 'Classic Cotton Crewneck Tee', 'Breathable 100% combed cotton t-shirt with tailored fit.', '599.00', 75, True),
            ('Fashion', 'Urban Canvas Backpack', 'Water-resistant 22L backpack with padded 15-inch laptop sleeve.', '1799.00', 20, True),
            ('Books & Stationery', 'Hardcover Dot-Grid Journal', 'A5 120gsm ivory paper notebook for planning, sketches, and notes.', '449.00', 90, False),
        ]
        for cat_name, name, desc, price, stock, featured in products_data:
            Product.objects.get_or_create(
                name=name,
                defaults={
                    'category': cats[cat_name],
                    'description': desc,
                    'price': Decimal(price),
                    'stock': stock,
                    'is_featured': featured,
                    'is_active': True,
                },
            )

        # Food Categories
        food_cats = {}
        for fc in ['Starters', 'Main Course', 'Biryani & Rice', 'Desserts', 'Beverages']:
            obj, _ = FoodCategory.objects.get_or_create(name=fc, defaults={'description': f'Fresh {fc.lower()} dishes.'})
            food_cats[fc] = obj

        # Restaurants
        rest_data = [
            ('Spice Garden Kitchen', 'South Indian', 'Traditional Chettinad and classic South Indian comfort dishes.', '18 T. Nagar Main Rd, Chennai', '044-28150011', Decimal('4.60'), True),
            ('The Urban Tandoor', 'North Indian', 'Smoky tandoor platters, rich curries, and fragrant biryanis.', '74 Velachery Bypass, Chennai', '044-22440022', Decimal('4.50'), True),
            ('Craft Oven Bistro', 'Italian & Cafe', 'Wood-fired pizzas, handcrafted pastas, and specialty coffees.', '12 Besant Nagar Beach Rd, Chennai', '044-24910033', Decimal('4.40'), True),
        ]
        restaurants = {}
        for name, cuisine, desc, addr, phone, rating, featured in rest_data:
            obj, _ = Restaurant.objects.get_or_create(
                name=name,
                defaults={
                    'cuisine_type': cuisine,
                    'description': desc,
                    'address': addr,
                    'phone': phone,
                    'rating': rating,
                    'is_available': True,
                    'is_featured': featured,
                },
            )
            restaurants[name] = obj

        food_items_data = [
            ('Spice Garden Kitchen', 'Main Course', 'Crispy Ghee Roast Dosa', 'Golden fermented crepe drizzled with clarified butter, served with chutneys and sambar.', '160.00', True, True),
            ('Spice Garden Kitchen', 'Biryani & Rice', 'Chettinad Chicken Biryani', 'Aromatic seeraga samba rice layered with spiced chicken and herbs.', '290.00', False, True),
            ('Spice Garden Kitchen', 'Beverages', 'Traditional Filter Coffee', 'Freshly brewed Kumbakonam-style decoction coffee with frothy milk.', '60.00', True, False),
            ('The Urban Tandoor', 'Starters', 'Paneer Tikka Platter', 'Char-grilled cottage cheese cubes marinated in hung curd and spices.', '240.00', True, True),
            ('The Urban Tandoor', 'Main Course', 'Butter Chicken Masala', 'Tender tandoori chicken simmered in velvety tomato-cashew gravy.', '320.00', False, True),
            ('The Urban Tandoor', 'Desserts', 'Warm Gulab Jamun (2 pcs)', 'Soft milk dumplings soaked in cardamom-rose sugar syrup.', '95.00', True, False),
            ('Craft Oven Bistro', 'Main Course', 'Margherita Wood-Fired Pizza', 'Classic San Marzano tomato sauce, fresh mozzarella, and sweet basil.', '340.00', True, True),
            ('Craft Oven Bistro', 'Main Course', 'Creamy Pesto Penne', 'Al dente penne tossed in basil-garlic pesto and toasted pine nuts.', '310.00', True, False),
            ('Craft Oven Bistro', 'Beverages', 'Iced Hazelnut Latte', 'Double-shot espresso poured over chilled milk and roasted hazelnut.', '180.00', True, True),
        ]
        for r_name, c_name, f_name, desc, price, is_veg, featured in food_items_data:
            FoodItem.objects.get_or_create(
                restaurant=restaurants[r_name],
                name=f_name,
                defaults={
                    'category': food_cats[c_name],
                    'description': desc,
                    'price': Decimal(price),
                    'is_veg': is_veg,
                    'is_available': True,
                    'is_featured': featured,
                },
            )

        self.stdout.write(self.style.SUCCESS('Seed data loaded successfully.'))
        self.stdout.write('Admin login: admin@omnimarket.local / Admin@12345')
        self.stdout.write('Customer login: customer@omnimarket.local / Customer@12345')
