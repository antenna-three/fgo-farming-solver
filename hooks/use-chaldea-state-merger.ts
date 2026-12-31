import { useCallback } from 'react'
import { ChaldeaState } from './create-chaldea-state'

export function migrateChaldeaState(state: ChaldeaState): ChaldeaState {
  return Object.fromEntries(
    Object.entries(state).map(([id, servant]) => {
      const appendSkill = servant.targets.appendSkill
      const ranges = [...appendSkill.ranges]
      while (ranges.length < 5) ranges.push({ start: 1, end: 1 })
      return [
        id,
        {
          ...servant,
          targets: {
            ...servant.targets,
            appendSkill: { ...appendSkill, ranges },
          },
        },
      ]
    })
  )
}

export const useChaldeaStateMarger = (initialState: ChaldeaState) =>
  useCallback(
    (stored: ChaldeaState): ChaldeaState => {
      const state = migrateChaldeaState(stored)
      return state.all
        ? {
            ...Object.fromEntries(
              Object.entries(initialState).map(([id, { disabled }]) => [
                id,
                {
                  disabled,
                  targets: structuredClone(state.all.targets),
                },
              ])
            ),
            ...state,
          }
        : { ...initialState, ...state }
    },
    [initialState]
  )
