import assert from 'node:assert/strict';
import test from 'node:test';
import { translations } from '../src/data/translations.js';
import { isValidCoordinate } from '../src/utils/map/coordinateValidation.js';
import { isValidGeoJsonFeatureCollection } from '../src/utils/map/geoJsonValidation.js';

test('Frontend coordinate and GeoJSON validators reject invalid inputs', () => {
  assert.equal(isValidCoordinate(23.471, 88.556), true);
  assert.equal(isValidCoordinate(0, 0), false);
  assert.equal(isValidCoordinate(95, 88), false);

  assert.equal(
    isValidGeoJsonFeatureCollection({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: {
            type: 'Polygon',
            coordinates: [[[88, 23], [89, 23], [89, 24], [88, 24], [88, 23]]],
          },
        },
      ],
    }),
    true
  );
  assert.equal(isValidGeoJsonFeatureCollection(null), false);
});

test('Bilingual EN and BN translations contain core navigation and disclaimers', () => {
  assert.ok(translations.en.nav.home);
  assert.ok(translations.bn.nav.home);
  assert.ok(translations.en.home.noticeText);
  assert.ok(translations.bn.home.noticeText);
  assert.ok(translations.en.map.pilotFocusLabel);
  assert.ok(translations.bn.map.pilotFocusLabel);
  assert.ok(translations.en.community.openWqmisBtn);
  assert.ok(translations.bn.community.openWqmisBtn);
});
