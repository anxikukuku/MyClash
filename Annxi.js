/**
 * mihomo配置覆写脚本
 */

// --- 静态配置区域 ---

// 适配 Bettbox 自定义配置参数
const Compatible_With_Bettbox = { ruleOptionsEnable: true };

/**
 * 自定义配置选项
 * true = 启用
 * false = 禁用
 */
const ruleOptionsEnable = {
  // 基础策略组
  手动选择: true, // 是否启用手动选择策略组
  自动选择: true, // 是否启用自动选择策略组
  自动回退: true, // 是否启用全局自动回退策略组
  负载均衡: true, // 是否启用负载均衡策略组

  // 以下为分流策略配置
  FCM: true, // GoogleFCM服务
  YouTube: true, // YouTube视频平台
  AI: true, // 国外AI服务
  Google: true, // Google服务
  Telegram: true, // Telegram通讯软件
  Twitter: true, // Twitter社交平台
  Reddit: true, // Reddit论坛
  TikTok: true, // TikTok视频平台
  Meta: true, // Meta服务
  Emby: true, // Emby媒体服务
  EHentai: true, // E-Hentai网站
  AdBlock: true, // 广告拦截

  // 地区策略组
  香港: true, // 香港地区策略组
  台湾: true, // 台湾地区策略组
  日本: true, // 日本地区策略组
  新加坡: true, // 新加坡地区策略组
  美国: true, // 美国地区策略组
  韩国: false, // 韩国地区策略组
  欧洲: true, // 欧洲地区策略组

  // 以下为非分流策略配置
  极简国内外分流模式: false, // 是否启用极简国内外分流模式
  生成地区自动选择组: false, // 是否为每个地区生成嵌套的自动测速组
  生成地区自动回退组: true, // 是否为每个地区生成嵌套的自动回退组
  生成地区负载均衡组: true, // 是否为每个地区生成嵌套的负载均衡组
  隐藏地区手动选择组: false, // 是否隐藏地区手动选择策略组
  分流组添加所有节点: false, // 是否为分流策略组添加所有节点
  生成高低倍率组: false, // 是否单独生成低倍率与高倍率节点策略组
  生成家宽节点组: true, // 是否生成家宽（住宅/原生 IP）节点策略组
  过滤低倍率节点: false, // 是否过滤低倍率节点
  过滤高倍率节点: false, // 是否过滤高倍率节点
  过滤非地区节点: true, // 是否过滤非地区节点
  屏蔽代理QUIC流量: false, // 是否屏蔽非国内目标的 QUIC 流量
  屏蔽WebRTC泄漏: false, // 是否屏蔽非国内、非游戏的 WebRTC UDP 端口流量
  Reality增强: true, // 是否为带 public-key/short-id 的 Reality 节点启用 support-x25519mlkem768
  UDP节点平铺兜底: false, // 是否在 MATCH,默认代理 后平铺原订阅明确支持 udp: true 的节点作兜底
  优先国内DNS加速: true, // 是否优先使用国内DNS解析默认未命中规则域名
  代理IPV4优先: false, // 是否将订阅节点统一为 IPv4 优先（与“代理IPV6优先”同时开启时不生效）
  代理IPV6优先: false, // 是否将订阅节点统一为 IPv6 优先（与“代理IPV4优先”同时开启时不生效）
};

// 定义前置规则
const prefixRules = [
  // 私有网络直连
  'RULE-SET,private,DIRECT',
  'RULE-SET,private_ip,DIRECT,no-resolve',
];

// 国内大厂与常用服务精细直连规则
const directRules = [
  'RULE-SET,geolocation-cn,直连',
  'RULE-SET,category-ai-cn,直连',
  'RULE-SET,games_cn,直连',
  'RULE-SET,games_download_cn,直连',
  'RULE-SET,nvidia_cn,直连',
  'RULE-SET,apple_cn,直连',
  'RULE-SET,adobe_cn,直连',
  'RULE-SET,microsoft_cn,直连',
  'RULE-SET,synology,直连',
  'DOMAIN,fsend.cn,直连',
  'DOMAIN,international-gfe.download.nvidia.com,直连',
  'DOMAIN-SUFFIX,ctaiot.com,直连',
];

const cnIpRules = ['RULE-SET,cn_ip,直连', 'RULE-SET,private_ip,DIRECT'];

// 从 directRules 提取直连规则集（排除纯下载类规则集）
const directDnsRuleProviders = directRules
  .filter((rule) => rule.startsWith('RULE-SET,'))
  .map((rule) => rule.split(',')[1])
  .filter((provider) => provider && provider !== 'games_download_cn');

// 定义全局排除节点的正则表达式，用于排除非地区节点
const excludeFilter =
  /群|返利|循环|官网|客服|网站|网址|获取|订阅|流量|到期|机场|下次|版本|官址|备用|过期|已用|联系|邮箱|工单|贩卖|通知|倒卖|防止|地址|频道|电报|无法|说明|提示|访问|支持|教程|关注|更新|作者|加入|超时|收藏|优惠|福利|邀请|好友|失联|选择|剩余|公益|发布|DIZTNA|通路|登录|禁止|定时|渠道|牢记|永久|余额|阁下|本站|刷新|导航|建议|重置|以下|过滤|⚠️|@|t\.me\/\+|\bexpire\b|\bhttps?:\/\/|\.com|\btraffic\b/iu;

// 屏蔽代理QUIC流量
const blockForeignQuic = [
  'AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((OR,((RULE-SET,cn),(RULE-SET,cn_ip,no-resolve)))))),REJECT',
];

// 屏蔽 WebRTC UDP 泄漏流量（排除国内目标）
const blockWebRtcRules = [
  'AND,((NETWORK,UDP),(DST-PORT,3478-3479/5349-5350/19302-19309),(NOT,((RULE-SET,cn)))),REJECT',
];

// 自动补全 udp: true 的代理协议类型（确保关闭禁用 QUIC 时节点也能正常转发 UDP 流量）
const udpOptionalProxyTypes = new Set([
  'ss',
  'ssr',
  'socks5',
  'vmess',
  'vless',
  'trojan',
  'wireguard',
  'gost-relay',
  'mieru',
  'anytls',
  'masque',
  'trusttunnel',
  'tailscale',
  'zerotier',
  'easytier',
]);

// 直连节点
const directProxies = [
  {
    name: '🇨🇳 直连 | 双栈',
    type: 'direct',
  },
  {
    name: '🇨🇳 直连 | IPv4优先',
    type: 'direct',
    'ip-version': 'ipv4-prefer',
  },
  {
    name: '🇨🇳 直连 | IPv6优先',
    type: 'direct',
    'ip-version': 'ipv6-prefer',
  },
  {
    name: '🇨🇳 直连 | 仅IPv4',
    type: 'direct',
    'ip-version': 'ipv4',
  },
  {
    name: '🇨🇳 直连 | 仅IPv6',
    type: 'direct',
    'ip-version': 'ipv6',
  },
];

// 图标 URL 公共前缀
const iconBaseUrl = 'https://fastly.jsdelivr.net/gh/AIsouler/MyClash@main/Icons/svg/';
// 自动回退图标 URL
const fallbackIconUrl = 'https://raw.githubusercontent.com/aaANDkk/Qure_Style_SVG/main/icon/svg/common/Commerzbank.svg';

// 规则集 URL 公共前缀
const ruleSetBaseUrl = 'https://fastly.jsdelivr.net/gh/appshubcc/bett-rules@meta/geo/';
// 直连策略组专用测速地址
const directTestUrl = 'http://dns.alidns.com';

// 定义默认地区策略组
const regionDefinitions = [
  {
    name: '香港',
    flag: '🇭🇰',
    regex: /🇭🇰|香港|(?<![A-Za-z])HKG?(?![A-Za-z])|hong\s*kong/i,
    icon: `${iconBaseUrl}HongKong.svg`,
    default: true,
  },
  {
    name: '台湾',
    flag: '🇹🇼',
    regex: /🇹🇼|台湾|台北|高雄|(?<![A-Za-z])TWN?(?![A-Za-z])|taiwan/i,
    icon: `${iconBaseUrl}Taiwan.svg`,
    default: true,
  },
  {
    name: '日本',
    flag: '🇯🇵',
    regex: /🇯🇵|日本|东京|大阪|京都|(?<![A-Za-z])JPN?(?![A-Za-z])|japan/i,
    icon: `${iconBaseUrl}Japan.svg`,
    default: true,
  },
  {
    name: '新加坡',
    flag: '🇸🇬',
    regex: /🇸🇬|新加坡|狮城|(?<![A-Za-z])SGP?(?![A-Za-z])|singapore/i,
    icon: `${iconBaseUrl}Singapore.svg`,
    default: true,
  },
  {
    name: '美国',
    flag: '🇺🇸',
    regex:
      /🇺🇸|美国|纽约|洛杉矶|旧金山|芝加哥|休斯顿|迈阿密|西雅图|波士顿|华盛顿|拉斯维加斯|圣何塞|(?<![A-Za-z])USA?(?![A-Za-z])|america|united\s*states/i,
    icon: `${iconBaseUrl}America.svg`,
    default: true,
  },
  {
    name: '韩国',
    flag: '🇰🇷',
    regex: /🇰🇷|(?<!北)(?:韩国|南韩)|首尔|汉城|仁川|春川|釜山|大邱|大田|光州|济州|(?<![A-Za-z])(?:KR|KOR|ICN|(?<!north\s*)korean?|seoul|incheon|chuncheon|busan|pusan|jeju)(?![A-Za-z])/i,
    icon: `${iconBaseUrl}Korea.svg`,
    default: false,
  },
  {
    name: '欧洲',
    flag: '🇪🇺',
    regex:
      /🇪🇺|🇬🇧|🇩🇪|🇫🇷|🇳🇱|🇮🇹|🇪🇸|🇨🇭|🇸🇪|🇫🇮|🇳🇴|🇩🇰|🇵🇱|🇦🇹|🇧🇪|🇮🇪|🇵🇹|🇬🇷|🇨🇿|🇭🇺|🇷🇴|🇧🇬|🇺🇦|🇷🇺|🇹🇷|🇮🇸|🇱🇺|🇲🇹|🇨🇾|🇪🇪|🇱🇻|🇱🇹|🇸🇰|🇸🇮|🇭🇷|🇷🇸|🇧🇦|🇲🇪|🇲🇰|🇦🇱|🇲🇩|🇧🇾|🇲🇨|🇱🇮|🇦🇩|🇸🇲|🇻🇦|欧洲|欧盟|英国|英格兰|苏格兰|伦敦|曼彻斯特|德国|法兰克福|柏林|慕尼黑|法国|巴黎|马赛|荷兰|阿姆斯特丹|鹿特丹|意大利|米兰|罗马|西班牙|马德里|巴塞罗那|瑞士|苏黎世|日内瓦|瑞典|斯德哥尔摩|芬兰|赫尔辛基|挪威|奥斯陆|丹麦|哥本哈根|波兰|华沙|奥地利|维也纳|比利时|布鲁塞尔|爱尔兰|都柏林|葡萄牙|里斯本|希腊|雅典|捷克|布拉格|匈牙利|布达佩斯|罗马尼亚|布加勒斯特|保加利亚|索非亚|乌克兰|基辅|俄罗斯|莫斯科|圣彼得堡|土耳其|伊斯坦布尔|冰岛|雷克雅未克|卢森堡|马耳他|塞浦路斯|爱沙尼亚|塔林|拉脱维亚|里加|立陶宛|维尔纽斯|斯洛伐克|布拉迪斯拉发|斯洛文尼亚|卢布尔雅那|克罗地亚|萨格勒布|塞尔维亚|贝尔格莱德|摩尔多瓦|白俄罗斯|明斯克|摩纳哥|列支敦士登|安道尔|圣马力诺|梵蒂冈|(?<![A-Za-z])(?:Europe|European|Britain|United\s*Kingdom|England|Scotland|London|Manchester|Germany|Frankfurt|Berlin|Munich|France|Paris|Marseille|Netherlands|Holland|Amsterdam|Rotterdam|Italy|Milan|Rome|Spain|Madrid|Barcelona|Switzerland|Zurich|Geneva|Sweden|Stockholm|Finland|Helsinki|Norway|Oslo|Denmark|Copenhagen|Poland|Warsaw|Austria|Vienna|Belgium|Brussels|Ireland|Dublin|Portugal|Lisbon|Greece|Athens|Czech|Czechia|Prague|Hungary|Budapest|Romania|Bucharest|Bulgaria|Sofia|Ukraine|Kyiv|Kiev|Russia|Moscow|Turkey|Istanbul|Iceland|Reykjavik|Luxembourg|Malta|Cyprus|Estonia|Tallinn|Latvia|Riga|Lithuania|Vilnius|Slovakia|Bratislava|Slovenia|Ljubljana|Croatia|Zagreb|Serbia|Belgrade|Bosnia|Montenegro|Macedonia|Albania|Moldova|Belarus|Minsk|Monaco|Liechtenstein|Andorra|San\s*Marino|Vatican)(?![A-Za-z])/i,
    codeRegex:
      /(?<![A-Za-z])(?:EU|EUR|UK|GB|GBR|LHR|MAN|DE|DEU|FRA|BER|MUC|FR|PAR|MRS|NL|NLD|AMS|RTM|IT|ITA|MIL|MXP|ROM|FCO|ES|ESP|MAD|BCN|CH|CHE|ZRH|GVA|SE|SWE|ARN|FI|FIN|HEL|NO|NOR|OSL|DK|DNK|CPH|PL|POL|WAW|AT|AUT|VIE|BE|BEL|BRU|IE|IRL|DUB|PT|PRT|LIS|GR|GRC|ATH|CZ|CZE|PRG|HU|HUN|BUD|RO|ROU|OTP|BG|BGR|SOF|UA|UKR|KBP|RU|RUS|MOW|SVO|LED|TR|TUR|IST|IS|ISL|KEF|LU|LUX|MT|MLT|MLA|CY|CYP|LCA|EE|EST|TLL|LV|LVA|RIX|LT|LTU|VNO|SK|SVK|BTS|SI|SVN|LJU|HR|HRV|ZAG|RS|SRB|BEG|BA|BIH|ME|MNE|MK|MKD|AL|ALB|MD|MDA|BY|BLR|MSQ|MC|MCO|LI|LIE|AD|AND|SM|SMR|VA|VAT)(?![A-Za-z]|\.\d|&)/,
    icon: 'https://raw.githubusercontent.com/aaANDkk/Qure_Style_SVG/main/icon/svg/flag/European_Union.svg',
    default: true,
  },
];

