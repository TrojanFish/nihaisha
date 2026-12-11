import React, { useState, useRef, useEffect } from 'react';
import { X, Download, Upload, CheckCircle2, AlertCircle, Database } from 'lucide-react';
import { buildStudyBackup, importStudyBackup, getStudyBackupStats } from '../utils/studyProgress';

interface StudyBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StudyBackupModal: React.FC<StudyBackupModalProps> = ({ isOpen, onClose }) => {
  const [stats, setStats] = useState(() => getStudyBackupStats());
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setStats(getStudyBackupStats());
      setStatus(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExport = () => {
    const payload = buildStudyBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `nihaixia-study-backup-${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatus({
      type: 'success',
      text: `已导出本地备份文件（nihaixia-study-backup-${dateTag}.json）。`,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = importStudyBackup(content);
      setStats(getStudyBackupStats());
      setStatus({ type: res.ok ? 'success' : 'error', text: res.message });
    };
    reader.onerror = () => {
      setStatus({ type: 'error', text: '读取文件失败，请重试。' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg song-sheet shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D8C6A8] bg-[#F4EBD9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#A6281D]" />
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#2A2016]">
              研习数据本地备份与恢复
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6B5644] hover:text-[#2A2016] hover:bg-[#EFE4CE] transition-colors"
            aria-label="关闭备份窗口"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-xs sm:text-sm text-[#6B5644] leading-relaxed">
            所有收藏夹、典籍阅读进度、分卷朱批与自建复习卡、隐方医案考校、闪卡掌握记录与健康自测历史均保存在当前浏览器本地。更换设备或清理缓存前，建议导出 JSON 备份文件妥善留存。
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#D8C6A8] border border-[#D8C6A8] text-center">
            <div className="p-3 bg-[#FBF6EB]">
              <div className="font-mono tabular-nums text-lg font-bold text-[#A6281D]">
                {stats.bookmarksCount}
              </div>
              <div className="text-[11px] text-[#6B5644] mt-0.5">收藏条目</div>
            </div>
            <div className="p-3 bg-[#FBF6EB]">
              <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                {stats.booksTrackedCount}
              </div>
              <div className="text-[11px] text-[#6B5644] mt-0.5">典籍进度</div>
            </div>
            <div className="p-3 bg-[#FBF6EB]">
              <div className="font-mono tabular-nums text-lg font-bold text-[#2C6A4F]">
                {stats.chapterNotesCount}
              </div>
              <div className="text-[11px] text-[#6B5644] mt-0.5">分卷朱批</div>
            </div>
            <div className="p-3 bg-[#FBF6EB]">
              <div className="font-mono tabular-nums text-lg font-bold text-[#2C6A4F]">
                {stats.customFlashcardsCount}
              </div>
              <div className="text-[11px] text-[#6B5644] mt-0.5">自建复习卡</div>
            </div>
            <div className="p-3 bg-[#FBF6EB]">
              <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                {stats.caseDrilledCount}
              </div>
              <div className="text-[11px] text-[#6B5644] mt-0.5">医案考校</div>
            </div>
            <div className="p-3 bg-[#FBF6EB]">
              <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                {stats.masteredCardsCount}
              </div>
              <div className="text-[11px] text-[#6B5644] mt-0.5">闪卡掌握</div>
            </div>
            <div className="p-3 bg-[#FBF6EB]">
              <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                {stats.healthRecordsCount}
              </div>
              <div className="text-[11px] text-[#6B5644] mt-0.5">自测历史</div>
            </div>
            <div className="p-3 bg-[#FBF6EB]">
              <div className="font-mono tabular-nums text-lg font-bold text-[#2A2016]">
                {stats.readerNoteLength} 字
              </div>
              <div className="text-[11px] text-[#6B5644] mt-0.5">读书随笔</div>
            </div>
          </div>

          {status && (
            <div
              className={`border-l-2 pl-3.5 py-1 text-xs flex items-start gap-2 ${
                status.type === 'success'
                  ? 'border-[#2C6A4F] text-[#2C6A4F]'
                  : 'border-[#A6281D] text-[#A6281D]'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="text-[#2A2016]">{status.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#A6281D] hover:bg-[#8F2016] text-[#FBF6EB] text-xs sm:text-sm font-serif font-bold transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>导出 JSON 备份</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 border border-[#D8C6A8] bg-[#F4EBD9]/70 hover:border-[#A6281D] hover:text-[#A6281D] text-[#2A2016] text-xs sm:text-sm font-serif font-bold transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>从文件恢复数据</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
