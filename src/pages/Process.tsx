import { useState } from 'react'
import { FilePlus, ClipboardCheck, Gavel, FileCheck, Play, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import Layout from '@/components/layout/Layout'
import Card from '@/components/ui/Card'

interface ProcessNode {
  id: number
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  status: 'completed' | 'current' | 'future'
  detail: {
    timeline: string
    materials: string[]
    notes: string[]
  }
}

const processNodes: ProcessNode[] = [
  {
    id: 1,
    icon: FilePlus,
    title: '申请立案',
    description: '向有管辖权的劳动争议仲裁委员会提交仲裁申请书及相关证据材料',
    status: 'completed',
    detail: {
      timeline: '自知道权利被侵害之日起1年内提出',
      materials: [
        '劳动仲裁申请书（原件及副本）',
        '申请人身份证复印件',
        '被申请人（用人单位）工商登记信息',
        '证明劳动关系的材料（劳动合同、工牌、工资流水等）',
        '与争议事项相关的证据材料',
      ],
      notes: [
        '确定正确的管辖仲裁委：一般是用人单位所在地或劳动合同履行地',
        '仲裁申请书需载明具体的仲裁请求及所依据的事实和理由',
        '建议先与用人单位协商，协商不成再申请仲裁',
      ],
    },
  },
  {
    id: 2,
    icon: ClipboardCheck,
    title: '受理审查',
    description: '仲裁委员会在收到申请后5个工作日内作出是否受理的决定',
    status: 'completed',
    detail: {
      timeline: '5个工作日内',
      materials: ['受理通知书', '举证通知书', '开庭通知书'],
      notes: [
        '收到受理通知后，按要求准备庭审材料',
        '注意举证期限，按时提交证据',
        '如不受理，可向人民法院起诉',
      ],
    },
  },
  {
    id: 3,
    icon: Gavel,
    title: '开庭审理',
    description: '仲裁庭组织双方进行庭审，举证、质证、辩论，查清案件事实',
    status: 'current',
    detail: {
      timeline: '受理后45日内作出裁决',
      materials: [
        '所有证据原件及复印件',
        '证人出庭作证申请',
        '辩论意见书（可选，有助于清晰表达主张）',
        '代理授权委托书（如有委托代理人）',
      ],
      notes: [
        '按时到庭，如无法到庭需提前申请延期',
        '庭审中保持冷静，围绕争议焦点陈述事实',
        '证据原件需当庭出示以供质证',
        '庭审结束核对庭审笔录后再签字',
      ],
    },
  },
  {
    id: 4,
    icon: FileCheck,
    title: '仲裁裁决',
    description: '仲裁庭根据查明的事实和法律规定，作出仲裁裁决书',
    status: 'future',
    detail: {
      timeline: '开庭后15-30日内下达裁决书',
      materials: ['仲裁裁决书', '送达回证'],
      notes: [
        '对裁决不服的，可在收到裁决书之日起15日内向人民法院起诉',
        '期满不起诉的，裁决书发生法律效力',
        '裁决生效后，用人单位不履行的，可申请强制执行',
      ],
    },
  },
  {
    id: 5,
    icon: Play,
    title: '申请执行',
    description: '裁决生效后，如用人单位不履行，向人民法院申请强制执行',
    status: 'future',
    detail: {
      timeline: '裁决生效后的2年内',
      materials: [
        '强制执行申请书',
        '生效的仲裁裁决书',
        '申请人的身份证明',
        '被执行人的财产线索',
      ],
      notes: [
        '向被执行人住所地或财产所在地人民法院申请',
        '提供被执行人的财产线索有助于加快执行进度',
        '执行过程中可申请财产保全',
      ],
    },
  },
]

export default function Process() {
  const [selectedNode, setSelectedNode] = useState<ProcessNode | null>(null)

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h1 className="mb-2 text-center font-serif text-3xl font-bold text-navy">
          劳动仲裁全流程导航
        </h1>
        <p className="mb-12 text-center text-navy/50">
          一步一步了解劳动仲裁的完整流程，让维权之路不再迷茫
        </p>

        <div className="relative">
          <div className="absolute left-[31px] top-0 bottom-0 w-0.5 bg-gold/20" />

          <div className="space-y-0">
            {processNodes.map((node, index) => (
              <div key={node.id} className="relative pb-10 last:pb-0">
                <div className="flex gap-6">
                  <div className="relative z-10 flex shrink-0 flex-col items-center">
                    <div
                      className={cn(
                        'flex h-16 w-16 items-center justify-center rounded-full transition-all duration-300 cursor-pointer',
                        node.status === 'completed' && 'bg-gold text-white shadow-lg shadow-gold/20',
                        node.status === 'current' && 'border-2 border-gold bg-warm text-gold animate-pulse-gold',
                        node.status === 'future' && 'border-2 border-gray-200 bg-white text-gray-300'
                      )}
                      onClick={() => setSelectedNode(node)}
                    >
                      <node.icon className="h-7 w-7" />
                    </div>
                  </div>

                  <div
                    className="min-w-0 flex-1 cursor-pointer pt-3"
                    onClick={() => setSelectedNode(node)}
                  >
                    <h3
                      className={cn(
                        'font-serif text-lg font-semibold transition-colors',
                        node.status === 'completed' && 'text-navy',
                        node.status === 'current' && 'text-gold',
                        node.status === 'future' && 'text-navy/30'
                      )}
                    >
                      {node.title}
                    </h3>
                    <p
                      className={cn(
                        'mt-1 text-sm leading-relaxed transition-colors',
                        node.status === 'completed' && 'text-navy/60',
                        node.status === 'current' && 'text-navy/60',
                        node.status === 'future' && 'text-navy/25'
                      )}
                    >
                      {node.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedNode && (
          <>
            <div
              className="fixed inset-0 z-40 bg-navy/30 backdrop-blur-sm animate-fade-in"
              onClick={() => setSelectedNode(null)}
            />
            <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md animate-slide-up overflow-y-auto bg-white shadow-2xl">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white/80 backdrop-blur-md px-6 py-4">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full',
                      selectedNode.status === 'completed' && 'bg-gold text-white',
                      selectedNode.status === 'current' && 'border-2 border-gold bg-warm text-gold',
                      selectedNode.status === 'future' && 'border-2 border-gray-200 bg-white text-gray-300'
                    )}
                  >
                    <selectedNode.icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-serif text-lg font-semibold text-navy">
                    {selectedNode.title}
                  </h2>
                </div>
                <button
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-warm-dark hover:text-navy transition-colors"
                  onClick={() => setSelectedNode(null)}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <h3 className="mb-2 text-sm font-medium text-navy/50">时间节点</h3>
                  <Card className="bg-warm/50">
                    <p className="text-sm text-navy/80">{selectedNode.detail.timeline}</p>
                  </Card>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-medium text-navy/50">所需材料</h3>
                  <Card className="bg-warm/50">
                    <ul className="space-y-2">
                      {selectedNode.detail.materials.map((m, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-navy/70">
                          <span className="mt-1.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                          {m}
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-medium text-navy/50">注意事项</h3>
                  <Card className="bg-warm/50">
                    <ul className="space-y-2">
                      {selectedNode.detail.notes.map((n, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-navy/70">
                          <span className="mt-1.5 block h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                          {n}
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}