// 解析 Bettbox 自定义扩展地区（剔除 g/y 状态修饰符，并安全转义回退名称）
const customRegionDefinitions =
  typeof bettboxCustomRegions !== 'undefined' && Array.isArray(bettboxCustomRegions)
    ? bettboxCustomRegions
        .filter((r) => r && typeof r.name === 'string' && typeof r.regex === 'string')
        .map((r) => {
          let reg;
          try {
            const match = r.regex.match(/^\/(.+)\/([a-z]*)$/i);
            const source = match ? match[1] : r.regex.trim();
            if (!source) throw new SyntaxError('empty pattern');
            reg = new RegExp(source, `${match ? match[2].replace(/[gyi]/gi, '') : ''}i`);
          } catch {
            const escaped =
              typeof RegExp.escape === 'function'
                ? RegExp.escape(r.name)
                : r.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            reg = new RegExp(escaped, 'i');
          }
          return {
            name: r.name,
            regex: reg,
            icon: typeof r.icon === 'string' && r.icon ? r.icon : `${iconBaseUrl}WorldMap.svg`,
          };
        })
    : [];

const allAvailableRegions = [...regionDefinitions, ...customRegionDefinitions];

const isRegionGroupEnabled = (region) => {
  if (Object.prototype.hasOwnProperty.call(ruleOptionsEnable, region.name)) {
    return ruleOptionsEnable[region.name] !== false;
  }
  if (typeof bettboxRegions !== 'undefined' && Array.isArray(bettboxRegions)) {
    return bettboxRegions.includes(region.name);
  }
  return region.default !== false;
};

const getActiveRegionDefinitions = () => allAvailableRegions.filter((region) => isRegionGroupEnabled(region));

// 高低倍率策略组定义（精确边界匹配，避免 x09 / Max0 误判）
const lowRateRegionName = '低倍率节点';
const highRateRegionName = '高倍率节点';

const rateRegionDefinitions = [
  {
    name: lowRateRegionName,
    regex:
      /^(?!.*(?:剩|期)).*(?:(?<![\d.])0(?:\.[0-5]|[*×✕✖⨯⨉倍]|x(?![A-Za-z])))|(?:(?:[*×✕✖⨯⨉]|(?<![A-Za-z])x)0(?:\.[0-5]\d*)?(?![\d.]))|^(?!.*(?:客户端|软件)).*下载|低倍|免费|实验性|(?<![A-Za-z])free(?![A-Za-z])/i,
    icon: `${iconBaseUrl}Available.svg`,
  },
  {
    name: highRateRegionName,
    regex:
      /(?:(?:[*×✕✖⨯⨉]|(?<![A-Za-z])x)(?:[2-9]\d*|[1-9]\d+)(?:\.\d+)?)|(?:(?<![\d.])(?:[2-9]\d*|[1-9]\d+)(?:\.\d+)?(?:倍|[*×✕✖⨯⨉]|x(?![A-Za-z])))/i,
    icon: `${iconBaseUrl}Airport.svg`,
  },
];

// 定义家宽（住宅/原生 IP）节点策略组
const homeRegionName = '家宽节点';

const homeRegionDefinitions = [
  {
    name: homeRegionName,
    regex: /家宽|住宅|原生\s*IP|家庭宽带|\bISP\b|\bRES\b|residential/i,
    icon: `${iconBaseUrl}Home.svg`,
  },
];

const extraNodeGroupDefinitions = [...rateRegionDefinitions, ...homeRegionDefinitions];

// Rule Providers 通用配置与工厂函数
const ruleProviderCommonDomain = {
  type: 'http',
  format: 'mrs',
  interval: 86400,
  behavior: 'domain',
};
const ruleProviderCommonIpcidr = {
  type: 'http',
  format: 'mrs',
  interval: 86400,
  behavior: 'ipcidr',
};

const geosite = (file, path = file) => ({
  ...ruleProviderCommonDomain,
  url: `${ruleSetBaseUrl}geosite/${file}.mrs`,
  path: `./ruleset/${path}.mrs`,
  'path-in-bundle': `geo/geosite/${file}.mrs`,
});

const geoip = (file) => ({
  ...ruleProviderCommonIpcidr,
  url: `${ruleSetBaseUrl}geoip/${file}.mrs`,
  path: `./ruleset/${file}_ip.mrs`,
  'path-in-bundle': `geo/geoip/${file}.mrs`,
});

// 定义基础 Rule Providers
const baseRuleProviders = {
  // --- 直连规则集 ---
  private: geosite('private'),
  private_ip: geoip('private'),
  games_cn: geosite('category-games@cn'),
  games_download_cn: geosite('category-game-platforms-download@cn'),
  nvidia_cn: geosite('nvidia@cn'),
  apple_cn: geosite('apple@cn'),
  adobe_cn: geosite('adobe@cn'),
  microsoft_cn: geosite('microsoft@cn'),
  synology: geosite('synology'),
  'geolocation-cn': geosite('geolocation-cn'),
  'category-ai-cn': geosite('category-ai-cn'),
  cn_ip: geoip('cn'),

  // --- 代理规则集 ---
  'geolocation-!cn': geosite('geolocation-!cn'),

  // --- 其他规则集 ---
  fakeip_filter: geosite('fakeip-filter'),
  connectcheck: geosite('connectivity-check'),
  cn: geosite('cn'),
};

// 策略组公共配置
const groupBaseOption = {
  timeout: 5000,
  url: 'https://captive.apple.com',
  'max-failed-times': 3,
  'empty-fallback': 'REJECT',
};

const selectBaseOption = {
  ...groupBaseOption,
  type: 'select',
};

const urlTestBaseOption = {
  ...groupBaseOption,
  type: 'url-test',
  interval: 600,
  lazy: true,
  tolerance: 50,
  'exclude-type': 'direct',
  icon: `${iconBaseUrl}Auto.svg`,
  hidden: true,
};

const fallbackBaseOption = {
  ...groupBaseOption,
  type: 'fallback',
  interval: 600,
  lazy: true,
  'exclude-type': 'direct',
  icon: fallbackIconUrl,
  hidden: true,
};

const loadBalanceBaseOption = {
  ...groupBaseOption,
  type: 'load-balance',
  interval: 600,
  lazy: true,
  strategy: 'sticky-sessions',
  'exclude-type': 'direct',
  icon: `${iconBaseUrl}RoundRobin.svg`,
  hidden: true,
};

// 定义基础策略组
const baseGroups = [
  {
    name: '手动选择',
    baseOption: selectBaseOption,
    includeAll: true,
    icon: `${iconBaseUrl}Static.svg`,
  },
  {
    name: '自动选择',
    baseOption: urlTestBaseOption,
    includeAll: true,
    icon: `${iconBaseUrl}Auto.svg`,
  },
  {
    name: '自动回退',
    baseOption: fallbackBaseOption,
    includeAll: true,
    icon: fallbackIconUrl,
  },
  {
    name: '负载均衡',
    baseOption: loadBalanceBaseOption,
    includeAll: true,
    icon: `${iconBaseUrl}RoundRobin.svg`,
  },
];

// 仅用于在Bettbox上显示图形化界面
const regionServiceConfigs = allAvailableRegions.map((region) => ({
  name: region.name,
  icon: region.icon,
  isRegionGroup: true,
}));

// 分流策略组工厂函数
const createService = (name, set, { file = set, ip, icon = name, extraRules = [], ...options } = {}) => ({
  name,
  baseOption: selectBaseOption,
  ...options,
  providers: {
    [set]: geosite(file, set),
    ...(ip && { [`${ip}_ip`]: geoip(ip) }),
  },
  icon: `${iconBaseUrl}${icon}.svg`,
  rules: [`RULE-SET,${set},${name}`, ...extraRules],
  ...(ip && { ipRules: [`RULE-SET,${ip}_ip,${name}`] }),
});

// 定义分流策略组配置
const serviceConfigs = [
  ...baseGroups,
  createService('FCM', 'googlefcm', {
    icon: 'Fcm',
    onlyDefaultAndDirect: true,
    direct: true,
    defaultSelected: '直连',
  }),
  createService('YouTube', 'youtube'),
  createService('AI', 'ai', {
    file: 'category-ai-!cn',
    ip: 'openai',
    icon: 'OpenAI',
    defaultSelected: ['美国', '台湾', '新加坡', '日本', '欧洲'],
    extraRules: [
      'DOMAIN,cdn.usefathom.com,AI',
      'DOMAIN-SUFFIX,intercom.io,AI',
      'DOMAIN-SUFFIX,intercomcdn.com,AI',
    ],
  }),
  createService('Google', 'google', {
    ip: 'google',
    defaultSelected: ['美国', '台湾', '新加坡', '日本', '欧洲'],
  }),
  createService('Telegram', 'telegram', { ip: 'telegram' }),
  createService('Twitter', 'twitter', { ip: 'twitter' }),
  createService('Reddit', 'reddit'),
  createService('TikTok', 'tiktok', { ip: 'tiktok', defaultSelected: '日本' }),
  createService('Meta', 'meta', { ip: 'facebook' }),
  createService('Emby', 'emby', { file: 'category-emby', direct: true }),
  createService('EHentai', 'ehentai', { direct: true, defaultSelected: '美国' }),
  createService('AdBlock', 'category-ads', { reject: true, priority: true }),
  ...regionServiceConfigs,
];

