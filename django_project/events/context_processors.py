from .models import EventSettings


def _safe_url(value: str) -> str:
    val = (value or "").strip()
    if val.startswith("https://") or val.startswith("http://"):
        return val
    return ""


def event_settings_context(request):
    settings_obj = EventSettings.get_solo()
    reg_url = _safe_url(settings_obj.effective_registration_url) if settings_obj.registration_open else ""
    whatsapp_url = _safe_url(settings_obj.effective_whatsapp_group_url)
    maps_url = _safe_url(settings_obj.google_maps_url)
    tel_digits = "".join(ch for ch in (settings_obj.contact_phone or "") if ch.isdigit() or ch == "+")
    tel_href = f"tel:{tel_digits}" if sum(c.isdigit() for c in tel_digits) >= 7 else ""

    social_links = [
        {"label": "X (Twitter)", "short": "X", "href": _safe_url(settings_obj.social_x_url)},
        {"label": "LinkedIn", "short": "LinkedIn", "href": _safe_url(settings_obj.social_linkedin_url)},
        {"label": "Instagram", "short": "Instagram", "href": _safe_url(settings_obj.social_instagram_url)},
        {"label": "GitHub", "short": "GitHub", "href": _safe_url(settings_obj.social_github_url)},
        {"label": "YouTube", "short": "YouTube", "href": _safe_url(settings_obj.social_youtube_url)},
    ]
    social_links = [item for item in social_links if item["href"]]

    return {
        "event": settings_obj,
        "registration_url": reg_url,
        "whatsapp_group_url": whatsapp_url,
        "google_maps_url": maps_url,
        "contact_tel_href": tel_href,
        "social_links": social_links,
    }
