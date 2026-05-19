"""
Seed script — run after migrations:
  python seed_data.py
"""
import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mr_laptop_backend.settings')
django.setup()

from store.models import Category, Product

# Categories
categories = ['Gaming Laptops', 'Business Laptops', 'Budget Laptops', 'Ultrabooks', 'Workstations']
cat_objs = {}
for name in categories:
    cat, _ = Category.objects.get_or_create(name=name)
    cat_objs[name] = cat

# Products
products = [
    {
        'name': 'Dell XPS 15 9530',
        'brand': 'Dell',
        'category': cat_objs['Ultrabooks'],
        'price': 149999,
        'discount_price': 139999,
        'description': 'The Dell XPS 15 is a stunning laptop with an InfinityEdge display and premium build quality. Perfect for professionals who demand performance.',
        'specs': {'Processor': 'Intel Core i7-13700H', 'RAM': '16GB DDR5', 'Storage': '512GB NVMe SSD', 'Display': '15.6" OLED 3.5K', 'GPU': 'NVIDIA RTX 4060', 'Battery': '86Wh', 'OS': 'Windows 11 Home', 'Weight': '1.86 kg'},
        'stock': 10,
        'is_featured': True,
    },
    {
        'name': 'HP Spectre x360 14',
        'brand': 'HP',
        'category': cat_objs['Ultrabooks'],
        'price': 134999,
        'discount_price': 124999,
        'description': 'A versatile 2-in-1 convertible laptop with premium design and stunning OLED display. Ideal for creative professionals.',
        'specs': {'Processor': 'Intel Core i7-1355U', 'RAM': '16GB LPDDR5', 'Storage': '1TB SSD', 'Display': '13.5" OLED 2.8K Touch', 'GPU': 'Intel Iris Xe', 'Battery': '66Wh', 'OS': 'Windows 11 Home', 'Weight': '1.41 kg'},
        'stock': 8,
        'is_featured': True,
    },
    {
        'name': 'Lenovo ThinkPad X1 Carbon Gen 11',
        'brand': 'Lenovo',
        'category': cat_objs['Business Laptops'],
        'price': 159999,
        'discount_price': None,
        'description': 'The iconic business laptop with military-grade durability, legendary keyboard, and enterprise security features.',
        'specs': {'Processor': 'Intel Core i7-1365U', 'RAM': '16GB LPDDR5', 'Storage': '512GB SSD', 'Display': '14" IPS 2.8K', 'GPU': 'Intel Iris Xe', 'Battery': '57Wh', 'OS': 'Windows 11 Pro', 'Weight': '1.12 kg'},
        'stock': 6,
        'is_featured': True,
    },
    {
        'name': 'ASUS ROG Strix G16',
        'brand': 'Asus',
        'category': cat_objs['Gaming Laptops'],
        'price': 179999,
        'discount_price': 169999,
        'description': 'Dominate every game with the ROG Strix G16. Featuring the latest Intel processor and NVIDIA RTX GPU for unmatched gaming performance.',
        'specs': {'Processor': 'Intel Core i9-13980HX', 'RAM': '32GB DDR5', 'Storage': '1TB NVMe SSD', 'Display': '16" QHD+ 240Hz', 'GPU': 'NVIDIA RTX 4070', 'Battery': '90Wh', 'OS': 'Windows 11 Home', 'Weight': '2.5 kg'},
        'stock': 5,
        'is_featured': True,
    },
    {
        'name': 'Apple MacBook Pro 14 M3 Pro',
        'brand': 'Apple',
        'category': cat_objs['Workstations'],
        'price': 199999,
        'discount_price': None,
        'description': 'The MacBook Pro with M3 Pro chip delivers extraordinary performance and up to 18 hours of battery life in a stunning Liquid Retina XDR display.',
        'specs': {'Processor': 'Apple M3 Pro 12-Core', 'RAM': '18GB Unified', 'Storage': '512GB SSD', 'Display': '14.2" Liquid Retina XDR', 'GPU': '18-Core GPU', 'Battery': '70Wh', 'OS': 'macOS Sonoma', 'Weight': '1.61 kg'},
        'stock': 4,
        'is_featured': True,
    },
    {
        'name': 'Acer Aspire 5 A515',
        'brand': 'Acer',
        'category': cat_objs['Budget Laptops'],
        'price': 49999,
        'discount_price': 44999,
        'description': 'Great value for money laptop for students and everyday use. Reliable performance for work, study, and entertainment.',
        'specs': {'Processor': 'AMD Ryzen 5 7530U', 'RAM': '8GB DDR4', 'Storage': '512GB SSD', 'Display': '15.6" FHD IPS', 'GPU': 'AMD Radeon Graphics', 'Battery': '50Wh', 'OS': 'Windows 11 Home', 'Weight': '1.8 kg'},
        'stock': 20,
        'is_featured': False,
    },
    {
        'name': 'Lenovo IdeaPad Gaming 3',
        'brand': 'Lenovo',
        'category': cat_objs['Gaming Laptops'],
        'price': 74999,
        'discount_price': 69999,
        'description': 'Entry-level gaming laptop with dedicated GPU. Perfect for casual gamers who want a solid gaming experience without breaking the bank.',
        'specs': {'Processor': 'AMD Ryzen 5 6600H', 'RAM': '8GB DDR5', 'Storage': '512GB SSD', 'Display': '15.6" FHD 120Hz', 'GPU': 'NVIDIA RTX 3050', 'Battery': '45Wh', 'OS': 'Windows 11 Home', 'Weight': '2.2 kg'},
        'stock': 12,
        'is_featured': False,
    },
    {
        'name': 'HP EliteBook 840 G10',
        'brand': 'HP',
        'category': cat_objs['Business Laptops'],
        'price': 119999,
        'discount_price': 109999,
        'description': 'Enterprise-grade security and performance in a lightweight design. HP Sure Start BIOS protection and HP Sure View privacy screen.',
        'specs': {'Processor': 'Intel Core i5-1345U', 'RAM': '16GB DDR5', 'Storage': '512GB SSD', 'Display': '14" IPS FHD', 'GPU': 'Intel Iris Xe', 'Battery': '51Wh', 'OS': 'Windows 11 Pro', 'Weight': '1.34 kg'},
        'stock': 7,
        'is_featured': False,
    },
]

for p_data in products:
    product, created = Product.objects.get_or_create(
        name=p_data['name'],
        defaults=p_data
    )
    if created:
        print(f'Created: {product.name}')
    else:
        print(f'Already exists: {product.name}')

print('\n✅ Seed complete. Add product images via Django admin at http://127.0.0.1:8000/admin/')
