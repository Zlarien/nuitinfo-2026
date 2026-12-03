import io
import shutil
import tempfile

from django.test import TestCase, override_settings
from PIL import Image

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
        self.assertGreater(comp["score_delta"], 0)  # l'eau brune est jugée plus polluée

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
