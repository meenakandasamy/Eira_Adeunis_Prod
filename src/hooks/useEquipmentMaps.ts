import { useEffect, useState } from 'react'
import type {
  Equipment,
  Param,
} from '@/components/analytics/AnalyticsConstants'
import { useAnalyticsStore } from '@/store/useAnalyticsStore'

export function useEquipmentMaps(
  equipmentList: Array<Equipment> | undefined,
  fetchParams: (payload: {
    dataloggerId: Array<number>
  }) => Promise<Array<Param> | null>,
) {
  const maps = useAnalyticsStore((state) => state.equipMaps)
  console.log(maps);
  
  const setMaps = useAnalyticsStore((state) => state.setEquipMaps)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    if (!equipmentList || equipmentList.length === 0) return

    const buildMaps = async () => {
      try {
        setLoading(true)

        const dataloggerIdToequipMap: Record<number, Array<string>> = {}
        const catgoryAndEquipmap: Record<string, Array<string>> = {}
        const dataloggerIdToParamsMap: Record<number, Array<string>> = {}
        const categoryToParamsSet: Record<string, Set<string>> = {}
console.log(categoryToParamsSet);

        const loggerIdToCategory: Record<number, string> = {}

        for (const equip of equipmentList) {
          const { dataLoggerId, displayName, equipmentCategory } = equip

          // Equipment grouping
          dataloggerIdToequipMap[dataLoggerId] ??= []
          dataloggerIdToequipMap[dataLoggerId].push(displayName)

          catgoryAndEquipmap[equipmentCategory] ??= []
          catgoryAndEquipmap[equipmentCategory].push(displayName)

          // Track loggerId to category
          loggerIdToCategory[dataLoggerId] = equipmentCategory
        }

        const uniqueDataloggerIds = [
          ...new Set(equipmentList.map((e) => e.dataLoggerId)),
        ]

        for (const id of uniqueDataloggerIds) {
          if (!id) continue

          const params = await fetchParams({ dataloggerId: [id] })
          if (!params) continue
console.log(params);

          const paramNames = params.map(
            (p) => `${p.stdParameterName} (${p.stdUom})`,
          )
          dataloggerIdToParamsMap[id] = paramNames

          const category = loggerIdToCategory[id]
          categoryToParamsSet[category] ??= new Set()

          for (const pname of paramNames) {
            categoryToParamsSet[category].add(pname)
          }
        }
console.log(categoryToParamsSet);

        // Convert Sets to Arrays
        const categoryToParamsMap: Record<string, Array<string>> = {}
        for (const [cat, paramSet] of Object.entries(categoryToParamsSet)) {
          categoryToParamsMap[cat] = [...paramSet]
        }
console.log(categoryToParamsMap);

        setMaps({
          dataloggerIdToequipMap,
          catgoryAndEquipmap,
          dataloggerIdToParamsMap,
          categoryToParamsMap,
        })
      } catch (err) {
        console.error('Error building equipment maps:', err)
        setError(err)
      } finally {
        setLoading(false)
      }
    }

    buildMaps()
  }, [equipmentList])

  return {
    maps,
    loading,
    error,
  }
}
