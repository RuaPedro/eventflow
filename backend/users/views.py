from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from django.contrib.auth.models import User
from .models import (
    UserProfile,
    SalonOwner,
    Salon,
    SalonStaffMember,
    SubscriptionPlan,
    Subscription,
    SubscriptionPayment,
)
from .serializers import (
    UserSerializer,
    UserDetailSerializer,
    UserProfileSerializer,
    SalonSerializer,
    SalonOwnerSerializer,
    SalonOwnerDetailSerializer,
    SalonStaffMemberSerializer,
    SubscriptionPlanSerializer,
    SubscriptionSerializer,
    SubscriptionPaymentSerializer,
    SalonOwnerRegistrationSerializer,
)


class UserViewSet(viewsets.ModelViewSet):
    """User management viewset"""
    queryset = User.objects.all()
    permission_classes = [IsAdminUser]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return UserDetailSerializer
        return UserSerializer
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        """Get current user info"""
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def username_available(self, request):
        """Check if a username is available."""
        username = request.query_params.get('username', '').strip()
        if not username:
            return Response({'available': False})
        exists = User.objects.filter(username__iexact=username).exists()
        return Response({'available': not exists})


class UserProfileViewSet(viewsets.ModelViewSet):
    """User profile management"""
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Users can only see their own profile, admins see all
        if self.request.user.is_staff:
            return UserProfile.objects.all()
        return UserProfile.objects.filter(user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user profile"""
        profile = UserProfile.objects.get(user=request.user)
        serializer = self.get_serializer(profile)
        return Response(serializer.data)


class SalonOwnerViewSet(viewsets.ModelViewSet):
    """Salon owner management"""
    queryset = SalonOwner.objects.all()
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return SalonOwnerDetailSerializer
        return SalonOwnerSerializer
    
    def get_queryset(self):
        # Owners see their own, staff see all, users see none
        if self.request.user.is_staff:
            return SalonOwner.objects.all()
        try:
            return SalonOwner.objects.filter(user=self.request.user)
        except:
            return SalonOwner.objects.none()
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user's salon owner profile"""
        try:
            salon_owner = SalonOwner.objects.get(user=request.user)
            serializer = SalonOwnerDetailSerializer(salon_owner)
            return Response(serializer.data)
        except SalonOwner.DoesNotExist:
            return Response(
                {'detail': 'User is not a salon owner'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['get'])
    def can_create_salon(self, request, pk=None):
        """Check if salon owner can create another salon"""
        salon_owner = self.get_object()
        can_create = salon_owner.can_create_salon()
        return Response({'can_create_salon': can_create})


class SalonViewSet(viewsets.ModelViewSet):
    """Salon management"""
    queryset = Salon.objects.all()
    serializer_class = SalonSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Owners see their salons, staff/guests see public salons
        if self.request.user.is_staff:
            return Salon.objects.all()
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            return Salon.objects.filter(owner=salon_owner)
        except:
            return Salon.objects.all()
    
    def perform_create(self, serializer):
        """Auto-set owner from current user"""
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            serializer.save(owner=salon_owner)
        except SalonOwner.DoesNotExist:
            return Response(
                {'detail': 'User is not a salon owner'},
                status=status.HTTP_403_FORBIDDEN
            )


class SalonStaffMemberViewSet(viewsets.ModelViewSet):
    """Salon staff member management"""
    queryset = SalonStaffMember.objects.all()
    serializer_class = SalonStaffMemberSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Salon owners see their staff, staff see their info, admins see all
        if self.request.user.is_staff:
            return SalonStaffMember.objects.all()
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            return SalonStaffMember.objects.filter(salon_owner=salon_owner)
        except:
            # Staff member viewing themselves
            return SalonStaffMember.objects.filter(user=self.request.user)


class SubscriptionViewSet(viewsets.ModelViewSet):
    """Subscription management"""
    queryset = Subscription.objects.all()
    serializer_class = SubscriptionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Owners see their subscriptions, admins see all
        if self.request.user.is_staff:
            return Subscription.objects.all()
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            return Subscription.objects.filter(salon_owner=salon_owner)
        except:
            return Subscription.objects.none()
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def upgrade_plan(self, request, pk=None):
        """Upgrade subscription plan"""
        subscription = self.get_object()
        new_plan_id = request.data.get('plan_id')
        new_billing_cycle = request.data.get('billing_cycle')
        
        if not new_plan_id or not new_billing_cycle:
            return Response(
                {'detail': 'plan_id and billing_cycle are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            new_plan = SubscriptionPlan.objects.get(pk=new_plan_id)
        except SubscriptionPlan.DoesNotExist:
            return Response(
                {'detail': 'Invalid plan_id'},
                status=status.HTTP_400_BAD_REQUEST
            )

        subscription.upgrade_plan(new_plan, new_billing_cycle)
        serializer = self.get_serializer(subscription)
        return Response(serializer.data)


class SubscriptionPlanViewSet(viewsets.ModelViewSet):
    """Subscription plan management"""
    queryset = SubscriptionPlan.objects.all()
    serializer_class = SubscriptionPlanSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAdminUser()]

    def get_queryset(self):
        if self.request.user.is_staff:
            return SubscriptionPlan.objects.all()
        return SubscriptionPlan.objects.filter(is_active=True)


class SubscriptionPaymentViewSet(viewsets.ModelViewSet):
    """Subscription payment management"""
    queryset = SubscriptionPayment.objects.all()
    serializer_class = SubscriptionPaymentSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        # Owners see their payments, admins see all
        if self.request.user.is_staff:
            return SubscriptionPayment.objects.all()
        try:
            salon_owner = SalonOwner.objects.get(user=self.request.user)
            return SubscriptionPayment.objects.filter(salon_owner=salon_owner)
        except:
            return SubscriptionPayment.objects.none()
    
    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def approve(self, request, pk=None):
        """Approve a subscription payment"""
        payment = self.get_object()
        if payment.status == 'success':
            return Response(
                {'detail': 'Payment already approved'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        payment.status = 'success'
        payment.approved_by = request.user
        payment.save()
        serializer = self.get_serializer(payment)
        return Response(serializer.data)


class SalonOwnerRegistrationView(generics.CreateAPIView):
    """Public registration for salon owners."""
    serializer_class = SalonOwnerRegistrationSerializer
    permission_classes = [AllowAny]
