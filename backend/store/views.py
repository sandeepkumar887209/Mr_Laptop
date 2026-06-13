from rest_framework import generics, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q, Avg, Count, F
from django.utils import timezone
from .permissions import IsAdminJWT
import json

from .models import (
    Category, Product, ProductImage, UpgradeOption,
    Review, Coupon, Wishlist, Order, Customer, StoreConfig, ContactMessage,
    ChatThread, ChatMessage
)
from .serializers import (
    CategorySerializer,
    ProductListSerializer,
    ProductDetailSerializer,
    ProductCompareSerializer,
    ReviewCreateSerializer,
    CouponApplySerializer,
    CouponSerializer,
    WishlistSerializer,
    WishlistAddSerializer,
    OrderCreateSerializer,
    OrderSerializer,
    AdminProductSerializer,
    AdminOrderSerializer,
    StoreConfigSerializer,
    ContactMessageSerializer,
    ChatThreadSerializer,
    ChatMessageSerializer,

)


# ── Pagination ────────────────────────────────────────────────────────────────

class StandardPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 48


# ── Categories ────────────────────────────────────────────────────────────────

class CategoryListView(generics.ListAPIView):
    """GET /api/categories/ — list all categories."""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


# ── Products ──────────────────────────────────────────────────────────────────

class ProductListView(generics.ListAPIView):
    """GET /api/products/ — list products with optional filters."""
    serializer_class = ProductListSerializer
    pagination_class = StandardPagination

    def get_queryset(self):
        qs = Product.objects.filter(is_active=True).prefetch_related('images', 'reviews')
        params = self.request.query_params

        # Category filter
        category = params.get('category')
        if category:
            qs = qs.filter(Q(category__slug=category) | Q(category__name__icontains=category))

        # Brand filter (comma-separated)
        brand = params.get('brand')
        if brand:
            brands = [b.strip() for b in brand.split(',')]
            qs = qs.filter(brand__in=brands)

        # Price range
        min_price = params.get('min_price')
        max_price = params.get('max_price')
        if min_price:
            qs = qs.filter(price__gte=min_price)
        if max_price:
            qs = qs.filter(price__lte=max_price)

        # RAM filter (matches spec JSON key)
        ram = params.get('ram')
        if ram:
            rams = [r.strip() for r in ram.split(',')]
            q = Q()
            for r in rams:
                q |= Q(specs__RAM__icontains=r)
            qs = qs.filter(q)

        # Storage filter
        storage = params.get('storage')
        if storage:
            storages = [s.strip() for s in storage.split(',')]
            q = Q()
            for s in storages:
                q |= Q(specs__Storage__icontains=s)
            qs = qs.filter(q)

        # Processor filter
        processor = params.get('processor')
        if processor:
            processors = [p.strip() for p in processor.split(',')]
            q = Q()
            for p in processors:
                q |= Q(specs__Processor__icontains=p)
            qs = qs.filter(q)

        # Screen size filter
        screen_size = params.get('screen_size')
        if screen_size:
            sizes = [s.strip() for s in screen_size.split(',')]
            q = Q()
            for s in sizes:
                q |= Q(specs__Display__icontains=s)
            qs = qs.filter(q)

        # Condition grade filter
        condition = params.get('condition')
        if condition:
            conditions = [c.strip() for c in condition.split(',')]
            qs = qs.filter(condition_grade__in=conditions)

        # Text search
        search = params.get('search')
        if search:
            qs = qs.filter(
                Q(name__icontains=search) |
                Q(brand__icontains=search) |
                Q(description__icontains=search) |
                Q(specs__Processor__icontains=search)
            )

        # Sorting
        sort = params.get('sort', '-created_at')
        valid_sorts = {
            'price': 'price',
            '-price': '-price',
            'name': 'name',
            '-name': '-name',
            '-created_at': '-created_at',
            'created_at': 'created_at',
            '-sales_count': '-sales_count',   # best selling
        }
        if sort in valid_sorts:
            qs = qs.order_by(valid_sorts[sort])

        return qs

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx


class FeaturedProductListView(generics.ListAPIView):
    """GET /api/products/featured/ — featured products for home page."""
    serializer_class = ProductListSerializer

    def get_queryset(self):
        return Product.objects.filter(is_active=True, is_featured=True).prefetch_related('images', 'reviews')[:8]

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx


