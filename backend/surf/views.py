import csv
import json

from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from . import ml
from .models import PHOTO_KINDS, SPORTS, Photo, Session
from .services import (
    SurfWeatherError,
    UnknownSpotError,
    fetch_and_score_spot,
)

EDITABLE = ["pseudo", "sport", "spot", "city", "lat", "lon", "swimmers", "practitioners",
            "boats_fishing", "boats_leisure", "boats_sail", "products", "symptoms", "notes"]


def photo_json(p, request):
    # URL relative (/media/...) : derrière le proxy Vite ou depuis un autre PC, une URL absolue
    # pointerait vers 127.0.0.1. Le front la préfixe avec sa base (src/ui/api.ts, mediaUrl).
    return {"id": p.id, "kind": p.kind, "url": p.image.url,
            "created_at": p.created_at.isoformat(), "waste_count": p.waste_count,
            "pollution_score": p.pollution_score, "labels": p.labels}


def session_json(s, request):
    photos = {p.kind: p for p in s.photos.all()}
    before, after = photos.get("before"), photos.get("after")
    comparison = None
    if before and after:
        comparison = {"waste_delta": after.waste_count - before.waste_count,
                      "score_delta": round(after.pollution_score - before.pollution_score, 1)}
    data = {f: getattr(s, f) for f in EDITABLE}
    data.update(id=s.id, started_at=s.started_at.isoformat(),
                ended_at=s.ended_at.isoformat() if s.ended_at else None,
                duration_minutes=s.duration_minutes, comparison=comparison,
                photos=[photo_json(p, request) for p in s.photos.all()])
    return data


def apply_fields(s, body):
    for f in EDITABLE:
        if f in body:
            setattr(s, f, body[f])
    if s.sport not in dict(SPORTS):
        raise ValueError("sport doit valoir surf, kite ou windsurf")
    if not s.spot:
        raise ValueError("spot obligatoire")


def read_json(request):
    try:
        return json.loads(request.body or b"{}")
    except json.JSONDecodeError:
        raise ValueError("JSON invalide")


def health(request):
    return JsonResponse({"ok": True})


# ponytail: API ouverte sans authentification ni CSRF (pseudo libre, juré sans compte).
# Ajouter un jeton si les données deviennent sensibles.
@csrf_exempt
@require_http_methods(["GET", "POST"])
def sessions(request):
    """Liste des sessions ou création d'une nouvelle session. GET : ?sport=surf|kite|windsurf."""
    if request.method == "GET":
        qs = Session.objects.prefetch_related("photos").order_by("-started_at")
        if request.GET.get("sport"):
            qs = qs.filter(sport=request.GET["sport"])
        return JsonResponse([session_json(s, request) for s in qs[:500]], safe=False)
    try:
        s = Session()
        apply_fields(s, read_json(request))
        s.save()
    except ValueError as e:
        return JsonResponse({"error": str(e)}, status=400)
    return JsonResponse(session_json(s, request), status=201)


@csrf_exempt
@require_http_methods(["GET", "PATCH"])
def session_detail(request, pk):
    s = get_object_or_404(Session, pk=pk)
    if request.method == "PATCH":
        try:
            body = read_json(request)
            apply_fields(s, body)
        except ValueError as e:
            return JsonResponse({"error": str(e)}, status=400)
        if body.get("end"):
            s.ended_at = timezone.now()
        s.save()
    return JsonResponse(session_json(s, request))


@csrf_exempt
@require_http_methods(["POST"])
def session_photo(request, pk):
    s = get_object_or_404(Session, pk=pk)
    kind, image = request.POST.get("kind"), request.FILES.get("image")
    if kind not in dict(PHOTO_KINDS) or not image:
        return JsonResponse({"error": "champs attendus : kind (before|after) et image"}, status=400)
    if image.size > 10 * 1024 * 1024:
        return JsonResponse({"error": "image trop lourde (10 Mo max)"}, status=400)
    s.photos.filter(kind=kind).delete() # type: ignore
    p = Photo.objects.create(session=s, kind=kind, image=image)
    for k, v in ml.analyze(p.image.path).items():
        setattr(p, k, v)
    p.save()
    return JsonResponse(session_json(s, request), status=201)


def export_csv(request):
    resp = HttpResponse(content_type="text/csv; charset=utf-8")
    resp["Content-Disposition"] = 'attachment; filename="surfrider-sessions.csv"'
    resp.write("﻿")  # BOM : Excel ouvre les accents correctement
    w = csv.writer(resp, delimiter=";")
    cols = ["id", "pseudo", "sport", "spot", "city", "lat", "lon", "started_at", "ended_at",
            "duration_minutes", "swimmers", "practitioners", "boats_fishing", "boats_leisure",
            "boats_sail", "products", "symptoms", "score_before", "score_after", "notes"]
    w.writerow(cols)
    for s in Session.objects.prefetch_related("photos").order_by("started_at"):
        ph = {p.kind: p.pollution_score for p in s.photos.all()} # type: ignore
        row = {c: getattr(s, c, "") for c in cols}
        row.update(products=",".join(s.products), symptoms=",".join(s.symptoms),
                   score_before=ph.get("before", ""), score_after=ph.get("after", ""))
        w.writerow([row[c] for c in cols])
    return resp


@csrf_exempt
@require_http_methods(["GET"])
def surf_score(request):
    try:
        return JsonResponse(fetch_and_score_spot(request.GET, days=1), safe=False)
    except UnknownSpotError as exc:
        return JsonResponse({"error": str(exc)}, status=400)
    except SurfWeatherError as exc:
        return JsonResponse({"error": str(exc)}, status=502)