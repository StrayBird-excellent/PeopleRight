import { useState } from 'react'
import { Globe, MapPin, ExternalLink, Search, Building2, Clock, Shield } from 'lucide-react'
import Layout from '@/components/layout/Layout'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'

interface Platform {
  province: string
  name: string
  url: string
  description: string
  features?: string[]
}

const platforms: Platform[] = [
  {
    province: '全国',
    name: '全国劳动人事争议调解仲裁网络平台',
    url: 'http://tiaojie.12333.gov.cn/portal',
    description: '全国统一的劳动人事争议调解仲裁服务平台',
    features: ['全国通用', '在线申请', '进度查询']
  },
  {
    province: '北京市',
    name: '北京市人力资源和社会保障局',
    url: 'https://fuwu.rsj.beijing.gov.cn/zhrs/api4/arbitration/html/home/index',
    description: '北京市劳动人事争议仲裁申请入口',
    features: ['在线申请', '文书下载', '进度跟踪']
  },
  {
    province: '上海市',
    name: '上海市人力资源和社会保障局',
    url: 'http://rsj.sh.gov.cn/',
    description: '上海市人力资源和社会保障服务门户',
    features: ['政策咨询', '在线办事', '服务大厅']
  },
  {
    province: '江苏省',
    name: '江苏省人力资源和社会保障厅',
    url: 'https://rs.jshrss.jiangsu.gov.cn/index/',
    description: '江苏省人力资源和社会保障网上服务',
    features: ['网上办事', '政策查询', '服务指南']
  },
  {
    province: '浙江省',
    name: '浙江省政务服务网',
    url: 'https://www.zjzwfw.gov.cn/',
    description: '浙江省统一政务服务门户',
    features: ['统一入口', '指尖办事', '便民服务']
  },
  {
    province: '广东省',
    name: '广东省人力资源和社会保障厅',
    url: 'https://ggfw.hrss.gd.gov.cn/LWPQ/#/wssqzc/zswd_ckxq',
    description: '广东省劳动仲裁在线申请平台',
    features: ['在线申请', '进度查询', '文书打印']
  },
  {
    province: '深圳市',
    name: '深圳市人力资源和社会保障局',
    url: 'https://hrsspub.sz.gov.cn/szldzc/login',
    description: '深圳市劳动仲裁在线服务平台',
    features: ['网上立案', '证据提交', '开庭通知']
  },
  {
    province: '山东省-烟台市',
    name: '烟台市人力资源和社会保障局',
    url: 'http://smart.rshj.yantai.gov.cn/smartsisp-dwwb/#/ytlogon',
    description: '烟台市智慧人社劳动仲裁服务',
    features: ['智能服务', '在线办理', '进度追踪']
  },
  {
    province: '山东省-青岛市',
    name: '青岛市人力资源和社会保障局',
    url: 'https://hrsswb.qingdao.gov.cn/cas-server/gopage/index',
    description: '青岛市人力资源和社会保障网上服务',
    features: ['网上办事', '信息查询', '政策解读']
  },
  {
    province: '湖北省',
    name: '湖北省人力资源和社会保障厅',
    url: 'https://hbzc.hb12333.com/osp-terminal/template/index.html#/index',
    description: '湖北省劳动人事争议调解仲裁平台',
    features: ['在线申请', '调解服务', '仲裁办理']
  },
  {
    province: '四川省',
    name: '四川省人力资源和社会保障厅',
    url: 'https://www.sc.hrss.gov.cn/zhts/',
    description: '四川省劳动人事争议仲裁服务',
    features: ['仲裁申请', '文书下载', '法规查询']
  },
  {
    province: '重庆市',
    name: '重庆市人力资源和社会保障局',
    url: 'https://rlsbj.cq.gov.cn/',
    description: '重庆市人力资源和社会保障局官方网站',
    features: ['政策发布', '在线服务', '便民查询']
  }
]

