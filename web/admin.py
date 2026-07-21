from django.contrib import admin
from django.utils.html import format_html
from .models import Empresa, Proyecto


# Personalización general
admin.site.site_header = "Montana Manager"
admin.site.site_title = "Montana"
admin.site.index_title = "Panel Administrativo"


@admin.register(Empresa)
class EmpresaAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "nombre",
        "logo_preview",
        "link",
    )

    search_fields = (
        "nombre",
    )

    ordering = (
        "-id",
    )

    list_per_page = 10


    def logo_preview(self, obj):

        if obj.logo:

            return format_html(
            '''
            <img src="{}"
            width="150"
            height="100"
            style="
                object-fit:contain;
                border-radius:15px;
                background:#fff;
                padding:10px;
                box-shadow:0 5px 15px rgba(0,0,0,.3);
            ">
            ''',
            obj.logo.url
        )

        return "Sin logo"


    logo_preview.short_description = "Logo"


@admin.register(Proyecto)
class ProyectoAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "titulo",
        "categoria",
        "tipo",
        "archivo_preview",
    )

    list_filter = (
        "categoria",
        "tipo",
    )

    search_fields = (
        "titulo",
        "categoria",
    )

    ordering = (
        "-id",
    )

    list_per_page = 10


    def archivo_preview(self, obj):

        if not obj.archivo:
            return "Sin archivo"


        if obj.tipo == "imagen":

            return format_html(
                '''
                <img src="{}"
                width="180"
                height="120"
                style="
                    object-fit:cover;
                    border-radius:15px;
                ">
                ''',
                obj.archivo.url
            )


        elif obj.tipo == "video":

            return format_html(
                '''
                <video 
                    width="250"
                    height="150"
                    controls
                    style="
                        border-radius:15px;
                        object-fit:cover;
                    ">
                    <source src="{}" type="video/mp4">
                    Tu navegador no soporta este video.
                </video>
                ''',
                obj.archivo.url
            )


        return "Formato no soportado"


    archivo_preview.short_description = "Vista previa"