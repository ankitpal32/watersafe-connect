/**
 * Public drinking-water sources dataset.
 * Expected schema for each record:
 * {
 *   sourceId: string,
 *   sourceType: string,
 *   latitude: number | null,
 *   longitude: number | null,
 *   district: string,
 *   block: string,
 *   gramPanchayat: string,
 *   village: string,
 *   agency: string,
 *   latestTestDate: string | null,
 *   verificationStatus: string,
 *   originalDataSource: string
 * }
 */
export const publicSources = [];
