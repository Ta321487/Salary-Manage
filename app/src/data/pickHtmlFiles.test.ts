import { describe, expect, it } from 'vitest'
import { isHtmlFile, isUnreliableFolderUa, supportsFolderPickUi } from './pickHtmlFiles'

describe('pickHtmlFiles', () => {
  it('accepts html by extension even when type empty', () => {
    const f = new File(['<html></html>'], 'a.html', { type: '' })
    expect(isHtmlFile(f)).toBe(true)
  })

  it('flags Xiaomi / OEM shells as unreliable for folder pick', () => {
    expect(
      isUnreliableFolderUa(
        'Mozilla/5.0 (Linux; U; Android 13; zh-CN; Mi 10 Build) MiuiBrowser/13.0 Chrome/100.0',
      ),
    ).toBe(true)
    expect(
      isUnreliableFolderUa(
        'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36',
      ),
    ).toBe(false)
  })

  it('hides folder UI on Android without showDirectoryPicker', () => {
    expect(
      supportsFolderPickUi(
        'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/100.0 Mobile Safari/537.36',
      ),
    ).toBe(false)
  })
})
