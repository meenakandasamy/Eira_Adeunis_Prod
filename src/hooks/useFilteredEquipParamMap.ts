import { useMemo } from 'react'
import type {
  EquipParamMap,
  EquipmentMaps,
} from '@/components/analytics/AnalyticsConstants'

export function useFilteredEquipParamMap(
  equipmentMaps: EquipmentMaps | null,
  selectedEquipments: Array<string>,
  selectedParams: Array<string>,
): EquipParamMap {
  return useMemo(() => {
    if (!equipmentMaps) return {}

    const { dataloggerIdToequipMap, dataloggerIdToParamsMap } = equipmentMaps
    const equipParamMap: EquipParamMap = {}

    // Reverse map: equipment name to datalogger ID
    const equipToLoggerId: Record<string, number> = {}
    for (const [loggerIdStr, equipNames] of Object.entries(
      dataloggerIdToequipMap,
    )) {
      const loggerId = parseInt(loggerIdStr)
      for (const name of equipNames) {
        equipToLoggerId[name] = loggerId
      }
    }

    // Strip prefixes from selectedParams
    const cleanedSelectedParams = selectedParams.map((p) => {
      const parts = p.split('|')
      return parts.length > 1 ? parts[1] : parts[0]
    })

    for (const equip of selectedEquipments) {
      const loggerId = equipToLoggerId[equip]
      if (!loggerId) continue

      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      const params = dataloggerIdToParamsMap[loggerId] || []

      // Filter based on cleaned selectedParams
      const filteredParams = params.filter((p) =>
        cleanedSelectedParams.includes(p),
      )

      if (filteredParams.length > 0) {
        equipParamMap[equip] = filteredParams
      }
    }

    return equipParamMap
  }, [equipmentMaps, selectedEquipments, selectedParams])
}
