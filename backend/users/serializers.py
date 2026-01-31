from rest_framework import serializers
from django.db import transaction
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


class UserSerializer(serializers.ModelSerializer):
    """Basic User serializer for authentication and user data"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_active', 'is_staff', 'is_superuser']
        read_only_fields = ['id']


class UserDetailSerializer(serializers.ModelSerializer):
    """Detailed User serializer with password handling"""
    password = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'password',
            'is_active',
            'is_staff',
            'is_superuser',
        ]
        read_only_fields = ['id']
    
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = User.objects.create_user(**validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user
    
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class UserProfileSerializer(serializers.ModelSerializer):
    """User profile with rank information"""
    user = UserSerializer(read_only=True)
    rank_display = serializers.CharField(source='get_rank_display', read_only=True)
    
    class Meta:
        model = UserProfile
        fields = [
            'id',
            'user',
            'rank',
            'rank_display',
            'phone',
            'timezone',
            'avatar',
            'is_verified',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SalonSerializer(serializers.ModelSerializer):
    """Salon information serializer"""
    class Meta:
        model = Salon
        fields = [
            'id', 'owner', 'name', 'address', 'city', 'state', 'postal_code',
            'country', 'phone', 'email', 'max_participants', 'opening_time',
            'closing_time', 'description', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SalonOwnerSerializer(serializers.ModelSerializer):
    """Salon owner profile serializer"""
    user = UserSerializer(read_only=True)
    salons = SalonSerializer(many=True, read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(source='user', queryset=User.objects.all(), write_only=True)
    
    class Meta:
        model = SalonOwner
        fields = [
            'id',
            'user',
            'user_id',
            'business_name',
            'business_description',
            'website',
            'is_active',
            'salons',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'salons', 'created_at', 'updated_at']


class SalonOwnerDetailSerializer(serializers.ModelSerializer):
    """Detailed salon owner with nested salons"""
    user = UserDetailSerializer(read_only=True)
    salons = SalonSerializer(many=True, read_only=True)
    can_create_salon = serializers.SerializerMethodField()
    
    class Meta:
        model = SalonOwner
        fields = [
            'id', 'user', 'business_name', 'business_description', 'website',
            'is_active', 'salons', 'can_create_salon', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_can_create_salon(self, obj):
        return obj.can_create_salon()


class SalonStaffMemberSerializer(serializers.ModelSerializer):
    """Salon staff member serializer"""
    user = UserSerializer(read_only=True)
    position_display = serializers.CharField(source='get_position_display', read_only=True)
    
    class Meta:
        model = SalonStaffMember
        fields = [
            'id', 'salon_owner', 'salon', 'user', 'position', 'position_display',
            'hire_date', 'is_active'
        ]
        read_only_fields = ['id']


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    """Subscription plan serializer"""

    class Meta:
        model = SubscriptionPlan
        fields = [
            'id',
            'code',
            'name',
            'tagline',
            'description',
            'features',
            'monthly_price',
            'yearly_price',
            'max_salons',
            'is_active',
            'display_order',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SubscriptionSerializer(serializers.ModelSerializer):
    """Subscription serializer"""
    billing_cycle_display = serializers.CharField(source='get_billing_cycle_display', read_only=True)
    plan = SubscriptionPlanSerializer(read_only=True)
    plan_id = serializers.PrimaryKeyRelatedField(
        source='plan',
        queryset=SubscriptionPlan.objects.all(),
        write_only=True,
    )
    
    class Meta:
        model = Subscription
        fields = [
            'id',
            'salon_owner',
            'plan',
            'plan_id',
            'billing_cycle',
            'billing_cycle_display',
            'max_salons',
            'amount',
            'is_active',
            'start_date',
            'end_date',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'billing_cycle_display',
            'amount',
            'max_salons',
            'end_date',
            'created_at',
            'updated_at',
        ]

    def create(self, validated_data):
        validated_data.pop('billing_cycle_display', None)
        return super().create(validated_data)


class SubscriptionPaymentSerializer(serializers.ModelSerializer):
    """Subscription payment serializer"""
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = SubscriptionPayment
        fields = [
            'id', 'subscription', 'salon_owner', 'amount', 'payment_method',
            'payment_method_display', 'status', 'status_display', 'transaction_id',
            'reference_number', 'approved_by', 'approved_at', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'approved_at', 'created_at', 'updated_at']


class SalonOwnerRegistrationSerializer(serializers.Serializer):
    """Register a salon owner with subscription and initial payment."""
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    timezone = serializers.CharField(required=False, allow_blank=True)

    business_name = serializers.CharField(max_length=255)
    business_description = serializers.CharField(required=False, allow_blank=True)
    website = serializers.URLField(required=False, allow_blank=True)

    plan_id = serializers.PrimaryKeyRelatedField(
        source='plan',
        queryset=SubscriptionPlan.objects.filter(is_active=True),
    )
    billing_cycle = serializers.ChoiceField(choices=Subscription.BILLING_CHOICES, default='monthly')
    payment_method = serializers.ChoiceField(choices=SubscriptionPayment.PAYMENT_METHOD_CHOICES)

    user_id = serializers.IntegerField(read_only=True)
    owner_id = serializers.IntegerField(read_only=True)
    subscription_id = serializers.IntegerField(read_only=True)
    payment_id = serializers.IntegerField(read_only=True)

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError('Username already exists.')
        return value

    def validate_email(self, value):
        if value and User.objects.filter(email=value).exists():
            raise serializers.ValidationError('Email already exists.')
        return value

    @transaction.atomic
    def create(self, validated_data):
        plan = validated_data.pop('plan')
        billing_cycle = validated_data.pop('billing_cycle', 'monthly')
        payment_method = validated_data.pop('payment_method')
        phone = validated_data.pop('phone', '')
        timezone_value = validated_data.pop('timezone', '')

        user = User.objects.create_user(
            username=validated_data.pop('username'),
            password=validated_data.pop('password'),
            email=validated_data.pop('email', ''),
            first_name=validated_data.pop('first_name', ''),
            last_name=validated_data.pop('last_name', ''),
        )
        user.is_active = False
        user.is_staff = False
        user.is_superuser = False
        user.save()

        owner = SalonOwner.objects.create(
            user=user,
            business_name=validated_data.pop('business_name'),
            business_description=validated_data.pop('business_description', ''),
            website=validated_data.pop('website', ''),
            is_active=False,
        )

        profile, _ = UserProfile.objects.get_or_create(user=user, defaults={'rank': 'salon_owner'})
        profile.rank = 'salon_owner'
        if phone:
            profile.phone = phone
        if timezone_value:
            profile.timezone = timezone_value
        else:
            profile.timezone = timezone.get_current_timezone_name()
        profile.save()

        subscription = Subscription.objects.create(
            salon_owner=owner,
            plan=plan,
            billing_cycle=billing_cycle,
            is_active=False,
        )

        payment = SubscriptionPayment.objects.create(
            subscription=subscription,
            salon_owner=owner,
            amount=subscription.amount,
            payment_method=payment_method,
            status='pending',
        )

        return {
            'user_id': user.id,
            'owner_id': owner.id,
            'subscription_id': subscription.id,
            'payment_id': payment.id,
        }

    def to_representation(self, instance):
        """Return the created ids without expecting input fields on the instance."""
        if isinstance(instance, dict):
            return instance
        return super().to_representation(instance)
