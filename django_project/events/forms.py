from django import forms
from .models import ContactMessage


class ContactForm(forms.ModelForm):
    # Hidden honeypot field to deter automated spam submissions
    website = forms.CharField(required=False, widget=forms.HiddenInput())

    class Meta:
        model = ContactMessage
        fields = ("name", "email", "subject", "message")
        widgets = {
            "name": forms.TextInput(attrs={"placeholder": "Your full name"}),
            "email": forms.EmailInput(attrs={"placeholder": "you@example.com"}),
            "subject": forms.TextInput(attrs={"placeholder": "Question about the workshop"}),
            "message": forms.Textarea(attrs={"rows": 5, "placeholder": "How can the ALITETECH team help?"}),
        }

    def clean_name(self):
        name = self.cleaned_data["name"].strip()
        if len(name) < 2:
            raise forms.ValidationError("Please enter your full name.")
        return name

    def clean_message(self):
        message = self.cleaned_data["message"].strip()
        if len(message) < 10:
            raise forms.ValidationError("Please include at least 10 characters in your message.")
        return message
