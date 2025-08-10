import {
  getFlagEmoji,
  getCountryCode,
  getFlagEmojiByCountryName,
  isValidCountryCode,
  getCountryInfo,
  extractCountryFromLocation
} from '../../lib/utils/country-utils'

describe('country-utils', () => {
  describe('getFlagEmoji', () => {
    it('should convert valid country codes to flag emojis', () => {
      expect(getFlagEmoji('US')).toBe('🇺🇸')
      expect(getFlagEmoji('CN')).toBe('🇨🇳')
      expect(getFlagEmoji('GB')).toBe('🇬🇧')
      expect(getFlagEmoji('JP')).toBe('🇯🇵')
      expect(getFlagEmoji('DE')).toBe('🇩🇪')
    })

    it('should handle lowercase country codes', () => {
      expect(getFlagEmoji('us')).toBe('🇺🇸')
      expect(getFlagEmoji('cn')).toBe('🇨🇳')
      expect(getFlagEmoji('gb')).toBe('🇬🇧')
    })

    it('should return white flag for invalid codes', () => {
      expect(getFlagEmoji('')).toBe('🏳️')
      expect(getFlagEmoji('U')).toBe('🏳️')
      expect(getFlagEmoji('USA')).toBe('🏳️')
      expect(getFlagEmoji('12')).toBe('🏳️')
      expect(getFlagEmoji('U1')).toBe('🏳️')
    })

    it('should handle null/undefined input', () => {
      expect(getFlagEmoji(null as any)).toBe('🏳️')
      expect(getFlagEmoji(undefined as any)).toBe('🏳️')
    })
  })

  describe('getCountryCode', () => {
    it('should return correct country codes for Chinese names', () => {
      expect(getCountryCode('中国')).toBe('CN')
      expect(getCountryCode('美国')).toBe('US')
      expect(getCountryCode('英国')).toBe('GB')
      expect(getCountryCode('日本')).toBe('JP')
      expect(getCountryCode('德国')).toBe('DE')
    })

    it('should handle special regions', () => {
      expect(getCountryCode('香港特别行政区')).toBe('HK')
      expect(getCountryCode('香港')).toBe('HK')
      expect(getCountryCode('台湾')).toBe('TW')
    })

    it('should handle normalization of country names', () => {
      expect(getCountryCode('香港特别行政区')).toBe('HK')
    })

    it('should return empty string for unknown countries', () => {
      expect(getCountryCode('未知国家')).toBe('')
      expect(getCountryCode('')).toBe('')
    })
  })

  describe('getFlagEmojiByCountryName', () => {
    it('should convert country names to flag emojis', () => {
      expect(getFlagEmojiByCountryName('中国')).toBe('🇨🇳')
      expect(getFlagEmojiByCountryName('美国')).toBe('🇺🇸')
      expect(getFlagEmojiByCountryName('香港特别行政区')).toBe('🇭🇰')
    })

    it('should return white flag for unknown country names', () => {
      expect(getFlagEmojiByCountryName('未知国家')).toBe('🏳️')
      expect(getFlagEmojiByCountryName('')).toBe('🏳️')
    })
  })

  describe('isValidCountryCode', () => {
    it('should validate correct country codes', () => {
      expect(isValidCountryCode('US')).toBe(true)
      expect(isValidCountryCode('CN')).toBe(true)
      expect(isValidCountryCode('GB')).toBe(true)
    })

    it('should handle lowercase codes', () => {
      expect(isValidCountryCode('us')).toBe(true)
      expect(isValidCountryCode('cn')).toBe(true)
    })

    it('should reject invalid codes', () => {
      expect(isValidCountryCode('USA')).toBe(false)
      expect(isValidCountryCode('U')).toBe(false)
      expect(isValidCountryCode('')).toBe(false)
      expect(isValidCountryCode('12')).toBe(false)
      expect(isValidCountryCode('U1')).toBe(false)
    })
  })

  describe('getCountryInfo', () => {
    it('should return complete country info for valid countries', () => {
      const info = getCountryInfo('中国')
      expect(info).toEqual({
        name: '中国',
        code: 'CN',
        flag: '🇨🇳',
        isValid: true
      })
    })

    it('should return invalid info for unknown countries', () => {
      const info = getCountryInfo('未知国家')
      expect(info).toEqual({
        name: '未知国家',
        code: '',
        flag: '🏳️',
        isValid: false
      })
    })
  })

  describe('extractCountryFromLocation', () => {
    it('should extract country from simple location strings', () => {
      const result = extractCountryFromLocation('中国')
      expect(result.code).toBe('CN')
      expect(result.flag).toBe('🇨🇳')
    })

    it('should extract country from complex location strings', () => {
      const result = extractCountryFromLocation('香港特别行政区, 中国')
      expect(result.name).toBe('香港特别行政区')
      expect(result.code).toBe('HK')
      expect(result.flag).toBe('🇭🇰')
    })

    it('should handle special cases', () => {
      expect(extractCountryFromLocation('香港').code).toBe('HK')
      expect(extractCountryFromLocation('Hong Kong').code).toBe('HK')
      expect(extractCountryFromLocation('Taiwan').code).toBe('TW')
    })

    it('should handle empty or invalid input', () => {
      const result = extractCountryFromLocation('')
      expect(result).toEqual({
        name: '',
        code: '',
        flag: '🏳️',
        isValid: false
      })
    })
  })
})