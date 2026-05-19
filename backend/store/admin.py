from django.contrib import admin
from .models import (
    Category, Product, ProductImage, UpgradeOption,
    Review, Coupon, Wishlist, Customer, Order, OrderItem,
    StoreConfig
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'created_at']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name']


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 3
    fields = ['image', 'alt_text', 'is_primary', 'order']


class UpgradeOptionInline(admin.TabularInline):
    model = UpgradeOption
    extra = 2
    fields = ['upgrade_type', 'label', 'additional_price', 'is_default', 'order']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'brand', 'category', 'price', 'discount_price', 'stock', 'condition_grade', 'is_featured', 'is_active', 'sales_count', 'created_at']
    list_filter = ['brand', 'category', 'is_featured', 'is_active', 'condition_grade']
    search_fields = ['name', 'brand', 'description']
    prepopulated_fields = {'slug': ('name',)}
    list_editable = ['price', 'stock', 'is_featured', 'is_active']
    inlines = [ProductImageInline, UpgradeOptionInline]
    fieldsets = (
        ('Basic Info', {
            'fields': ('category', 'name', 'slug', 'brand', 'description')
        }),
        ('Pricing & Stock', {
            'fields': ('price', 'discount_price', 'stock', 'is_featured', 'is_active', 'condition_grade')
        }),
        ('Warranty', {
            'fields': ('warranty_months', 'warranty_details'),
        }),
        ('Specifications (JSON)', {
            'fields': ('specs',),
            'classes': ('collapse',),
        }),
    )


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ['product', 'is_primary', 'order', 'alt_text']
    list_filter = ['product', 'is_primary']


@admin.register(UpgradeOption)
class UpgradeOptionAdmin(admin.ModelAdmin):
    list_display = ['product', 'upgrade_type', 'label', 'additional_price', 'is_default']
    list_filter = ['upgrade_type', 'product']


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['product', 'customer_name', 'rating', 'is_verified_purchase', 'is_approved', 'created_at']
    list_filter = ['rating', 'is_verified_purchase', 'is_approved']
    list_editable = ['is_approved']
    search_fields = ['customer_name', 'customer_email', 'comment']


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ['code', 'discount_type', 'discount_value', 'min_order_amount', 'usage_limit', 'times_used', 'is_active', 'valid_until']
    list_filter = ['discount_type', 'is_active']
    list_editable = ['is_active']
    search_fields = ['code', 'description']


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    list_display = ['email', 'product', 'created_at']
    search_fields = ['email', 'product__name']


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'phone', 'city', 'state', 'created_at']
    search_fields = ['name', 'email', 'phone']
    readonly_fields = ['created_at']


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['product', 'product_name', 'quantity', 'price_at_purchase', 'upgrades']
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['order_number', 'customer', 'status', 'payment_method', 'total_amount', 'created_at']
    list_filter = ['status', 'payment_method', 'created_at']
    search_fields = ['order_number', 'customer__name', 'customer__email']
    readonly_fields = ['order_number', 'customer', 'subtotal', 'gst_amount', 'shipping_amount', 'discount_amount', 'total_amount', 'created_at', 'updated_at']
    list_editable = ['status']
    inlines = [OrderItemInline]
    fieldsets = (
        ('Order Info', {
            'fields': ('order_number', 'customer', 'status', 'payment_method')
        }),
        ('Financials', {
            'fields': ('subtotal', 'discount_amount', 'coupon_code', 'gst_amount', 'shipping_amount', 'total_amount'),
        }),
        ('Notes', {
            'fields': ('notes',),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )


# Customize admin site branding
admin.site.site_header = 'Mr. Laptop Admin'
admin.site.site_title = 'Mr. Laptop'
admin.site.index_title = 'eCommerce Dashboard'

@admin.register(StoreConfig)
class StoreConfigAdmin(admin.ModelAdmin):
    list_display = ['name']
    
    def has_add_permission(self, request):
        # Prevent adding more than one configuration
        if StoreConfig.objects.exists():
            return False
        return super().has_add_permission(request)