// 适配 Bettbox 策略组开关与排序/自定义路由/节点地区预览
Compatible_With_Bettbox.policyGroupOptions = serviceConfigs.map((svc) => svc.name);
const customRoutes = typeof bettboxRoutes !== 'undefined' && Array.isArray(bettboxRoutes) ? bettboxRoutes : [];
const groupOrder = typeof bettboxOrder !== 'undefined' && Array.isArray(bettboxOrder) ? bettboxOrder : [];
const builtinRuleDeps = [
  ['AI', 'Google'],
  ['YouTube', 'Google'],
  ['FCM', 'Google'],
];
const customRuleDeps =
  typeof bettboxRuleDeps !== 'undefined' && Array.isArray(bettboxRuleDeps) ? bettboxRuleDeps : [];
const allRuleDeps = [...builtinRuleDeps, ...customRuleDeps];
const builtInReservedNames = [
  'GLOBAL',
  'DIRECT',
  'REJECT',
  'REJECT-DROP',
  'PASS',
  'PASS-RULE',
  'COMPATIBLE',
  '默认代理',
  '直连',
  '其他节点',
  '其他节点-自动选择',
  '其他节点-自动回退',
  '其他节点-负载均衡',
  ...serviceConfigs.map((svc) => svc.name),
  ...[...allAvailableRegions, ...extraNodeGroupDefinitions].flatMap((region) => [
    region.name,
    `${region.name}-自动选择`,
    `${region.name}-自动回退`,
    `${region.name}-负载均衡`,
  ]),
  ...directProxies.map((p) => p.name),
];

// --- 节点过滤、重命名及验证 ---

/**
 * 零宽/不可见字符：清除干扰字符的同时精准白名单保留 ZWNJ/ZWJ、变体选择符与地区旗帜标签字符
 */
const invisibleCharsRegex =
  /[\p{Default_Ignorable_Code_Point}--[\u200C\u200D\uFE00-\uFE0F\u{E0020}-\u{E007F}\u{E0100}-\u{E01EF}]]/gv;

function toMatchableName(name) {
  return typeof name === 'string' ? name.replace(invisibleCharsRegex, '') : name;
}

const euFlags = new Set([
  '🇪🇺', '🇬🇧', '🇩🇪', '🇫🇷', '🇳🇱', '🇮🇹', '🇪🇸', '🇨🇭', '🇸🇪', '🇫🇮', '🇳🇴', '🇩🇰',
  '🇵🇱', '🇦🇹', '🇧🇪', '🇮🇪', '🇵🇹', '🇬🇷', '🇨🇿', '🇭🇺', '🇷🇴', '🇧🇬', '🇺🇦', '🇷🇺',
  '🇹🇷', '🇮🇸', '🇱🇺', '🇲🇹', '🇨🇾', '🇪🇪', '🇱🇻', '🇱🇹', '🇸🇰', '🇸🇮', '🇭🇷', '🇷🇸',
  '🇧🇦', '🇲🇪', '🇲🇰', '🇦🇱', '🇲🇩', '🇧🇾', '🇲🇨', '🇱🇮', '🇦🇩', '🇸🇲', '🇻🇦',
]);
const allFlagRegex = /\p{RGI_Emoji_Flag_Sequence}/gv;

const regionMatchCache = new Map();
function getMatchedRegions(proxyName, activeRegions = getActiveRegionDefinitions()) {
  if (regionMatchCache.has(proxyName)) {
    return regionMatchCache.get(proxyName);
  }

  const allRegions = [...activeRegions, ...extraNodeGroupDefinitions];
  const matchableName = toMatchableName(proxyName);
  const flagsInName = matchableName.match(allFlagRegex) || [];
  const hasNonEuFlag = flagsInName.some((flag) => !euFlags.has(flag));
  const nonEuActiveMatched =
    hasNonEuFlag ||
    activeRegions.some((region) => region.name !== '欧洲' && region.regex.test(matchableName));

  const regions = allRegions.filter((region) => {
    if (region.regex.test(matchableName)) return true;
    if (region.codeRegex && !nonEuActiveMatched) {
      return region.codeRegex.test(matchableName);
    }
    return false;
  });
  regionMatchCache.set(proxyName, regions);

  return regions;
}

// 暴露节点地区映射供 Bettbox 客户端 UI 提前预览分组结果
const userNodeNames =
  typeof bettboxNodeNames !== 'undefined' && Array.isArray(bettboxNodeNames)
    ? bettboxNodeNames.filter((name) => typeof name === 'string' && name)
    : [];

{
  const initialActiveRegions = getActiveRegionDefinitions();
  Compatible_With_Bettbox.nodeRegions = Object.fromEntries(
    userNodeNames.map((name) => [
      name,
      getMatchedRegions(name, initialActiveRegions)
        .filter((region) => initialActiveRegions.includes(region))
        .map((region) => region.name),
    ]),
  );
}

const flagRegex = /\p{RGI_Emoji_Flag_Sequence}/v;
function normalizeProxyName(proxy) {
  const originalName = proxy.name;
  const flag = originalName.match(flagRegex)?.[0];
  const nameWithoutFlag = (flag ? originalName.replace(flag, '') : originalName).replace(/\s+/g, ' ').trim();
  const matchedRegions = getMatchedRegions(originalName);
  const regionFlag = flag || matchedRegions.find((region) => region.flag)?.flag;
  const normalizedName = regionFlag
    ? nameWithoutFlag
      ? `${regionFlag} ${nameWithoutFlag}`
      : regionFlag
    : nameWithoutFlag;

  if (normalizedName !== originalName) {
    regionMatchCache.set(normalizedName, matchedRegions);
  }

  return normalizedName === originalName ? proxy : { ...proxy, name: normalizedName };
}

/**
 * 解析 dialer-proxy 目标：节点按重命名更新，只含单个成员的原策略组展开为该成员，无法确定唯一节点时返回 null
 */
function resolveDialerTarget(target, renameMap, proxyNames, groupMembers) {
  const seen = new Set();
  let current = target;
  while (!seen.has(current)) {
    seen.add(current);
    if (renameMap.has(current)) return renameMap.get(current);
    if (proxyNames.has(current)) return current;
    const members = groupMembers.get(current);
    if (members?.length !== 1) return null;
    current = members[0];
  }
  return null;
}

/**
 * 修复 dialer-proxy 引用：目标无法解析为保留下来的节点时返回 null，由调用方整条剔除该节点，避免中转失效后直连落地
 */
function fixDialerProxy(proxy, renameMap, proxyNames, groupMembers) {
  if (proxy['dialer-proxy'] == null || proxy['dialer-proxy'] === '') return proxy;
  const target = resolveDialerTarget(String(proxy['dialer-proxy']), renameMap, proxyNames, groupMembers);
  if (target === null) return null;
  return target === proxy['dialer-proxy'] ? proxy : { ...proxy, 'dialer-proxy': target };
}

function getIpVersionPreference() {
  const ipv4PreferEnabled = ruleOptionsEnable.代理IPV4优先;
  const ipv6PreferEnabled = ruleOptionsEnable.代理IPV6优先;

  if (ipv4PreferEnabled && !ipv6PreferEnabled) return 'ipv4-prefer';
  if (ipv6PreferEnabled && !ipv4PreferEnabled) return 'ipv6-prefer';
  return null;
}

function filterAndNormalizeProxies(config) {
  regionMatchCache.clear();

  const filterLowRateProxiesEnabled = ruleOptionsEnable.过滤低倍率节点;
  const filterHighRateProxiesEnabled = ruleOptionsEnable.过滤高倍率节点;
  const filterNonRegionProxiesEnabled = ruleOptionsEnable.过滤非地区节点;

  const lowRateRegex = filterLowRateProxiesEnabled
    ? rateRegionDefinitions.find((r) => r.name === lowRateRegionName)?.regex
    : null;
  const highRateRegex = filterHighRateProxiesEnabled
    ? rateRegionDefinitions.find((r) => r.name === highRateRegionName)?.regex
    : null;

  const originalProxies = (Array.isArray(config.proxies) ? config.proxies : [])
    .filter((proxy) => proxy && typeof proxy === 'object' && proxy.name != null)
    .map((proxy) => (typeof proxy.name === 'string' ? proxy : { ...proxy, name: String(proxy.name) }));

  const filteredRawProxies = originalProxies.filter((proxy) => {
    const type = String(proxy.type ?? '').toLowerCase();
    if (type === 'direct' || type === 'reject' || type === 'rematch' || type === 'dns') return false;

    const matchableName = toMatchableName(proxy.name);

    if (lowRateRegex?.test(matchableName) || highRateRegex?.test(matchableName)) return false;

    if (!filterNonRegionProxiesEnabled) return true;

    const isRegionProxy = getMatchedRegions(proxy.name).some((region) => getActiveRegionDefinitions().includes(region));

    return isRegionProxy || !excludeFilter.test(matchableName);
  });

  const reservedProxyNames = new Set([
    ...builtInReservedNames,
    ...customRoutes
      .filter((route) => route && typeof route.name === 'string' && Array.isArray(route.sets) && route.sets.length > 0)
      .map((route) => route.name),
  ]);
  const renameMap = new Map();
  const normalizedProxies = [];
  const rawNames = new Set();
  const proxyNames = new Set();
  const originalUdpProxyNames = new Set();

  for (const rawProxy of filteredRawProxies) {
    if (rawNames.has(rawProxy.name)) continue;
    rawNames.add(rawProxy.name);

    let normalized = normalizeProxyName(rawProxy);
    const baseName = normalized.name || '节点';
    let candidate = baseName;
    if (proxyNames.has(candidate) || reservedProxyNames.has(candidate)) {
      let index = 2;
      while (proxyNames.has(`${baseName} ${index}`) || reservedProxyNames.has(`${baseName} ${index}`)) index++;
      candidate = `${baseName} ${index}`;
    }
    if (candidate !== normalized.name) {
      regionMatchCache.set(candidate, getMatchedRegions(rawProxy.name));
      normalized = { ...normalized, name: candidate };
    }
    if (normalized.name !== rawProxy.name) {
      renameMap.set(rawProxy.name, normalized.name);
    }
    if (rawProxy.udp === true) {
      originalUdpProxyNames.add(normalized.name);
    }
    proxyNames.add(normalized.name);
    normalizedProxies.push(normalized);
  }

  const groupMembers = new Map(
    (Array.isArray(config['proxy-groups']) ? config['proxy-groups'] : [])
      .filter((group) => group && group.name != null && Array.isArray(group.proxies))
      .map((group) => [String(group.name), group.proxies.map(String)]),
  );

  let filteredProxies = normalizedProxies
    .map((proxy) => fixDialerProxy(proxy, renameMap, proxyNames, groupMembers))
    .filter(Boolean);

  for (;;) {
    const names = new Set(filteredProxies.map((proxy) => proxy.name));
    const next = filteredProxies.filter((proxy) => !proxy['dialer-proxy'] || names.has(proxy['dialer-proxy']));
    if (next.length === filteredProxies.length) break;
    filteredProxies = next;
  }

  if (!filteredProxies.length) {
    throw new Error('配置文件中未找到任何代理节点，请使用机场提供的配置文件进行覆写');
  }

  const ipVersionPreference = getIpVersionPreference();
  const enableRealityEnhance = ruleOptionsEnable.Reality增强 === true;
  const finalProxies = filteredProxies.map((proxy) => {
    const type = String(proxy.type ?? '').toLowerCase();
    const needsUdp =
      proxy.udp == null &&
      ((udpOptionalProxyTypes.has(type) &&
        !(type === 'masque' && String(proxy.network ?? '').toLowerCase() === 'h3-l4proxy')) ||
        (type === 'snell' && Number(proxy.version) >= 3));
    const needsIpPref = ipVersionPreference && proxy['ip-version'] !== ipVersionPreference;
    const reality = proxy['reality-opts'];
    const needsRealityEnhance =
      enableRealityEnhance &&
      reality &&
      typeof reality === 'object' &&
      typeof reality['public-key'] === 'string' &&
      reality['public-key'].length > 0 &&
      typeof reality['short-id'] === 'string' &&
      reality['short-id'].length > 0 &&
      reality['support-x25519mlkem768'] !== true;
    if (!needsUdp && !needsIpPref && !needsRealityEnhance) return proxy;
    return {
      ...proxy,
      ...(needsUdp && { udp: true }),
      ...(needsIpPref && { 'ip-version': ipVersionPreference }),
      ...(needsRealityEnhance && {
        'reality-opts': { ...reality, 'support-x25519mlkem768': true },
      }),
    };
  });
  return { filteredProxies: finalProxies, originalUdpProxyNames };
}

