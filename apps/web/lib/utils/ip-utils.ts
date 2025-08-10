/**
 * IP地址相关工具函数
 */

/**
 * 验证IPv4地址格式
 * @param ip - IP地址字符串
 * @returns 是否为有效的IPv4地址
 */
export function isValidIPv4(ip: string): boolean {
  if (!ip || typeof ip !== 'string') return false
  
  const ipv4Pattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/
  return ipv4Pattern.test(ip)
}

/**
 * 验证IPv6地址格式
 * @param ip - IP地址字符串
 * @returns 是否为有效的IPv6地址
 */
export function isValidIPv6(ip: string): boolean {
  if (!ip || typeof ip !== 'string') return false
  
  const ipv6Pattern = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/
  return ipv6Pattern.test(ip)
}

/**
 * 掩码IP地址以保护隐私
 * @param ip - IP地址字符串
 * @param showAll - 是否显示完整IP
 * @returns 掩码后的IP地址
 */
export function maskIP(ip: string, showAll: boolean = false): string {
  if (showAll || !ip) return ip
  
  if (isValidIPv4(ip)) {
    const parts = ip.split('.')
    return `${parts[0]}.${parts[1]}.XX.XXX`
  }
  
  if (isValidIPv6(ip)) {
    return ip.replace(/[a-f0-9]{4}:/g, 'xxxx:').slice(0, -1)
  }
  
  return ip
}

/**
 * 检测IP地址类型
 * @param ip - IP地址字符串
 * @returns IP地址类型信息
 */
export function getIPType(ip: string) {
  if (!ip) return { version: 'unknown', type: 'unknown', isPrivate: false }
  
  if (isValidIPv4(ip)) {
    const parts = ip.split('.').map(Number)
    const firstOctet = parts[0]
    const secondOctet = parts[1]
    
    // 检查私有IP地址范围
    const isPrivate = 
      (firstOctet === 10) || // 10.0.0.0/8
      (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) || // 172.16.0.0/12
      (firstOctet === 192 && secondOctet === 168) || // 192.168.0.0/16
      (firstOctet === 127) // 127.0.0.0/8 (localhost)
    
    return {
      version: 'IPv4' as const,
      type: isPrivate ? 'private' : 'public',
      isPrivate
    }
  }
  
  if (isValidIPv6(ip)) {
    // 简单的IPv6私有地址检测
    const isPrivate = 
      ip.startsWith('fc') || // fc00::/7 (unique local)
      ip.startsWith('fd') || // fd00::/8 (unique local)
      ip.startsWith('fe80:') || // fe80::/10 (link local)
      ip === '::1' // localhost
    
    return {
      version: 'IPv6' as const,
      type: isPrivate ? 'private' : 'public',
      isPrivate
    }
  }
  
  return { version: 'unknown', type: 'unknown', isPrivate: false }
}

/**
 * 判断是否为本地IP地址
 * @param ip - IP地址字符串
 * @returns 是否为本地IP
 */
export function isLocalIP(ip: string): boolean {
  if (!ip) return false
  
  const ipType = getIPType(ip)
  return ipType.isPrivate || ip === '127.0.0.1' || ip === '::1' || ip === 'localhost'
}

/**
 * 格式化IP地址显示
 * @param ip - IP地址字符串
 * @param options - 格式化选项
 * @returns 格式化后的IP地址信息
 */
export function formatIPDisplay(ip: string, options: {
  mask?: boolean
  showType?: boolean
  showVersion?: boolean
} = {}) {
  if (!ip) return { display: '', type: '', version: '', masked: false }
  
  const { mask = false, showType = false, showVersion = false } = options
  const ipType = getIPType(ip)
  const display = mask ? maskIP(ip, false) : ip
  
  return {
    display,
    type: showType ? ipType.type : '',
    version: showVersion ? ipType.version : '',
    masked: mask && ip !== display,
    isPrivate: ipType.isPrivate
  }
}