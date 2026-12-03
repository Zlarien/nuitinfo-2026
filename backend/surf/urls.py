from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.health),
    path("surf-score/", views.surf_score),
    path("sessions/", views.sessions),
    path("sessions/<int:pk>/", views.session_detail),
    path("sessions/<int:pk>/photos/", views.session_photo),
    path("export.csv", views.export_csv),
]
