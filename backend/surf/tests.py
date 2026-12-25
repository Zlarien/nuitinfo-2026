import io
import shutil
import tempfile
from types import SimpleNamespace
from unittest.mock import patch

from django.test import TestCase, override_settings
from PIL import Image

from . import ml
from .services import calculate_surf_score

MEDIA = tempfile.mkdtemp()


def png(color):
    buf = io.BytesIO()
    Image.new("RGB", (32, 32), color).save(buf, "PNG")
    buf.seek(0)
    buf.name = "plage.png"
    return buf


@override_settings(MEDIA_ROOT=MEDIA)
class ParcoursSessionTest(TestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(MEDIA, ignore_errors=True)

    def test_session_complete_avec_photos_avant_apres_et_export(self):
        r = self.client.post("/api/sessions/", {"spot": "Lacanau", "sport": "kite"},
                             content_type="application/json")
        self.assertEqual(r.status_code, 201)
        sid = r.json()["id"]

        self.client.post(f"/api/sessions/{sid}/photos/", {"kind": "before", "image": png((40, 120, 200))})
        r = self.client.post(f"/api/sessions/{sid}/photos/", {"kind": "after", "image": png((120, 90, 60))})
        self.assertEqual(r.status_code, 201)
        comp = r.json()["comparison"]
        self.assertIsNotNone(comp)
        self.assertEqual(comp["waste_delta"], 0)

        r = self.client.patch(f"/api/sessions/{sid}/", {"end": True, "symptoms": ["otite"]},
                              content_type="application/json")
        self.assertIsNotNone(r.json()["ended_at"])
        self.assertEqual(r.json()["symptoms"], ["otite"])

        csv = self.client.get("/api/export.csv").content.decode("utf-8")
        self.assertIn("Lacanau", csv)
        self.assertIn("otite", csv)

    def test_refuse_un_sport_inconnu_et_une_photo_sans_image(self):
        r = self.client.post("/api/sessions/", {"spot": "Hossegor", "sport": "ski"},
                             content_type="application/json")
        self.assertEqual(r.status_code, 400)
        sid = self.client.post("/api/sessions/", {"spot": "Hossegor"},
                               content_type="application/json").json()["id"]
        self.assertEqual(self.client.post(f"/api/sessions/{sid}/photos/", {"kind": "before"}).status_code, 400)

    def test_surf_score_refuse_un_spot_inconnu(self):
        r = self.client.get("/api/surf-score/?spot=inconnu")
        self.assertEqual(r.status_code, 400)
        self.assertIn("error", r.json())

    def test_calculate_surf_score_sur_un_point_fixe(self):
        forecast = {
            "swell_height": 1.0,
            "swell_period": 12.0,
            "swell_dir": 300,
            "tide_height": 0.0,
            "wind_speed": 5.0,
            "wind_dir": 120,
        }
        spot = {
            "ideal_height": 1.0,
            "height_tol": 0.5,
            "ideal_period": 12.0,
            "ideal_swell_dir": 300,
            "ideal_tide": 0.0,
            "tide_tol": 0.8,
            "ideal_offshore_dir": 120,
            "min_surfable_height": 0.3,
        }
        self.assertEqual(calculate_surf_score(forecast, spot), 10.0)

    def test_analyze_detecte_les_bouteilles_avec_yolo(self):
        boxes = SimpleNamespace(
            cls=SimpleNamespace(tolist=lambda: [39.0, 39.0]),
            conf=SimpleNamespace(tolist=lambda: [0.91, 0.84]),
        )
        result = SimpleNamespace(boxes=boxes)

        class FakeModel:
            names = {39: "bottle"}

            def predict(self, **kwargs):
                return [result]

        with patch.object(ml, "_get_model", return_value=FakeModel()):
            analysis = ml.analyze("photo.jpg")

        self.assertEqual(analysis["waste_count"], 2)
        self.assertEqual(analysis["pollution_score"], 25.0)
        self.assertEqual(analysis["labels"], ["bottle"])
