/**
 * IP地理位置服务
 * 集成多个免费的IP地理位置API服务
 */

import { validateIPGeolocationData, SafeIPGeolocationData } from '../validators/ip-validator'

export interface IPGeolocationData {
  publicIP: string
  ipv6?: string
  country: string
  countryCode: string
  region: string
  city: string
  location: string
  latitude?: number
  longitude?: number
  timezone: string
  isp: string
  org?: string
  asn: string
  type: 'Residential' | 'Business' | 'Hosting' | 'Mobile' | 'Unknown'
  proxy: boolean
  vpn: boolean
  tor: boolean
  hostname?: string
}

export interface IPServiceResponse {
  success: boolean
  data?: IPGeolocationData
  error?: string
  provider?: string
}

/**
 * 使用多个免费API服务获取IP地理位置信息
 * 按优先级依次尝试，确保可靠性
 */
export class IPGeolocationService {
  private static instance: IPGeolocationService
  private cache = new Map<string, { data: IPGeolocationData; timestamp: number }>()
  private readonly CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存

  static getInstance(): IPGeolocationService {
    if (!this.instance) {
      this.instance = new IPGeolocationService()
    }
    return this.instance
  }

  // 用于测试的清理方法
  static clearInstance(): void {
    this.instance = undefined as any
  }

  // 清理缓存
  clearCache(): void {
    this.cache.clear()
  }

  /**
   * 获取当前用户的IP地理位置信息
   */
  async getCurrentIPInfo(): Promise<IPServiceResponse> {
    try {
      // 尝试多个服务，按可靠性排序
      const services = [
        () => this.fetchFromIPAPI(),
        () => this.fetchFromIPInfo(),
        () => this.fetchFromIPGeolocation(),
        () => this.fetchFromCloudflare()
      ]

      for (const service of services) {
        try {
          const result = await service()
          if (result.success && result.data) {
            return result
          }
        } catch (error) {
          console.warn('IP service failed, trying next...', error)
          continue
        }
      }

      // 如果所有服务都失败，返回默认数据
      return this.getFallbackData()
    } catch (error) {
      console.error('All IP services failed:', error)
      return {
        success: false,
        error: 'Unable to fetch IP information'
      }
    }
  }

  /**
   * ip-api.com - 免费，1000次/月
   */
  private async fetchFromIPAPI(): Promise<IPServiceResponse> {
    const cacheKey = 'ipapi'
    const cached = this.getFromCache(cacheKey)
    if (cached) return { success: true, data: cached, provider: 'ip-api.com' }

    const response = await fetch('http://ip-api.com/json/?fields=status,message,country,countryCode,region,city,lat,lon,timezone,isp,org,as,proxy,query', {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    })

    if (!response.ok) {
      throw new Error(`IP-API request failed: ${response.status}`)
    }

    const data = await response.json()
    
    if (data.status === 'fail') {
      throw new Error(data.message)
    }

    // 使用验证器确保数据安全
    const validatedData = validateIPGeolocationData({
      ...data,
      ip: data.query, // ip-api使用query字段
      as: data.as
    })
    
    const ipData: IPGeolocationData = {
      ...validatedData,
      type: this.determineConnectionType(validatedData.isp, validatedData.org)
    }

    this.setCache(cacheKey, ipData)
    return { success: true, data: ipData, provider: 'ip-api.com' }
  }

  /**
   * ipinfo.io - 免费，1000次/月
   */
  private async fetchFromIPInfo(): Promise<IPServiceResponse> {
    const cacheKey = 'ipinfo'
    const cached = this.getFromCache(cacheKey)
    if (cached) return { success: true, data: cached, provider: 'ipinfo.io' }

    const response = await fetch('https://ipinfo.io/json', {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    })

    if (!response.ok) {
      throw new Error(`IPInfo request failed: ${response.status}`)
    }

    const data = await response.json()

    const [lat, lng] = (data.loc || '').split(',')

    // 使用验证器确保数据安全
    const validatedData = validateIPGeolocationData({
      ...data,
      latitude: lat,
      longitude: lng,
      country: data.country === 'CN' ? '中国' : this.getCountryName(data.country),
      countryCode: data.country,
      isp: data.org || 'Unknown ISP',
      asn: data.org?.match(/AS\d+/) ? data.org.match(/AS\d+/)?.[0] || '' : ''
    })

    const ipData: IPGeolocationData = {
      ...validatedData,
      type: this.determineConnectionType(validatedData.org || validatedData.isp)
    }

    this.setCache(cacheKey, ipData)
    return { success: true, data: ipData, provider: 'ipinfo.io' }
  }

