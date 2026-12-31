import {
  ChaldeaState,
  createChaldeaState,
  RangeState,
  TargetState,
} from '../hooks/create-chaldea-state'
import { Servant } from '../interfaces/atlas-academy'
import { msIdToNo, noToMsId } from './to-ms-servant-id'

const APPEND_SLOTS = 5
const noUpgrade = (): RangeState => ({ start: 1, end: 1 })

function encodeRanges(target: TargetState, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const { start, end } = target.ranges[i] ?? noUpgrade()
    return target.disabled ? [start, start] : [start, end]
  }).flat()
}

export function encodeMsServants(servants: Servant[], state: ChaldeaState) {
  return servants
    .filter(({ id }) => state[id] && !state[id].disabled)
    .map(({ id, collectionNo }) => {
      const { targets } = state[id]
      return [
        noToMsId(collectionNo),
        ...encodeRanges(targets.ascension, 1),
        ...encodeRanges(targets.skill, 3),
        1,
        0,
        ...encodeRanges(targets.appendSkill, APPEND_SLOTS),
      ]
    })
    .filter(([id]) => id > 0)
    .sort(([a], [b]) => a - b)
}

function decodeRanges(
  row: number[],
  offset: number,
  count: number
): TargetState {
  const ranges = Array.from({ length: count }, (_, i) => {
    const start = row[offset + i * 2]
    const end = row[offset + i * 2 + 1]
    return start === undefined || end === undefined
      ? noUpgrade()
      : { start, end }
  })
  return { disabled: ranges.every(({ start, end }) => start === end), ranges }
}

function rangesValid(
  row: number[],
  offset: number,
  count: number,
  min: number,
  max: number
) {
  return Array.from({ length: count }, (_, i) => {
    const start = row[offset + i * 2]
    const end = row[offset + i * 2 + 1]
    return (
      Number.isInteger(start) &&
      Number.isInteger(end) &&
      start >= min &&
      end >= start &&
      end <= max
    )
  }).every(Boolean)
}

/** Accept both pre-append, three-append, and current five-append JSON codes. */
export function decodeMsServants(
  raw: unknown,
  servants: Servant[],
  previous: ChaldeaState
): ChaldeaState | undefined {
  if (!Array.isArray(raw)) return
  const state = createChaldeaState([
    'all',
    ...servants.map(({ id }) => String(id)),
  ])
  for (const row of raw as unknown[]) {
    if (
      !Array.isArray(row) ||
      ![11, 17, 21].includes(row.length) ||
      !row.every(Number.isInteger)
    )
      return
    const values = row as number[]
    if (
      !rangesValid(values, 1, 1, 0, 4) ||
      !rangesValid(values, 3, 3, 1, 10) ||
      !rangesValid(values, 11, (values.length - 11) / 2, 1, 10)
    )
      return
    const no = msIdToNo(values[0])
    const servant = servants.find((s) => s.collectionNo === no)
    if (!servant || values[0] <= 0) continue
    const defaults = state[servant.id].targets
    const appendSkill =
      values.length === 11
        ? previous[servant.id]?.targets.appendSkill ?? defaults.appendSkill
        : decodeRanges(values, 11, APPEND_SLOTS)
    state[servant.id] = {
      disabled: false,
      targets: {
        ascension: decodeRanges(values, 1, 1),
        skill: decodeRanges(values, 3, 3),
        appendSkill,
      },
    }
  }
  return state
}
