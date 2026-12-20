from django.contrib import messages
from django.shortcuts import redirect, render
from django.views.decorators.http import require_http_methods
from .forms import ContactForm
from .models import (
    CurriculumModule,
    EventSettings,
    FaqItem,
    InstructorProfile,
    LearningOutcome,
    ScheduleItem,
)


def _format_hours(minutes: int) -> str:
    hours = minutes / 60
    if hours.is_integer():
        whole = int(hours)
        return f"{whole} hr" if whole == 1 else f"{whole} hrs"
    return f"{hours:.1f} hrs"


@require_http_methods(["GET", "POST"])
def home(request):
    event = EventSettings.get_solo()

    if request.method == "POST":
        form = ContactForm(request.POST)
        if form.is_valid():
            if not form.cleaned_data.get("website"):
                form.save()
            messages.success(
                request,
                f"Thank you—your message has been sent to the {event.organizer} organising team.",
            )
            return redirect("events:home")
        messages.error(request, "Please review the highlighted fields and try again.")
    else:
        form = ContactForm()

    day1_modules = list(CurriculumModule.objects.filter(day=1))
    day2_modules = list(CurriculumModule.objects.filter(day=2))

    context = {
        "outcomes": LearningOutcome.objects.all(),
        "day1_modules": day1_modules,
        "day2_modules": day2_modules,
        "day1_hours_label": _format_hours(sum(m.duration_minutes for m in day1_modules)),
        "day2_hours_label": _format_hours(sum(m.duration_minutes for m in day2_modules)),
        "day1_schedule": ScheduleItem.objects.filter(day=1),
        "day2_schedule": ScheduleItem.objects.filter(day=2),
        "instructors": InstructorProfile.objects.all(),
        "faqs": FaqItem.objects.all(),
        "contact_form": form,
    }
    return render(request, "events/index.html", context)


def code_of_conduct(request):
    return render(request, "events/code_of_conduct.html")


def register_redirect(request):
    """Central external redirect to Google Forms so URL updates happen in one place."""
    event = EventSettings.get_solo()
    target = event.effective_registration_url
    if event.registration_open and target and (target.startswith("https://") or target.startswith("http://")):
        return redirect(target)
    return render(request, "events/registration_pending.html", status=200)
