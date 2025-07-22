/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { useEffect, useState } from 'react'
import type {
  Equipment,
  EquipmentMaps,
  Param,
} from '@/components/analytics/AnalyticsConstants'

export function useEquipmentMaps(
  equipmentList: Array<Equipment> | undefined,
  fetchParams: (payload: {
    dataloggerId: Array<number>
  }) => Promise<Array<Param> | null>,
) {
  const [maps, setMaps] = useState<EquipmentMaps | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    if (!equipmentList || equipmentList.length === 0) {
      return
    }

    const buildMaps = async () => {
      try {
        setLoading(true)
        const dataloggerIdToequipMap: Record<number, Array<string>> = {}
        const catgoryAndEquipmap: Record<string, Array<string>> = {}
        const dataloggerIdToParamsMap: Record<number, Array<string>> = {}

        for (const equip of equipmentList) {
          const { dataLoggerId, displayName, equipmentCategory } = equip

          if (!dataloggerIdToequipMap[dataLoggerId]) {
            dataloggerIdToequipMap[dataLoggerId] = []
          }
          dataloggerIdToequipMap[dataLoggerId].push(displayName)

          if (!catgoryAndEquipmap[equipmentCategory]) {
            catgoryAndEquipmap[equipmentCategory] = []
          }
          catgoryAndEquipmap[equipmentCategory].push(displayName)
        }

        const uniqueDataloggerIds = [
          ...new Set(equipmentList.map((e) => e.dataLoggerId)),
        ]

        for (const id of uniqueDataloggerIds) {
          if (!id) continue
          const params = await fetchParams({ dataloggerId: [id] })

          if (!params) {
            continue
          }
          dataloggerIdToParamsMap[id] = params.map(
            (p) => `${p.stdParameterName} (${p.stdUom})`,
          )
        }

        setMaps({
          dataloggerIdToequipMap,
          catgoryAndEquipmap,
          dataloggerIdToParamsMap,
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
