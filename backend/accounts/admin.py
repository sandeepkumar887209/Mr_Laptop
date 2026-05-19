from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, CustomerAddress


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'role', 'phone', 'is_active', 'date_joined']
    list_filter = ['role', 'is_active', 'is_staff']
    search_fields = ['username', 'email', 'phone']
    fieldsets = UserAdmin.fieldsets + (
        ('Extra Info', {'fields': ('role', 'phone', 'avatar')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Extra Info', {'fields': ('role', 'phone', 'email')}),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).all()

    actions = ['make_admin', 'make_customer', 'block_users', 'unblock_users']

    def make_admin(self, request, queryset):
        queryset.update(role='admin', is_staff=True)
        self.message_user(request, f'{queryset.count()} users set as admin.')
    make_admin.short_description = 'Set selected users as Admin'

    def make_customer(self, request, queryset):
        queryset.update(role='customer', is_staff=False)
        self.message_user(request, f'{queryset.count()} users set as customer.')
    make_customer.short_description = 'Set selected users as Customer'

    def block_users(self, request, queryset):
        queryset.update(is_active=False)
        self.message_user(request, f'{queryset.count()} users blocked.')
    block_users.short_description = 'Block selected users'

    def unblock_users(self, request, queryset):
        queryset.update(is_active=True)
        self.message_user(request, f'{queryset.count()} users unblocked.')
    unblock_users.short_description = 'Unblock selected users'


@admin.register(CustomerAddress)
class CustomerAddressAdmin(admin.ModelAdmin):
    list_display = ['user', 'label', 'city', 'state', 'is_default']
    list_filter = ['state', 'is_default']
    search_fields = ['user__username', 'user__email', 'city']
