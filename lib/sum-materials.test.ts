import { expect, it } from 'vitest'
import { createChaldeaState } from '../hooks/create-chaldea-state'
import { sumMaterials } from './sum-materials'

it('calculates the same total with compact item tuples for multiple targets', () => {
  const state = createChaldeaState(['100'])
  state['100'].disabled = false
  state['100'].targets.ascension.ranges = [{ start: 0, end: 1 }]
  state['100'].targets.skill.ranges = [
    { start: 1, end: 2 },
    { start: 1, end: 2 },
  ]
  state['100'].targets.appendSkill.disabled = true
  const result = sumMaterials(state, {
    '100': {
      ascensionMaterials: { 0: { items: [[2, 4]], qp: 100 } },
      skillMaterials: {
        1: {
          items: [
            [2, 3],
            [3, 2],
          ],
          qp: 200,
        },
      },
      appendSkillMaterials: { 1: { items: [[9, 100]], qp: 500 } },
    },
  })
  expect(JSON.parse(JSON.stringify(result))).toEqual({ 1: 500, 2: 10, 3: 4 })
})
