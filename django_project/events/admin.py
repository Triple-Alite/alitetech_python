from django.contrib import admin
from .models import (
    ContactMessage,
    CurriculumModule,
    EventSettings,
    FaqItem,
    InstructorProfile,
    LearningOutcome,
    ScheduleItem,
)


@admin.register(EventSettings)
class EventSettingsAdmin(admin.ModelAdmin):
    list_display = ("event_name", "date_label", "expected_participants", "registration_open", "updated_at")
    fieldsets = (
        ("Workshop Identity", {"fields": ("organizer", "event_name", "theme", "date_label", "format_label", "target_audience")}),
        ("Venue & Capacity", {"fields": ("location_name", "location_city", "google_maps_url", "expected_participants", "instructor_count", "registration_fee_label")}),
        ("Registration & Schedule", {"fields": ("registration_url", "whatsapp_group_url", "registration_open", "schedule_confirmed", "contact_email", "contact_phone")}),
        ("Social Media Links", {"fields": ("social_x_url", "social_linkedin_url", "social_instagram_url", "social_github_url", "social_youtube_url")}),
    )

    def has_add_permission(self, request):
        return not EventSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(LearningOutcome)
class LearningOutcomeAdmin(admin.ModelAdmin):
    list_display = ("order", "title")
    list_display_links = ("title",)
    list_editable = ("order",)
    search_fields = ("title", "description")


@admin.register(CurriculumModule)
class CurriculumModuleAdmin(admin.ModelAdmin):
    list_display = ("day", "order", "title", "duration_minutes")
    list_filter = ("day",)
    list_editable = ("order", "duration_minutes")
    search_fields = ("title", "summary")


@admin.register(ScheduleItem)
class ScheduleItemAdmin(admin.ModelAdmin):
    list_display = ("day", "order", "time_range", "session", "facilitator", "is_break")
    list_filter = ("day", "is_break")
    list_editable = ("order", "time_range", "facilitator")
    search_fields = ("session", "description", "facilitator")


@admin.register(InstructorProfile)
class InstructorProfileAdmin(admin.ModelAdmin):
    list_display = ("order", "name", "title", "is_placeholder")
    list_display_links = ("name",)
    list_editable = ("order", "is_placeholder")
    search_fields = ("name", "title", "skills_text")


@admin.register(FaqItem)
class FaqItemAdmin(admin.ModelAdmin):
    list_display = ("order", "question")
    list_display_links = ("question",)
    list_editable = ("order",)
    search_fields = ("question", "answer")


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("subject", "name", "email", "is_read", "created_at")
    list_filter = ("is_read", "created_at")
    list_editable = ("is_read",)
    readonly_fields = ("name", "email", "subject", "message", "created_at")
    search_fields = ("subject", "name", "email", "message")
