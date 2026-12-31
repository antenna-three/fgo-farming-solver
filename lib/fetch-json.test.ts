import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchJson, HttpError } from './fetch-json'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchJson', () => {
  it('parses successful JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('{"ok":true}'))
    )
    await expect(fetchJson('https://example.test')).resolves.toEqual({
      ok: true,
    })
  })

  it('does not retry permanent HTTP failures', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('{}', { status: 404 }))
    vi.stubGlobal('fetch', fetch)
    await expect(fetchJson('https://example.test')).rejects.toMatchObject({
      status: 404,
    })
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('retries transient HTTP failures', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response('{}', { status: 503 }))
      .mockResolvedValueOnce(new Response('{"ok":true}'))
    vi.stubGlobal('fetch', fetch)
    await expect(fetchJson('https://example.test')).resolves.toEqual({
      ok: true,
    })
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('stops at the configured retry limit', async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError('network'))
    vi.stubGlobal('fetch', fetch)
    await expect(
      fetchJson('https://example.test', { retries: 1 })
    ).rejects.toThrow('network')
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('does not retry malformed JSON', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('not json'))
    vi.stubGlobal('fetch', fetch)
    await expect(fetchJson('https://example.test')).rejects.toBeInstanceOf(
      SyntaxError
    )
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('rejects unretried HTTP errors as HttpError', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('{}', { status: 429 }))
    )
    await expect(
      fetchJson('https://example.test', { retries: 0 })
    ).rejects.toBeInstanceOf(HttpError)
  })
})
