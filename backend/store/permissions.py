from rest_framework.permissions import BasePermission, IsAuthenticated


class IsAdminJWT(BasePermission):
    """
    Allows access only to admin users authenticated via JWT.
    Checks is_staff OR role == 'admin'.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.is_staff or getattr(request.user, 'role', '') == 'admin')
        )
