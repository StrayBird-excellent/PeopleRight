import { useAssessment } from '@/hooks/useAssessment'
import Button from '@/components/ui/Button'

const formFields = {
  input: 'w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-navy placeholder:text-gray-400 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all duration-200',
  select: 'w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-navy focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all duration-200',
  textarea: 'w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-navy placeholder:text-gray-400 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all duration-200 resize-none',
  label: 'block mb-1.5 text-sm font-medium text-navy/70',
  toggle: 'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:ring-offset-2',
  toggleDot: 'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200',
}

export default function AssessmentForm() {
  const { formData, currentStep, setFormData, nextStep, prevStep, submitAssessment, loading } =
    useAssessment()

  const steps = ['个人信息', '用工情况', '争议事项', '证据情况']

  const handleToggle = (field: string) => {
    setFormData({ [field]: !(formData as unknown as Record<string, unknown>)[field] })
  }

  const renderStep0 = () => (
    <div className="space-y-4 animate-fade-in">
      <div>
        <label className={formFields.label}>姓名</label>
        <input
          className={formFields.input}
          placeholder="请输入姓名"
          value={formData.name}
          onChange={(e) => setFormData({ name: e.target.value })}
        />
      </div>
      <div>
        <label className={formFields.label}>身份证号</label>
        <input
          className={formFields.input}
          placeholder="请输入身份证号"
          value={formData.idCard}
          onChange={(e) => setFormData({ idCard: e.target.value })}
        />
      </div>
      <div>
        <label className={formFields.label}>联系电话</label>
        <input
          className={formFields.input}
          placeholder="请输入联系电话"
          value={formData.phone}
          onChange={(e) => setFormData({ phone: e.target.value })}
        />
      </div>
      <div>
        <label className={formFields.label}>联系地址</label>
        <input
          className={formFields.input}
          placeholder="请输入联系地址"
          value={formData.address}
          onChange={(e) => setFormData({ address: e.target.value })}
        />
      </div>
    </div>
  )

  const renderStep1 = () => (
    <div className="space-y-4 animate-fade-in">
      <div>
        <label className={formFields.label}>公司名称</label>
        <input
          className={formFields.input}
          placeholder="请输入公司名称"
          value={formData.companyName}
          onChange={(e) => setFormData({ companyName: e.target.value })}
        />
      </div>
      <div>
        <label className={formFields.label}>公司地址</label>
        <input
          className={formFields.input}
          placeholder="请输入公司地址"
          value={formData.companyAddress}
          onChange={(e) => setFormData({ companyAddress: e.target.value })}
        />
      </div>
      <div>
        <label className={formFields.label}>职位</label>
        <input
          className={formFields.input}
          placeholder="请输入您的职位"
          value={formData.position}
          onChange={(e) => setFormData({ position: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={formFields.label}>入职日期</label>
          <input
            type="date"
            className={formFields.input}
            value={formData.startDate}
            onChange={(e) => setFormData({ startDate: e.target.value })}
          />
        </div>
        <div>
          <label className={formFields.label}>离职日期（可选）</label>
          <input
            type="date"
            className={formFields.input}
            value={formData.endDate}
            onChange={(e) => setFormData({ endDate: e.target.value })}
          />
        </div>
      </div>
      <div>
        <label className={formFields.label}>月薪（元）</label>
        <input
          type="number"
          className={formFields.input}
          placeholder="请输入月薪"
          value={formData.monthlySalary}
          onChange={(e) => setFormData({ monthlySalary: e.target.value })}
        />
      </div>
      <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
        <span className="text-sm font-medium text-navy/70">是否签订劳动合同</span>
        <button
          type="button"
          className={formFields.toggle}
          style={{ backgroundColor: formData.hasContract ? '#c9a96e' : '#d1d5db' }}
          onClick={() => handleToggle('hasContract')}
        >
          <span
            className={formFields.toggleDot}
            style={{ marginLeft: formData.hasContract ? '1.25rem' : '0.125rem' }}
          />
        </button>
      </div>
      <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
        <span className="text-sm font-medium text-navy/70">是否缴纳社保</span>
        <button
          type="button"
          className={formFields.toggle}
          style={{ backgroundColor: formData.socialInsurance ? '#c9a96e' : '#d1d5db' }}
          onClick={() => handleToggle('socialInsurance')}
        >
          <span
            className={formFields.toggleDot}
            style={{ marginLeft: formData.socialInsurance ? '1.25rem' : '0.125rem' }}
          />
        </button>
      </div>
    </div>
  )

  const disputeTypes = [
    { value: '', label: '请选择争议类型' },
    { value: 'unpaid_wages', label: '拖欠工资' },
    { value: 'unlawful_termination', label: '违法解除劳动合同' },
    { value: 'overtime_pay', label: '加班费争议' },
    { value: 'social_insurance', label: '社保纠纷' },
    { value: 'work_injury', label: '工伤赔偿' },
    { value: 'other', label: '其他' },
  ]

  const renderStep2 = () => (
    <div className="space-y-4 animate-fade-in">
      <div>
        <label className={formFields.label}>争议类型</label>
        <select
          className={formFields.select}
          value={formData.disputeType}
          onChange={(e) => setFormData({ disputeType: e.target.value })}
        >
          {disputeTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      {(formData.disputeType === 'unpaid_wages' || formData.disputeType === 'overtime_pay') && (
        <div>
          <label className={formFields.label}>拖欠/争议金额（元）</label>
          <input
            type="number"
            className={formFields.input}
            placeholder="请输入金额"
            value={formData.unpaidAmount}
            onChange={(e) => setFormData({ unpaidAmount: e.target.value })}
          />
        </div>
      )}
      {formData.disputeType === 'unlawful_termination' && (
        <div>
          <label className={formFields.label}>解除原因</label>
          <textarea
            className={formFields.textarea}
            rows={3}
            placeholder="请描述公司解除劳动合同的具体情况"
            value={formData.terminationReason}
            onChange={(e) => setFormData({ terminationReason: e.target.value })}
          />
        </div>
      )}
      <div>
        <label className={formFields.label}>争议描述</label>
        <textarea
          className={formFields.textarea}
          rows={4}
          placeholder="请详细描述您与公司之间的劳动争议情况"
          value={formData.description}
          onChange={(e) => setFormData({ description: e.target.value })}
        />
      </div>
    </div>
  )

  const evidenceItems = [
    { key: 'hasPayslips', label: '工资条' },
    { key: 'hasBankRecords', label: '银行流水' },
    { key: 'hasChatRecords', label: '聊天记录' },
    { key: 'hasRecordings', label: '录音证据' },
    { key: 'hasWitnesses', label: '证人证言' },
  ]

  const renderStep3 = () => (
    <div className="space-y-3 animate-fade-in">
      <p className="text-sm text-navy/60 mb-4">请选择您目前持有的证据材料：</p>
      {evidenceItems.map((item) => (
        <div
          key={item.key}
          className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
        >
          <span className="text-sm font-medium text-navy/70">{item.label}</span>
          <button
            type="button"
            className={formFields.toggle}
            style={{
              backgroundColor: (formData as unknown as Record<string, unknown>)[item.key]
                ? '#c9a96e'
                : '#d1d5db',
            }}
            onClick={() => handleToggle(item.key)}
          >
            <span
              className={formFields.toggleDot}
              style={{
                marginLeft: (formData as unknown as Record<string, unknown>)[item.key]
                  ? '1.25rem'
                  : '0.125rem',
              }}
            />
          </button>
        </div>
      ))}
    </div>
  )

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderStep0()
      case 1:
        return renderStep1()
      case 2:
        return renderStep2()
      case 3:
        return renderStep3()
      default:
        return null
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold text-navy">
          {steps[currentStep]}
        </h2>
        <span className="text-sm text-navy/40">
          {currentStep + 1} / {steps.length}
        </span>
      </div>

      {renderCurrentStep()}

      <div className="mt-8 flex justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 0}
        >
          上一步
        </Button>
        {currentStep < 3 ? (
          <Button onClick={nextStep}>下一步</Button>
        ) : (
          <Button onClick={submitAssessment} loading={loading}>
            提交评估
          </Button>
        )}
      </div>
    </div>
  )
}
