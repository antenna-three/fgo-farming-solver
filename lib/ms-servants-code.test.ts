import { describe, expect, it } from 'vitest'
import { createChaldeaState } from '../hooks/create-chaldea-state'
import { migrateChaldeaState } from '../hooks/use-chaldea-state-merger'
import { Servant } from '../interfaces/atlas-academy'
import { decodeMsServants, encodeMsServants } from './ms-servants-code'

const servants: Servant[] = [
  {
    id: 100,
    collectionNo: 1,
    name: 'Servant',
    type: 'normal',
    flag: '',
    className: 'saber',
    attribute: '',
    rarity: 5,
  },
]

describe('Material Simulator handover codes', () => {
  it('uses all five current append slots and round trips the levels', () => {
    const state = createChaldeaState(['100'])
    state['100'].disabled = false
    state['100'].targets.appendSkill.ranges = [
      { start: 1, end: 10 },
      { start: 2, end: 6 },
      { start: 4, end: 5 },
      { start: 1, end: 1 },
      { start: 5, end: 9 },
    ]
    const encoded = encodeMsServants(servants, state)
    expect(encoded[0]).toHaveLength(21)
    expect(decodeMsServants(encoded, servants, state)?.['100']).toEqual(
      state['100']
    )
  })

  it('preserves previous append targets for pre-append codes', () => {
    const state = createChaldeaState(['100'])
    const legacy = [[1, 0, 4, 1, 10, 1, 10, 1, 10, 1, 0]]
    const target = decodeMsServants(legacy, servants, state)?.['100'].targets
    expect(target?.appendSkill).toEqual(state['100'].targets.appendSkill)
  })

  it('adds two no-op ranges when importing three append slots or migrating stored state', () => {
    const state = createChaldeaState(['100'])
    const legacy = [[1, 0, 4, 1, 10, 1, 10, 1, 10, 1, 0, 1, 10, 2, 3, 1, 1]]
    const ranges = decodeMsServants(legacy, servants, state)?.['100'].targets
      .appendSkill.ranges
    expect(ranges?.slice(3)).toEqual([
      { start: 1, end: 1 },
      { start: 1, end: 1 },
    ])
    state['100'].targets.appendSkill.ranges = state[
      '100'
    ].targets.appendSkill.ranges.slice(0, 3)
    expect(
      migrateChaldeaState(state)['100'].targets.appendSkill.ranges.slice(3)
    ).toEqual(ranges?.slice(3))
  })

  it('exports a disabled target with no upgrades', () => {
    const state = createChaldeaState(['100'])
    state['100'].disabled = false
    state['100'].targets.appendSkill.disabled = true
    const code = encodeMsServants(servants, state)
    expect(code[0].slice(11)).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1, 1])
  })

  it('rejects malformed ranges and ignores unknown IDs without creating id zero', () => {
    const state = createChaldeaState(['100'])
    expect(
      decodeMsServants([[1, 0, 4, 1, 11, 1, 10, 1, 10, 1, 0]], servants, state)
    ).toBeUndefined()
    expect(
      decodeMsServants(
        [[999, 0, 4, 1, 10, 1, 10, 1, 10, 1, 0]],
        servants,
        state
      )?.['0']
    ).toBeUndefined()
  })
})
