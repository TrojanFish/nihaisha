import React from 'react';
import { X, UploadCloud, Globe, Github, Terminal, CheckCircle2, ExternalLink } from 'lucide-react';

interface DeployGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeployGuideModal: React.FC<DeployGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-[#FAF7F2] rounded-3xl border border-[#E8DFD1] max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-[#E8DFD1]/60 text-[#5A4F46]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-[#2E7D32] text-white flex items-center justify-center shadow-md">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2A2421]">
              免费一键部署上线指南
            </h3>
            <p className="text-xs sm:text-sm text-[#7A6E65]">
              让您的知识库上线到公网，手机、平板、电脑随时随地访问！
            </p>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-4 mt-6">
          
          {/* Option 1: Vercel (Recommended) */}
          <div className="bg-white p-5 rounded-2xl border border-[#E8DFD1] shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-[#2A2421]">
                <Globe className="w-4 h-4 text-[#b9382c]" />
                方式一：Vercel 一键零配置部署 (最推荐 · 2分钟完成)
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                完全免费
              </span>
            </div>

            <ol className="text-xs text-[#5A4F46] space-y-2 list-decimal list-inside leading-relaxed">
              <li>在终端运行 <code className="px-1.5 py-0.5 bg-stone-100 rounded text-[#b9382c] font-mono">npm run build</code> 生成生产构建目录 <code className="font-mono">dist</code>。</li>
              <li>访问 <strong>Vercel 官网</strong> (vercel.com)，注册或登录账号。</li>
              <li>点击 <strong>Add New Project</strong> $	o$ 导入本项目仓库（或直接安装 Vercel CLI 执行 <code className="font-mono bg-stone-100 px-1 py-0.5 rounded">npx vercel</code>）。</li>
              <li>点击 <strong>Deploy</strong>，几秒钟后即可获得专属网址（如 <code className="text-[#b9382c]">nihaisha-kb.vercel.app</code>）！</li>
            </ol>
          </div>

          {/* Option 2: Cloudflare Pages / GitHub Pages */}
          <div className="bg-white p-5 rounded-2xl border border-[#E8DFD1] shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-[#2A2421]">
                <Github className="w-4 h-4 text-[#2A2421]" />
                方式二：GitHub Pages / Cloudflare Pages 静态托管
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                全球极速 CDN
              </span>
            </div>

            <p className="text-xs text-[#5A4F46] leading-relaxed">
              将本项目代码推送到您的 GitHub 私有或公开仓库，在 Cloudflare Pages 或 GitHub Settings 中绑定，即可自动实现每次代码更新后全自动持续集成与部署。
            </p>
          </div>

          {/* Local Run Tip */}
          <div className="bg-[#FAF8F5] p-4 rounded-xl border border-[#E8DFD1] text-xs text-[#7A6E65] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#2E7D32] shrink-0 mt-0.5" />
            <div>
              <strong>本地离线运行</strong>：随时在文件夹根目录运行 <code className="font-mono text-[#b9382c]">npm run dev</code> 即可直接在浏览器打开本地离线使用，无网络亦可秒开。
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="mt-6 pt-4 border-t border-[#E8DFD1] flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-[#2A2421] text-white text-xs font-medium hover:bg-black transition-colors"
          >
            了解并关闭
          </button>
        </div>

      </div>
    </div>
  );
};
