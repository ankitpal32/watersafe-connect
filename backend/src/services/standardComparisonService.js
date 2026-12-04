export const CALCULATION_VERSION = '1.0.0';

function normalizeUnitAndValue(numericValue, originalUnit, targetUnit) {
  const orig = String(originalUnit || '').trim();
  const target = String(targetUnit || '').trim();

  if (!orig || !target) {
    return { compatible: false, value: null, unit: orig };
  }

  if (orig.toLowerCase() === target.toLowerCase()) {
    return { compatible: true, value: numericValue, unit: target };
  }

  // Unambiguous mass-concentration conversions
  const origLower = orig.toLowerCase();
  const targetLower = target.toLowerCase();

  if (
    targetLower === 'mg/l' &&
    (origLower === 'µg/l' || origLower === 'ug/l' || origLower === 'ppb')
  ) {
    return {
      compatible: true,
      value: numericValue !== null ? numericValue / 1000 : null,
      unit: 'mg/L',
    };
  }

  if (targetLower === 'mg/l' && origLower === 'ppm') {
    return { compatible: true, value: numericValue, unit: 'mg/L' };
  }

  return { compatible: false, value: null, unit: orig };
}

/**
 * Pure, reproducible comparison of a single laboratory measurement against a versioned standard.
 * Never mutates the original measurement value or unit.
 */
export function compareMeasurementToStandard(measurement, standard) {
  const baseResult = {
    standardId: standard?.standardId || '',
    standardEdition: standard?.standardEdition || '',
    amendmentNumber: standard?.amendmentNumber || '',
    comparisonDate: new Date(),
    calculationVersion: CALCULATION_VERSION,
    normalisedValue: null,
    normalisedUnit: '',
    interpretationStatus: 'unable_to_compare',
  };

  if (!measurement || !standard) {
    return { ...baseResult, interpretationStatus: 'incomplete_information' };
  }

  const origText = String(measurement.originalValue || '').trim();
  const qualifier = String(measurement.qualifier || '').trim().toUpperCase();

  if (!origText || origText === '-' || origText.toUpperCase() === 'NA') {
    return { ...baseResult, interpretationStatus: 'incomplete_information' };
  }

  // Microbiological / presence-absence parameters
  if (standard.comparatorType === 'presence_absence') {
    const lower = origText.toLowerCase();
    if (
      lower === 'not detected' ||
      lower === 'not detectable' ||
      lower === 'absent' ||
      lower === 'nd' ||
      lower === '0' ||
      lower === '<1'
    ) {
      return { ...baseResult, interpretationStatus: 'not_detected' };
    }
    if (
      lower === 'detected' ||
      lower === 'present' ||
      (typeof measurement.numericValue === 'number' && measurement.numericValue > 0)
    ) {
      return { ...baseResult, interpretationStatus: 'exceeds_permissible' };
    }
    return { ...baseResult, interpretationStatus: 'unable_to_compare' };
  }

  // Qualified BDL / ND / <limit values: never convert to 0
  if (
    measurement.numericValue === null ||
    measurement.numericValue === undefined ||
    qualifier === 'BDL' ||
    qualifier === 'ND' ||
    qualifier.startsWith('<')
  ) {
    return { ...baseResult, interpretationStatus: 'below_detection_or_qualified' };
  }

  const norm = normalizeUnitAndValue(
    measurement.numericValue,
    measurement.originalUnit,
    standard.measurementUnit
  );

  if (!norm.compatible || norm.value === null || !Number.isFinite(norm.value)) {
    return { ...baseResult, interpretationStatus: 'unable_to_compare' };
  }

  const val = norm.value;
  const resultWithNorm = {
    ...baseResult,
    normalisedValue: val,
    normalisedUnit: norm.unit,
  };

  if (standard.comparatorType === 'range') {
    const min = standard.minLimit;
    const max = standard.acceptableLimit;
    if (typeof min === 'number' && typeof max === 'number') {
      return {
        ...resultWithNorm,
        interpretationStatus:
          val >= min && val <= max ? 'within_acceptable' : 'outside_reference_range',
      };
    }
    return { ...resultWithNorm, interpretationStatus: 'unable_to_compare' };
  }

  if (standard.comparatorType === 'min') {
    const min = standard.minLimit ?? standard.acceptableLimit;
    if (typeof min === 'number') {
      return {
        ...resultWithNorm,
        interpretationStatus:
          val >= min ? 'within_acceptable' : 'does_not_meet_minimum',
      };
    }
    return { ...resultWithNorm, interpretationStatus: 'unable_to_compare' };
  }

  // 'max' comparator
  const acc = standard.acceptableLimit;
  const perm = standard.permissibleLimit;

  if (typeof acc !== 'number') {
    return { ...resultWithNorm, interpretationStatus: 'unable_to_compare' };
  }

  if (val <= acc) {
    return { ...resultWithNorm, interpretationStatus: 'within_acceptable' };
  }

  if (standard.noRelaxation || perm === null || perm === undefined) {
    return { ...resultWithNorm, interpretationStatus: 'exceeds_permissible' };
  }

  if (val <= perm) {
    return {
      ...resultWithNorm,
      interpretationStatus: 'above_acceptable_within_permissible',
    };
  }

  return { ...resultWithNorm, interpretationStatus: 'exceeds_permissible' };
}