const provinceGroups = [
  { name: '华北地区', provinces: ['北京市'] },
  { name: '华东地区', provinces: ['上海市', '江苏省', '浙江省'] },
  { name: '华南地区', provinces: ['广东省', '深圳市'] },
  { name: '华中地区', provinces: ['湖北省'] },
  { name: '西南地区', provinces: ['四川省', '重庆市'] },
  { name: '华东地区(山东)', provinces: ['山东省-烟台市', '山东省-青岛市'] }
]

export default function Platforms() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null)

  const filteredPlatforms = platforms.filter(platform => {
    const matchesSearch = searchQuery === '' || 
      platform.province.toLowerCase().includes(searchQuery.toLowerCase()) ||
      platform.name.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesProvince = selectedProvince === null || 
      platform.province === selectedProvince
    
    return matchesSearch && matchesProvince
  })

  const handleOpenPlatform = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 text-gold text-sm font-medium mb-4">
            <Globe className="h-4 w-4" />
            劳动仲裁平台
          </div>
          <h1 className="font-serif text-3xl font-bold text-navy sm:text-4xl">
            各省市劳动仲裁在线平台
          </h1>
          <p className="mt-3 text-navy/50 max-w-2xl mx-auto">
            选择您所在地区的劳动人事争议调解仲裁平台，一键跳转至官方在线服务渠道
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
              <Building2 className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-navy mb-2">官方平台</h3>
            <p className="text-sm text-navy/50">
              收录各省市人力资源和社会保障局官方平台
            </p>
          </Card>
          <Card className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Shield className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-navy mb-2">安全可靠</h3>
            <p className="text-sm text-navy/50">
              所有链接均为政府官方网站，安全可信
            </p>
          </Card>
          <Card className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-4">
              <Clock className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-navy mb-2">实时更新</h3>
            <p className="text-sm text-navy/50">
              定期检查链接有效性，确保正常使用
            </p>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-navy/30" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索省份或平台名称..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all"
              />
            </div>
          </div>

          {/* Province Tags */}
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setSelectedProvince(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedProvince === null
                  ? 'bg-gold text-white shadow-lg shadow-gold/30'
                  : 'bg-gray-100 text-navy/60 hover:bg-gray-200'
              }`}
            >
              全部省份
            </button>
            {provinceGroups.map((group) => (
              group.provinces.map((province) => (
                <button
                  key={province}
                  onClick={() => setSelectedProvince(province)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedProvince === province
                      ? 'bg-gold text-white shadow-lg shadow-gold/30'
                      : 'bg-gray-100 text-navy/60 hover:bg-gray-200'
                  }`}
                >
                  {province}
                </button>
              ))
            ))}
          </div>
        </div>

        {/* Platform List */}
        <div className="space-y-4">
          {filteredPlatforms.length === 0 ? (
            <Card className="p-12 text-center">
              <Globe className="h-12 w-12 text-navy/20 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-navy/70 mb-2">未找到匹配的平台</h3>
              <p className="text-sm text-navy/50">请尝试调整搜索条件</p>
            </Card>
          ) : (
            filteredPlatforms.map((platform, index) => (
              <Card 
                key={index} 
                className="p-6 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gold/10 text-gold text-sm font-medium">
                        <MapPin className="h-3 w-3" />
                        {platform.province}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-navy mb-1">
                      {platform.name}
                    </h3>
                    <p className="text-sm text-navy/50 mb-3">
                      {platform.description}
                    </p>
                    {platform.features && (
                      <div className="flex flex-wrap gap-2">
                        {platform.features.map((feature, idx) => (
                          <span 
                            key={idx}
                            className="px-2 py-1 rounded bg-navy/5 text-navy/60 text-xs"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    <Button 
                      onClick={() => handleOpenPlatform(platform.url)}
                      className="group-hover:shadow-lg group-hover:shadow-gold/20"
                    >
                      <ExternalLink className="mr-2 h-4 w-4" />
                      访问平台
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Notice */}
        <Card className="mt-10 p-6 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-amber-800 mb-2">使用提示</h4>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• 请妥善保管您的个人信息和账户密码</li>
                <li>• 提交材料前请仔细核对，确保信息准确完整</li>
                <li>• 如遇平台无法访问，请稍后再试或联系当地人社部门</li>
                <li>• 具体办事流程和所需材料以当地平台要求为准</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  )
}