// --- 构建地区策略组与排序 ---

const groupOrderKeys = (() => {
  if (!groupOrder.length) return null;

  const serviceNames = serviceConfigs.filter((svc) => !svc.isRegionGroup).map((svc) => svc.name);
  const anchorIndex = serviceNames.indexOf('AdBlock');
  serviceNames.splice(
    anchorIndex < 0 ? serviceNames.length : anchorIndex,
    0,
    ...customRoutes.map((route) => route?.name).filter((name) => typeof name === 'string'),
  );
  const names = [
    ...serviceNames,
    ...allAvailableRegions.map((region) => region.name),
    ...extraNodeGroupDefinitions.map((region) => region.name),
  ];

  const rank = new Map(groupOrder.map((name, index) => [name, index]));
  const keys = new Map();
  let last = -1;
  names.forEach((name, index) => {
    const order = rank.get(name);
    if (order !== undefined) last = order;
    if (typeof name === 'string' && !keys.has(name)) keys.set(name, [order ?? last + 0.5, index]);
  });

  const serviceRanks = serviceNames
    .map((name) => rank.get(name))
    .filter((order) => order !== undefined);
  const directOrder = rank.get('直连');
  const directFallback = serviceRanks.length ? Math.max(...serviceRanks) + 0.75 : -0.25;
  keys.set('直连', [directOrder ?? directFallback, names.length]);

  const otherOrder = rank.get('其他节点');
  keys.set('其他节点', [otherOrder ?? groupOrder.length, names.length + 1]);
  return keys;
})();

function sortByGroupOrder(services) {
  if (!groupOrderKeys) return services;

  const keyOf = (name) =>
    groupOrderKeys.get(name) ??
    groupOrderKeys.get(name.replace(/-(?:自动选择|自动回退|负载均衡)$/, '')) ?? [Infinity, Infinity];
  return services
    .map((svc, index) => ({ svc, index, key: keyOf(svc.name) }))
    .sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.index - b.index)
    .map((entry) => entry.svc);
}

function createRegionGroup(name, icon, proxies, userNodes) {
  const generateRegionAutoSelectEnabled = ruleOptionsEnable.生成地区自动选择组 || ruleOptionsEnable.隐藏地区手动选择组;
  const generateRegionFallbackEnabled = ruleOptionsEnable.生成地区自动回退组;
  const generateRegionLoadBalanceEnabled = ruleOptionsEnable.生成地区负载均衡组;
  const hideManualSelectGroupEnabled = ruleOptionsEnable.隐藏地区手动选择组;

  const region = userNodes ? { 'x-region': name } : {};
  const regionNodes = userNodes?.length ? { 'x-region-nodes': userNodes } : {};

  const extraGroups = [];
  const selectProxies = [];

  if (generateRegionAutoSelectEnabled) {
    const urlTestName = `${name}-自动选择`;
    extraGroups.push({
      ...urlTestBaseOption,
      name: urlTestName,
      ...region,
      proxies,
    });
    selectProxies.push(urlTestName);
  }

  if (generateRegionFallbackEnabled) {
    const fallbackName = `${name}-自动回退`;
    extraGroups.push({
      ...fallbackBaseOption,
      name: fallbackName,
      ...region,
      proxies,
    });
    selectProxies.push(fallbackName);
  }

  if (generateRegionLoadBalanceEnabled) {
    const lbName = `${name}-负载均衡`;
    extraGroups.push({
      ...loadBalanceBaseOption,
      name: lbName,
      ...region,
      proxies,
    });
    selectProxies.push(lbName);
  }

  return [
    {
      ...selectBaseOption,
      name,
      icon,
      ...region,
      ...regionNodes,
      proxies: [...selectProxies, ...proxies],
      hidden: hideManualSelectGroupEnabled,
    },
    ...extraGroups,
  ];
}

function buildRegionGroups(filteredProxies) {
  const activeRegions = getActiveRegionDefinitions();
  const currentAllRegions = [...activeRegions, ...extraNodeGroupDefinitions];
  const generateRateGroupEnabled = ruleOptionsEnable.生成高低倍率组;
  const generateHomeGroupEnabled = ruleOptionsEnable.生成家宽节点组;
  const regionGroups = Object.fromEntries(currentAllRegions.map(({ name }) => [name, []]));
  const otherProxies = [];

  for (const proxy of filteredProxies) {
    const matchedRegions = getMatchedRegions(proxy.name, activeRegions);
    const isRegionProxy = matchedRegions.some((region) => activeRegions.includes(region));

    for (const region of matchedRegions) {
      regionGroups[region.name].push(proxy.name);
    }

    if (!isRegionProxy) {
      otherProxies.push(proxy.name);
    }
  }

  const userRegionNodes = (name) =>
    userNodeNames.filter((node) => Compatible_With_Bettbox.nodeRegions[node]?.includes(name));

  const isExtraGroupEnabled = (region) => {
    if (rateRegionDefinitions.includes(region)) return generateRateGroupEnabled;
    if (homeRegionDefinitions.includes(region)) return generateHomeGroupEnabled;
    return true;
  };

  const regionDefs = [
    ...currentAllRegions.filter(
      (r) =>
        (regionGroups[r.name].length > 0 || (activeRegions.includes(r) && userRegionNodes(r.name).length > 0)) &&
        isExtraGroupEnabled(r),
    ),
    ...(otherProxies.length > 0
      ? [{ name: '其他节点', icon: `${iconBaseUrl}WorldMap.svg`, other: true }]
      : []),
  ];

  return sortByGroupOrder(regionDefs).flatMap((r) =>
    r.other
      ? createRegionGroup(r.name, r.icon, otherProxies)
      : createRegionGroup(
          r.name,
          r.icon,
          regionGroups[r.name],
          activeRegions.includes(r) ? userRegionNodes(r.name) : undefined,
        ),
  );
}

// --- 构建自定义分流策略组 ---

