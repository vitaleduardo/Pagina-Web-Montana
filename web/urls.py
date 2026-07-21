from django.urls import path
from . import views
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [

    path("", views.inicio, name="inicio"),

    path(
        "portafolio/",
        views.portafolio,
        name="portafolio"
    ),
    path(
    "contacto/",
    views.contacto,
    name="contacto"
    ),
    path(
    "aviso-privacidad/",
    views.privacidad,
    name="aviso_privacidad"
    ),
    path(
    "politica-cookies/",
    views.cookies,
    name="politicas_cookies"
    ),
    

]
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)