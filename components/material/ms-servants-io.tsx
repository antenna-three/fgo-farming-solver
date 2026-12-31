import { Input } from '@chakra-ui/react'
import {
  ChangeEventHandler,
  Dispatch,
  SetStateAction,
  useCallback,
  useMemo,
} from 'react'
import { ChaldeaState } from '../../hooks/create-chaldea-state'
import { decodeMsServants, encodeMsServants } from '../../lib/ms-servants-code'
import { useSelectOnFocus } from '../../hooks/use-select-on-focus'
import { Servant } from '../../interfaces/atlas-academy'

export const MsServantsIo = ({
  servants,
  state,
  setState,
}: {
  servants: Servant[]
  state: ChaldeaState
  setState: Dispatch<SetStateAction<ChaldeaState>>
}) => {
  const msServants = useMemo(
    () => encodeMsServants(servants, state),
    [servants, state]
  )
  const strMsServants = useMemo(
    () => (msServants.length == 0 ? '' : JSON.stringify(msServants)),
    [msServants]
  )
  const handleChange: ChangeEventHandler<
    HTMLInputElement | HTMLTextAreaElement
  > = useCallback(
    (event) => {
      const { value } = event.currentTarget
      if (!value) {
        setState((state) =>
          Object.fromEntries(
            Object.entries(state).map(([id, { targets }]) => [
              id,
              { disabled: true, targets },
            ])
          )
        )
        return
      }
      try {
        const parsed: unknown = JSON.parse(value)
        setState(
          (previous) => decodeMsServants(parsed, servants, previous) ?? previous
        )
      } catch {
        // Ignore incomplete or malformed codes while editing.
      }
    },
    [servants, setState]
  )
  const selectOnFocus = useSelectOnFocus()

  return (
    <Input
      type="text"
      value={strMsServants}
      onChange={handleChange}
      onFocus={selectOnFocus}
    />
  )
}
