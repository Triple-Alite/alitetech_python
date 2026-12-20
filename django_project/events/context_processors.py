from .models import EventSettings


def event_settings_context(request):
    settings_obj = EventSettings.get_solo()
    return {
        "event": settings_obj,
        "registration_url": settings_obj.effective_registration_url if settings_obj.registration_open else "",
        "whatsapp_group_url": settings_obj.effective_whatsapp_group_url,
    }
