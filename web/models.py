from django.db import models

class Empresa(models.Model):
    nombre = models.CharField(max_length=100)
    logo = models.ImageField(upload_to='logos/')
    link = models.URLField(blank=True)

    def __str__(self):
        return self.nombre



class Proyecto(models.Model):

    TIPOS = [
        ("imagen", "Imagen"),
        ("video", "Video"),
    ]

    titulo = models.CharField(max_length=200)

    categoria = models.CharField(max_length=100)

    tipo = models.CharField(
        max_length=10,
        choices=TIPOS,
        default="imagen"
    )

    archivo = models.FileField(upload_to="proyectos/")

    def __str__(self):
        return self.titulo