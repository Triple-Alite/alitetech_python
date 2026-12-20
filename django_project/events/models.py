from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models


def validate_http_url(value: str) -> None:
    if value and not (value.startswith("https://") or value.startswith("http://")):
        raise ValidationError("URL must begin with https:// or http://.")


class EventSettings(models.Model):
    """Singleton configuration row editable in Django Admin."""

    organizer = models.CharField(max_length=80, default="ALITETECH")
    event_name = models.CharField(max_length=160, default="ALITETECH Python Beginners Workshop 2027")
    theme = models.CharField(max_length=160, default="Learn Python. Build Possibilities.")
    date_label = models.CharField(max_length=80, default="May 8–9, 2027")
    location_name = models.CharField(
        max_length=220,
        default="Engineering Library, Federal University of Technology, Minna",
    )
    location_city = models.CharField(max_length=120, default="Niger State, Nigeria")
    format_label = models.CharField(max_length=80, default="Physical / In-person")
    target_audience = models.CharField(max_length=120, default="Beginners of all ages")
    expected_participants = models.PositiveIntegerField(default=30)
    instructor_count = models.PositiveIntegerField(default=5)
    registration_fee_label = models.CharField(max_length=40, default="FREE")
    contact_email = models.EmailField(default="alitetech.tech@gmail.com")
    contact_phone = models.CharField(max_length=32, default="+2348110356620", blank=True)
    registration_url = models.URLField(
        max_length=500,
        blank=True,
        validators=[validate_http_url],
        help_text="Official Google Forms registration URL. Leave blank until published; falls back to REGISTRATION_URL env var.",
    )
    whatsapp_group_url = models.URLField(
        max_length=500,
        blank=True,
        validators=[validate_http_url],
        help_text="Official workshop WhatsApp group invite link. Hidden until published; falls back to WHATSAPP_GROUP_URL env var.",
    )
    registration_open = models.BooleanField(default=True)
    schedule_confirmed = models.BooleanField(default=False)
    google_maps_url = models.URLField(max_length=500, blank=True, validators=[validate_http_url])

    social_x_url = models.URLField(max_length=300, blank=True, validators=[validate_http_url])
    social_linkedin_url = models.URLField(max_length=300, blank=True, validators=[validate_http_url])
    social_instagram_url = models.URLField(max_length=300, blank=True, validators=[validate_http_url])
    social_github_url = models.URLField(max_length=300, blank=True, validators=[validate_http_url])
    social_youtube_url = models.URLField(max_length=300, blank=True, validators=[validate_http_url])
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Event Settings"
        verbose_name_plural = "Event Settings"

    def __str__(self) -> str:
        return self.event_name

    @property
    def effective_registration_url(self) -> str:
        return (self.registration_url or settings.REGISTRATION_URL or "").strip()

    @property
    def effective_whatsapp_group_url(self) -> str:
        return (self.whatsapp_group_url or settings.WHATSAPP_GROUP_URL or "").strip()

    @classmethod
    def get_solo(cls) -> "EventSettings":
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class LearningOutcome(models.Model):
    order = models.PositiveIntegerField(default=1)
    title = models.CharField(max_length=160)
    description = models.TextField(max_length=400)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self) -> str:
        return f"{self.order:02d}. {self.title}"


class CurriculumModule(models.Model):
    class Day(models.IntegerChoices):
        DAY_1 = 1, "Day 1 – May 8, 2027"
        DAY_2 = 2, "Day 2 – May 9, 2027"

    day = models.PositiveSmallIntegerField(choices=Day.choices, default=Day.DAY_1)
    order = models.PositiveIntegerField(default=1)
    duration_minutes = models.PositiveIntegerField(default=60)
    title = models.CharField(max_length=160)
    summary = models.TextField(max_length=500)
    topics_text = models.CharField(
        max_length=400,
        blank=True,
        help_text="Separate topics with semicolons (;).",
    )
    practical_lab = models.CharField(max_length=300, blank=True)

    class Meta:
        ordering = ["day", "order", "id"]

    def __str__(self) -> str:
        return f"Day {self.day} · {self.title}"

    @property
    def topics_list(self) -> list[str]:
        return [t.strip() for t in self.topics_text.split(";") if t.strip()]


class ScheduleItem(models.Model):
    class Day(models.IntegerChoices):
        DAY_1 = 1, "Day 1 – May 8, 2027"
        DAY_2 = 2, "Day 2 – May 9, 2027"

    day = models.PositiveSmallIntegerField(choices=Day.choices, default=Day.DAY_1)
    order = models.PositiveIntegerField(default=1)
    time_range = models.CharField(max_length=60, help_text="e.g. 09:00 – 10:00")
    session = models.CharField(max_length=160)
    description = models.TextField(max_length=400, blank=True)
    facilitator = models.CharField(max_length=120, default="TBC")
    is_break = models.BooleanField(default=False)

    class Meta:
        ordering = ["day", "order", "id"]

    def __str__(self) -> str:
        return f"Day {self.day} ({self.time_range}) · {self.session}"


class InstructorProfile(models.Model):
    order = models.PositiveIntegerField(default=1)
    name = models.CharField(max_length=120)
    title = models.CharField(max_length=140, default="Profile to be announced")
    bio = models.TextField(max_length=500, blank=True)
    skills_text = models.CharField(
        max_length=240,
        blank=True,
        help_text="Comma-separated technical skills.",
    )
    photo = models.ImageField(upload_to="instructors/", blank=True, null=True)
    is_placeholder = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self) -> str:
        return self.name

    @property
    def skills_list(self) -> list[str]:
        return [s.strip() for s in self.skills_text.split(",") if s.strip()]


class FaqItem(models.Model):
    order = models.PositiveIntegerField(default=1)
    question = models.CharField(max_length=220)
    answer = models.TextField(max_length=1000)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "FAQ Item"

    def __str__(self) -> str:
        return self.question


class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=160)
    message = models.TextField(max_length=2500)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.subject} — {self.name}"
