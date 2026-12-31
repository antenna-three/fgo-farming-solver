import { origin, region } from '../constants/atlasacademy'
import { fetchJson } from './fetch-json'

export const getHash = async (): Promise<string> => {
  const info = await fetchJson<Record<string, { hash: string }>>(
    `${origin}/info`
  )
  return info[region].hash
}
