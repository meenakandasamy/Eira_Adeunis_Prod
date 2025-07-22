import type { Equipment } from '@/components/analytics/AnalyticsConstants'

/**
 * Transforms the input array to remove entries that have a null capacity
 * or a displayName that contains 'meter' or 'sensor', and maps the remaining
 * entries to an array of objects with `equipmentId` and `capacity` properties.
 *
 * @param {Array} inputArray - The array of input data.
 * @returns {Array} - The transformed array of objects.
 */
export function transformDataForSpecificYield(inputArray: Array<Equipment>) {
  // Check if inputArray is an array; if not, return an empty array
  if (!Array.isArray(inputArray)) {
    console.error('Invalid input: inputArray is not an array.')
    return []
  }

  // Filter the input array to remove entries that have a null capacity
  // or a displayName that contains 'meter' or 'sensor'.
  return inputArray
    .filter(
      (item) =>
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        item.dcCapacity != null && // Check if capacity is not null
        !/meter|sensor/i.test(item.equipmentCategory), // Check if equipmentCategory does not contain 'meter' or 'sensor'
    )
    .filter((item) => /inverter/i.test(item.equipmentCategory)) // Check if equipmentCategory contains 'inverter'
    .map((item) => ({
      // Map the remaining entries to objects with equipmentId and capacity properties
      equipmentId: item.equipmentId, // Set the equipmentId property to the value of item.equipmentId
      capacity: item.dcCapacity ? item.dcCapacity : 1, // Set the capacity property to the value of item.dcCapacity, or 1 if it is null
    }))
}
