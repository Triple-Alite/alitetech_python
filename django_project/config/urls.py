from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "ALITETECH Workshop Administration"
admin.site.site_title = "ALITETECH Admin"
admin.site.index_title = "Python Beginners Workshop 2027"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include("events.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
