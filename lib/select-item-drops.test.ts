import { describe, expect, it } from 'vitest'
import mock from '../mocks/all.json'
import { selectItemDrops } from './select-item-drops'
import type { DropRate, Quest } from '../interfaces/fgodrop'

describe('selectItemDrops', () => {
  const items = mock.items
  const quests = mock.quests as Quest[]
  const rates = mock.drop_rates as DropRate[]
  it('preserves every visible quest and every co-drop for all items', () => {
    for (const { id } of items) {
      const selected = selectItemDrops(id, items, quests, rates)
      const expectedQuests = quests.filter((quest) =>
        rates.some((row) => row.quest_id === quest.id && row.item_id === id)
      )
      expect(selected.quests).toEqual(expectedQuests)
      expect(selected.dropRates).toEqual(
        rates.filter((row) =>
          expectedQuests.some((quest) => quest.id === row.quest_id)
        )
      )
      expect(selected.items.some((item) => item.id === id)).toBe(true)
      for (const row of selected.dropRates) {
        expect(selected.items.some((item) => item.id === row.item_id)).toBe(
          true
        )
      }
    }
  })

  it('reduces the payload without changing the displayed data', () => {
    const original = { items, quests, dropRates: rates }
    const selected = selectItemDrops(items[0].id, items, quests, rates)
    expect(JSON.stringify(selected).length).toBeLessThan(
      JSON.stringify(original).length
    )
  })
})
