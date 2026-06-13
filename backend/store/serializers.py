from rest_framework import serializers
from django.utils import timezone
from django.db import models
from .models import (
    Category, Product, ProductImage, UpgradeOption, Review,
    Coupon, Wishlist, Customer, Order, OrderItem, StoreConfig, ContactMessage,
    ChatThread, ChatMessage
)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description']


class ProductImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'is_primary', 'order']

    def get_image(self, obj):
        request = self.context.get('request')
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None


class UpgradeOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UpgradeOption
        fields = ['id', 'upgrade_type', 'label', 'additional_price', 'is_default', 'order']


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = [
            'id', 'customer_name', 'customer_email', 'rating', 'title',
            'comment', 'is_verified_purchase', 'created_at',
        ]
        read_only_fields = ['is_verified_purchase', 'created_at']


class ReviewCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['customer_name', 'customer_email', 'rating', 'title', 'comment']

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError('Rating must be between 1 and 5.')
        return value

    def create(self, validated_data):
        product = self.context['product']
        email = validated_data['customer_email']
        # Check if this email has purchased this product
        is_verified = OrderItem.objects.filter(
            order__customer__email=email,
            product=product,
        ).exists()
        return Review.objects.create(
            product=product,
            is_verified_purchase=is_verified,
            **validated_data,
        )


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for product listing page."""
    primary_image = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'brand', 'price', 'discount_price',
            'effective_price', 'primary_image', 'category_name',
            'stock', 'is_featured', 'specs', 'condition_grade',
            'warranty_months', 'average_rating', 'review_count',
        ]

    def get_primary_image(self, obj):
        request = self.context.get('request')
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img and img.image and request:
            return request.build_absolute_uri(img.image.url)
        return None


class ProductDetailSerializer(serializers.ModelSerializer):
    """Full serializer for product detail page."""
    images = ProductImageSerializer(many=True, read_only=True)
    category = CategorySerializer(read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    upgrade_options = UpgradeOptionSerializer(many=True, read_only=True)
    reviews = serializers.SerializerMethodField()
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'brand', 'price', 'discount_price',
            'effective_price', 'description', 'specs', 'stock',
            'is_featured', 'images', 'category', 'created_at',
            'condition_grade', 'warranty_months', 'warranty_details',
            'upgrade_options', 'reviews', 'average_rating', 'review_count',
        ]

    def get_reviews(self, obj):
        reviews = obj.reviews.filter(is_approved=True)[:10]
        return ReviewSerializer(reviews, many=True).data


class ProductCompareSerializer(serializers.ModelSerializer):
    """Serializer for comparison view — key specs only."""
    primary_image = serializers.SerializerMethodField()
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    average_rating = serializers.FloatField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'brand', 'price', 'discount_price',
            'effective_price', 'primary_image', 'specs',
            'condition_grade', 'warranty_months', 'average_rating',
        ]

    def get_primary_image(self, obj):
        request = self.context.get('request')
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img and img.image and request:
            return request.build_absolute_uri(img.image.url)
        return None


# ── Coupon ────────────────────────────────────────────────────────────────────

class CouponApplySerializer(serializers.Serializer):
    code = serializers.CharField(max_length=30)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2)

    def validate(self, data):
        try:
            coupon = Coupon.objects.get(code__iexact=data['code'])
        except Coupon.DoesNotExist:
            raise serializers.ValidationError({'code': 'Invalid coupon code.'})
        if not coupon.is_valid:
            raise serializers.ValidationError({'code': 'This coupon has expired or is no longer valid.'})
        if data['subtotal'] < coupon.min_order_amount:
            raise serializers.ValidationError({
                'code': f'Minimum order amount is ₹{coupon.min_order_amount} for this coupon.'
            })
        data['coupon'] = coupon
        return data


# ── Wishlist ──────────────────────────────────────────────────────────────────

class WishlistSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)

    class Meta:
        model = Wishlist
        fields = ['id', 'email', 'product', 'created_at']


class WishlistAddSerializer(serializers.Serializer):
    email = serializers.EmailField()
    product_id = serializers.IntegerField()


# ── Order / Checkout ─────────────────────────────────────────────────────────

class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ['id', 'name', 'email', 'phone', 'address', 'city', 'state', 'pincode']


class OrderItemInputSerializer(serializers.Serializer):
    """Used inside order creation payload."""
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)
    upgrades = serializers.DictField(required=False, default=dict)


class OrderCreateSerializer(serializers.Serializer):
    """Handles full checkout payload: customer + cart items + payment + coupon."""
    # Customer fields
    name = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=15)
    address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    pincode = serializers.CharField(max_length=10)
    notes = serializers.CharField(allow_blank=True, required=False, default='')

    # Payment
    payment_method = serializers.ChoiceField(
        choices=['cod', 'upi', 'card', 'razorpay'], default='cod'
    )

    # Coupon
    coupon_code = serializers.CharField(max_length=30, allow_blank=True, required=False, default='')

    # Cart
    items = OrderItemInputSerializer(many=True)

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError('Cart cannot be empty.')
        return items

    def validate_pincode(self, value):
        if not value.isdigit() or len(value) != 6:
            raise serializers.ValidationError('Enter a valid 6-digit pincode.')
        return value

    def validate_phone(self, value):
        digits = value.replace('+', '').replace('-', '').replace(' ', '')
        if not digits.isdigit() or len(digits) < 10:
            raise serializers.ValidationError('Enter a valid phone number.')
        return value

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        notes = validated_data.pop('notes', '')
        payment_method = validated_data.pop('payment_method', 'cod')
        coupon_code = validated_data.pop('coupon_code', '')

        # Create or get customer
        customer, _ = Customer.objects.get_or_create(
            email=validated_data['email'],
            defaults={
                'name': validated_data['name'],
                'phone': validated_data['phone'],
                'address': validated_data['address'],
                'city': validated_data['city'],
                'state': validated_data['state'],
                'pincode': validated_data['pincode'],
            }
        )
        # Always update customer info with latest submission
        Customer.objects.filter(pk=customer.pk).update(
            name=validated_data['name'],
            phone=validated_data['phone'],
            address=validated_data['address'],
            city=validated_data['city'],
            state=validated_data['state'],
            pincode=validated_data['pincode'],
        )

        subtotal = 0
        order_items = []
        for item_data in items_data:
            try:
                product = Product.objects.get(pk=item_data['product_id'])
            except Product.DoesNotExist:
                raise serializers.ValidationError(f"Product {item_data['product_id']} not found.")
            price = product.effective_price

            # Add upgrade costs
            upgrades = item_data.get('upgrades', {})
            upgrade_cost = 0
            for upgrade_id in upgrades.values():
                if upgrade_id:
                    try:
                        ug = UpgradeOption.objects.get(pk=upgrade_id, product=product)
                        upgrade_cost += ug.additional_price
                    except UpgradeOption.DoesNotExist:
                        pass

            item_price = price + upgrade_cost
            item_subtotal = item_price * item_data['quantity']
            subtotal += item_subtotal
            order_items.append(OrderItem(
                product=product,
                product_name=product.name,
                quantity=item_data['quantity'],
                price_at_purchase=item_price,
                upgrades=upgrades,
            ))

        # Coupon discount
        discount_amount = 0
        if coupon_code:
            try:
                coupon = Coupon.objects.get(code__iexact=coupon_code)
                if coupon.is_valid and subtotal >= coupon.min_order_amount:
                    if coupon.discount_type == 'percentage':
                        discount_amount = subtotal * coupon.discount_value / 100
                        if coupon.max_discount:
                            discount_amount = min(discount_amount, coupon.max_discount)
                    else:
                        discount_amount = min(coupon.discount_value, subtotal)
                    coupon.times_used += 1
                    coupon.save()
            except Coupon.DoesNotExist:
                pass

        # GST (18%)
        taxable = subtotal - discount_amount
        gst_amount = round(taxable * 18 / 100, 2)

        # Shipping
        config = StoreConfig.objects.first()
        shipping_fee = config.shipping_fee if config else 999
        threshold = config.free_shipping_threshold if config else 50000
        shipping = 0 if subtotal >= threshold else shipping_fee

        total = taxable + gst_amount + shipping

        order = Order.objects.create(
            customer=customer,
            payment_method=payment_method,
            subtotal=subtotal,
            gst_amount=gst_amount,
            shipping_amount=shipping,
            discount_amount=discount_amount,
            coupon_code=coupon_code,
            total_amount=total,
            notes=notes,
            status_history=[{'status': 'pending', 'timestamp': timezone.now().isoformat()}]
        )

        import razorpay
        import os
        if payment_method == 'razorpay':
            try:
                client = razorpay.Client(auth=(os.environ.get('RAZORPAY_KEY_ID'), os.environ.get('RAZORPAY_KEY_SECRET')))
                razorpay_order = client.order.create(dict(
                    amount=int(total * 100),
                    currency='INR',
                    receipt=order.order_number,
                    payment_capture=1
                ))
                order.razorpay_order_id = razorpay_order['id']
                order.save()
            except Exception as e:
                print('Razorpay Error:', e)

        for oi in order_items:
            oi.order = order
        OrderItem.objects.bulk_create(order_items)

        # Increment sales count
        for item_data in items_data:
            Product.objects.filter(pk=item_data['product_id']).update(
                sales_count=models.F('sales_count') + item_data['quantity']
            )

        return order


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.SerializerMethodField()
    product_slug = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = ['id', 'product_name', 'product_slug', 'quantity', 'price_at_purchase', 'upgrades', 'subtotal']

    def get_subtotal(self, obj):
        return str(obj.get_subtotal())

    def get_product_slug(self, obj):
        return obj.product.slug if obj.product else None


class OrderSerializer(serializers.ModelSerializer):
    customer = CustomerSerializer(read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer', 'status', 'payment_method',
            'subtotal', 'gst_amount', 'shipping_amount', 'discount_amount',
            'coupon_code', 'total_amount', 'notes', 'items', 'created_at', 'updated_at', 'status_history',
            'razorpay_order_id'
        ]


# ── Admin Serializers ─────────────────────────────────────────────────────────

class AdminProductSerializer(serializers.ModelSerializer):
    """For admin product list/edit."""
    primary_image = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)
    upgrade_options = UpgradeOptionSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'brand', 'category', 'category_name',
            'price', 'discount_price', 'stock', 'is_featured', 'is_active',
            'condition_grade', 'warranty_months', 'sales_count',
            'specs', 'description', 'primary_image', 'created_at',
            'upgrade_options'
        ]

    def get_primary_image(self, obj):
        request = self.context.get('request')
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img and img.image and request:
            return request.build_absolute_uri(img.image.url)
        return None


class AdminOrderSerializer(serializers.ModelSerializer):
    customer = CustomerSerializer(read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)
    items_count = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer', 'status', 'payment_method',
            'subtotal', 'gst_amount', 'shipping_amount', 'discount_amount',
            'coupon_code', 'total_amount', 'items', 'items_count', 'created_at', 'updated_at', 'status_history'
        ]

    def get_items_count(self, obj):
        return obj.items.count()


class CouponSerializer(serializers.ModelSerializer):
    is_valid = serializers.BooleanField(read_only=True)

    class Meta:
        model = Coupon
        fields = [
            'id', 'code', 'description', 'discount_type', 'discount_value',
            'min_order_amount', 'max_discount', 'usage_limit', 'times_used',
            'is_active', 'valid_until', 'is_valid', 'created_at',
        ]

class StoreConfigSerializer(serializers.ModelSerializer):
    logo = serializers.SerializerMethodField()
    logo_upload = serializers.ImageField(write_only=True, required=False)

    class Meta:
        model = StoreConfig
        fields = [
            'name', 'logo', 'logo_upload', 'address', 'phone', 'email', 
            'facebook', 'twitter', 'instagram', 'linkedin',
            'shipping_fee', 'free_shipping_threshold'
        ]
        
    def get_logo(self, obj):
        request = self.context.get('request')
        if obj.logo and request:
            return request.build_absolute_uri(obj.logo.url)
        return None

    def update(self, instance, validated_data):
        logo_file = validated_data.pop('logo_upload', None)
        if logo_file:
            instance.logo = logo_file
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance

class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'subject', 'message', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.username', read_only=True)
    is_admin = serializers.BooleanField(source='sender.is_admin_user', read_only=True)

    class Meta:
        model = ChatMessage
        fields = ['id', 'thread', 'sender', 'sender_name', 'is_admin', 'text', 'is_read', 'created_at']
        read_only_fields = ['id', 'sender', 'thread', 'is_read', 'created_at']


class ChatThreadSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.username', read_only=True)
    customer_email = serializers.EmailField(source='customer.email', read_only=True)
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = ChatThread
        fields = ['id', 'customer', 'customer_name', 'customer_email', 'updated_at', 'last_message', 'unread_count']
        read_only_fields = ['id', 'customer', 'updated_at']

    def get_last_message(self, obj):
        msg = obj.messages.order_by('-created_at').first()
        if msg:
            return ChatMessageSerializer(msg).data
        return None

    def get_unread_count(self, obj):
        # Admin unread count (messages sent by customer that are unread)
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.is_admin_user:
            return obj.messages.filter(sender=obj.customer, is_read=False).count()
        # Customer unread count (messages sent by admin that are unread)
        if request and request.user.is_authenticated:
            return obj.messages.exclude(sender=obj.customer).filter(is_read=False).count()
        return 0
