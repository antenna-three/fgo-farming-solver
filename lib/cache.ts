import { promises as fs } from 'fs'
import { fetchJson, fetchText } from './fetch-json'
import path from 'path'
import { getHash } from './get-hash'
import { readJson } from './read-json'

const fetchAndWriteJson = async <T>(
  url: string,
  hash: string,
  hashPath: string,
  cachePath: string
) => {
  console.log(`fetching ${url}`)
  const body = await fetchText(url)
  const data = JSON.parse(body) as T
  await fs
    .mkdir(path.dirname(hashPath), { recursive: true })
    .catch((e) => console.error(e))
  await fs
    .writeFile(cachePath, body, 'utf-8')
    .then(() => fs.writeFile(hashPath, hash, 'utf-8'))
    .catch((e) => console.error(e))
  return data
}

export const fetchJsonWithCache = async <T>(url: string) => {
  if (process.env.NODE_ENV == 'production' && process.env.CI != '1')
    return fetchJson<T>(url)
  const cacheDir = path.resolve('.next/cache/atlasacademy')
  const stem = path.basename(url, '.json')
  const hashPath = path.resolve(cacheDir, `${stem}.hash.txt`)
  const cachePath = path.resolve(cacheDir, `${stem}.json`)
  const hash = await getHash()
  const obj = fs
    .readFile(hashPath, 'utf-8')
    .then((localHash) =>
      localHash == hash
        ? readJson<T>(cachePath)
        : fetchAndWriteJson<T>(url, hash, hashPath, cachePath)
    )
    .catch(async () => fetchAndWriteJson<T>(url, hash, hashPath, cachePath))
  return obj
}
