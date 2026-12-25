import { afterEach, describe, expect, it, vi } from 'vitest'
import { getUserInfo } from '~/api'
import { useBiliCookie } from '~/features/shell/useBiliCookie'

vi.mock('~/api', () => ({ getUserInfo: vi.fn() }))

describe('player startup', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('loads the user without copying Bilibili cookies to www', async () => {
    const cookies = {
      getAll: vi.fn((_filter, callback) => callback([{ name: 'bili_jct', path: '/', domain: '.bilibili.com', value: 'test' }])),
      set: vi.fn(),
    }
    vi.stubGlobal('chrome', { cookies })
    vi.mocked(getUserInfo).mockResolvedValueOnce({ data: { mid: 123 } })
    const { userInfo, ready, loadUserInfo } = useBiliCookie()
    expect(ready.value).toBe(false)
    await loadUserInfo()
    expect(userInfo.value).toEqual({ mid: 123 })
    expect(ready.value).toBe(true)
    expect(cookies.set).not.toHaveBeenCalled()
    expect(cookies.getAll).not.toHaveBeenCalled()
  })

  it('finishes startup even if the user request fails', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.mocked(getUserInfo).mockRejectedValueOnce(new Error('offline'))
    const { userInfo, ready, loadUserInfo } = useBiliCookie()
    await loadUserInfo()
    expect(ready.value).toBe(true)
    expect(userInfo.value).toEqual({})
  })
})
