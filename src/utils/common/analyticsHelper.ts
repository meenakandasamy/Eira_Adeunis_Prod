import type {
  Equipment,
  GroupedCategoryMap,
} from '@/components/analytics/AnalyticsConstants'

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

/**
 * Groups the given category and equipment map by their categories.
 *
 * @param {Record<string, Array<string>>} catgoryAndEquipmap - The category and equipment map to be grouped.
 * @returns {GroupedCategoryMap} - The grouped category and equipment map.
 */
export function groupCategories(
  catgoryAndEquipmap: Record<string, Array<string>>,
): GroupedCategoryMap {
  // Initialize an empty object to store the grouped category and equipment map
  const grouped: GroupedCategoryMap = {}

  // Iterate over the category and equipment map
  for (const [originalCategory, displayNames] of Object.entries(
    catgoryAndEquipmap,
  )) {
    // Convert the original category to lowercase for easier comparison
    const lower = originalCategory.toLowerCase()

    // Initialize the group to the original category
    let group = originalCategory

    // If the original category contains 'meter', set the group to 'Meters'
    if (lower.includes('meter')) {
      group = 'Meters'
    }
    // If the original category contains 'inverter', set the group to 'Inverters'
    else if (lower.includes('inverter')) {
      group = 'Inverters'
    }

    // If the group does not exist in the grouped map, create it
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!grouped[group]) {
      grouped[group] = []
    }

    // Add the display names to the group in the grouped map
    grouped[group].push(...displayNames)
  }

  // Return the grouped category and equipment map
  return grouped
}

/**
 * Calculate the total number of selected equipment and parameters.
 *
 * @param {object} opts - An object containing the grouped category and equipment map,
 * the selected equipment, and the selected parameters.
 * @param {Record<string, Array<string>>} opts.groupedMap - The grouped category and equipment map.
 * @param {Array<string>} opts.selectedEquipments - The selected equipment.
 * @param {Array<string>} opts.selectedParams - The selected parameters.
 * @returns {number} The total number of selected equipment and parameters.
 */
export const calculateTotalSelected = ({
  groupedMap,
  selectedEquipments,
  selectedParams,
}: {
  groupedMap: Record<string, Array<string>>
  selectedEquipments: Array<string>
  selectedParams: Array<string>
}) => {
  let total = 0

  // Iterate over the grouped category and equipment map
  for (const category of Object.keys(groupedMap)) {
    // Get the number of selected equipment in the category
    const selectedEquipInCategory = groupedMap[category].filter((eq) =>
      selectedEquipments.includes(eq),
    ).length

    // Get the number of selected parameters in the category
    const selectedParamsInCategory = selectedParams.filter((param) =>
      param.startsWith(`${category}|`),
    ).length

    // Add the total number of selected equipment and parameters in the category
    total += selectedEquipInCategory * selectedParamsInCategory
  }

  // Return the total number of selected equipment and parameters
  return total
}
