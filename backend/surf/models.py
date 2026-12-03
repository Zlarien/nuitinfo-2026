from django.db import models

SPORTS = [("surf", "Surf"), ("kite", "Kitesurf"), ("windsurf", "Windsurf")]
PHOTO_KINDS = [("before", "Avant la session"), ("after", "Après la session")]


class Session(models.Model):
    """Une session dans l'eau. Reprend la fiche papier de Surfrider (voir SUJET.md)."""

    pseudo = models.CharField(max_length=40, default="anonyme")
    sport = models.CharField(max_length=10, choices=SPORTS, default="surf")
    spot = models.CharField(max_length=80)
    city = models.CharField(max_length=80, blank=True)
    lat = models.FloatField(null=True, blank=True)
    lon = models.FloatField(null=True, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    # Fréquentation du spot (fiche Surfrider), tout est facultatif
    swimmers = models.PositiveIntegerField(null=True, blank=True)
    practitioners = models.PositiveIntegerField(null=True, blank=True)
    boats_fishing = models.PositiveIntegerField(null=True, blank=True)
    boats_leisure = models.PositiveIntegerField(null=True, blank=True)
    boats_sail = models.PositiveIntegerField(null=True, blank=True)
    # Listes de chaînes : ["creme_solaire", "parfum", ...] et ["otite", "gastro", "peau"]
    products = models.JSONField(default=list, blank=True)
    symptoms = models.JSONField(default=list, blank=True)
    notes = models.TextField(blank=True)

    @property
    def duration_minutes(self):
        if not self.ended_at:
            return None
        return round((self.ended_at - self.started_at).total_seconds() / 60)


class Photo(models.Model):
    session = models.ForeignKey(Session, related_name="photos", on_delete=models.CASCADE)
    kind = models.CharField(max_length=6, choices=PHOTO_KINDS)
    image = models.ImageField(upload_to="plages/%Y/%m/%d/")
    created_at = models.DateTimeField(auto_now_add=True)
    # Résultat de surf.ml.analyze
    waste_count = models.PositiveIntegerField(default=0)
    pollution_score = models.FloatField(default=0)  # 0 = propre, 100 = très pollué
    labels = models.JSONField(default=list, blank=True)
