import { GetStaticPaths, GetStaticProps } from 'next'
import { getDrops } from '../../lib/get-drops'
import { Page } from '../../components/items/item'
import { DropRate, Item, Quest } from '../../interfaces/fgodrop'
import { getLocalQuests } from '../../lib/get-local-quests'
import { getLocalItems, Localized } from '../../lib/get-local-items'
import { selectItemDrops } from '../../lib/select-item-drops'

export type ItemProps = {
  id: string
  items: Localized<Item>[]
  quests: Quest[]
  dropRates: DropRate[]
}

export const getStaticPaths: GetStaticPaths = async ({ locales = ['ja'] }) => {
  const { items } = await getDrops()
  const paths = items.flatMap(({ id }) =>
    locales.map((locale) => ({ params: { id }, locale }))
  )
  return {
    paths,
    fallback: true,
  }
}

export const getStaticProps: GetStaticProps<ItemProps> = async ({
  params,
  locale,
}) => {
  if (typeof params?.id !== 'string') {
    return { notFound: true }
  }
  const { items, quests, drop_rates } = await getDrops()
  if (!items.some(({ id }) => id == params.id)) {
    return { notFound: true }
  }
  const selected = selectItemDrops(params.id, items, quests, drop_rates)
  const [localItems, localQuests] = await Promise.all([
    getLocalItems(selected.items, locale),
    getLocalQuests(selected.quests, locale),
  ])
  return {
    props: {
      id: params.id,
      items: localItems,
      quests: localQuests,
      dropRates: selected.dropRates,
    },
    revalidate: 86400,
  }
}

export default Page
