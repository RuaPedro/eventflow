from django.contrib import admin
from .models import (
    Appointment,
    SalonPlan,
    EventType,
    Event,
    EventHost,
    EventInvitation,
)


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("client_first_name", "client_last_name", "salon", "status", "appointment_type", "start_time")
    list_filter = ("status", "appointment_type", "created_at")
    search_fields = ("client_email", "client_first_name", "client_last_name")
    readonly_fields = ("username", "confirmed_at", "created_at", "updated_at")
    fieldsets = (
        ("Client Information", {'fields': ('username', 'client_email', 'client_first_name', 'client_last_name', 'client_phone')}),
        ("Appointment Details", {'fields': ('salon', 'appointment_type', 'status', 'start_time', 'end_time')}),
        ("Assignment", {'fields': ('assigned_staff',)}),
        ("Notes", {'fields': ('client_notes', 'admin_notes')}),
        ("Virtual Chat", {'fields': ('chat_link', 'chat_conducted', 'chat_completed_at')}),
        ("User Link", {'fields': ('user',)}),
        ("Timestamps", {'fields': ('confirmed_at', 'created_at', 'updated_at')}),
    )


@admin.register(SalonPlan)
class SalonPlanAdmin(admin.ModelAdmin):
    list_display = ("name", "salon", "price", "is_active", "created_at")
    list_filter = ("is_active", "created_at")
    search_fields = ("name", "salon__name")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        ("Plan Information", {'fields': ('salon', 'name', 'description')}),
        ("Pricing", {'fields': ('price', 'is_active')}),
        ("Timestamps", {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(EventType)
class EventTypeAdmin(admin.ModelAdmin):
    list_display = ("name", "salon_plan", "is_active")
    list_filter = ("is_active", "salon_plan__salon")
    search_fields = ("name", "salon_plan__name")
    fieldsets = (
        ("Event Type Information", {'fields': ('salon_plan', 'name', 'description')}),
        ("Status", {'fields': ('is_active',)}),
    )


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "salon", "status", "start_date", "max_participants", "current_participants")
    list_filter = ("status", "start_date", "created_at")
    search_fields = ("title", "salon__name", "description")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        ("Event Information", {'fields': ('title', 'description', 'salon')}),
        ("Event Type & Plan", {'fields': ('event_type', 'salon_plan')}),
        ("Schedule", {'fields': ('start_date', 'start_time', 'end_date', 'end_time')}),
        ("Participants", {'fields': ('max_participants', 'current_participants')}),
        ("Status", {'fields': ('status',)}),
        ("Created By", {'fields': ('created_by',)}),
        ("Timestamps", {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(EventHost)
class EventHostAdmin(admin.ModelAdmin):
    list_display = ("user", "event", "is_active", "registered_date")
    list_filter = ("is_active", "registered_date")
    search_fields = ("user__email", "user__username", "event__title")
    readonly_fields = ("registered_date",)
    fieldsets = (
        ("Host Information", {'fields': ('user', 'event')}),
        ("Notes", {'fields': ('notes',)}),
        ("Status", {'fields': ('is_active',)}),
        ("Timestamps", {'fields': ('registered_date',)}),
    )


@admin.register(EventInvitation)
class EventInvitationAdmin(admin.ModelAdmin):
    list_display = ("first_name", "last_name", "email", "event", "rsvp_status", "invited_at")
    list_filter = ("rsvp_status", "invited_at", "responded_at")
    search_fields = ("email", "first_name", "last_name", "event__title")
    readonly_fields = ("access_code", "invited_at")
    fieldsets = (
        ("Invitation Information", {'fields': ('event', 'access_code', 'email')}),
        ("Guest Information", {'fields': ('first_name', 'last_name', 'participants')}),
        ("RSVP", {'fields': ('rsvp_status', 'invited_at', 'responded_at')}),
        ("Notes", {'fields': ('notes',)}),
    )