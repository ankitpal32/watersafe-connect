/**
 * CGWB groundwater monitoring stations dataset.
 * Kept strictly separate from public drinking-water sources.
 * Expected schema for each record:
 * {
 *   stationId: string,
 *   latitude: number | null,
 *   longitude: number | null,
 *   district: string,
 *   observationDate: string | null,
 *   agency: 'CGWB',
 *   originalDataSource: string
 * }
 */
export const monitoringStations = [];
