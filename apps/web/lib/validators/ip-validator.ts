/**
 * IP地理位置数据验证器
 * 确保从外部API获取的数据符合预期格式
 */

/**
 * 验证IP地址格式
 */
export function validateIPAddress(ip: unknown): string {
  if (typeof ip !== 'string' || !ip.trim()) {
    return ''
  }

  const cleanIP = ip.trim()
  
  // IPv4 验证
  const ipv4Regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/
  
  // IPv6 验证（简化版）
  const ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/
  
  if (ipv4Regex.test(cleanIP) || ipv6Regex.test(cleanIP)) {
    return cleanIP
  }
  
  return ''
}

/**
 * 验证国家代码格式
 */
export function validateCountryCode(code: unknown): string {
  if (typeof code !== 'string' || !code.trim()) {
    return 'UN'
  }
  
  const cleanCode = code.trim().toUpperCase()
  
  // 必须是2位字母
  if (/^[A-Z]{2}$/.test(cleanCode)) {
    return cleanCode
  }
  
  return 'UN'
}

/**
 * 验证字符串字段
 */
export function validateStringField(value: unknown, defaultValue = '', maxLength = 255): string {
  if (typeof value !== 'string') {
    return defaultValue
  }
  
  const cleanValue = value.trim()
  
  if (cleanValue.length === 0) {
    return defaultValue
  }
  
  if (cleanValue.length > maxLength) {
    return cleanValue.substring(0, maxLength)
  }
  
  return cleanValue
}

/**
 * 验证数字字段
 */
export function validateNumberField(value: unknown, defaultValue = 0): number {
  if (typeof value === 'number' && !isNaN(value) && isFinite(value)) {
    return value
  }
  
  if (typeof value === 'string') {
    const parsed = parseFloat(value.trim())
    if (!isNaN(parsed) && isFinite(parsed)) {
      return parsed
    }
  }
  
  return defaultValue
}

/**
 * 验证布尔字段
 */
export function validateBooleanField(value: unknown, defaultValue = false): boolean {
  if (typeof value === 'boolean') {
    return value
  }
  
  if (typeof value === 'string') {
    const lower = value.toLowerCase().trim()
    if (lower === 'true' || lower === '1' || lower === 'yes') {
      return true
    }
    if (lower === 'false' || lower === '0' || lower === 'no') {
      return false
    }
  }
  
  if (typeof value === 'number') {
    return value !== 0
  }
  
  return defaultValue
}

/**
 * 验证连接类型
 */
export function validateConnectionType(type: unknown): 'Residential' | 'Business' | 'Hosting' | 'Mobile' | 'Unknown' {
  const validTypes = ['Residential', 'Business', 'Hosting', 'Mobile', 'Unknown'] as const
  
  if (typeof type === 'string') {
    const cleanType = type.trim()
    // 检查是否为有效类型（忽略大小写）
    const found = validTypes.find(t => t.toLowerCase() === cleanType.toLowerCase())
    if (found) {
      return found
    }
  }
  
  return 'Unknown'
}

/**
 * 验证坐标值
 */
export function validateCoordinate(value: unknown, type: 'latitude' | 'longitude'): number | undefined {
  const num = validateNumberField(value, NaN)
  
  if (isNaN(num)) {
    return undefined
  }
  
  if (type === 'latitude') {
    // 纬度范围: -90 到 90
    if (num >= -90 && num <= 90) {
      return num
    }
  } else {
    // 经度范围: -180 到 180
    if (num >= -180 && num <= 180) {
      return num
    }
  }
  
  return undefined
}

/**
 * 验证ASN格式
 */
export function validateASN(asn: unknown): string {
  const asnString = validateStringField(asn, '')
  
  if (!asnString) {
    return 'AS0'
  }
  
  // 移除多余的空格和标准化格式
  const cleaned = asnString.replace(/\s+/g, ' ').trim()
  
  // 检查是否包含AS前缀
  if (/^AS\d+/i.test(cleaned)) {
    return cleaned
  }
  
  // 如果只是数字，添加AS前缀
  if (/^\d+$/.test(cleaned)) {
    return `AS${cleaned}`
  }
  
  // 如果格式不匹配，返回默认值
  return 'AS0'
}

/**
 * 验证时区格式
 */
export function validateTimezone(timezone: unknown): string {
  const tzString = validateStringField(timezone, 'UTC')
  
  if (!tzString) {
    return 'UTC'
  }
  
  // 简单的时区格式验证
  if (/^[A-Za-z_]+\/[A-Za-z_]+$/.test(tzString) || tzString === 'UTC') {
    return tzString
  }
  
  return 'UTC'
}

/**
 * IP地理位置数据安全验证器
 */
export interface SafeIPGeolocationData {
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

/**
 * 验证并清理IP地理位置数据
 */
export function validateIPGeolocationData(data: any): SafeIPGeolocationData {
  if (!data || typeof data !== 'object') {
    return createDefaultIPData()
  }
  
  const publicIP = validateIPAddress(data.publicIP || data.ip || data.query)
  if (!publicIP) {
    return createDefaultIPData()
  }
  
  const country = validateStringField(data.country || data.country_name, '未知国家', 100)
  const countryCode = validateCountryCode(data.countryCode || data.country_code2 || data.country_code)
  const region = validateStringField(data.region || data.state_prov, '未知地区', 100)
  const city = validateStringField(data.city, '未知城市', 100)
  
  const validated: SafeIPGeolocationData = {
    publicIP,
    ipv6: validateStringField(data.ipv6, '', 45), // IPv6最大长度45字符
    country,
    countryCode,
    region,
    city,
    location: `${city}, ${region}, ${country}`,
    latitude: validateCoordinate(data.latitude || data.lat, 'latitude'),
    longitude: validateCoordinate(data.longitude || data.lon || data.lng, 'longitude'),
    timezone: validateTimezone(data.timezone || (data.time_zone && data.time_zone.name)),
    isp: validateStringField(data.isp, '未知ISP', 200),
    org: validateStringField(data.org || data.organization, undefined, 200),
    asn: validateASN(data.asn || data.as),
    type: validateConnectionType(data.type),
    proxy: validateBooleanField(data.proxy),
    vpn: validateBooleanField(data.vpn || (data.threat_types && data.threat_types.includes('vpn'))),
    tor: validateBooleanField(data.tor || (data.threat_types && data.threat_types.includes('tor'))),
    hostname: validateStringField(data.hostname, undefined, 255)
  }
  
  return validated
}

/**
 * 创建默认IP数据
 */
function createDefaultIPData(): SafeIPGeolocationData {
  return {
    publicIP: '127.0.0.1',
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
}