const groupDNS = (servers, group) => servers.map((server) => server.replace(/#.*$/, `#${encodeURIComponent(group)}`));

function buildCustomServices(reservedNames) {
  const knownProviders = { ...baseRuleProviders };
  for (const svc of serviceConfigs) Object.assign(knownProviders, svc.providers || {});
  const providerByUrl = new Map(Object.entries(knownProviders).map(([name, provider]) => [provider.url, name]));
  const services = [];

  for (const route of customRoutes) {
    if (!route || typeof route.name !== 'string' || reservedNames.has(route.name) || !Array.isArray(route.sets)) continue;

    const providers = {};
    const rules = [];
    const ipRules = [];
    const customDnsPolicies = [];
    for (const set of route.sets) {
      if (!set || typeof set.tag !== 'string') continue;

      const ipcidr = set.type === 'geoip';
      const kind = ipcidr ? 'geoip' : 'geosite';
      const local = typeof set.path === 'string';
      const bundled = !local && typeof set.url !== 'string';
      const url = local ? set.path : bundled ? `${ruleSetBaseUrl}${kind}/${set.tag}.mrs` : set.url;
      const format = !bundled && ['yaml', 'text'].includes(set.format) ? set.format : 'mrs';
      const ext = format === 'text' ? 'list' : format;
      let providerName = providerByUrl.get(url);
      if (!providerName) {
        providerName = ipcidr ? `${set.tag}_ip` : set.tag;
        while (knownProviders[providerName]) providerName = `${providerName}_`;
        knownProviders[providerName] = {
          ...(ipcidr ? ruleProviderCommonIpcidr : ruleProviderCommonDomain),
          ...(local ? { type: 'file' } : { url }),
          format,
          path: local ? set.path : `./ruleset/${kind}/${set.tag}.${ext}`,
          ...(bundled && { 'path-in-bundle': `geo/${kind}/${set.tag}.mrs` }),
        };
        providerByUrl.set(url, providerName);
      }
      providers[providerName] = knownProviders[providerName];
      (ipcidr ? ipRules : rules).push(`RULE-SET,${providerName},${route.name}`);
      if (set.cn === true && !/[&=]/.test(route.name)) {
        customDnsPolicies.push([providerName, route.name, groupDNS(chinaDNS, route.name)]);
      }
    }
    if (!rules.length && !ipRules.length) continue;

    reservedNames.add(route.name);
    const reject = route.target === 'REJECT';
    services.push({
      name: route.name,
      baseOption: selectBaseOption,
      custom: true,
      direct: true,
      reject,
      ...(!reject && typeof route.target === 'string' && { defaultSelected: route.target }),
      ...(typeof route.icon === 'string' && route.icon && { icon: route.icon }),
      providers,
      rules,
      ipRules,
      customDnsPolicies,
    });
  }

  return services;
}

function sortRuleServices(services) {
  if (services.length <= 1) return services;

  const indexByName = new Map(services.map((svc, index) => [svc.name, index]));
  const adj = Array.from({ length: services.length }, () => new Set());
  const indegree = new Array(services.length).fill(0);

  for (const dep of allRuleDeps) {
    if (!Array.isArray(dep) || dep.length < 2) continue;
    const from = indexByName.get(dep[0]);
    const to = indexByName.get(dep[1]);
    if (from === undefined || to === undefined || from === to || adj[from].has(to)) continue;
    adj[from].add(to);
    indegree[to]++;
  }

  const priority = Array.from({ length: services.length }, (_, index) => index);
  for (let pass = 0; pass < services.length; pass++) {
    let changed = false;
    for (let u = 0; u < services.length; u++) {
      for (const v of adj[u]) {
        if (priority[v] < priority[u]) {
          priority[u] = priority[v];
          changed = true;
        }
      }
    }
    if (!changed) break;
  }

  const placed = new Array(services.length).fill(false);
  const result = [];
  for (let count = 0; count < services.length; count++) {
    let next = -1;
    for (let i = 0; i < services.length; i++) {
      if (!placed[i] && indegree[i] === 0) {
        if (next === -1 || priority[i] < priority[next]) next = i;
      }
    }
    if (next === -1) {
      for (let i = 0; i < services.length; i++) {
        if (!placed[i] && (next === -1 || priority[i] < priority[next])) next = i;
      }
    }
    placed[next] = true;
    result.push(services[next]);
    for (const target of adj[next]) {
      indegree[target]--;
    }
  }
  return result;
}

const createDirectGroup = (hidden) => ({
  ...selectBaseOption,
  name: '直连',
  url: directTestUrl,
  'default-selected': '🇨🇳 直连 | IPv4优先',
  proxies: [...directProxies.map((p) => p.name)],
  icon: `${iconBaseUrl}China.svg`,
  hidden,
});

function buildFunctionalGroups(filteredProxies, generatedRegionGroups) {
  const minimalModeEnabled = ruleOptionsEnable.极简国内外分流模式;
  const addAllNodesToServiceGroupsEnabled = ruleOptionsEnable.分流组添加所有节点;
  const hideManualSelectGroupEnabled = ruleOptionsEnable.隐藏地区手动选择组;

  const functionalGroups = [];
  const priorityRules = [];
  const dnsPolicyGroups = [];
  const finalRuleProviders = { ...baseRuleProviders };

  const allProxiesNames = filteredProxies.map((p) => p.name);
  const groupNamesOfSelect = hideManualSelectGroupEnabled
    ? []
    : generatedRegionGroups.filter((g) => g.type === 'select').map((g) => g.name);
  const baseGroupNames = baseGroups.filter((g) => ruleOptionsEnable[g.name]).map((g) => g.name);

  if (minimalModeEnabled) {
    const autoSelectGroupEnabled = ruleOptionsEnable.自动选择;
    const fallbackGroupEnabled = ruleOptionsEnable.自动回退;

    const adBlockService = ruleOptionsEnable.AdBlock ? serviceConfigs.find((svc) => svc.priority) : null;
    const adBlockGroup = adBlockService && {
      ...adBlockService.baseOption,
      name: adBlockService.name,
      icon: adBlockService.icon,
      proxies: ['REJECT', 'PASS', '直连', '默认代理'],
    };
    if (adBlockService) {
      priorityRules.push(...adBlockService.rules);
      Object.assign(finalRuleProviders, adBlockService.providers);
    }

    const defaultProxiesList = [
      ...allProxiesNames,
      ...(autoSelectGroupEnabled ? ['自动选择'] : []),
      ...(fallbackGroupEnabled ? ['自动回退'] : []),
    ];

    const defaultGroup = {
      ...selectBaseOption,
      name: '默认代理',
      proxies: defaultProxiesList.length > 0 ? defaultProxiesList : ['DIRECT'],
      icon: `${iconBaseUrl}Proxy.svg`,
    };

    const autoSelectGroup = {
      ...urlTestBaseOption,
      name: '自动选择',
      proxies: allProxiesNames,
      hidden: true,
    };

    const fallbackGroup = {
      ...fallbackBaseOption,
      name: '自动回退',
      proxies: allProxiesNames,
      hidden: true,
    };

    const directGroup = createDirectGroup(true);

    const activeFunctionalGroups = [
      defaultGroup,
      ...(autoSelectGroupEnabled ? [autoSelectGroup] : []),
      ...(fallbackGroupEnabled ? [fallbackGroup] : []),
      ...(adBlockGroup ? [adBlockGroup] : []),
      directGroup,
    ];

    const globalGroup = {
      ...selectBaseOption,
      name: 'GLOBAL',
      proxies: activeFunctionalGroups.map((g) => g.name),
      icon: `${iconBaseUrl}Global.svg`,
    };

    return {
      globalGroup,
      orderedSubGroups: activeFunctionalGroups,
      functionalRules: directRules,
      functionalIpRules: cnIpRules,
      priorityRules,
      dnsPolicyGroups: [],
      finalRuleProviders,
      directGroup,
    };
  }

  const standardDefaultProxies = hideManualSelectGroupEnabled
    ? baseGroupNames.length > 0
      ? [...baseGroupNames]
      : [...allProxiesNames]
    : [...groupNamesOfSelect, ...baseGroupNames];
  functionalGroups.push({
    ...selectBaseOption,
    name: '默认代理',
    proxies: standardDefaultProxies.length > 0 ? standardDefaultProxies : ['DIRECT'],
    icon: `${iconBaseUrl}Proxy.svg`,
  });

  const reservedNames = new Set([
    ...builtInReservedNames,
    ...generatedRegionGroups.map((g) => g.name),
    ...allProxiesNames,
  ]);

  const services = serviceConfigs.filter((svc) => !svc.isRegionGroup);
  const anchorIndex = services.findIndex((svc) => svc.name === 'AdBlock');
  services.splice(anchorIndex < 0 ? services.length : anchorIndex, 0, ...buildCustomServices(reservedNames));
  const orderedServices = sortByGroupOrder(services).filter((svc) => svc.custom || ruleOptionsEnable[svc.name]);

  const priorityServices = sortRuleServices(orderedServices.filter((svc) => svc.priority || svc.reject));
  const domainServices = sortRuleServices([
    ...directRules.map((rule) => ({ name: rule, direct: true, rules: [rule] })),
    ...orderedServices.filter((svc) => !svc.priority && !svc.reject),
  ]);
  const ipServices = sortRuleServices([
    { name: cnIpRules[0], ipRules: cnIpRules },
    ...priorityServices,
    ...domainServices,
  ]);

  priorityRules.push(...priorityServices.flatMap((svc) => svc.rules || []));
  const functionalRules = domainServices.flatMap((svc) => svc.rules || []);
  const functionalIpRules = ipServices.flatMap((svc) => svc.ipRules || []);

  for (const svc of [...priorityServices, ...domainServices]) {
    Object.assign(finalRuleProviders, svc.providers || {});
  }

  for (const svc of orderedServices) {
    const groupProxies = svc.includeAll
      ? [...allProxiesNames]
      : svc.reject
        ? ['REJECT', 'PASS', '直连', '默认代理']
        : svc.onlyDefaultAndDirect
          ? ['默认代理', '直连']
          : [
              '默认代理',
              ...baseGroupNames,
              ...groupNamesOfSelect,
              ...(addAllNodesToServiceGroupsEnabled ? allProxiesNames : []),
              ...(svc.direct ? ['直连'] : []),
            ];

    const defaultCandidates = Array.isArray(svc.defaultSelected)
      ? svc.defaultSelected
      : svc.defaultSelected !== undefined
        ? [svc.defaultSelected]
        : [];
    const selected = defaultCandidates.find((name) => groupProxies.includes(name));

    if (!svc.reject) {
      const customCnMap = new Map((svc.customDnsPolicies || []).map(([p, , servers]) => [p, servers]));
      for (const rule of svc.rules || []) {
        if (rule.startsWith('RULE-SET,')) {
          const provider = rule.split(',')[1];
          const customServers = customCnMap.get(provider);
          dnsPolicyGroups.push([provider, svc.name, selected === '直连', customServers]);
        }
      }
    }

    functionalGroups.push({
      ...svc.baseOption,
      name: svc.name,
      ...(svc.icon && { icon: svc.icon }),
      proxies: groupProxies,
      ...(selected !== undefined && { 'default-selected': selected }),
    });
  }

  const directGroup = createDirectGroup(hideManualSelectGroupEnabled);

  const [defaultGroup, ...serviceGroups] = functionalGroups;
  const orderedSubGroups = [
    defaultGroup,
    ...sortByGroupOrder([...serviceGroups, directGroup, ...generatedRegionGroups]),
  ];

  const globalGroup = {
    ...selectBaseOption,
    name: 'GLOBAL',
    proxies: orderedSubGroups.map((g) => g.name),
    icon: `${iconBaseUrl}Global.svg`,
  };

  return {
    globalGroup,
    orderedSubGroups,
    functionalRules,
    functionalIpRules,
    priorityRules,
    dnsPolicyGroups,
    finalRuleProviders,
    directGroup,
  };
}

// --- dns和hosts相关处理 ---
// 公共 DNS 的 IP 列表（IPv4 / IPv6）；IPv6 经 canonicalIp 归一化后精确匹配
const commonDnsIps = new Set(
  [
    // ==================== 国内 ====================

    // 阿里 AliDNS（阿里云）
    '223.5.5.5',
    '223.6.6.6',
    '2400:3200::1',
    '2400:3200:baba::1',

    // 腾讯 DNSPod（腾讯云）
    '119.29.29.29',
    '119.28.28.28',
    '182.254.116.116',
    '182.254.118.118',
    '1.12.12.12',
    '120.53.53.53',
    '2402:4e00::',
    '2402:4e00:1::',

    // 114DNS（南京信风）
    '114.114.114.114',
    '114.114.115.115',
    '114.114.114.119',
    '114.114.115.119',
    '114.114.114.110',
    '114.114.115.110',

    // 百度 BaiduDNS
    '180.76.76.76',
    '2400:da00::6666',

    // CNNIC SDNS（中国互联网络信息中心）
    '1.2.4.8',
    '210.2.4.8',
    '2001:dc7:1000::1',

    // 360 安全 DNS
    '101.226.4.6',
    '218.30.118.6',
    '123.125.81.6',
    '140.207.198.6',
    '2400:8800:1::6',
    '2400:8800:2::6',

    // 火山引擎（字节跳动）
    '180.184.1.1',
    '180.184.2.2',

    // OneDNS（微步在线，拦截版/纯净版/家庭版）
    '117.50.11.11',
    '117.50.22.22',
    '52.80.66.66',
    '117.50.10.10',
    '52.80.52.52',
    '117.50.60.30',
    '52.80.60.30',
    '2400:7fc0:849e:200::4',
    '2404:c2c0:85d8:901::4',
    '2400:7fc0:849e:200::8',
    '2404:c2c0:85d8:901::8',

    // 清华大学 TUNA
    '101.6.6.6',
    '2001:da8::666',

    // 下一代互联网国家工程中心（IPv6 公共 DNS）
    '240c::6666',
    '240c::6644',

    // 中国科学技术大学（教育网防污染）
    '202.141.162.123',
    '202.141.178.13',

    // Quad101（TWNIC，中国台湾）
    '101.101.101.101',
    '101.102.103.104',
    '2001:de4::101',
    '2001:de4::102',

    // ==================== 国外 ====================

    // Cloudflare
    '1.1.1.1',
    '1.0.0.1',
    '1.1.1.2',
    '1.0.0.2',
    '1.1.1.3',
    '1.0.0.3',
    '2606:4700:4700::1111',
    '2606:4700:4700::1001',
    '2606:4700:4700::1112',
    '2606:4700:4700::1002',
    '2606:4700:4700::1113',
    '2606:4700:4700::1003',

    // Google Public DNS
    '8.8.8.8',
    '8.8.4.4',
    '2001:4860:4860::8888',
    '2001:4860:4860::8844',
    '2001:4860:4860::6464',
    '2001:4860:4860::64',

    // Quad9（推荐 Secure / Secured / Unsecured / ECS）
    '9.9.9.9',
    '9.9.9.10',
    '9.9.9.11',
    '149.112.112.9',
    '149.112.112.10',
    '149.112.112.11',
    '149.112.112.112',
    '2620:fe::fe',
    '2620:fe::9',
    '2620:fe::10',
    '2620:fe::11',

    // Cisco OpenDNS（含 FamilyShield/DoH）
    '208.67.222.222',
    '208.67.220.220',
    '208.67.222.123',
    '208.67.220.123',
    '146.112.41.2',
    '146.112.41.3',
    '146.112.41.4',
    '146.112.41.5',
    '2620:119:35::35',
    '2620:119:53::53',
    '2620:119:35::123',
    '2620:119:53::123',
    '2620:119:fc::2',
    '2620:119:fc::3',
    '2620:119:fc::4',
    '2620:119:fc::5',
    '2620:0:ccc::2',
    '2620:0:ccd::2',

    // AdGuard DNS（含家庭版/无过滤版）
    '94.140.14.14',
    '94.140.15.15',
    '94.140.14.15',
    '94.140.15.16',
    '94.140.14.140',
    '94.140.14.141',
    '2a10:50c0::ad1:ff',
    '2a10:50c0::ad2:ff',
    '2a10:50c0::bad1:ff',
    '2a10:50c0::bad2:ff',
    '2a10:50c0::1:ff',
    '2a10:50c0::2:ff',

    // Control D（免费解析 0-5 档 + DoH/DoT 引导端点）
    '76.76.2.0',
    '76.76.2.1',
    '76.76.2.2',
    '76.76.2.3',
    '76.76.2.4',
    '76.76.2.5',
    '76.76.2.11',
    '76.76.10.0',
    '76.76.10.1',
    '76.76.10.2',
    '76.76.10.3',
    '76.76.10.4',
    '76.76.10.5',
    '76.76.10.11',
    '76.76.19.19',
    '76.223.122.150',
    '2606:1a40::',
    '2606:1a40::1',
    '2606:1a40::2',
    '2606:1a40::3',
    '2606:1a40::4',
    '2606:1a40::5',
    '2606:1a40::11',
    '2606:1a40:1::',
    '2606:1a40:1::1',
    '2606:1a40:1::2',
    '2606:1a40:1::3',
    '2606:1a40:1::4',
    '2606:1a40:1::5',
    '2606:1a40:1::11',

    // CleanBrowsing（安全/家庭/成人版 IPv6）
    '185.228.168.9',
    '185.228.169.9',
    '185.228.168.10',
    '185.228.169.11',
    '185.228.168.168',
    '185.228.169.168',
    '2a0d:2a00:1::',
    '2a0d:2a00:1::1',
    '2a0d:2a00:1::2',
    '2a0d:2a00:2::',
    '2a0d:2a00:2::1',
    '2a0d:2a00:2::2',

    // Yandex DNS（Basic/Safe/Family）
    '77.88.8.8',
    '77.88.8.1',
    '77.88.8.88',
    '77.88.8.2',
    '77.88.8.7',
    '77.88.8.3',
    '2a02:6b8::feed:0ff',
    '2a02:6b8:0:1::feed:0ff',
    '2a02:6b8::feed:bad',
    '2a02:6b8:0:1::feed:bad',
    '2a02:6b8::feed:a11',
    '2a02:6b8:0:1::feed:a11',

    // Neustar UltraDNS
    '156.154.70.1',
    '156.154.71.1',
    '156.154.70.2',
    '156.154.71.2',
    '2610:a1:1018::1',
    '2610:a1:1019::1',

    // Mullvad DNS（无过滤/广告/base/extended/family/all，公共服务已于 2026-11 关停，保留历史条目）
    '194.242.2.2',
    '194.242.2.3',
    '194.242.2.4',
    '194.242.2.5',
    '194.242.2.6',
    '194.242.2.9',
    '2a07:e340::2',
    '2a07:e340::3',
    '2a07:e340::4',
    '2a07:e340::5',
    '2a07:e340::6',
    '2a07:e340::9',

    // Hurricane Electric
    '74.82.42.42',
    '2001:470:20::2',

    // DNS.SB
    '185.222.222.222',
    '45.11.45.11',
    '2a09::',
    '2a11::',

    // Level3 / Lumen
    '4.2.2.1',
    '4.2.2.2',
    '4.2.2.3',
    '4.2.2.4',
    '4.2.2.5',
    '4.2.2.6',

    // Comodo Secure DNS
    '8.26.56.26',
    '8.20.247.20',

    // Neustar UltraDNS（原 Verisign Public DNS，2020-12 转让至 Neustar）
    '64.6.64.6',
    '64.6.65.6',

    // Oracle OCI Recursive DNS（原 Dyn）
    '216.146.35.35',
    '216.146.36.36',
  ].map(canonicalIp),
);

// 公共 DNS 的域名关键字列表；host 包含任一关键字即视为公共 DNS（大小写不敏感）
const commonDnsKeywords = [
  // ==================== 国内 ====================

  // 阿里 AliDNS（阿里云）
  'alidns',

  // 腾讯 DNSPod（腾讯云）
  'doh.pub',
  'dot.pub',
  'dns.pub',
  'dnspod',

  // 百度 BaiduDNS
  'dns.baidu',

  // CNNIC SDNS（中国互联网络信息中心）
  'cnnic',

  // 360 安全 DNS
  'doh.360',
  'dot.360',
  'dns.360',

  // OneDNS（微步在线，拦截版/纯净版/家庭版）
  'onedns.net',

  // Quad101（TWNIC，中国台湾）
  'quad101',
  'twnic',

  // ==================== 国外 ====================

  // Cloudflare
  'dns.cloudflare',
  'cloudflare-dns',
  'one.one.one.one',

  // Google Public DNS
  'dns.google',

  // Quad9（推荐 Secure / Secured / Unsecured / ECS）
  'quad9',

  // Cisco OpenDNS（含 FamilyShield/DoH）
  'opendns',

  // AdGuard DNS（含家庭版/无过滤版）
  'adguard',

  // Control D（免费解析 0-5 档 + DoH/DoT 引导端点）
  'controld',

  // CleanBrowsing（安全/家庭/成人版 IPv6）
  'cleanbrowsing',

  // Yandex DNS（Basic/Safe/Family）
  'yandex',

  // Mullvad DNS（无过滤/广告/base/extended/family/all，公共服务已于 2026-11 关停，保留历史条目）
  'mullvad',

  // Hurricane Electric
  'ordns.he.net',

  // DNS.SB
  'dns.sb',
  'doh.sb',

  // Comodo Secure DNS
  'comodo',

  // NextDNS
  'nextdns',

  // Apple
  'dns.apple',
];

// 业务直连 DNS 绑定至「直连」策略组，继承 UI 中选择的 IPv4/IPv6 偏好
const chinaDNS = [
  'https://dns.alidns.com/dns-query#直连',
  'https://doh.pub/dns-query#直连',
  'https://doh.360.cn/dns-query#直连',
];
const policyDNS = (group) => [
  `tcp://1.1.1.1#${group}`,
  `https://dns.google/dns-query#${group}`,
];
const foreignDNS = policyDNS('默认代理');

// 底层引导与节点域名解析保持 #DIRECT，避免依赖策略组初始化造成死锁
const defaultDNS = [
  'tls://223.5.5.5#DIRECT',
  'tls://119.29.29.29#DIRECT',
  'https://1.12.12.12/dns-query#DIRECT',
  'https://223.5.5.5/dns-query#DIRECT',
  'https://120.53.53.53/dns-query#DIRECT',
];
const proxyServerDNS = [
  'tls://223.5.5.5#DIRECT',
  'tls://119.29.29.29#DIRECT',
  'https://1.12.12.12/dns-query#DIRECT',
  'https://223.5.5.5/dns-query#DIRECT',
  'https://120.53.53.53/dns-query#DIRECT',
];

function hostSpecificity(pattern) {
  if (pattern.startsWith('+.')) return 2;
  if (pattern.startsWith('.')) return 1;
  if (pattern.includes('*')) return 0;
  return 3;
}

function matchDomainPattern(pattern, domains) {
  pattern = pattern.toLowerCase();

  if (!pattern.includes('*') && !pattern.startsWith('+.') && !pattern.startsWith('.')) {
    return typeof domains === 'string'
      ? domains.toLowerCase() === pattern
      : [...domains].some((d) => d.toLowerCase() === pattern);
  }

  const domainList = typeof domains === 'string' ? [domains.toLowerCase()] : [...domains].map((d) => d.toLowerCase());

  if (pattern.startsWith('+.')) {
    const suffix = pattern.slice(2);
    return domainList.some((domain) => domain === suffix || domain.endsWith(`.${suffix}`));
  }

  if (pattern.startsWith('.')) {
    const suffix = pattern.slice(1);
    return domainList.some((domain) => domain !== suffix && domain.endsWith(`.${suffix}`));
  }

  const patternParts = pattern.split('.');
  return domainList.some((domain) => {
    const domainParts = domain.split('.');
    return (
      patternParts.length === domainParts.length &&
      patternParts.every((part, index) => part === '*' || part === domainParts[index])
    );
  });
}

function createDomainMatcher(domains) {
  const exact = new Set();
  const suffixes = new Set();
  const properSuffixes = new Set();
  const splitDomains = [];

  for (const raw of domains) {
    const domain = raw.toLowerCase();
    if (exact.has(domain)) continue;
    exact.add(domain);
    const parts = domain.split('.');
    splitDomains.push(parts);
    suffixes.add(domain);
    for (let i = 1; i < parts.length; i++) {
      const suffix = parts.slice(i).join('.');
      suffixes.add(suffix);
      properSuffixes.add(suffix);
    }
  }

  let wildcardIndex = null;
  const candidatesOf = (key) => {
    if (!wildcardIndex) {
      wildcardIndex = new Map();
      for (const parts of splitDomains) {
        for (let i = 0; i <= parts.length; i++) {
          const indexKey = `${parts.length}:${parts.slice(i).join('.')}`;
          const list = wildcardIndex.get(indexKey);
          if (list) list.push(parts);
          else wildcardIndex.set(indexKey, [parts]);
        }
      }
    }
    return wildcardIndex.get(key) || [];
  };

  return (rawPattern) => {
    const pattern = String(rawPattern).toLowerCase();
    if (pattern.startsWith('+.')) return suffixes.has(pattern.slice(2));
    if (pattern.startsWith('.')) return properSuffixes.has(pattern.slice(1));
    if (!pattern.includes('*')) return exact.has(pattern);

    const patternParts = pattern.split('.');
    const key = `${patternParts.length}:${patternParts.slice(patternParts.lastIndexOf('*') + 1).join('.')}`;
    return candidatesOf(key).some((parts) =>
      patternParts.every((part, index) => part === '*' || part === parts[index]),
    );
  };
}

function createHostFinder(hostEntries) {
  const exact = new Map();
  const plus = new Map();
  const dot = new Map();
  const wildcards = [];

  hostEntries.forEach((entry, index) => {
    const pattern = entry[0].toLowerCase();
    const level = hostSpecificity(pattern);
    if (level === 0) {
      wildcards.push(entry);
      return;
    }
    const [map, key] =
      level === 3 ? [exact, pattern] : level === 2 ? [plus, pattern.slice(2)] : [dot, pattern.slice(1)];
    if (!map.has(key)) map.set(key, { entry, index });
  });

  const firstOf = (map, keys) => {
    let found = null;
    for (const key of keys) {
      const item = map.get(key);
      if (item && (!found || item.index < found.index)) found = item;
    }
    return found?.entry;
  };

  return (domain) => {
    const exactEntry = exact.get(domain)?.entry;
    if (exactEntry) return exactEntry;

    const parts = domain.split('.');
    const suffixes = parts.map((_, i) => parts.slice(i).join('.'));
    return (
      firstOf(plus, suffixes) ??
      firstOf(dot, suffixes.slice(1)) ??
      wildcards.find(([pattern]) => matchDomainPattern(pattern, domain))
    );
  };
}

function applyHostsToProxies(proxies, hosts) {
  if (!hosts || typeof hosts !== 'object') return proxies;

  const hostEntries = Object.entries(hosts)
    .filter(
      ([, value]) => (typeof value === 'string' && value.length > 0) || (Array.isArray(value) && value.length > 0),
    )
    .sort((a, b) => hostSpecificity(b[0]) - hostSpecificity(a[0]));

  if (hostEntries.length === 0) return proxies;

  const targetOf = (value) => {
    if (Array.isArray(value)) value = value.find((v) => typeof v === 'string' && v.length > 0);
    return typeof value === 'string' && value.length > 0 ? value : null;
  };

  const findHost = createHostFinder(hostEntries);
  const resolveCache = new Map();
  const resolve = (server) => {
    const cached = resolveCache.get(server);
    if (cached !== undefined) return cached;

    const seen = new Set();
    let current = server.toLowerCase();
    let result = server;
    while (!seen.has(current)) {
      seen.add(current);
      const entry = findHost(current);
      const target = entry && targetOf(entry[1]);
      if (!target) break;
      result = target;
      current = target.toLowerCase();
    }
    resolveCache.set(server, result);
    return result;
  };

  return proxies.map((proxy) => {
    if (typeof proxy.server !== 'string') return proxy;
    const server = resolve(proxy.server);
    if (server === proxy.server) return proxy;

    return { ...proxy, server };
  });
}

/**
 * 剥离 DNS 地址的 # 策略组后缀；
 * 参数包含 direct 或 直连 时，强制改为 #DIRECT；
 * 前缀为空（如仅写了 #DIRECT）时返回空串，避免无效条目被当成私有 DNS 保留
 */
function stripDnsSuffix(dns) {
  const str = String(dns);
  const hashIndex = str.indexOf('#');
  if (hashIndex === -1) return str;

  const prefix = str.slice(0, hashIndex).trim();
  if (prefix.length === 0) return '';

  const suffix = str
    .slice(hashIndex + 1)
    .toLowerCase()
    .trim();

  if (suffix.includes('direct') || suffix.includes('直连')) return prefix + '#DIRECT';

  return prefix;
}

/**
 * 判断节点 server 是否为 IP 地址（IPv4 / IPv6），用于从节点域名集合中排除 IP 类型的 server。
 * 严格校验：IPv4 每段 0-255 且不允许前导零；IPv6 支持压缩写法、方括号、zone id 与内嵌 IPv4。
 */
function isIpAddress(server) {
  if (typeof server !== 'string') return false;
  const value = server.trim();
  if (value.length === 0) return false;

  const isIPv4 = (str) => {
    const octets = str.split('.');
    return octets.length === 4 && octets.every((octet) => /^(?:0|[1-9]\d{0,2})$/.test(octet) && Number(octet) <= 255);
  };

  if (isIPv4(value)) return true;

  let candidate = value;
  if (candidate.startsWith('[') && candidate.endsWith(']')) {
    candidate = candidate.slice(1, -1);
  }
  const zoneIndex = candidate.indexOf('%');
  if (zoneIndex !== -1) {
    const zone = candidate.slice(zoneIndex + 1);
    if (zone.length === 0 || /[\s%]/.test(zone)) return false;
    candidate = candidate.slice(0, zoneIndex);
  }
  if (!candidate.includes(':')) return false;

  const sections = candidate.split('::');
  if (sections.length > 2) return false;

  const countGroups = (section, allowIPv4Tail) => {
    if (section.length === 0) return 0;

    const tokens = section.split(':');
    let groups = 0;

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (i === tokens.length - 1 && allowIPv4Tail && token.includes('.')) {
        if (!isIPv4(token)) return null;
        groups += 2;
      } else if (/^[0-9a-fA-F]{1,4}$/.test(token)) {
        groups += 1;
      } else {
        return null;
      }
    }

    return groups;
  };

  if (sections.length === 2) {
    const headGroups = countGroups(sections[0], false);
    const tailGroups = countGroups(sections[1], true);
    return headGroups !== null && tailGroups !== null && headGroups + tailGroups <= 7;
  }

  return countGroups(candidate, true) === 8;
}

function simplifyDomainPolicy(policy) {
  const groups = new Map();

  for (const [domain, dns] of Object.entries(policy)) {
    const dnsKey = JSON.stringify(Array.isArray(dns) ? [...dns].sort() : dns);

    if (domain.startsWith('+.') || domain.startsWith('.') || domain.includes('*')) {
      groups.set(`keep:${domain}`, [{ domain, dns, dnsKey }]);
      continue;
    }

    const parts = domain.split('.');

    if (parts.length < 3) {
      groups.set(`keep:${domain}`, [{ domain, dns, dnsKey }]);
      continue;
    }

    const suffix = parts.slice(-2).join('.');

    if (!groups.has(suffix)) {
      groups.set(suffix, []);
    }

    groups.get(suffix).push({ domain, dns, dnsKey });
  }

  const result = {};

  for (const [suffix, domains] of groups) {
    const firstDnsKey = domains[0].dnsKey;
    const sameDns = domains.every(({ dnsKey }) => dnsKey === firstDnsKey);

    if (domains.length >= 2 && sameDns) {
      result[`.${suffix}`] = domains[0].dns;
    } else {
      for (const { domain, dns } of domains) {
        result[domain] = dns;
      }
    }
  }

  return result;
}

/**
 * IPv6 地址归一化：展开压缩写法、统一小写，便于等价比较（如 2A09:: 与 2a09:0:0:0:0:0:0:0）；
 * 非 IPv6 或非法写法原样返回
 */
function canonicalIp(ip) {
  if (typeof ip !== 'string' || !ip.includes(':')) return ip;

  const halves = ip.trim().toLowerCase().split('::');
  if (halves.length > 2) return ip;

  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = 8 - head.length - tail.length;
  if (halves.length === 2 ? fill < 1 : fill !== 0) return ip;

  const groups = [...head, ...Array(halves.length === 2 ? fill : 0).fill('0'), ...tail];
  if (!groups.every((group) => /^[0-9a-f]{1,4}$/.test(group))) return ip;

  const parts = groups.map((group) => parseInt(group, 16).toString(16));
  let bestStart = -1;
  let bestLength = 1;
  for (let i = 0; i < 8;) {
    if (parts[i] !== '0') {
      i++;
      continue;
    }
    let end = i;
    while (end < 8 && parts[end] === '0') end++;
    if (end - i > bestLength) {
      bestStart = i;
      bestLength = end - i;
    }
    i = end;
  }

  if (bestStart < 0) return parts.join(':');
  return `${parts.slice(0, bestStart).join(':')}::${parts.slice(bestStart + bestLength).join(':')}`;
}

/**
 * 统一 DNS 列表写法：数组原样、单值包成数组、空值忽略，并剔除空白项
 */
function toDnsList(raw) {
  return (Array.isArray(raw) ? raw : raw === undefined || raw === null ? [] : [raw]).filter(
    (dns) => String(dns ?? '').trim() !== '',
  );
}

/**
 * 解析 DNS 地址的 host 与端口，兼容 scheme / userinfo / 方括号 IPv6 / 端口 / 路径 / 查询，
 * 并忽略 #策略组后缀；未写端口时统一按 53 处理
 */
function parseDnsAddress(dns) {
  const value = String(dns ?? '')
    .trim()
    .toLowerCase()
    .split('#', 1)[0]
    .trim();
  if (value.length === 0) return { host: '', port: '' };

  const schemeMatch = value.match(/^([a-z][a-z0-9+.-]*):\/\//);

  let rest = (schemeMatch ? value.slice(schemeMatch[0].length) : value).split(/[/?]/, 1)[0];
  rest = rest.slice(rest.lastIndexOf('@') + 1);
  if (rest.length === 0) return { host: '', port: '' };

  const bracketed = rest.match(/^\[([^\]]*)\](?::(\d+))?$/);
  if (bracketed) return { host: canonicalIp(bracketed[1]), port: bracketed[2] || '53' };

  if (rest.indexOf(':') === rest.lastIndexOf(':')) {
    const [host, port] = rest.split(':');
    return { host: canonicalIp(host), port: port || '53' };
  }

  return { host: canonicalIp(rest), port: '53' };
}

/**
 * 解析 listen 值（如 127.0.0.1:7874、[::1]:7874），返回归一化后的 { host, port }
 */
function parseListenValue(listenValue) {
  if (typeof listenValue !== 'string') return { host: '', port: '' };

  const value = listenValue.trim().toLowerCase();
  if (value.length === 0) return { host: '', port: '' };

  const match = value.match(/^(?:\[([^\]]*)\]|([^:\]]*))(?::(\d+))?$/);
  if (!match) return { host: '', port: '' };

  return { host: canonicalIp((match[1] ?? match[2] ?? '').trim()), port: match[3] ?? '' };
}

