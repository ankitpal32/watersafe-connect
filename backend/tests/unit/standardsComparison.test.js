import assert from 'node:assert/strict';
import test from 'node:test';
import { BIS_AND_WHO_STANDARDS } from '../../src/seeds/bisAndWhoStandards.js';
import { compareMeasurementToStandard } from '../../src/services/standardComparisonService.js';

const byId = (id) => BIS_AND_WHO_STANDARDS.find((s) => s.standardId === id);

test('BIS IS 10500:2012 Amendment 1 Arsenic (No relaxation) and unit conversion', () => {
  const arsenicStd = byId('BIS-IS-10500-2012-A1-ARSENIC');

  const ok = compareMeasurementToStandard(
    { originalValue: '0.008', numericValue: 0.008, originalUnit: 'mg/L' },
    arsenicStd
  );
  assert.equal(ok.interpretationStatus, 'within_acceptable');

  const exceeds = compareMeasurementToStandard(
    { originalValue: '15', numericValue: 15, originalUnit: 'µg/L' },
    arsenicStd
  );
  assert.equal(exceeds.normalisedValue, 0.015);
  assert.equal(exceeds.interpretationStatus, 'exceeds_permissible');
});

test('Fluoride acceptable vs permissible limit', () => {
  const fStd = byId('BIS-IS-10500-2012-FLUORIDE');
  const mid = compareMeasurementToStandard(
    { originalValue: '1.2', numericValue: 1.2, originalUnit: 'mg/L' },
    fStd
  );
  assert.equal(mid.interpretationStatus, 'above_acceptable_within_permissible');
});

test('Range-based pH and minimum-limit parameter', () => {
  const phStd = byId('BIS-IS-10500-2012-PH');
  assert.equal(
    compareMeasurementToStandard(
      { originalValue: '7.2', numericValue: 7.2, originalUnit: 'pH' },
      phStd
    ).interpretationStatus,
    'within_acceptable'
  );
  assert.equal(
    compareMeasurementToStandard(
      { originalValue: '5.8', numericValue: 5.8, originalUnit: 'pH' },
      phStd
    ).interpretationStatus,
    'outside_reference_range'
  );

  const minStd = {
    standardId: 'TEST-MIN',
    measurementUnit: 'mg/L',
    minLimit: 0.2,
    comparatorType: 'min',
  };
  assert.equal(
    compareMeasurementToStandard(
      { originalValue: '0.1', numericValue: 0.1, originalUnit: 'mg/L' },
      minStd
    ).interpretationStatus,
    'does_not_meet_minimum'
  );
});

test('Qualitative microbiological, BDL/ND, missing, and incompatible units', () => {
  const ecoliStd = byId('BIS-IS-10500-2012-ECOLI');
  assert.equal(
    compareMeasurementToStandard(
      { originalValue: 'Not detected', numericValue: null, originalUnit: 'CFU/100 mL' },
      ecoliStd
    ).interpretationStatus,
    'not_detected'
  );
  assert.equal(
    compareMeasurementToStandard(
      { originalValue: 'Detected', numericValue: null, originalUnit: 'CFU/100 mL' },
      ecoliStd
    ).interpretationStatus,
    'exceeds_permissible'
  );

  const ironStd = byId('BIS-IS-10500-2012-A1-IRON');
  assert.equal(
    compareMeasurementToStandard(
      { originalValue: 'BDL', numericValue: null, qualifier: 'BDL', originalUnit: 'mg/L' },
      ironStd
    ).interpretationStatus,
    'below_detection_or_qualified'
  );
  assert.equal(
    compareMeasurementToStandard(
      { originalValue: '-', numericValue: null, originalUnit: 'mg/L' },
      ironStd
    ).interpretationStatus,
    'incomplete_information'
  );
  assert.equal(
    compareMeasurementToStandard(
      { originalValue: '5', numericValue: 5, originalUnit: 'NTU' },
      ironStd
    ).interpretationStatus,
    'unable_to_compare'
  );
});
