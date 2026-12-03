import json
import math
import urllib.error
import urllib.parse
import urllib.request


SPOTS = {
    "biarritz-grande-plage": {
        "lat": 43.4832,
        "lon": -1.5586,
        "ideal_height": 0.8,
        "height_tol": 0.5,
        "ideal_period": 10.0,
        "ideal_swell_dir": 300,
        "ideal_tide": 0.0,
        "tide_tol": 0.8,
        "ideal_offshore_dir": 120,
        "min_surfable_height": 0.25,
    },
    "anglet-cavaliers": {
        "lat": 43.5196,
        "lon": -1.5277,
        "ideal_height": 0.8,
        "height_tol": 0.5,
        "ideal_period": 10.0,
        "ideal_swell_dir": 300,
        "ideal_tide": 0.0,
        "tide_tol": 0.8,
        "ideal_offshore_dir": 120,
        "min_surfable_height": 0.25,
    },
    "hossegor-graviere": {
        "lat": 43.6745,
        "lon": -1.4433,
        "ideal_height": 1.0,
        "height_tol": 0.6,
        "ideal_period": 12.0,
        "ideal_swell_dir": 300,
        "ideal_tide": 0.0,
        "tide_tol": 0.8,
        "ideal_offshore_dir": 120,
        "min_surfable_height": 0.3,
    },
    "lacanau-ocean": {
        "lat": 45.0016,
        "lon": -1.2027,
        "ideal_height": 0.9,
        "height_tol": 0.5,
        "ideal_period": 11.0,
        "ideal_swell_dir": 300,
        "ideal_tide": 0.0,
        "tide_tol": 0.8,
        "ideal_offshore_dir": 120,
        "min_surfable_height": 0.25,
    },
}


class UnknownSpotError(ValueError):
    pass


class SurfWeatherError(RuntimeError):
    pass


def _get_json(url: str, params: dict) -> dict:
    query = urllib.parse.urlencode(params, doseq=True)
    with urllib.request.urlopen(f"{url}?{query}", timeout=10) as response:
        return json.loads(response.read().decode("utf-8"))

def angular_diff(deg1: float, deg2: float) -> float:
  """Calcule l'écart angulaire minimal entre deux caps (0 à 180°)."""
  return abs((deg1 - deg2 + 180) % 360 - 180)


def gaussian_score(val: float, ideal: float, tolerance: float) -> float:
  """Retourne un score entre 0 et 1 selon la proximité avec la valeur idéale."""
  return math.exp(-((val - ideal) ** 2) / (2 * (tolerance**2)))


def calculate_surf_score(forecast: dict, spot: dict) -> float:
  # 1. Taille & Période
  s_height = gaussian_score(
      forecast["swell_height"], spot["ideal_height"], spot["height_tol"]
  )
  s_period = min(1.0, forecast["swell_period"] / spot["ideal_period"])

  # 2. Direction de la houle
  swell_diff = angular_diff(forecast["swell_dir"], spot["ideal_swell_dir"])
  s_swell_dir = max(0.0, math.cos(math.radians(swell_diff)))

  # 3. Marée
  s_tide = gaussian_score(
      forecast["tide_height"], spot["ideal_tide"], spot["tide_tol"]
  )

  # 4. Multiplicateur Vent (Glassy ou Offshore = bonus/neutre, Onshore = malus)
  if forecast["wind_speed"] <= 8:
    m_wind = 1.0  # Plan d'eau glassy
  else:
    wind_diff = angular_diff(forecast["wind_dir"], spot["ideal_offshore_dir"])
    alignment = math.cos(
        math.radians(wind_diff)
    )  # 1 = pur offshore, -1 = pur onshore
    if alignment >= 0:
      m_wind = 0.85 + 0.15 * alignment
    else:
      # Pénalité croissante avec la force du vent onshore
      penalty = min(0.8, (forecast["wind_speed"] / 35.0) * abs(alignment))
      m_wind = max(0.15, 1.0 - penalty)

  # 5. Score global pondéré sur 10
  base_score = 0.40 * s_height + 0.25 * s_period + 0.20 * s_swell_dir + 0.15 * s_tide
  final_score = 10.0 * base_score * m_wind

  # Coupure si trop petit (flat)
  if forecast["swell_height"] < spot["min_surfable_height"]:
    return 0.0

  return round(final_score, 1)


def fetch_and_score_spot(query: dict, days: int = 1) -> list[dict]:
  spot_id = query.get("spot")
  if spot_id not in SPOTS:
      raise UnknownSpotError("spot inconnu")

  spot = SPOTS[spot_id]
  lat, lon = spot["lat"], spot["lon"]

  # Appel A : Données Marines (Houle primaire + Niveau de la mer / Marée)
  marine_url = "https://marine-api.open-meteo.com/v1/marine"
  marine_params = {
      "latitude": lat,
      "longitude": lon,
      "hourly": [
          "swell_wave_height",
          "swell_wave_period",
          "swell_wave_direction",
          "sea_level_height_msl",
      ],
      "forecast_days": days,
      "timezone": "Europe/Paris",
  }

  # Appel B : Données Atmosphériques (Vent à 10m en km/h)
  weather_url = "https://api.open-meteo.com/v1/forecast"
  weather_params = {
      "latitude": lat,
      "longitude": lon,
      "hourly": ["wind_speed_10m", "wind_direction_10m"],
      "wind_speed_unit": "kmh",
      "forecast_days": days,
      "timezone": "Europe/Paris",
  }

  try:
      marine_data = _get_json(marine_url, marine_params)["hourly"]
      weather_data = _get_json(weather_url, weather_params)["hourly"]
  except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, KeyError, OSError):
      raise SurfWeatherError("service météo temporairement indisponible")

  scored_timeline = []

  # Fusion et calcul heure par heure
  try:
    for i, timestamp in enumerate(marine_data["time"]):
      values = (
          marine_data["swell_wave_height"][i],
          marine_data["swell_wave_period"][i],
          marine_data["swell_wave_direction"][i],
          marine_data["sea_level_height_msl"][i],
          weather_data["wind_speed_10m"][i],
          weather_data["wind_direction_10m"][i],
      )
      if any(value is None for value in values):
          continue

      forecast_point = {
          "swell_height": values[0],
          "swell_period": values[1],
          "swell_dir": values[2],
          "tide_height": values[3],
          "wind_speed": values[4],
          "wind_dir": values[5],
      }

      score = calculate_surf_score(forecast_point, spot)

      scored_timeline.append(
          {"time": timestamp, "score": score, "raw": forecast_point}
      )
  except (KeyError, IndexError, TypeError):
      raise SurfWeatherError("service météo temporairement indisponible")

  return scored_timeline

