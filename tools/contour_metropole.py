"""Télécharge le contour officiel de la Métropole Nice Côte d'Azur (data.gouv.fr).

Usage : python3 tools/contour_metropole.py <sortie.geojson>
Le contour n'est jamais versionné : il est écrit au déploiement.
"""
import json
import sys
import urllib.request

URL_JEU = "https://www.data.gouv.fr/api/1/datasets/limite-de-la-metropole-nice-cote-d-azur/"
# lon min, lat min, lon max, lat max (WGS84)
BOITE = (6.6, 43.5, 7.6, 44.5)
TYPES_SURFACE = ("Polygon", "MultiPolygon")


def choisir_ressource(dataset):
    """URL de la ressource GeoJSON la plus récente (last_modified)."""
    candidates = [
        r for r in dataset.get("resources", [])
        if str(r.get("format", "")).strip().lower() == "geojson" and r.get("url")
    ]
    if not candidates:
        raise ValueError("aucune ressource GeoJSON dans le jeu de données")
    return max(candidates, key=lambda r: r.get("last_modified") or "")["url"]


def _geometries(geojson):
    t = geojson.get("type")
    if t == "FeatureCollection":
        for f in geojson.get("features", []):
            yield from _geometries(f)
    elif t == "Feature":
        g = geojson.get("geometry")
        if g:
            yield from _geometries(g)
    else:
        yield geojson


def _positions(coords):
    if coords and isinstance(coords[0], (int, float)):
        yield coords
    else:
        for c in coords:
            yield from _positions(c)


def verifier_contour(geojson):
    """Lève ValueError si ce n'est pas une surface située dans la Métropole."""
    geoms = list(_geometries(geojson))
    if not geoms or any(g.get("type") not in TYPES_SURFACE for g in geoms):
        raise ValueError("le contour doit être un Polygon ou un MultiPolygon")
    x0, y0, x1, y1 = BOITE
    for g in geoms:
        for p in _positions(g.get("coordinates", [])):
            if x0 <= p[0] <= x1 and y0 <= p[1] <= y1:
                return
    raise ValueError("aucune coordonnée dans l'emprise de la Métropole")


def _lire_json(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def main(argv):
    if len(argv) != 2:
        print("usage : contour_metropole.py <sortie.geojson>", file=sys.stderr)
        return 1
    try:
        url = choisir_ressource(_lire_json(URL_JEU))
        contour = _lire_json(url)
        verifier_contour(contour)
        with open(argv[1], "w", encoding="utf-8") as f:
            json.dump(contour, f, ensure_ascii=False)
    except Exception as e:  # réseau, JSON, validation
        print(f"Contour non obtenu : {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
