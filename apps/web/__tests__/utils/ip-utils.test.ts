import {
  isValidIPv4,
  isValidIPv6,
  maskIP,
  getIPType,
  isLocalIP,
  formatIPDisplay
} from '../../lib/utils/ip-utils'

describe('ip-utils', () => {
  describe('isValidIPv4', () => {
    it('should validate correct IPv4 addresses', () => {
      expect(isValidIPv4('192.168.1.1')).toBe(true)
      expect(isValidIPv4('10.0.0.1')).toBe(true)
      expect(isValidIPv4('172.16.0.1')).toBe(true)
      expect(isValidIPv4('8.8.8.8')).toBe(true)
      expect(isValidIPv4('255.255.255.255')).toBe(true)
      expect(isValidIPv4('0.0.0.0')).toBe(true)
    })

    it('should reject invalid IPv4 addresses', () => {
      expect(isValidIPv4('256.1.1.1')).toBe(false)
      expect(isValidIPv4('192.168.1')).toBe(false)
      expect(isValidIPv4('192.168.1.1.1')).toBe(false)
      expect(isValidIPv4('192.168.-1.1')).toBe(false)
      expect(isValidIPv4('192.168.1.256')).toBe(false)
      expect(isValidIPv4('')).toBe(false)
      expect(isValidIPv4('not-an-ip')).toBe(false)
    })

    it('should handle null/undefined input', () => {
      expect(isValidIPv4(null as any)).toBe(false)
      expect(isValidIPv4(undefined as any)).toBe(false)
    })
  })

  describe('isValidIPv6', () => {
    it('should validate correct IPv6 addresses', () => {
      expect(isValidIPv6('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toBe(true)
      expect(isValidIPv6('2001:db8:85a3::8a2e:370:7334')).toBe(true)
      expect(isValidIPv6('::1')).toBe(true)
      expect(isValidIPv6('fe80::1')).toBe(true)
      expect(isValidIPv6('::')).toBe(true)
    })

    it('should reject invalid IPv6 addresses', () => {
      expect(isValidIPv6('not-an-ip')).toBe(false)
      expect(isValidIPv6('')).toBe(false)
      expect(isValidIPv6('192.168.1.1')).toBe(false)
      expect(isValidIPv6('2001:0db8:85a3::8a2e::7334')).toBe(false)
    })

    it('should handle null/undefined input', () => {
      expect(isValidIPv6(null as any)).toBe(false)
      expect(isValidIPv6(undefined as any)).toBe(false)
    })
  })

  describe('maskIP', () => {
    it('should mask IPv4 addresses correctly', () => {
      expect(maskIP('192.168.1.100', false)).toBe('192.168.XX.XXX')
      expect(maskIP('10.0.0.5', false)).toBe('10.0.XX.XXX')
      expect(maskIP('8.8.8.8', false)).toBe('8.8.XX.XXX')
    })

    it('should not mask when showAll is true', () => {
      expect(maskIP('192.168.1.100', true)).toBe('192.168.1.100')
      expect(maskIP('10.0.0.5', true)).toBe('10.0.0.5')
    })

    it('should mask IPv6 addresses correctly', () => {
      const ipv6 = '2001:0db8:85a3:0000:0000:8a2e:0370:7334'
      const masked = maskIP(ipv6, false)
      expect(masked).toContain('xxxx:')
      expect(masked).not.toBe(ipv6)
    })

    it('should handle invalid IPs', () => {
      expect(maskIP('', false)).toBe('')
      expect(maskIP('not-an-ip', false)).toBe('not-an-ip')
    })
  })

  describe('getIPType', () => {
    it('should identify IPv4 private addresses', () => {
      expect(getIPType('192.168.1.1')).toEqual({
        version: 'IPv4',
        type: 'private',
        isPrivate: true
      })
      expect(getIPType('10.0.0.1')).toEqual({
        version: 'IPv4',
        type: 'private',
        isPrivate: true
      })
      expect(getIPType('172.16.0.1')).toEqual({
        version: 'IPv4',
        type: 'private',
        isPrivate: true
      })
      expect(getIPType('127.0.0.1')).toEqual({
        version: 'IPv4',
        type: 'private',
        isPrivate: true
      })
    })

    it('should identify IPv4 public addresses', () => {
      expect(getIPType('8.8.8.8')).toEqual({
        version: 'IPv4',
        type: 'public',
        isPrivate: false
      })
      expect(getIPType('1.1.1.1')).toEqual({
        version: 'IPv4',
        type: 'public',
        isPrivate: false
      })
    })

    it('should identify IPv6 addresses', () => {
      expect(getIPType('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toEqual({
        version: 'IPv6',
        type: 'public',
        isPrivate: false
      })
      expect(getIPType('::1')).toEqual({
        version: 'IPv6',
        type: 'private',
        isPrivate: true
      })
      expect(getIPType('fe80::1')).toEqual({
        version: 'IPv6',
        type: 'private',
        isPrivate: true
      })
    })

    it('should handle unknown IPs', () => {
      expect(getIPType('not-an-ip')).toEqual({
        version: 'unknown',
        type: 'unknown',
        isPrivate: false
      })
      expect(getIPType('')).toEqual({
        version: 'unknown',
        type: 'unknown',
        isPrivate: false
      })
    })
  })

  describe('isLocalIP', () => {
    it('should identify local/private IPs', () => {
      expect(isLocalIP('192.168.1.1')).toBe(true)
      expect(isLocalIP('10.0.0.1')).toBe(true)
      expect(isLocalIP('172.16.0.1')).toBe(true)
      expect(isLocalIP('127.0.0.1')).toBe(true)
      expect(isLocalIP('::1')).toBe(true)
      expect(isLocalIP('localhost')).toBe(true)
    })

    it('should identify public IPs', () => {
      expect(isLocalIP('8.8.8.8')).toBe(false)
      expect(isLocalIP('1.1.1.1')).toBe(false)
      expect(isLocalIP('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toBe(false)
    })

    it('should handle empty/invalid input', () => {
      expect(isLocalIP('')).toBe(false)
      expect(isLocalIP('not-an-ip')).toBe(false)
    })
  })

  describe('formatIPDisplay', () => {
    it('should format IP display with default options', () => {
      const result = formatIPDisplay('192.168.1.1')
      expect(result).toEqual({
        display: '192.168.1.1',
        type: '',
        version: '',
        masked: false,
        isPrivate: true
      })
    })

    it('should format IP display with masking', () => {
      const result = formatIPDisplay('192.168.1.1', { mask: true })
      expect(result).toEqual({
        display: '192.168.XX.XXX',
        type: '',
        version: '',
        masked: true,
        isPrivate: true
      })
    })

    it('should format IP display with type and version', () => {
      const result = formatIPDisplay('8.8.8.8', { showType: true, showVersion: true })
      expect(result).toEqual({
        display: '8.8.8.8',
        type: 'public',
        version: 'IPv4',
        masked: false,
        isPrivate: false
      })
    })

    it('should handle empty IP', () => {
      const result = formatIPDisplay('')
      expect(result).toEqual({
        display: '',
        type: '',
        version: '',
        masked: false
      })
    })
  })
})