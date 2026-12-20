from django.test import TestCase, override_settings
from django.urls import reverse
from .models import ContactMessage, EventSettings


class WorkshopViewsTests(TestCase):
    def test_home_renders_200(self):
        response = self.client.get(reverse("events:home"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Your Python Journey Starts Here.")

    def test_code_of_conduct_renders_200(self):
        response = self.client.get(reverse("events:code_of_conduct"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "alitetech.tech@gmail.com")

    def test_register_pending_when_url_unset(self):
        EventSettings.objects.update_or_create(pk=1, defaults={"registration_url": "", "registration_open": True})
        response = self.client.get(reverse("events:register"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Registration Link Pending")

    @override_settings(REGISTRATION_URL="https://docs.google.com/forms/d/e/example/viewform")
    def test_register_redirects_to_env_url(self):
        EventSettings.objects.update_or_create(pk=1, defaults={"registration_url": "", "registration_open": True})
        response = self.client.get(reverse("events:register"))
        self.assertRedirects(
            response,
            "https://docs.google.com/forms/d/e/example/viewform",
            fetch_redirect_response=False,
        )

    def test_contact_form_saves_message(self):
        response = self.client.post(
            reverse("events:home"),
            {
                "name": "Amina Bello",
                "email": "amina@example.com",
                "subject": "Laptop requirement",
                "message": "Do I need Python pre-installed before arriving?",
            },
        )
        self.assertEqual(response.status_code, 302)
        self.assertEqual(ContactMessage.objects.count(), 1)
