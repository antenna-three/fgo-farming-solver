import type { DropRate, Item, Quest } from '../interfaces/fgodrop'

/** Keep all co-drops for quests that drop the requested item. */
export function selectItemDrops(
  id: string,
  items: Item[],
  quests: Quest[],
  dropRates: DropRate[]
) {
  const questIds = new Set(
    dropRates.filter((row) => row.item_id === id).map((row) => row.quest_id)
  )
  const selectedQuests = quests.filter((quest) => questIds.has(quest.id))
  const existingQuestIds = new Set(selectedQuests.map((quest) => quest.id))
  const selectedDropRates = dropRates.filter((row) =>
    existingQuestIds.has(row.quest_id)
  )
  const itemIds = new Set([id, ...selectedDropRates.map((row) => row.item_id)])
  return {
    items: items.filter((item) => itemIds.has(item.id)),
    quests: selectedQuests,
    dropRates: selectedDropRates,
  }
}