class LatestProductListView(generics.ListAPIView):
    """GET /api/products/latest/ — newest arrivals."""
    serializer_class = ProductListSerializer

    def get_queryset(self):
        return Product.objects.filter(is_active=True).prefetch_related('images', 'reviews').order_by('-created_at')[:8]

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx


class BestDealsListView(generics.ListAPIView):
    """GET /api/products/deals/ — products with biggest discounts."""
    serializer_class = ProductListSerializer

    def get_queryset(self):
        return (
            Product.objects
            .filter(is_active=True, discount_price__isnull=False)
            .prefetch_related('images', 'reviews')
            .annotate(discount_pct=(F('price') - F('discount_price')) * 100 / F('price'))
            .order_by('-discount_pct')[:8]
        )

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx


class ProductDetailView(generics.RetrieveAPIView):
    """GET /api/products/<slug>/ — full product detail."""
    serializer_class = ProductDetailSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Product.objects.filter(is_active=True).prefetch_related(
            'images', 'category', 'upgrade_options', 'reviews'
        )

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx


class SimilarProductsView(generics.ListAPIView):
    """GET /api/products/<slug>/similar/ — similar products."""
    serializer_class = ProductListSerializer

    def get_queryset(self):
        slug = self.kwargs['slug']
        try:
            product = Product.objects.get(slug=slug, is_active=True)
        except Product.DoesNotExist:
            return Product.objects.none()

        return (
            Product.objects
            .filter(is_active=True)
            .filter(Q(category=product.category) | Q(brand=product.brand))
            .exclude(pk=product.pk)
            .prefetch_related('images', 'reviews')[:6]
        )

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx


# ── Search Suggestions ────────────────────────────────────────────────────────

class SearchSuggestionsView(APIView):
    """GET /api/search/suggestions/?q=... — instant search suggestions."""

    def get(self, request):
        q = request.query_params.get('q', '').strip()
        if len(q) < 2:
            return Response([])

        products = (
            Product.objects
            .filter(is_active=True)
            .filter(
                Q(name__icontains=q) |
                Q(brand__icontains=q) |
                Q(specs__Processor__icontains=q)
            )
            .values('id', 'name', 'slug', 'brand', 'price', 'discount_price')[:8]
        )
        return Response(list(products))


# ── Compare ───────────────────────────────────────────────────────────────────

class CompareProductsView(APIView):
    """GET /api/products/compare/?ids=1,2,3 — compare up to 4 products."""

    def get(self, request):
        ids_str = request.query_params.get('ids', '')
        if not ids_str:
            return Response({'error': 'Provide product IDs.'}, status=400)

        try:
            ids = [int(i.strip()) for i in ids_str.split(',')][:4]
        except ValueError:
            return Response({'error': 'Invalid product IDs.'}, status=400)

        products = Product.objects.filter(pk__in=ids, is_active=True).prefetch_related('images', 'reviews')
        serializer = ProductCompareSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)


# ── Reviews ───────────────────────────────────────────────────────────────────

class ProductReviewsView(APIView):
    """GET/POST /api/products/<slug>/reviews/"""

    def get(self, request, slug):
        try:
            product = Product.objects.get(slug=slug, is_active=True)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found.'}, status=404)

        reviews = product.reviews.filter(is_approved=True)
        from .serializers import ReviewSerializer
        data = ReviewSerializer(reviews, many=True).data

        stats = {
            'average': product.average_rating,
            'count': product.review_count,
            'distribution': {},
        }
        for star in range(1, 6):
            stats['distribution'][star] = reviews.filter(rating=star).count()

        return Response({'reviews': data, 'stats': stats})

    def post(self, request, slug):
        try:
            product = Product.objects.get(slug=slug, is_active=True)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found.'}, status=404)

        serializer = ReviewCreateSerializer(
            data=request.data,
            context={'product': product},
        )
        if serializer.is_valid():
            review = serializer.save()
            from .serializers import ReviewSerializer
            return Response(
                {'success': True, 'review': ReviewSerializer(review).data},
                status=201,
            )
        return Response({'success': False, 'errors': serializer.errors}, status=400)


# ── Coupon ────────────────────────────────────────────────────────────────────

