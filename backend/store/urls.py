from django.urls import path
from .views import (
    CategoryListView,
    ProductListView,
    FeaturedProductListView,
    LatestProductListView,
    BestDealsListView,
    ProductDetailView,
    SimilarProductsView,
    SearchSuggestionsView,
    CompareProductsView,
    ProductReviewsView,
    CouponApplyView,
    AuthWishlistView,
    OrderCreateView,
    OrderLookupView,
    MyOrdersView,
    AdminDashboardView,
    AdminProductListView,
    AdminProductCreateView,
    AdminProductDetailView,
    AdminOrderListView,
    AdminOrderUpdateView,
    AdminCouponListView,
    AdminCouponDetailView,
    AdminReviewListView,
    AdminReviewDetailView,
    StoreConfigView,
    ContactMessageView,
    AdminContactMessageListView,
)

urlpatterns = [
    # ── Public — Config ──────────────────────────────────────────────────
    path('config/', StoreConfigView.as_view(), name='store-config'),

    # ── Public — Catalog ─────────────────────────────────────────────────
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('products/', ProductListView.as_view(), name='product-list'),
    path('products/featured/', FeaturedProductListView.as_view(), name='product-featured'),
    path('products/latest/', LatestProductListView.as_view(), name='product-latest'),
    path('products/best-deals/', BestDealsListView.as_view(), name='product-deals'),
    path('products/compare/', CompareProductsView.as_view(), name='product-compare'),
    path('products/search-suggestions/', SearchSuggestionsView.as_view(), name='search-suggestions'),
    path('products/<slug:slug>/', ProductDetailView.as_view(), name='product-detail'),
    path('products/<slug:slug>/similar/', SimilarProductsView.as_view(), name='product-similar'),
    path('products/<slug:slug>/reviews/', ProductReviewsView.as_view(), name='product-reviews'),

    # ── Public — Coupons ─────────────────────────────────────────────────
    path('coupons/apply/', CouponApplyView.as_view(), name='coupon-apply'),

    # ── Auth — Wishlist ──────────────────────────────────────────────────
    path('wishlist/', AuthWishlistView.as_view(), name='wishlist'),
    path('wishlist/toggle/', AuthWishlistView.as_view(), name='wishlist-toggle'),

    # ── Auth — Orders ────────────────────────────────────────────────────
    path('orders/', OrderCreateView.as_view(), name='order-create'),
    path('orders/my/', MyOrdersView.as_view(), name='my-orders'),
    path('orders/lookup/', OrderLookupView.as_view(), name='order-lookup'),

    # ── Public — Contact ─────────────────────────────────────────────────
    path('contact/', ContactMessageView.as_view(), name='contact-submit'),

    # ── Admin — Dashboard ────────────────────────────────────────────────
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),

    # ── Admin — Products ─────────────────────────────────────────────────
    path('admin/products/', AdminProductListView.as_view(), name='admin-product-list'),
    path('admin/products/create/', AdminProductCreateView.as_view(), name='admin-product-create'),
    path('admin/products/<int:pk>/', AdminProductDetailView.as_view(), name='admin-product-detail'),

    # ── Admin — Orders ───────────────────────────────────────────────────
    path('admin/orders/', AdminOrderListView.as_view(), name='admin-order-list'),
    path('admin/orders/<int:pk>/', AdminOrderUpdateView.as_view(), name='admin-order-update'),

    # ── Admin — Coupons ──────────────────────────────────────────────────
    path('admin/coupons/', AdminCouponListView.as_view(), name='admin-coupon-list'),
    path('admin/coupons/<int:pk>/', AdminCouponDetailView.as_view(), name='admin-coupon-detail'),

    # ── Admin — Reviews ──────────────────────────────────────────────────
    path('admin/reviews/', AdminReviewListView.as_view(), name='admin-review-list'),
    path('admin/reviews/<int:pk>/', AdminReviewDetailView.as_view(), name='admin-review-detail'),

    # ── Admin — Contact Messages ─────────────────────────────────────────
    path('admin/contact-messages/', AdminContactMessageListView.as_view(), name='admin-contact-list'),
    path('admin/contact-messages/<int:pk>/', AdminContactMessageListView.as_view(), name='admin-contact-detail'),
]
