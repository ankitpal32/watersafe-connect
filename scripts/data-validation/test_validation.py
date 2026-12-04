"""Unit tests for WaterSafe Connect validation utilities using synthetic test fixtures."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from validation_utils import (
    is_missing_token,
    parse_measurement,
    parse_observation_date,
    point_in_geometry,
    validate_coordinate,
)


class TestValidationUtils(unittest.TestCase):
    def test_missing_tokens_never_become_zero(self):
        for token in ("", "-", "NA", "N/A", "NULL", "Not available", None):
            self.assertTrue(is_missing_token(token))
            res = parse_measurement("Arsenic (mg/L)", token, "mg/L")
            self.assertIsNone(res["numericValue"])
            self.assertEqual(res["parseStatus"], "missing")

    def test_zero_is_preserved_as_numeric_zero(self):
        res = parse_measurement("Arsenic (mg/L)", "0", "mg/L")
        self.assertEqual(res["numericValue"], 0.0)
        self.assertEqual(res["parseStatus"], "valid_numeric")

    def test_qualifiers_preserved_without_numeric_conversion(self):
        for raw in ("BDL", "ND", "<0.01", "< 0.005"):
            res = parse_measurement("Arsenic (mg/L)", raw, "mg/L")
            self.assertIsNone(res["numericValue"])
            self.assertEqual(res["originalValue"], raw)
            self.assertEqual(res["qualifier"], raw)
            self.assertEqual(res["parseStatus"], "qualifier_only")

    def test_unit_preservation(self):
        res = parse_measurement("Electric Conductivity (μS/cm)", "450", "μS/cm")
        self.assertEqual(res["originalUnit"], "μS/cm")
        self.assertEqual(res["numericUnit"], "μS/cm")
        self.assertEqual(res["numericValue"], 450.0)

    def test_date_parsing_and_flags(self):
        ok = parse_observation_date("25-05-2004 00:00")
        self.assertEqual(ok["observationDate"], "2004-05-25")
        self.assertEqual(ok["dateStatus"], "valid")

        empty = parse_observation_date("-")
        self.assertIsNone(empty["observationDate"])
        self.assertEqual(empty["dateStatus"], "empty")

        future = parse_observation_date("2099-01-01")
        self.assertEqual(future["dateStatus"], "future_date")

        bad = parse_observation_date("32-13-2020")
        self.assertIsNone(bad["observationDate"])
        self.assertEqual(bad["dateStatus"], "invalid_or_ambiguous")

    def test_coordinate_validation_and_bounds(self):
        valid = validate_coordinate("23.471", "88.556")
        self.assertEqual(valid["status"], "valid")
        self.assertAlmostEqual(valid["latitude"], 23.471)
        self.assertAlmostEqual(valid["longitude"], 88.556)

        null_island = validate_coordinate("0", "0")
        self.assertEqual(null_island["status"], "invalid_range")

        out_of_wb = validate_coordinate("19.076", "72.877")
        self.assertEqual(out_of_wb["status"], "outside_wb_bounds")

        missing = validate_coordinate("-", "88.5")
        self.assertEqual(missing["status"], "missing")

    def test_point_in_polygon_geojson_order(self):
        square = {
            "type": "Polygon",
            "coordinates": [
                [[88.0, 23.0], [89.0, 23.0], [89.0, 24.0], [88.0, 24.0], [88.0, 23.0]]
            ],
        }
        self.assertTrue(point_in_geometry(88.5, 23.5, square))
        self.assertFalse(point_in_geometry(87.5, 23.5, square))


if __name__ == "__main__":
    unittest.main(verbosity=2)
