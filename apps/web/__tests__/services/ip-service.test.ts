import { getCurrentIPInfo } from '../../lib/services/ip-service'

// Mock fetch
global.fetch = jest.fn()
const mockFetch = fetch as jest.MockedFunction<typeof fetch>

describe('IP Service Integration Tests', () => {
  beforeEach(() => {
    mockFetch.mockClear()
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should fetch IP data from ip-api.com successfully', async () => {
    const mockResponse = {
      status: 'success',
      country: 'China',
      countryCode: 'CN',
      region: 'Beijing',
      city: 'Beijing',
      lat: 39.9042,
      lon: 116.4074,
      timezone: 'Asia/Shanghai',
      isp: 'China Telecom',
      org: 'China Telecom',
      as: 'AS4134 China Telecom',
      proxy: false,
      query: '202.96.134.133'
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    } as Response)

    const result = await getCurrentIPInfo()

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    expect(result.data?.publicIP).toBe('202.96.134.133')
    expect(result.data?.country).toBe('China')
    expect(result.data?.countryCode).toBe('CN')
    expect(result.data?.city).toBe('Beijing')
    expect(result.data?.proxy).toBe(false)
    expect(result.data?.vpn).toBe(false)
  })

  it('should return fallback data when all APIs fail', async () => {
    // Mock all API calls to fail
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500
    } as Response)

    const result = await getCurrentIPInfo()

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    expect(result.data?.publicIP).toBe('192.168.1.100')
    expect(result.data?.country).toBe('未知')
    expect(result.provider).toBe('fallback')
  })

  it('should handle API response errors gracefully', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'))

    const result = await getCurrentIPInfo()

    // Should still succeed with fallback data
    expect(result.success).toBe(true)
    expect(result.data?.publicIP).toBe('192.168.1.100')
  })

  it('should detect connection types correctly', async () => {
    const mockResponse = {
      status: 'success',
      country: 'United States',
      countryCode: 'US',
      region: 'Virginia',
      city: 'Ashburn',
      isp: 'Amazon Web Services',
      org: 'AWS Hosting Services',
      as: 'AS14618',
      query: '52.94.76.1'
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    } as Response)

    const result = await getCurrentIPInfo()

    expect(result.success).toBe(true)
    expect(result.data?.type).toBe('Hosting')
  })

  it('should parse IP geolocation response correctly', async () => {
    const mockIPGeoResponse = {
      ip: '8.8.8.8',
      country_name: 'United States',
      country_code2: 'US',
      state_prov: 'California',
      city: 'Mountain View',
      latitude: '37.386',
      longitude: '-122.0838',
      time_zone: { name: 'America/Los_Angeles' },
      isp: 'Google LLC',
      organization: 'Google Inc',
      asn: 'AS15169',
      threat_types: []
    }

    // First API (ip-api) fails, second (ipinfo) fails, third (ipgeolocation) succeeds
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response)
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockIPGeoResponse
      } as Response)

    const result = await getCurrentIPInfo()

    expect(result.success).toBe(true)
    expect(result.data?.publicIP).toBe('8.8.8.8')
    expect(result.data?.country).toBe('United States')
    expect(result.data?.latitude).toBe(37.386)
    expect(result.provider).toBe('ipgeolocation.io')
  })
})