  /**
   * ipgeolocation.io - 免费，1000次/月
   */
  private async fetchFromIPGeolocation(): Promise<IPServiceResponse> {
    const cacheKey = 'ipgeolocation'
    const cached = this.getFromCache(cacheKey)
    if (cached) return { success: true, data: cached, provider: 'ipgeolocation.io' }

    const response = await fetch('https://api.ipgeolocation.io/ipgeo', {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    })

    if (!response.ok) {
      throw new Error(`IPGeolocation request failed: ${response.status}`)
    }

    const data = await response.json()

    // 使用验证器确保数据安全
    const validatedData = validateIPGeolocationData(data)

    const ipData: IPGeolocationData = {
      ...validatedData,
      type: this.determineConnectionType(validatedData.isp, validatedData.org)
    }

    this.setCache(cacheKey, ipData)
    return { success: true, data: ipData, provider: 'ipgeolocation.io' }
  }

  /**
   * Cloudflare - 获取基础IP信息
   */
  private async fetchFromCloudflare(): Promise<IPServiceResponse> {
    const cacheKey = 'cloudflare'
    const cached = this.getFromCache(cacheKey)
    if (cached) return { success: true, data: cached, provider: 'cloudflare' }

    const response = await fetch('https://cloudflare.com/cdn-cgi/trace', {
      method: 'GET'
    })

    if (!response.ok) {
      throw new Error(`Cloudflare request failed: ${response.status}`)
    }

    const text = await response.text()
    const data: Record<string, string> = {}
    
    text.split('\n').forEach(line => {
      const [key, value] = line.split('=')
      if (key && value) data[key] = value
    })

    // 使用验证器确保数据安全
    const validatedData = validateIPGeolocationData({
      ip: data.ip,
      country: this.getCountryName(data.loc),
      countryCode: data.loc,
      region: '',
      city: '',
      timezone: 'UTC',
      isp: 'Unknown ISP',
      asn: '',
      type: 'Unknown'
    })

    const ipData: IPGeolocationData = {
      ...validatedData,
      type: 'Unknown'
    }

    this.setCache(cacheKey, ipData)
    return { success: true, data: ipData, provider: 'cloudflare' }
  }

  /**
   * 缓存管理
   */
  private getFromCache(key: string): IPGeolocationData | null {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data
    }
    this.cache.delete(key)
    return null
  }

  private setCache(key: string, data: IPGeolocationData): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    })
  }

  /**
   * 根据ISP信息判断连接类型
   */
  private determineConnectionType(isp?: string, org?: string): IPGeolocationData['type'] {
    const provider = `${isp} ${org}`.toLowerCase()
    
    if (provider.includes('hosting') || provider.includes('server') || provider.includes('cloud')) {
      return 'Hosting'
    }
    if (provider.includes('mobile') || provider.includes('cellular')) {
      return 'Mobile'
    }
    if (provider.includes('business') || provider.includes('enterprise')) {
      return 'Business'
    }
    if (provider.includes('residential') || provider.includes('broadband')) {
      return 'Residential'
    }
    
    return 'Unknown'
  }

  /**
   * 国家代码转国家名称
   */
  private getCountryName(code?: string): string {
    const countries: Record<string, string> = {
      'CN': '中国',
      'US': '美国',
      'JP': '日本',
      'KR': '韩国',
      'HK': '香港特别行政区',
      'TW': '台湾',
      'SG': '新加坡',
      'GB': '英国',
      'DE': '德国',
      'FR': '法国',
      'CA': '加拿大',
      'AU': '澳大利亚'
    }
    return countries[code || ''] || code || 'Unknown'
  }

  /**
   * 备用数据（当所有API都失败时）
   */
  private getFallbackData(): IPServiceResponse {
    const fallbackData: IPGeolocationData = {
      publicIP: '192.168.1.100',
      country: '未知',
      countryCode: 'UN',
      region: '未知地区',
      city: '未知城市',
      location: '位置信息获取失败',
      timezone: 'UTC',
      isp: '未知ISP',
      asn: 'AS0',
      type: 'Unknown',
      proxy: false,
      vpn: false,
      tor: false
    }

    return {
      success: true,
      data: fallbackData,
      provider: 'fallback'
    }
  }
}

/**
 * 获取当前IP地理位置信息的便捷函数
 */
export async function getCurrentIPInfo(): Promise<IPServiceResponse> {
  return IPGeolocationService.getInstance().getCurrentIPInfo()
}