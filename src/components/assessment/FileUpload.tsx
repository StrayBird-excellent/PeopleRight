import { useState, useRef, useCallback } from 'react'
import { Upload, X, FileText, Image, File, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface UploadedFile {
  _id: string
  caseId: string
  category: string
  categoryLabel: string
  originalName: string
  mimeType: string
  size: number
  createdAt: string
}

interface FileUploadProps {
  label: string
  category: string
  acceptedTypes: string
  existingFiles: UploadedFile[]
  uploading: boolean
  onUpload: (category: string, files: FileList) => Promise<void>
  onDelete: (fileId: string) => Promise<void>
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return <Image className="h-5 w-5 text-blue-500" />
  if (mimeType === 'application/pdf') return <FileText className="h-5 w-5 text-red-500" />
  return <File className="h-5 w-5 text-navy/40" />
}

export default function FileUpload({
  label,
  category,
  acceptedTypes,
  existingFiles,
  uploading,
  onUpload,
  onDelete,
}: FileUploadProps) {
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return
      setError('')
      onUpload(category, files)
    },
    [category, onUpload],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      handleFiles(e.dataTransfer.files)
    },
    [handleFiles],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }, [])

  return (
    <div className="rounded-lg border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between bg-warm-dark/30 px-4 py-3">
        <span className="text-sm font-medium text-navy">{label}</span>
        {existingFiles.length > 0 && (
          <span className="text-xs text-navy/50">{existingFiles.length} 个文件</span>
        )}
      </div>

      <div
        className={cn(
          'relative cursor-pointer border-2 border-dashed transition-all duration-200 m-3 rounded-lg',
          dragOver
            ? 'border-gold bg-gold/5'
            : 'border-gray-200 hover:border-gold/50 hover:bg-warm-dark/20',
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={acceptedTypes}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="flex flex-col items-center justify-center py-6">
          <Upload className={cn('h-8 w-8 mb-2 transition-colors', dragOver ? 'text-gold' : 'text-navy/25')} />
          <p className="text-sm text-navy/40">
            {uploading ? '上传中...' : dragOver ? '释放文件以上传' : '点击或拖拽文件到此处上传'}
          </p>
          <p className="text-xs text-navy/25 mt-1">支持图片、PDF、Word、音频文件</p>
        </div>
      </div>

      {error && (
        <div className="mx-3 mb-3 flex items-center gap-2 rounded bg-red-50 px-3 py-2 text-xs text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {existingFiles.length > 0 && (
        <div className="px-3 pb-3 space-y-1.5">
          {existingFiles.map((file) => (
            <div
              key={file._id}
              className="flex items-center gap-3 rounded bg-warm-dark/20 px-3 py-2 group"
            >
              {fileIcon(file.mimeType)}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-navy truncate">{file.originalName}</p>
                <p className="text-xs text-navy/40">{formatSize(file.size)}</p>
              </div>
              <button
                type="button"
                className="shrink-0 rounded p-1 text-navy/30 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(file._id)
                }}
                title="删除"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
