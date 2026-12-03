from django.conf import settings
from django.http import HttpResponse


def cors(get_response):
    """Autorise le front (Vercel ou un autre PC) à appeler l'API. Origines dans CORS_ORIGINS."""
    def middleware(request):
        resp = HttpResponse() if request.method == "OPTIONS" else get_response(request)
        origin = request.headers.get("Origin")
        if origin and ("*" in settings.CORS_ORIGINS or origin in settings.CORS_ORIGINS):
            resp["Access-Control-Allow-Origin"] = origin
            resp["Access-Control-Allow-Methods"] = "GET, POST, PATCH, OPTIONS"
            resp["Access-Control-Allow-Headers"] = "Content-Type"
        return resp
    return middleware