/**
 * 回环地址：localhost、127.0.0.0/8、::1、IPv4 映射回环（::ffff:127.0.0.0/104）
 * 与 mihomo 判定对齐（netip.ParseAddr + Unmap + IsLoopback）：
 * - listen 的 preResolve 只精确特判 "localhost"，其余 host 必须是合法 IP；
 * 带点分 IPv4 尾部时先转成两组十六进制，使展开 / 混合压缩写法都能归一到 ::ffff:7fxx:yyyy。
 *
 * @param {string} host 主机名或 IP 地址（可带 zone id）
 */
function isLoopbackHost(host) {
  if (host === 'localhost') return true;

  const isLoopbackIpv4 = (address) => address.startsWith('127.') && isIpAddress(address);
  if (isLoopbackIpv4(host)) return true;
  if (!host.includes(':')) return false;

  const zoneIndex = host.indexOf('%');
  if (zoneIndex !== -1) {
    if (zoneIndex === host.length - 1) return false;
    host = host.slice(0, zoneIndex);
  }

  const lastColon = host.lastIndexOf(':');
  const tail = host.slice(lastColon + 1);
  let normalized = host;
  if (tail.includes('.')) {
    if (!isLoopbackIpv4(tail)) return false;
    const octets = tail.split('.').map(Number);
    const hexTail = `${((octets[0] << 8) | octets[1]).toString(16)}:${((octets[2] << 8) | octets[3]).toString(16)}`;
    normalized = `${host.slice(0, lastColon + 1)}${hexTail}`;
  }

  normalized = canonicalIp(normalized);
  return normalized === '::1' || /^::ffff:7f[0-9a-f]{2}:[0-9a-f]{1,4}$/.test(normalized);
}