class CouponApplyView(APIView):
    """POST /api/coupons/apply/ — validate and calculate discount."""

    def post(self, request):
        serializer = CouponApplySerializer(data=request.data)
        if serializer.is_valid():
            coupon = serializer.validated_data['coupon']
            subtotal = serializer.validated_data['subtotal']
            if coupon.discount_type == 'percentage':
                discount = subtotal * coupon.discount_value / 100
                if coupon.max_discount:
                    discount = min(discount, coupon.max_discount)
            else:
                discount = min(coupon.discount_value, subtotal)
            return Response({
                'success': True,
                'code': coupon.code,
                'discount_type': coupon.discount_type,
                'discount_value': str(coupon.discount_value),
                'discount_amount': str(round(discount, 2)),
                'description': coupon.description,
            })
        return Response({'success': False, 'errors': serializer.errors}, status=400)


# ── Wishlist ──────────────────────────────────────────────────────────────────

class WishlistView(APIView):
    """GET /api/wishlist/?email=... — get user's wishlist."""

    def get(self, request):
        email = request.query_params.get('email', '')
        if not email:
            return Response([])
        items = Wishlist.objects.filter(email=email).select_related('product').prefetch_related('product__images')
        serializer = WishlistSerializer(items, many=True, context={'request': request})
        return Response(serializer.data)


class WishlistToggleView(APIView):
    """POST /api/wishlist/toggle/ — add or remove from wishlist."""

    def post(self, request):
        serializer = WishlistAddSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'success': False, 'errors': serializer.errors}, status=400)

        email = serializer.validated_data['email']
        product_id = serializer.validated_data['product_id']

        try:
            product = Product.objects.get(pk=product_id)
        except Product.DoesNotExist:
            return Response({'success': False, 'error': 'Product not found.'}, status=404)

        wishlist_item, created = Wishlist.objects.get_or_create(email=email, product=product)
        if not created:
            wishlist_item.delete()
            return Response({'success': True, 'action': 'removed'})
        return Response({'success': True, 'action': 'added'}, status=201)


# ── Orders ────────────────────────────────────────────────────────────────────

