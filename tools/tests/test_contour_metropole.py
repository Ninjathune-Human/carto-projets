import json
from pathlib import Path

import pytest

from contour_metropole import choisir_ressource, verifier_contour

FIXTURE = Path(__file__).parent / "fixtures" / "dataset_limite.json"

NICE = [[7.0, 43.6], [7.4, 43.6], [7.4, 44.0], [7.0, 44.0], [7.0, 43.6]]


def test_choisir_la_plus_recente():
    dataset = json.loads(FIXTURE.read_text(encoding="utf-8"))
    assert choisir_ressource(dataset) == "https://exemple.invalid/fichiers/limite_2022.geojson"


def test_sans_geojson():
    with pytest.raises(ValueError):
        choisir_ressource({"resources": [{"url": "x.csv", "format": "csv", "last_modified": "2024-01-01T00:00:00+00:00"}]})


def test_verifier_contour_accepte_multipolygone():
    verifier_contour({"type": "MultiPolygon", "coordinates": [[NICE]]})
    verifier_contour({
        "type": "FeatureCollection",
        "features": [{"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [NICE]}}],
    })


def test_verifier_contour_refuse_point():
    with pytest.raises(ValueError):
        verifier_contour({"type": "Point", "coordinates": [7.2, 43.7]})


def test_verifier_contour_refuse_hors_nice():
    paris = [[2.2, 48.8], [2.4, 48.8], [2.4, 48.9], [2.2, 48.9], [2.2, 48.8]]
    with pytest.raises(ValueError):
        verifier_contour({"type": "Polygon", "coordinates": [paris]})
