from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import (
    CustomTokenObtainPairSerializer,
    RegisterSerializer,
    UserProfileSerializer,
    CustomerAddressSerializer,
)
from .models import CustomerAddress
from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
from allauth.socialaccount.providers.facebook.views import FacebookOAuth2Adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from dj_rest_auth.registration.views import SocialLoginView
import uuid

User = get_user_model()


class LoginView(APIView):
    """POST /api/auth/login/ — unified login, returns JWT tokens + role."""
    permission_classes = [AllowAny]

    def post(self, request):
        from django.db.models import Q
        username = request.data.get('username') or request.data.get('email') or ''
        username = username.strip()
        password = request.data.get('password', '')

        if not username or not password:
            return Response(
                {'detail': 'Username and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find user by username OR email (case-insensitive)
        try:
            user = User.objects.filter(
                Q(username__iexact=username) | Q(email__iexact=username)
            ).filter(is_active=True).order_by('-is_superuser', '-is_staff').first()
        except Exception as e:
            print('DEBUG: exception during user query', e)
            return Response({'detail': 'Authentication error.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        print('DEBUG: user found?', user)

        if user is None or not user.check_password(password):
            return Response(
                {'detail': 'No active account found with the given credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        is_admin = user.is_admin_user

        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'role': 'admin' if is_admin else 'customer',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'phone': user.phone,
                'role': 'admin' if is_admin else 'customer',
                'is_staff': user.is_staff,
                'avatar': user.avatar.url if user.avatar else None,
            }
        }, status=status.HTTP_200_OK)



class RegisterView(APIView):
    """POST /api/auth/register/ — create new customer account."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            # Issue tokens immediately
            refresh = RefreshToken.for_user(user)
            return Response({
                'success': True,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'role': 'customer',
                },
                'role': 'customer',
            }, status=status.HTTP_201_CREATED)
        return Response({'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class GoogleLoginView(SocialLoginView):
    adapter_class = GoogleOAuth2Adapter
    client_class = OAuth2Client
    callback_url = 'http://localhost:5173'

class FacebookLoginView(SocialLoginView):
    adapter_class = FacebookOAuth2Adapter


class LogoutView(APIView):
    """POST /api/auth/logout/ — blacklist refresh token."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({'success': True})
        except Exception:
            return Response({'success': True})


class MeView(APIView):
    """GET /api/auth/me/ — current user profile."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user, context={'request': request})
        return Response(serializer.data)

    def put(self, request):
        """Update profile fields."""
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response({'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        if not user.check_password(old_password):
            return Response({'error': 'Current password is incorrect.'}, status=400)
        if not new_password or len(new_password) < 6:
            return Response({'error': 'New password must be at least 6 characters.'}, status=400)
        user.set_password(new_password)
        user.save()
        return Response({'success': True})


class AddressListView(APIView):
    """GET/POST /api/auth/addresses/"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        addresses = CustomerAddress.objects.filter(user=request.user)
        return Response(CustomerAddressSerializer(addresses, many=True).data)

    def post(self, request):
        serializer = CustomerAddressSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response({'errors': serializer.errors}, status=400)


class AddressDetailView(APIView):
    """PUT/DELETE /api/auth/addresses/<id>/"""
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        try:
            return CustomerAddress.objects.get(pk=pk, user=user)
        except CustomerAddress.DoesNotExist:
            return None

    def put(self, request, pk):
        addr = self.get_object(pk, request.user)
        if not addr:
            return Response({'error': 'Not found'}, status=404)
        serializer = CustomerAddressSerializer(addr, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response({'errors': serializer.errors}, status=400)

    def delete(self, request, pk):
        addr = self.get_object(pk, request.user)
        if not addr:
            return Response({'error': 'Not found'}, status=404)
        addr.delete()
        return Response({'success': True})


# ── Admin-only views ─────────────────────────────────────────────────────────

class AdminUserListView(APIView):
    """GET /api/auth/admin/users/ — list all customers (admin only)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_admin_user:
            return Response({'error': 'Forbidden'}, status=403)
        role = request.query_params.get('role', '')
        users = User.objects.all().order_by('-date_joined')
        if role:
            users = users.filter(role=role)
        data = []
        for u in users:
            data.append({
                'id': u.id,
                'username': u.username,
                'email': u.email,
                'first_name': u.first_name,
                'last_name': u.last_name,
                'phone': u.phone,
                'role': 'admin' if u.is_admin_user else 'customer',
                'is_active': u.is_active,
                'date_joined': u.date_joined,
                'order_count': u.orders.count() if hasattr(u, 'orders') else 0,
            })
        return Response(data)


class AdminUserDetailView(APIView):
    """PATCH /api/auth/admin/users/<id>/ — block/unblock/role."""
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not request.user.is_admin_user:
            return Response({'error': 'Forbidden'}, status=403)
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)

        if 'is_active' in request.data:
            user.is_active = request.data['is_active']
        if 'role' in request.data:
            role = request.data['role']
            user.role = role
            user.is_staff = (role == 'admin')
        user.save()
        return Response({'success': True, 'user': {'id': user.id, 'is_active': user.is_active, 'role': user.role}})
