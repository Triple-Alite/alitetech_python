from django.urls import path
from . import views

app_name = "events"

urlpatterns = [
    path("", views.home, name="home"),
    path("code-of-conduct/", views.code_of_conduct, name="code_of_conduct"),
    path("register/", views.register_redirect, name="register"),
]
