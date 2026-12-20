# Generated initial migration matching events/models.py
from django.db import migrations, models
import events.models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="ContactMessage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=120)),
                ("email", models.EmailField(max_length=254)),
                ("subject", models.CharField(max_length=160)),
                ("message", models.TextField(max_length=2500)),
                ("is_read", models.BooleanField(default=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="CurriculumModule",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "day",
                    models.PositiveSmallIntegerField(
                        choices=[(1, "Day 1 – May 8, 2027"), (2, "Day 2 – May 9, 2027")],
                        default=1,
                    ),
                ),
                ("order", models.PositiveIntegerField(default=1)),
                ("duration_minutes", models.PositiveIntegerField(default=60)),
                ("title", models.CharField(max_length=160)),
                ("summary", models.TextField(max_length=500)),
                ("topics_text", models.CharField(blank=True, help_text="Separate topics with semicolons (;).", max_length=400)),
                ("practical_lab", models.CharField(blank=True, max_length=300)),
            ],
            options={
                "ordering": ["day", "order", "id"],
            },
        ),
        migrations.CreateModel(
            name="EventSettings",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("organizer", models.CharField(default="ALITETECH", max_length=80)),
                ("event_name", models.CharField(default="ALITETECH Python Beginners Workshop 2027", max_length=160)),
                ("theme", models.CharField(default="Learn Python. Build Possibilities.", max_length=160)),
                ("date_label", models.CharField(default="May 8–9, 2027", max_length=80)),
                (
                    "location_name",
                    models.CharField(
                        default="Engineering Library, Federal University of Technology, Minna",
                        max_length=220,
                    ),
                ),
                ("location_city", models.CharField(default="Niger State, Nigeria", max_length=120)),
                ("format_label", models.CharField(default="Physical / In-person", max_length=80)),
                ("target_audience", models.CharField(default="Beginners of all ages", max_length=120)),
                ("expected_participants", models.PositiveIntegerField(default=30)),
                ("instructor_count", models.PositiveIntegerField(default=5)),
                ("registration_fee_label", models.CharField(default="FREE", max_length=40)),
                ("contact_email", models.EmailField(default="alitetech.tech@gmail.com", max_length=254)),
                ("contact_phone", models.CharField(blank=True, default="+2348110356620", max_length=32)),
                (
                    "registration_url",
                    models.URLField(
                        blank=True,
                        help_text="Official Google Forms registration URL. Leave blank until published; falls back to REGISTRATION_URL env var.",
                        max_length=500,
                        validators=[events.models.validate_http_url],
                    ),
                ),
                (
                    "whatsapp_group_url",
                    models.URLField(
                        blank=True,
                        help_text="Official workshop WhatsApp group invite link. Hidden until published; falls back to WHATSAPP_GROUP_URL env var.",
                        max_length=500,
                        validators=[events.models.validate_http_url],
                    ),
                ),
                ("registration_open", models.BooleanField(default=True)),
                ("schedule_confirmed", models.BooleanField(default=False)),
                ("google_maps_url", models.URLField(blank=True, max_length=500, validators=[events.models.validate_http_url])),
                ("social_x_url", models.URLField(blank=True, max_length=300, validators=[events.models.validate_http_url])),
                ("social_linkedin_url", models.URLField(blank=True, max_length=300, validators=[events.models.validate_http_url])),
                ("social_instagram_url", models.URLField(blank=True, max_length=300, validators=[events.models.validate_http_url])),
                ("social_github_url", models.URLField(blank=True, max_length=300, validators=[events.models.validate_http_url])),
                ("social_youtube_url", models.URLField(blank=True, max_length=300, validators=[events.models.validate_http_url])),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "verbose_name": "Event Settings",
                "verbose_name_plural": "Event Settings",
            },
        ),
        migrations.CreateModel(
            name="FaqItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("order", models.PositiveIntegerField(default=1)),
                ("question", models.CharField(max_length=220)),
                ("answer", models.TextField(max_length=1000)),
            ],
            options={
                "verbose_name": "FAQ Item",
                "ordering": ["order", "id"],
            },
        ),
        migrations.CreateModel(
            name="InstructorProfile",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("order", models.PositiveIntegerField(default=1)),
                ("name", models.CharField(max_length=120)),
                ("title", models.CharField(default="Profile to be announced", max_length=140)),
                ("bio", models.TextField(blank=True, max_length=500)),
                (
                    "skills_text",
                    models.CharField(blank=True, help_text="Comma-separated technical skills.", max_length=240),
                ),
                ("photo", models.ImageField(blank=True, null=True, upload_to="instructors/")),
                ("is_placeholder", models.BooleanField(default=True)),
            ],
            options={
                "ordering": ["order", "id"],
            },
        ),
        migrations.CreateModel(
            name="LearningOutcome",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("order", models.PositiveIntegerField(default=1)),
                ("title", models.CharField(max_length=160)),
                ("description", models.TextField(max_length=400)),
            ],
            options={
                "ordering": ["order", "id"],
            },
        ),
        migrations.CreateModel(
            name="ScheduleItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "day",
                    models.PositiveSmallIntegerField(
                        choices=[(1, "Day 1 – May 8, 2027"), (2, "Day 2 – May 9, 2027")],
                        default=1,
                    ),
                ),
                ("order", models.PositiveIntegerField(default=1)),
                ("time_range", models.CharField(help_text="e.g. 09:00 – 10:00", max_length=60)),
                ("session", models.CharField(max_length=160)),
                ("description", models.TextField(blank=True, max_length=400)),
                ("facilitator", models.CharField(default="TBC", max_length=120)),
                ("is_break", models.BooleanField(default=False)),
            ],
            options={
                "ordering": ["day", "order", "id"],
            },
        ),
    ]
