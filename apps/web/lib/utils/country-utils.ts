/**
 * 国家代码和国旗相关工具函数
 */

import { GLOBAL_COUNTRY_MAPPING } from '@/lib/data/countries'

/**
 * 将国家代码转换为国旗emoji
 * @param countryCode - ISO 3166-1 Alpha-2 国家代码 (如: 'US', 'CN')
 * @returns 国旗emoji字符串 (如: '🇺🇸', '🇨🇳')
 */
export function getFlagEmoji(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2 || !/^[a-zA-Z]+$/.test(countryCode)) {
    return '🏳️' // 白旗作为默认值
  }

  const code = countryCode.toUpperCase()
  const offset = 127397 // Unicode偏移量：127462 - 65

  try {
    const flag = Array.from(code)
      .map(letter => String.fromCodePoint(letter.charCodeAt(0) + offset))
      .join('')
    
    return flag
  } catch (error) {
    console.warn(`Failed to generate flag emoji for ${countryCode}:`, error)
    return '🏳️'
  }
}

/**
 * 从国家/地区名称获取国家代码
 * @param countryName - 国家名称 (如: '美国', '香港特别行政区')
 * @returns ISO 3166-1 Alpha-2 国家代码 (如: 'US', 'HK')
 */
export function getCountryCode(countryName: string): string {
  if (!countryName) return ''
  
  // 直接匹配
  const directMatch = GLOBAL_COUNTRY_MAPPING[countryName]
  if (directMatch) return directMatch
  
  // 模糊匹配 (移除常见后缀)
  const normalized = countryName
    .replace(/特别行政区$/, '')
    .replace(/共和国$/, '')
    .replace(/联邦$/, '')
    .replace(/王国$/, '')
    .replace(/公国$/, '')
    .replace(/Republic$/, '')
    .replace(/Federation$/, '')
    .replace(/Kingdom$/, '')
    .replace(/Emirates$/, '')
    .replace(/States$/, '')
    .trim()
  
  return GLOBAL_COUNTRY_MAPPING[normalized] || ''
}

/**
 * 从国家/地区名称获取国旗emoji
 * @param countryName - 国家名称 (如: '美国', '香港特别行政区')
 * @returns 国旗emoji字符串
 */
export function getFlagEmojiByCountryName(countryName: string): string {
  const countryCode = getCountryCode(countryName)
  return getFlagEmoji(countryCode)
}

/**
 * 验证国家代码是否有效
 * @param countryCode - 国家代码
 * @returns 是否有效
 */
export function isValidCountryCode(countryCode: string): boolean {
  return /^[A-Z]{2}$/.test(countryCode.toUpperCase())
}

/**
 * 获取国家信息对象
 * @param countryName - 国家名称
 * @returns 包含国家代码、名称和国旗的对象
 */
export function getCountryInfo(countryName: string) {
  const code = getCountryCode(countryName)
  const flag = getFlagEmoji(code)
  
  return {
    name: countryName,
    code,
    flag,
    isValid: isValidCountryCode(code)
  }
}

/**
 * 从位置字符串中提取国家信息
 * 处理如 "Los Angeles, CA, United States" 这样的复合位置信息
 * @param location - 位置字符串
 * @returns 国家信息对象
 */
export function extractCountryFromLocation(location: string) {
  if (!location) {
    return {
      name: '',
      code: '',
      flag: '🏳️',
      isValid: false
    }
  }


  // 按逗号分割位置信息
  const parts = location.split(',').map(part => part.trim())
  
  // 处理特殊情况和常见格式
  const specialCases: Record<string, string> = {
    '香港': 'Hong Kong',
    'Hong Kong': 'Hong Kong',
    '澳门': 'Hong Kong', // Macao通常用香港代码
    'Macao': 'Hong Kong',
    'Taiwan': 'Taiwan',
    '台北': 'Taiwan',
    '台湾': 'Taiwan'
  }
  
  // 尝试从最后一部分（通常是国家）开始匹配
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i]
    
    // 检查是否有特殊情况映射
    if (specialCases[part]) {
      const result = getCountryInfo(specialCases[part])
      return result
    }
    
    // 直接尝试匹配国家名称
    const countryInfo = getCountryInfo(part)
    if (countryInfo.isValid) {
      return countryInfo
    }
  }
  
  // 如果都没匹配到，使用第一部分
  const firstPart = parts[0]
  const normalizedLocation = specialCases[firstPart] || firstPart
  const fallbackResult = getCountryInfo(normalizedLocation)
  return fallbackResult
}