class OrderCreateView(APIView):
    """POST /api/orders/ — create a new order."""

    def post(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data)
        if serializer.is_valid():
            order = serializer.save()
            response_serializer = OrderSerializer(order)
            return Response(
                {
                    'success': True,
                    'message': 'Order placed successfully! We will contact you shortly.',
                    'order': response_serializer.data,
                },
                status=status.HTTP_201_CREATED
            )
        return Response(
            {'success': False, 'errors': serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )


class RazorpayVerifyView(APIView):
    """POST /api/orders/razorpay/verify/ — verify razorpay payment signature."""

    def post(self, request, *args, **kwargs):
        razorpay_order_id = request.data.get('razorpay_order_id')
        razorpay_payment_id = request.data.get('razorpay_payment_id')
        razorpay_signature = request.data.get('razorpay_signature')

        if not all([razorpay_order_id, razorpay_payment_id, razorpay_signature]):
            return Response({'error': 'Missing razorpay parameters'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            order = Order.objects.get(razorpay_order_id=razorpay_order_id)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        import razorpay
        import os
        try:
            client = razorpay.Client(auth=(os.environ.get('RAZORPAY_KEY_ID'), os.environ.get('RAZORPAY_KEY_SECRET')))
            client.utility.verify_payment_signature({
                'razorpay_order_id': razorpay_order_id,
                'razorpay_payment_id': razorpay_payment_id,
                'razorpay_signature': razorpay_signature
            })
            
            # Signature verified
            order.status = 'confirmed'
            order.razorpay_payment_id = razorpay_payment_id
            order.razorpay_signature = razorpay_signature
            
            history = list(order.status_history)
            history.append({'status': 'confirmed', 'timestamp': timezone.now().isoformat()})
            order.status_history = history
            
            order.save()
            return Response({'success': True, 'message': 'Payment successful'})
            
        except razorpay.errors.SignatureVerificationError:
            return Response({'error': 'Signature verification failed'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class OrderLookupView(APIView):
    """GET /api/orders/lookup/?email=... — order history by email."""

    def get(self, request):
        email = request.query_params.get('email', '')
        if not email:
            return Response([])
        orders = Order.objects.filter(customer__email=email).prefetch_related('items', 'customer')
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)


class OrderCancelView(APIView):
    """PATCH /api/orders/<pk>/cancel/ — customer cancels own order."""

    def patch(self, request, pk):
        try:
            order = Order.objects.get(pk=pk)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found.'}, status=404)
        
        # In a real app we might verify email/auth, but since lookup is by email only right now,
        # we will just check if the order can be cancelled.
        if order.status not in ['pending', 'confirmed']:
            return Response(
                {'error': f'Cannot cancel order in {order.status} status.'}, 
                status=400
            )

        order.status = 'cancelled'
        history = list(order.status_history)
        history.append({'status': 'cancelled', 'timestamp': timezone.now().isoformat()})
        order.status_history = history
        order.save()
        return Response({'success': True, 'status': order.status, 'updated_at': order.updated_at})


# ── (Admin auth is now handled by JWT via /api/auth/login/) ─────────────────



# ── Admin Product Management ─────────────────────────────────────────────────

class AdminProductListView(APIView):
    """GET /api/admin/products/ — list all products (admin)."""
    permission_classes = [IsAdminJWT]

    def get(self, request):
        products = Product.objects.all().prefetch_related('images').order_by('-created_at')
        serializer = AdminProductSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)


class AdminProductCreateView(APIView):
    """POST /api/admin/products/ — create a product (admin only)."""
    permission_classes = [IsAdminJWT]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        data = request.data

        # Parse specs JSON string
        specs = {}
        specs_raw = data.get('specs', '{}')
        if isinstance(specs_raw, str):
            try:
                specs = json.loads(specs_raw)
            except json.JSONDecodeError:
                specs = {}
        else:
            specs = specs_raw

        # Get or validate category
        category = None
        category_id = data.get('category')
        if category_id:
            try:
                category = Category.objects.get(pk=category_id)
            except Category.DoesNotExist:
                return Response(
                    {'success': False, 'error': 'Category not found.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        dp = data.get('discount_price')
        if dp == 'null' or dp == '':
            discount_price = None
        else:
            discount_price = dp or None

        # Create product
        try:
            product = Product.objects.create(
                name=data.get('name', ''),
                brand=data.get('brand', 'Other'),
                category=category,
                price=data.get('price', 0),
                discount_price=discount_price,
                description=data.get('description', ''),
                specs=specs,
                stock=int(data.get('stock', 0)),
                is_featured=str(data.get('is_featured', 'false')).lower() in ('true', '1', 'yes'),
                is_active=True,
                condition_grade=data.get('condition_grade', 'new'),
                warranty_months=int(data.get('warranty_months', 12)),
                warranty_details=data.get('warranty_details', ''),
            )
        except Exception as e:
            return Response(
                {'success': False, 'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Handle image uploads
        images = request.FILES.getlist('images')
        for i, img_file in enumerate(images):
            ProductImage.objects.create(
                product=product,
                image=img_file,
                alt_text=product.name,
                is_primary=(i == 0),
                order=i,
            )

        # Handle upgrade options
        upgrade_options_raw = data.get('upgrade_options', '[]')
        if isinstance(upgrade_options_raw, str):
            try:
                upgrade_options_list = json.loads(upgrade_options_raw)
            except json.JSONDecodeError:
                upgrade_options_list = []
        else:
            upgrade_options_list = upgrade_options_raw

        for idx, opt in enumerate(upgrade_options_list):
            if isinstance(opt, dict) and opt.get('label'):
                UpgradeOption.objects.create(
                    product=product,
                    upgrade_type=opt.get('upgrade_type', 'ram'),
                    label=opt.get('label'),
                    additional_price=opt.get('additional_price') or 0,
                    is_default=opt.get('is_default', False),
                    order=idx
                )

        serializer = AdminProductSerializer(product, context={'request': request})
        return Response(
            {'success': True, 'message': 'Product created successfully!', 'product': serializer.data},
            status=status.HTTP_201_CREATED
        )


class AdminProductDetailView(APIView):
    """GET/PUT/DELETE /api/admin/products/<pk>/"""
    permission_classes = [IsAdminJWT]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request, pk):
        try:
            product = Product.objects.prefetch_related('images', 'upgrade_options').get(pk=pk)
        except Product.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)
        from .serializers import ProductDetailSerializer
        serializer = ProductDetailSerializer(product, context={'request': request})
        return Response(serializer.data)

    def put(self, request, pk):
        try:
            product = Product.objects.get(pk=pk)
        except Product.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)

        data = request.data
        try:
            product.name = data.get('name') or product.name
            product.brand = data.get('brand') or product.brand
            product.price = data.get('price') or product.price
            
            dp = data.get('discount_price')
            if dp == 'null' or dp == '':
                product.discount_price = None
            else:
                product.discount_price = dp or None
                
            product.description = data.get('description') or product.description
            product.stock = int(data.get('stock') or product.stock)
            
            # Booleans
            is_featured = data.get('is_featured')
            if is_featured is not None:
                product.is_featured = str(is_featured).lower() in ('true', '1', 'yes')
                
            is_active = data.get('is_active')
            if is_active is not None:
                product.is_active = str(is_active).lower() in ('true', '1', 'yes')
                
            product.condition_grade = data.get('condition_grade') or product.condition_grade
            product.warranty_months = int(data.get('warranty_months') or product.warranty_months)
            product.warranty_details = data.get('warranty_details', product.warranty_details)

            specs_raw = data.get('specs')
            if specs_raw:
                if isinstance(specs_raw, str):
                    try:
                        product.specs = json.loads(specs_raw)
                    except json.JSONDecodeError:
                        pass
                else:
                    product.specs = specs_raw

            category_id = data.get('category')
            if category_id and str(category_id) != 'null':
                try:
                    product.category = Category.objects.get(pk=category_id)
                except Category.DoesNotExist:
                    pass

            product.save()

            # Handle new image uploads
            images = request.FILES.getlist('images')
            for i, img_file in enumerate(images):
                ProductImage.objects.create(
                    product=product,
                    image=img_file,
                    alt_text=product.name,
                    is_primary=False,
                    order=product.images.count() + i,
                )

            # Handle upgrade options
            if 'upgrade_options' in data:
                product.upgrade_options.all().delete()
                upgrade_options_raw = data.get('upgrade_options', '[]')
                if isinstance(upgrade_options_raw, str):
                    try:
                        upgrade_options_list = json.loads(upgrade_options_raw)
                    except json.JSONDecodeError:
                        upgrade_options_list = []
                else:
                    upgrade_options_list = upgrade_options_raw

                for idx, opt in enumerate(upgrade_options_list):
                    if isinstance(opt, dict) and opt.get('label'):
                        UpgradeOption.objects.create(
                            product=product,
                            upgrade_type=opt.get('upgrade_type', 'ram'),
                            label=opt.get('label'),
                            additional_price=opt.get('additional_price') or 0,
                            is_default=opt.get('is_default', False),
                            order=idx
                        )

            serializer = AdminProductSerializer(product, context={'request': request})
            return Response({'success': True, 'product': serializer.data})
            
        except Exception as e:
            import traceback
            return Response({'error': str(e), 'detail': traceback.format_exc()}, status=400)

    def delete(self, request, pk):
        try:
            product = Product.objects.get(pk=pk)
            product.delete()
            return Response({'success': True, 'message': 'Product deleted.'})
        except Product.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)


# ── Admin Order Management ────────────────────────────────────────────────────

class AdminOrderListView(APIView):
    """GET /api/admin/orders/ — list all orders."""
    permission_classes = [IsAdminJWT]

    def get(self, request):
        orders = Order.objects.all().prefetch_related('items', 'customer').order_by('-created_at')
        status_filter = request.query_params.get('status')
        if status_filter:
            orders = orders.filter(status=status_filter)
        serializer = AdminOrderSerializer(orders, many=True)
        return Response(serializer.data)


class AdminOrderUpdateView(APIView):
    """PATCH /api/admin/orders/<pk>/ — update order status."""
    permission_classes = [IsAdminJWT]

    def patch(self, request, pk):
        try:
            order = Order.objects.get(pk=pk)
        except Order.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)

        new_status = request.data.get('status')
        if new_status and new_status in dict(Order.STATUS_CHOICES):
            order.status = new_status
            history = list(order.status_history)
            history.append({'status': new_status, 'timestamp': timezone.now().isoformat()})
            order.status_history = history
            order.save()
            return Response({'success': True, 'status': order.status})
        return Response({'error': 'Invalid status'}, status=400)


# ── Admin Coupon Management ───────────────────────────────────────────────────

class AdminCouponListView(APIView):
    """GET/POST /api/admin/coupons/"""
    permission_classes = [IsAdminJWT]

    def get(self, request):
        coupons = Coupon.objects.all().order_by('-created_at')
        serializer = CouponSerializer(coupons, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = CouponSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'success': True, 'coupon': serializer.data}, status=201)
        return Response({'success': False, 'errors': serializer.errors}, status=400)


class AdminCouponDetailView(APIView):
    """PUT/DELETE /api/admin/coupons/<pk>/"""
    permission_classes = [IsAdminJWT]

    def put(self, request, pk):
        try:
            coupon = Coupon.objects.get(pk=pk)
        except Coupon.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)
        serializer = CouponSerializer(coupon, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({'success': True, 'coupon': serializer.data})
        return Response({'errors': serializer.errors}, status=400)

    def delete(self, request, pk):
        try:
            Coupon.objects.get(pk=pk).delete()
            return Response({'success': True})
        except Coupon.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)


