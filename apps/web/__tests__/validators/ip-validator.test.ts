import {
  validateIPAddress,
  validateCountryCode,
  validateStringField,
  validateNumberField,
  validateBooleanField,
  validateConnectionType,
  validateCoordinate,
  validateASN,
  validateTimezone,
  validateIPGeolocationData
} from '../../lib/validators/ip-validator'

describe('IP Validator', () => {
  describe('validateIPAddress', () => {
    it('should validate correct IPv4 addresses', () => {
      expect(validateIPAddress('192.168.1.1')).toBe('192.168.1.1')
      expect(validateIPAddress('8.8.8.8')).toBe('8.8.8.8')
      expect(validateIPAddress('255.255.255.255')).toBe('255.255.255.255')
      expect(validateIPAddress('0.0.0.0')).toBe('0.0.0.0')
    })

    it('should validate correct IPv6 addresses', () => {
      expect(validateIPAddress('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toBe('2001:0db8:85a3:0000:0000:8a2e:0370:7334')
      expect(validateIPAddress('::1')).toBe('::1')
      expect(validateIPAddress('fe80::1')).toBe('fe80::1')
    })

    it('should reject invalid IP addresses', () => {
      expect(validateIPAddress('256.1.1.1')).toBe('')
      expect(validateIPAddress('192.168.1')).toBe('')
      expect(validateIPAddress('not-an-ip')).toBe('')
      expect(validateIPAddress('')).toBe('')
      expect(validateIPAddress(null)).toBe('')
      expect(validateIPAddress(undefined)).toBe('')
      expect(validateIPAddress(123)).toBe('')
    })

    it('should handle whitespace', () => {
      expect(validateIPAddress('  192.168.1.1  ')).toBe('192.168.1.1')
    })
  })

  describe('validateCountryCode', () => {
    it('should validate correct country codes', () => {
      expect(validateCountryCode('US')).toBe('US')
      expect(validateCountryCode('CN')).toBe('CN')
      expect(validateCountryCode('jp')).toBe('JP') // lowercase should be converted
    })

    it('should reject invalid country codes', () => {
      expect(validateCountryCode('USA')).toBe('UN') // too long
      expect(validateCountryCode('U')).toBe('UN') // too short
      expect(validateCountryCode('12')).toBe('UN') // numbers
      expect(validateCountryCode('')).toBe('UN')
      expect(validateCountryCode(null)).toBe('UN')
      expect(validateCountryCode(123)).toBe('UN')
    })

    it('should handle whitespace', () => {
      expect(validateCountryCode('  us  ')).toBe('US')
    })
  })

  describe('validateStringField', () => {
    it('should validate and clean strings', () => {
      expect(validateStringField('hello')).toBe('hello')
      expect(validateStringField('  hello  ')).toBe('hello')
      expect(validateStringField('hello', 'default')).toBe('hello')
    })

    it('should use default for invalid inputs', () => {
      expect(validateStringField('', 'default')).toBe('default')
      expect(validateStringField(null, 'default')).toBe('default')
      expect(validateStringField(123, 'default')).toBe('default')
    })

    it('should truncate long strings', () => {
      const longString = 'a'.repeat(300)
      expect(validateStringField(longString, 'default', 100)).toBe('a'.repeat(100))
    })
  })

  describe('validateNumberField', () => {
    it('should validate numbers', () => {
      expect(validateNumberField(123)).toBe(123)
      expect(validateNumberField(123.45)).toBe(123.45)
      expect(validateNumberField('123')).toBe(123)
      expect(validateNumberField('123.45')).toBe(123.45)
    })

    it('should use default for invalid inputs', () => {
      expect(validateNumberField('not-a-number', 99)).toBe(99)
      expect(validateNumberField(NaN, 99)).toBe(99)
      expect(validateNumberField(Infinity, 99)).toBe(99)
      expect(validateNumberField(null, 99)).toBe(99)
    })
  })

  describe('validateBooleanField', () => {
    it('should validate booleans', () => {
      expect(validateBooleanField(true)).toBe(true)
      expect(validateBooleanField(false)).toBe(false)
    })

    it('should parse string booleans', () => {
      expect(validateBooleanField('true')).toBe(true)
      expect(validateBooleanField('TRUE')).toBe(true)
      expect(validateBooleanField('1')).toBe(true)
      expect(validateBooleanField('yes')).toBe(true)
      expect(validateBooleanField('false')).toBe(false)
      expect(validateBooleanField('FALSE')).toBe(false)
      expect(validateBooleanField('0')).toBe(false)
      expect(validateBooleanField('no')).toBe(false)
    })

    it('should parse number booleans', () => {
      expect(validateBooleanField(1)).toBe(true)
      expect(validateBooleanField(-1)).toBe(true)
      expect(validateBooleanField(0)).toBe(false)
    })

    it('should use default for invalid inputs', () => {
      expect(validateBooleanField('invalid', true)).toBe(true)
      expect(validateBooleanField(null, false)).toBe(false)
    })
  })

  describe('validateConnectionType', () => {
    it('should validate connection types', () => {
      expect(validateConnectionType('Residential')).toBe('Residential')
      expect(validateConnectionType('business')).toBe('Business') // case insensitive
      expect(validateConnectionType('HOSTING')).toBe('Hosting')
      expect(validateConnectionType('Mobile')).toBe('Mobile')
    })

    it('should default to Unknown for invalid types', () => {
      expect(validateConnectionType('InvalidType')).toBe('Unknown')
      expect(validateConnectionType('')).toBe('Unknown')
      expect(validateConnectionType(null)).toBe('Unknown')
      expect(validateConnectionType(123)).toBe('Unknown')
    })
  })

  describe('validateCoordinate', () => {
    it('should validate latitude coordinates', () => {
      expect(validateCoordinate(45.5, 'latitude')).toBe(45.5)
      expect(validateCoordinate(-45.5, 'latitude')).toBe(-45.5)
      expect(validateCoordinate(90, 'latitude')).toBe(90)
      expect(validateCoordinate(-90, 'latitude')).toBe(-90)
      expect(validateCoordinate('45.5', 'latitude')).toBe(45.5)
    })

    it('should validate longitude coordinates', () => {
      expect(validateCoordinate(120.5, 'longitude')).toBe(120.5)
      expect(validateCoordinate(-120.5, 'longitude')).toBe(-120.5)
      expect(validateCoordinate(180, 'longitude')).toBe(180)
      expect(validateCoordinate(-180, 'longitude')).toBe(-180)
    })

    it('should reject out-of-range coordinates', () => {
      expect(validateCoordinate(91, 'latitude')).toBeUndefined()
      expect(validateCoordinate(-91, 'latitude')).toBeUndefined()
      expect(validateCoordinate(181, 'longitude')).toBeUndefined()
      expect(validateCoordinate(-181, 'longitude')).toBeUndefined()
    })

    it('should handle invalid coordinate inputs', () => {
      expect(validateCoordinate('not-a-number', 'latitude')).toBeUndefined()
      expect(validateCoordinate(null, 'longitude')).toBeUndefined()
    })
  })

  describe('validateASN', () => {
    it('should validate ASN formats', () => {
      expect(validateASN('AS12345')).toBe('AS12345')
      expect(validateASN('as67890')).toBe('as67890')
      expect(validateASN('AS12345 Some Provider')).toBe('AS12345 Some Provider')
    })

    it('should add AS prefix to numeric ASNs', () => {
      expect(validateASN('12345')).toBe('AS12345')
    })

    it('should default to AS0 for invalid ASNs', () => {
      expect(validateASN('invalid-asn')).toBe('AS0')
      expect(validateASN('')).toBe('AS0')
      expect(validateASN(null)).toBe('AS0')
    })
  })

  describe('validateTimezone', () => {
    it('should validate timezone formats', () => {
      expect(validateTimezone('America/New_York')).toBe('America/New_York')
      expect(validateTimezone('Asia/Shanghai')).toBe('Asia/Shanghai')
      expect(validateTimezone('UTC')).toBe('UTC')
    })

    it('should default to UTC for invalid timezones', () => {
      expect(validateTimezone('invalid-timezone')).toBe('UTC')
      expect(validateTimezone('')).toBe('UTC')
      expect(validateTimezone(null)).toBe('UTC')
    })
  })

  describe('validateIPGeolocationData', () => {
    it('should validate complete IP geolocation data', () => {
      const inputData = {
        ip: '8.8.8.8',
        country: 'United States',
        countryCode: 'US',
        region: 'California',
        city: 'Mountain View',
        lat: 37.386,
        lon: -122.0838,
        timezone: 'America/Los_Angeles',
        isp: 'Google LLC',
        organization: 'Google Inc',
        asn: 'AS15169',
        proxy: false,
        vpn: false,
        tor: false
      }

      const result = validateIPGeolocationData(inputData)

      expect(result.publicIP).toBe('8.8.8.8')
      expect(result.country).toBe('United States')
      expect(result.countryCode).toBe('US')
      expect(result.city).toBe('Mountain View')
      expect(result.latitude).toBe(37.386)
      expect(result.longitude).toBe(-122.0838)
      expect(result.timezone).toBe('America/Los_Angeles')
      expect(result.isp).toBe('Google LLC')
      expect(result.org).toBe('Google Inc')
      expect(result.asn).toBe('AS15169')
      expect(result.location).toBe('Mountain View, California, United States')
      expect(result.proxy).toBe(false)
      expect(result.vpn).toBe(false)
      expect(result.tor).toBe(false)
    })

    it('should handle different API response formats', () => {
      // ipgeolocation.io format
      const ipGeoData = {
        ip: '1.1.1.1',
        country_name: 'Australia',
        country_code2: 'AU',
        state_prov: 'New South Wales',
        city: 'Sydney',
        latitude: '-33.8688',
        longitude: '151.2093',
        time_zone: { name: 'Australia/Sydney' },
        isp: 'Cloudflare',
        organization: 'APNIC',
        asn: 'AS13335',
        threat_types: ['vpn']
      }

      const result = validateIPGeolocationData(ipGeoData)
      
      expect(result.publicIP).toBe('1.1.1.1')
      expect(result.country).toBe('Australia')
      expect(result.countryCode).toBe('AU')
      expect(result.vpn).toBe(true)
    })

    it('should return default data for invalid input', () => {
      const result1 = validateIPGeolocationData(null)
      const result2 = validateIPGeolocationData({})
      const result3 = validateIPGeolocationData({ invalid: 'data' })

      expect(result1.publicIP).toBe('127.0.0.1')
      expect(result1.country).toBe('未知')
      expect(result2.publicIP).toBe('127.0.0.1')
      expect(result3.publicIP).toBe('127.0.0.1')
    })

    it('should handle malicious or oversized data', () => {
      const maliciousData = {
        ip: '8.8.8.8',
        country: 'A'.repeat(1000), // Very long string
        city: '<script>alert("xss")</script>',
        isp: 'Normal ISP',
        latitude: 999, // Out of range
        longitude: -999 // Out of range
      }

      const result = validateIPGeolocationData(maliciousData)

      expect(result.country.length).toBeLessThanOrEqual(100)
      expect(result.city).toBe('<script>alert("xss")</script>') // XSS protection should be handled at display level
      expect(result.latitude).toBeUndefined() // Out of range coordinates rejected
      expect(result.longitude).toBeUndefined()
    })
  })
})