/**
 * 判断已解析的 DNS 目标是否指向本地 listen 监听：
 * 1. listen 必须写成 host:port，未写端口时一律不判定为本地监听；
 * 2. DNS 端口需与 listen 端口一致（DNS 未写端口时按 53）；
 * 3. host 与 listen 的 host 相同；或 DNS 为回环地址且 listen 为通配（0.0.0.0 / ::）或回环地址。
 */
function isLocalListenTarget(target, listen) {
  if (!listen || listen.port.length === 0) return false;
  if (target.host.length === 0 || target.port !== listen.port) return false;
  if (target.host === listen.host) return true;

  const listenHost = listen.host;
  return (
    isLoopbackHost(target.host) &&
    (listenHost.length === 0 || listenHost === '0.0.0.0' || listenHost === '::' || isLoopbackHost(listenHost))
  );
}

/**
 * 判断单个 DNS 是否指向本地 listen 监听（解析后复用 isLocalListenTarget）
 */
function isLocalListenDns(dns, listen) {
  if (dns == null) return false;

  return isLocalListenTarget(parseDnsAddress(dns), listen);
}

/**
 * 判断 policy 条目的 DNS 是否为「有且仅有一条且指向本地监听」，用于改写判定
 */
function isSingleLocalListenDns(dnsValue, listen) {
  const dnsList = toDnsList(dnsValue);

  return dnsList.length === 1 && isLocalListenDns(dnsList[0], listen);
}

/**
 * 判断 DNS 是否应被过滤：system、本地回环地址、指向本地监听、常见公共 DNS
 * listen 为 parseListenValue 的解析结果
 *
 * @param {string} dns 待判断的 DNS 地址
 * @param {{ host: string, port: string }} listen parseListenValue 解析出的本地监听地址
 */
function isCommonDns(dns, listen) {
  const value = String(dns ?? '')
    .trim()
    .toLowerCase();
  if (value.length === 0) return false;
  if (value === 'system' || value === 'system://') return true;

  const target = parseDnsAddress(value);
  if (isLoopbackHost(target.host) || isLocalListenTarget(target, listen)) return true;

  return (
    target.host.length > 0 &&
    (commonDnsIps.has(target.host) || commonDnsKeywords.some((keyword) => target.host.includes(keyword)))
  );
}