# ── Admin Dashboard Stats ────────────────────────────────────────────────────

class AdminDashboardView(APIView):
    """GET /api/admin/dashboard/ — dashboard statistics."""
    permission_classes = [IsAdminJWT]

    def get(self, request):
        from django.db.models import Sum
        total_products = Product.objects.count()
        active_products = Product.objects.filter(is_active=True).count()
        total_orders = Order.objects.count()
        total_revenue = Order.objects.filter(
            status__in=['confirmed', 'processing', 'shipped', 'delivered']
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        pending_orders = Order.objects.filter(status='pending').count()
        low_stock = Product.objects.filter(stock__lte=5, is_active=True).count()
        total_customers = Customer.objects.count()

        recent_orders = Order.objects.all().prefetch_related('customer')[:5]
        recent_orders_data = AdminOrderSerializer(recent_orders, many=True).data

        return Response({
            'total_products': total_products,
            'active_products': active_products,
            'total_orders': total_orders,
            'total_revenue': str(total_revenue),
            'pending_orders': pending_orders,
            'low_stock': low_stock,
            'total_customers': total_customers,
            'recent_orders': recent_orders_data,
        })

class StoreConfigView(APIView):
    """GET /api/config/ — get store configuration."""
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request):
        config = StoreConfig.objects.first()
        if not config:
            config = StoreConfig.objects.create(name='Mr. Laptop')
        serializer = StoreConfigSerializer(config, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        if not request.user.is_authenticated or not request.user.is_admin_user:
            return Response({'error': 'Forbidden'}, status=403)
            
        config = StoreConfig.objects.first()
        if not config:
            config = StoreConfig.objects.create(name='Mr. Laptop')
            
        serializer = StoreConfigSerializer(config, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response({'success': True, 'config': serializer.data})
        return Response(serializer.errors, status=400)


class ContactMessageView(APIView):
    """POST /api/contact/ — submit a contact form."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'success': True})
        return Response(serializer.errors, status=400)


class AdminContactMessageListView(APIView):
    """GET /api/admin/contact-messages/"""
    permission_classes = [IsAdminJWT]

    def get(self, request):
        messages = ContactMessage.objects.all()
        serializer = ContactMessageSerializer(messages, many=True)
        return Response(serializer.data)

    def patch(self, request, pk):
        try:
            msg = ContactMessage.objects.get(pk=pk)
            msg.is_read = request.data.get('is_read', msg.is_read)
            msg.save()
            return Response({'success': True})
        except ContactMessage.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)


class MyOrdersView(APIView):
    """GET /api/orders/my/ — orders for the logged-in user (matched by email)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        email = request.user.email
        orders = Order.objects.filter(customer__email=email).order_by('-created_at')
        serializer = OrderSerializer(orders, many=True, context={'request': request})
        return Response(serializer.data)


class AuthWishlistView(APIView):
    """GET/POST /api/wishlist/ — auth-based wishlist."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        email = request.user.email
        items = Wishlist.objects.filter(email=email).select_related('product')
        serializer = WishlistSerializer(items, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        """Toggle product in/out of wishlist."""
        product_id = request.data.get('product_id')
        email = request.user.email
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=404)

        existing = Wishlist.objects.filter(email=email, product=product).first()
        if existing:
            existing.delete()
            return Response({'added': False})
        else:
            Wishlist.objects.create(email=email, product=product)
            return Response({'added': True})


class AdminReviewListView(APIView):
    """GET /api/admin/reviews/ — list reviews for admin."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_admin_user:
            return Response({'error': 'Forbidden'}, status=403)
        status_filter = request.query_params.get('status', '')
        reviews = Review.objects.select_related('product').order_by('-created_at')
        if status_filter == 'pending':
            reviews = reviews.filter(is_approved=False)
        elif status_filter == 'approved':
            reviews = reviews.filter(is_approved=True)
        data = [{
            'id': r.id,
            'customer_name': r.customer_name,
            'customer_email': r.customer_email,
            'product_name': r.product.name if r.product else '',
            'rating': r.rating,
            'title': r.title,
            'comment': r.comment,
            'is_approved': r.is_approved,
            'is_verified_purchase': r.is_verified_purchase,
            'created_at': r.created_at,
        } for r in reviews]
        return Response(data)


class AdminReviewDetailView(APIView):
    """PATCH/DELETE /api/admin/reviews/<id>/"""
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not request.user.is_admin_user:
            return Response({'error': 'Forbidden'}, status=403)
        try:
            review = Review.objects.get(pk=pk)
        except Review.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)
        if 'is_approved' in request.data:
            review.is_approved = request.data['is_approved']
            review.save()
        return Response({'success': True})

    def delete(self, request, pk):
        if not request.user.is_admin_user:
            return Response({'error': 'Forbidden'}, status=403)
        try:
            Review.objects.get(pk=pk).delete()
            return Response({'success': True})
        except Review.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)


