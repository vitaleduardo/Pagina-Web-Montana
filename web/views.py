from django.shortcuts import render
from django.core.mail import EmailMessage
from django.conf import settings

from .models import Empresa, Proyecto
from django.template.loader import render_to_string


def datos_inicio():

    items = [

        {
            "titulo": "SOMOS",
            "color": "#08B8FF",
            "texto": "UNA AGENCIA DE MARKETING Y PUBLICIDAD ENFOCADA EN LA CREATIVIDAD ESTRATÉGICA PARA ENTREGAR A NUESTROS CLIENTES RESULTADOS QUE IMPACTEN SU BOLSILLO Y EL POSICIONAMIENTO DE SU MARCA."
        },

        {
            "titulo": "NOS MUEVE",
            "color": "#7BE5D8",
            "texto": "EL CONOCIMIENTO ADQUIRIDO, EL APRENDIZAJE CONTINUO Y EL POTENCIAL NATO QUE SE POTENCIALIZA CON CADA ACCIÓN QUE REALIZAMOS."
        },

        {
            "titulo": "APASIONADOS",
            "color": "#FFC928",
            "texto": "DE LA CREATIVIDAD, LA QUE DISRUMPE E INNOVA."
        }

    ]


    empresas = Empresa.objects.all().order_by('-id')


    proyectos = Proyecto.objects.order_by("-id")[:6]


    return {
        "items": items,
        "empresas": empresas,
        "proyectos": proyectos,
    }






def inicio(request):

    contexto = datos_inicio()


    return render(
        request,
        "web/index.html",
        contexto
    )







def portafolio(request):

    proyectos = Proyecto.objects.order_by("-id")


    return render(
        request,
        "web/portafolio.html",
        {
            "proyectos": proyectos
        }
    )






def contacto(request):

    enviado = False


    if request.method == "POST":


        nombre = request.POST.get("nombre")
        correo = request.POST.get("correo")
        telefono = request.POST.get("telefono")
        asunto = request.POST.get("asunto")


        empresa = request.POST.get("empresa", "")
        redes = request.POST.get("redes", "")
        ayuda = request.POST.get("ayuda", "")
        porque_trabajar = request.POST.get("porque_trabajar", "")


        cv = request.FILES.get("cv")



        # ==========================
        # CORREO PARA MONTANA
        # ==========================


        html = render_to_string(
            "emails/nuevo_contacto.html",
            {

                "nombre": nombre,
                "correo": correo,
                "telefono": telefono,
                "asunto": asunto,

                "empresa": empresa,
                "redes": redes,
                "ayuda": ayuda,

                "porque_trabajar": porque_trabajar,

            }
        )



        mail = EmailMessage(

            subject="Nuevo mensaje desde Agencia Montana",

            body=html,

            from_email=settings.DEFAULT_FROM_EMAIL,

            to=[
                "vitaleduardo.114@gmail.com"
            ],

            reply_to=[
                correo
            ]

        )


        mail.content_subtype = "html"



        # Adjuntar CV

        if cv:

            mail.attach(

                cv.name,

                cv.read(),

                cv.content_type

            )



        mail.send()





        # ==========================
        # RESPUESTA AL CLIENTE
        # ==========================


        respuesta = render_to_string(

            "emails/respuesta_cliente.html",

            {

                "nombre": nombre

            }

        )



        cliente = EmailMessage(

            subject="Recibimos tu información | Agencia Montana",

            body=respuesta,

            from_email=settings.DEFAULT_FROM_EMAIL,

            to=[
                correo
            ]

        )


        cliente.content_subtype = "html"


        cliente.send()



        enviado = True





    # ==========================
    # DATOS GENERALES DEL HOME
    # ==========================


    contexto = datos_inicio()


    contexto["enviado"] = enviado



    return render(

        request,

        "web/index.html",

        contexto

    )







def privacidad(request):

    return render(
        request,
        "web/privacidad.html"
    )






def cookies(request):

    return render(
        request,
        "web/cookies.html"
    )