function buildDnsAndHostsConfig(config, filteredProxies, dnsPolicyGroups) {
  const minimalModeEnabled = ruleOptionsEnable.极简国内外分流模式;
  const originalDnsConfig = config.dns || {};
  const listen = parseListenValue(originalDnsConfig['listen']);

  const proxyServerNameservers = toDnsList(originalDnsConfig['proxy-server-nameserver']);

  const policyEntries = Object.entries({
    ...originalDnsConfig['nameserver-policy'],
    ...originalDnsConfig['proxy-server-nameserver-policy'],
  });

  const originalProxyDomains = new Set(
    filteredProxies
      .filter((proxy) => typeof proxy.server === 'string')
      .map((proxy) => proxy.server.toLowerCase())
      .filter((server) => !isIpAddress(server)),
  );
  const isOriginalProxyDomain = createDomainMatcher(originalProxyDomains);

  const shouldRewriteByPsn = proxyServerNameservers.length === 1 && isLocalListenDns(proxyServerNameservers[0], listen);

  const shouldRewriteByPolicy = policyEntries.some(
    ([domain, dns]) => isOriginalProxyDomain(domain) && isSingleLocalListenDns(dns, listen),
  );

  const shouldRewriteByHosts = proxyServerNameservers.length === 0 || shouldRewriteByPsn || shouldRewriteByPolicy;

  const mappedProxies = shouldRewriteByHosts ? applyHostsToProxies(filteredProxies, config.hosts) : filteredProxies;

  const proxyDomains = new Set(
    mappedProxies
      .filter((proxy) => typeof proxy.server === 'string')
      .map((proxy) => proxy.server.toLowerCase())
      .filter((server) => !isIpAddress(server)),
  );

  const matchProxyDomain = createDomainMatcher(proxyDomains);

  const privateDNS = [
    ...new Set(
      [...toDnsList(originalDnsConfig['nameserver']), ...proxyServerNameservers]
        .map(stripDnsSuffix)
        .filter((dns) => dns.length > 0 && !isCommonDns(dns, listen)),
    ),
  ];

  const nodeDomainPolicies = {};
  for (const [domain, dns] of policyEntries) {
    if (!matchProxyDomain(domain) || dns == null) continue;

    const dnsList = toDnsList(dns)
      .map(stripDnsSuffix)
      .filter((item) => item.length > 0);
    if (dnsList.length === 0 || dnsList.some((item) => isLocalListenDns(item, listen))) continue;

    nodeDomainPolicies[domain] = Array.isArray(dns) ? dnsList : dnsList[0];
  }

  if (privateDNS.length > 0) {
    const coveredPatterns = Object.keys(nodeDomainPolicies);
    for (const domain of proxyDomains) {
      if (!coveredPatterns.some((pattern) => matchDomainPattern(pattern, domain))) {
        nodeDomainPolicies[domain] = privateDNS;
      }
    }
  }

  const matchedPolicyDomains = Object.keys(nodeDomainPolicies);
  const proxyServerPolicy =
    proxyDomains.size === matchedPolicyDomains.length &&
    matchedPolicyDomains.every((domain) => proxyDomains.has(domain.toLowerCase()))
      ? simplifyDomainPolicy(nodeDomainPolicies)
      : nodeDomainPolicies;

  const originalFakeIpFilter = toDnsList(originalDnsConfig['fake-ip-filter']);
  const proxyFakeIpFilter = originalFakeIpFilter.filter((pattern) => matchProxyDomain(pattern));

  // 动态构建策略组联动 DNS Policy（支持自定义路由 cn: true 绑定对应策略组出口的国内 DNS）
  const nameserverPolicy = {
    '*': 'system',
    'rule-set:private': 'system',
  };
  for (const [provider, group, direct, customServers] of dnsPolicyGroups) {
    nameserverPolicy[`rule-set:${provider}`] ??= customServers ?? (direct ? chinaDNS : policyDNS(group));
  }
  delete nameserverPolicy['rule-set:cn'];
  delete nameserverPolicy['rule-set:geolocation-!cn'];

  nameserverPolicy[`rule-set:${['cn', ...directDnsRuleProviders].join(',')}`] = chinaDNS;

  if (ruleOptionsEnable.优先国内DNS加速) {
    nameserverPolicy['rule-set:geolocation-!cn'] = foreignDNS;
  }

  const dns = {
    enable: true,
    ipv6: true,
    'use-hosts': true,
    'cache-algorithm': 'arc',
    'use-system-hosts': true,
    'enhanced-mode': 'fake-ip',
    'fake-ip-range': '198.18.0.1/15',
    'fake-ip-range6': '2001:2::1/48',
    'fake-ip-filter': [
      '*',
      'rule-set:private',
      'rule-set:fakeip_filter',
      'rule-set:connectcheck',
      'rule-set:cn',
      ...directDnsRuleProviders.map((provider) => `rule-set:${provider}`),
      ...(minimalModeEnabled ? [] : ruleOptionsEnable['FCM'] ? ['rule-set:googlefcm'] : []),
      ...proxyFakeIpFilter,
    ],
    'default-nameserver': defaultDNS,
    'proxy-server-nameserver': proxyServerDNS,
    ...(Object.keys(proxyServerPolicy).length > 0 && {
      'proxy-server-nameserver-policy': proxyServerPolicy,
    }),
    nameserver: ruleOptionsEnable.优先国内DNS加速 ? chinaDNS : foreignDNS,
    'nameserver-policy': nameserverPolicy,
    'direct-nameserver': chinaDNS,
    'direct-nameserver-follow-policy': true,
    ...(ruleOptionsEnable.屏蔽代理QUIC流量 && { 'prefer-h3': false }),
  };

  // 保留订阅中命中节点域名的 hosts 映射，避免未走 local-listen 劫持的专属域名失联
  const proxyHosts = Object.fromEntries(
    Object.entries(config.hosts && typeof config.hosts === 'object' ? config.hosts : {}).filter(
      ([pattern, value]) =>
        ((typeof value === 'string' && value.length > 0) || (Array.isArray(value) && value.length > 0)) &&
        matchProxyDomain(pattern),
    ),
  );

  const hosts = {
    ...proxyHosts,

    // 补全全部国内外 DoH 域名静态 IP 映射，消除二次引导延迟
    'dns.alidns.com': ['223.5.5.5', '223.6.6.6', '2400:3200::1', '2400:3200:baba::1'],
    'doh.pub': ['1.12.12.12', '120.53.53.53', '2402:4e00::', '2402:4e00:1::'],
    'doh.360.cn': ['101.226.4.6', '218.30.118.6', '2400:8800:1::6'],
    'dns.google': ['8.8.8.8', '8.8.4.4'],

    // 解决谷歌商店无法下载的问题
    'services.googleapis.cn': 'services.googleapis.com',

    // 屏蔽哔哩哔哩PCDN，解决访问视频/直播卡顿问题
    '+.mcdn.bilivideo.com': ['0.0.0.0'],
    '+.mcdn.bilivideo.cn': ['0.0.0.0'],
    '+.edge.mountaintoys.cn': ['0.0.0.0'],
    '+.h2.smtcdns.net': ['0.0.0.0'],
  };

  return { dns, hosts, proxies: mappedProxies };
}

// --- 主入口 ---

/**
 * 收集配置中所有被引用的 rule-provider 名称（排除 rule-providers 自身定义）
 */
function collectRuleProviderReferences(value, references = new Set()) {
  if (typeof value === 'string') {
    for (const match of value.matchAll(/\bRULE-SET\s*,\s*([^,\s)]+)/gi)) {
      references.add(match[1]);
    }
    for (const match of value.matchAll(/\brule-set:([^\s"'`]+)/gi)) {
      match[1]
        .replace(/[\])}.,;]+$/, '')
        .split(',')
        .forEach((name) => {
          if (name) references.add(name);
        });
    }
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectRuleProviderReferences(item, references));
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, item]) => {
      if (key !== 'rule-providers') {
        collectRuleProviderReferences(key, references);
        collectRuleProviderReferences(item, references);
      }
    });
  }
  return references;
}

/**
 * 清理在最终路由、DNS、sniffer 中均未被引用到的 rule-providers，避免无谓下载与内存占用
 */
function removeUnusedRuleProviders(result) {
  const providers = result && result['rule-providers'];
  if (!providers || typeof providers !== 'object' || Array.isArray(providers)) return;
  const referenced = collectRuleProviderReferences(result);
  Object.keys(providers).forEach((name) => {
    if (!referenced.has(name)) delete providers[name];
  });
}

/**
 * 空策略组无损兼容：将 proxies 为空且无其他成员来源的策略组转为 include-all + 全排除过滤，
 * 避免 Mihomo 初始配置校验报错，同时保留 empty-fallback 供运行时回退
 */
function normalizeEmptyProxyGroups(result) {
  const groups = result && Array.isArray(result['proxy-groups']) ? result['proxy-groups'] : [];
  groups.forEach((group) => {
    if (!group || typeof group !== 'object') return;
    if (!Array.isArray(group.proxies) || group.proxies.length !== 0) return;
    const hasAlternativeSource =
      group['include-all'] === true ||
      group['include-all-proxies'] === true ||
      group['include-all-providers'] === true ||
      (Array.isArray(group.use) && group.use.length > 0);
    if (hasAlternativeSource) return;
    delete group.proxies;
    group['include-all'] = true;
    group['exclude-filter'] = '.*';
  });
}

function main(config) {
  const newConfig = {};

  const { filteredProxies, originalUdpProxyNames } = filterAndNormalizeProxies(config);

  const generatedRegionGroups = ruleOptionsEnable.极简国内外分流模式
    ? []
    : buildRegionGroups(filteredProxies);

  const {
    globalGroup,
    orderedSubGroups,
    functionalRules,
    functionalIpRules,
    priorityRules,
    dnsPolicyGroups,
    finalRuleProviders,
  } = buildFunctionalGroups(filteredProxies, generatedRegionGroups);

  const { dns, hosts, proxies: mappedProxies } = buildDnsAndHostsConfig(config, filteredProxies, dnsPolicyGroups);

  newConfig['dns'] = dns;
  newConfig['hosts'] = hosts;

  const udpFallbackRules =
    ruleOptionsEnable.UDP节点平铺兜底 === true
      ? mappedProxies
          .filter(
            (proxy) =>
              proxy &&
              originalUdpProxyNames.has(proxy.name) &&
              typeof proxy.name === 'string' &&
              !proxy.name.includes(','),
          )
          .map((proxy) => `MATCH,${proxy.name}`)
      : [];

  newConfig['rules'] = [
    ...prefixRules,
    ...(ruleOptionsEnable.屏蔽WebRTC泄漏 ? blockWebRtcRules : []),
    ...(ruleOptionsEnable.屏蔽代理QUIC流量 ? blockForeignQuic : []),
    ...priorityRules,
    ...functionalRules,
    'RULE-SET,geolocation-!cn,默认代理',
    ...functionalIpRules,

    // 兜底规则
    'MATCH,默认代理',
    ...udpFallbackRules,
    // 当代理 UDP 流量没有匹配上支持 UDP 的节点时，会继续往 MATCH 后面匹配，内核默认行为是 DIRECT，此处做拒绝处理
    'NETWORK,UDP,REJECT',
  ];

  newConfig['mixed-port'] = 7890;
  newConfig['allow-lan'] = true;
  newConfig['ipv6'] = true;
  newConfig['mode'] = 'rule';
  newConfig['log-level'] = 'info';
  newConfig['bind-address'] = '*';
  newConfig['unified-delay'] = true;
  newConfig['tcp-concurrent'] = true;
  newConfig['keep-alive-interval'] = 60;
  newConfig['find-process-mode'] = 'strict';

  newConfig['external-controller'] = '127.0.0.1:9090';
  newConfig['external-ui'] = 'ui';
  newConfig['external-ui-url'] = 'https://github.com/Zephyruso/zashboard/releases/latest/download/dist.zip';

  newConfig['profile'] = {
    'store-selected': true,
    'store-fake-ip': true,
  };

  newConfig['ntp'] = {
    enable: true,
    'write-to-system': false,
    server: 'ntp.aliyun.com',
    port: 123,
    interval: 360,
  };

  newConfig['sniffer'] = {
    enable: true,
    'force-dns-mapping': true,
    'parse-pure-ip': true,
    'override-destination': false,
    sniff: {
      HTTP: {
        ports: ['80', '8080-8880'],
      },
      TLS: {
        ports: ['443', '8443'],
      },
      QUIC: {
        ports: ['443', '8443'],
      },
    },
    'skip-domain': [
      'Mijia Cloud',
      '+.push.apple.com',
    ],
    'skip-dst-address': [
      '1.1.1.1/32',
      '1.0.0.1/32',
      '8.8.8.8/32',
      '8.8.4.4/32',
      '9.9.9.9/32',
      '149.112.112.112/32',
      '208.67.222.222/32',
      '208.67.220.220/32',
      '2606:4700:4700::1111/128',
      '2606:4700:4700::1001/128',
      '2001:4860:4860::8888/128',
      '2001:4860:4860::8844/128',
      '91.105.192.0/23',
      '91.108.4.0/22',
      '91.108.8.0/21',
      '91.108.16.0/21',
      '91.108.56.0/22',
      '95.161.64.0/20',
      '149.154.160.0/20',
      '185.76.151.0/24',
      '194.221.250.50/32',
      '2001:67c:4e0::/44',
      '2001:b28:f230::/44',
      '2a0a:f280::/29',
      '127.0.0.0/8',
      '10.0.0.0/8',
      '172.16.0.0/12',
      '192.168.0.0/16',
      '100.64.0.0/10',
      '169.254.0.0/16',
      '::1/128',
      'fc00::/7',
      'fe80::/10',
    ],
  };

  newConfig['tun'] = {
    enable: true,
    stack: 'mips',
    'auto-route': true,
    'strict-route': true,
    'auto-redirect': true,
    'auto-detect-interface': true,
    'congestion-controller': 'bbr3',
    'dns-hijack': ['any:53', 'tcp://any:53'],
  };

  newConfig['proxies'] = [...mappedProxies, ...directProxies];
  newConfig['proxy-groups'] = [globalGroup, ...orderedSubGroups];
  newConfig['rule-providers'] = finalRuleProviders;

  removeUnusedRuleProviders(newConfig);
  normalizeEmptyProxyGroups(newConfig);

  return newConfig;
}