# ── Chat Messaging ──────────────────────────────────────────────────────────

class UserChatView(APIView):
    """GET/POST /api/chat/ — Customer access to their own chat thread."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.is_admin_user:
            return Response({'error': 'Admins should use admin endpoints.'}, status=403)
        
        thread, created = ChatThread.objects.get_or_create(customer=request.user)
        # Mark messages from admin as read
        thread.messages.exclude(sender=request.user).filter(is_read=False).update(is_read=True)
        
        messages = thread.messages.all()
        serializer = ChatMessageSerializer(messages, many=True)
        return Response({'thread_id': thread.id, 'messages': serializer.data})

    def post(self, request):
        if request.user.is_admin_user:
            return Response({'error': 'Admins should use admin endpoints.'}, status=403)
            
        thread, _ = ChatThread.objects.get_or_create(customer=request.user)
        text = request.data.get('text', '').strip()
        
        if not text:
            return Response({'error': 'Message text is required.'}, status=400)
            
        msg = ChatMessage.objects.create(thread=thread, sender=request.user, text=text)
        thread.save() # update timestamp
        
        serializer = ChatMessageSerializer(msg)
        return Response(serializer.data, status=201)


class AdminChatThreadListView(APIView):
    """GET /api/admin/chat/ — Admin view of all chat threads."""
    permission_classes = [IsAdminJWT]

    def get(self, request):
        threads = ChatThread.objects.all().select_related('customer')
        serializer = ChatThreadSerializer(threads, many=True, context={'request': request})
        return Response(serializer.data)


class AdminChatThreadDetailView(APIView):
    """GET/POST /api/admin/chat/<thread_id>/ — Admin view/reply to a specific thread."""
    permission_classes = [IsAdminJWT]

    def get(self, request, thread_id):
        try:
            thread = ChatThread.objects.get(pk=thread_id)
        except ChatThread.DoesNotExist:
            return Response({'error': 'Thread not found.'}, status=404)
            
        # Mark messages from customer as read
        thread.messages.filter(sender=thread.customer, is_read=False).update(is_read=True)
        
        messages = thread.messages.all()
        serializer = ChatMessageSerializer(messages, many=True)
        return Response(serializer.data)

    def post(self, request, thread_id):
        try:
            thread = ChatThread.objects.get(pk=thread_id)
        except ChatThread.DoesNotExist:
            return Response({'error': 'Thread not found.'}, status=404)
            
        text = request.data.get('text', '').strip()
        if not text:
            return Response({'error': 'Message text is required.'}, status=400)
            
        msg = ChatMessage.objects.create(thread=thread, sender=request.user, text=text)
        thread.save() # update timestamp
        
        serializer = ChatMessageSerializer(msg)
        return Response(serializer.data, status=201)

