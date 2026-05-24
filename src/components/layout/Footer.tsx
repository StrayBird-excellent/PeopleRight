import { Link } from 'react-router-dom'
import { Scale, Mail, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-navy text-white/80">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <Scale className="h-6 w-6 text-gold" />
              <span className="font-serif text-lg font-bold text-gold">劳动智援</span>
            </div>
            <p className="text-sm leading-relaxed text-white/60">
              AI 劳动仲裁一站式服务平台，致力于为劳动者提供智能、便捷、专业的法律服务。通过人工智能技术，帮助每一位劳动者维护自身合法权益。
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-serif text-base font-semibold text-white">法律声明</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li>
                <Link to="/privacy" className="transition-colors hover:text-gold">
                  隐私政策
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-gold">
                  服务条款
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="transition-colors hover:text-gold">
                  免责声明
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-serif text-base font-semibold text-white">联系方式</h3>
            <ul className="space-y-3 text-sm text-white/60">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gold/60" />
                <span>support@laodongzhiyuan.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gold/60" />
                <span>400-123-4567</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-white/40">
          © {new Date().getFullYear()} 劳动智援 - AI 劳动仲裁一站式服务平台 版权所有
        </div>
      </div>
    </footer>
  )
}
