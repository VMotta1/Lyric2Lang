import { describe, it, expect } from 'vitest'
import { parseLRC } from './lrc'

describe('parseLRC', () => {
  it('parses a standard LRC line into timestamp + text', () => {
    const result = parseLRC('[00:20.75] Si te quieres divertir')
    expect(result).toHaveLength(1)
    expect(result[0].timestamp).toBeCloseTo(20.75)
    expect(result[0].text).toBe('Si te quieres divertir')
    expect(result[0].embeddedTranslation).toBeNull()
  })

  it('parses embedded ^ translation', () => {
    const result = parseLRC('[00:20.75] Si te quieres divertir^If you want to have fun')
    expect(result[0].text).toBe('Si te quieres divertir')
    expect(result[0].embeddedTranslation).toBe('If you want to have fun')
  })

  it('converts mm:ss.xx to total seconds correctly', () => {
    const result = parseLRC('[01:05.30] test line')
    expect(result[0].timestamp).toBeCloseTo(65.30)
  })

  it('skips empty lyric lines', () => {
    const raw = '[00:02.69] \n[00:20.75] Real line'
    const result = parseLRC(raw)
    expect(result).toHaveLength(1)
    expect(result[0].text).toBe('Real line')
  })

  it('skips metadata tags (no text content)', () => {
    const raw = '[ti:Song Title]\n[00:10.00] Actual lyric'
    const result = parseLRC(raw)
    expect(result).toHaveLength(1)
    expect(result[0].text).toBe('Actual lyric')
  })

  it('sorts lines by timestamp', () => {
    const raw = '[00:30.00] Second\n[00:10.00] First'
    const result = parseLRC(raw)
    expect(result[0].text).toBe('First')
    expect(result[1].text).toBe('Second')
  })

  it('parses multiple lines and returns correct count', () => {
    const raw = [
      '[00:05.89] Line one',
      '[00:08.31] Line two',
      '[00:11.23] Line three',
    ].join('\n')
    const result = parseLRC(raw)
    expect(result).toHaveLength(3)
  })
})
