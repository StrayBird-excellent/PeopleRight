import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  FileText,
  FolderOpen,
  Search,
  Filter,
  Download,
  Trash2,
  Edit,
  Eye,
  Link2,
  GitBranch,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
  X,
  ChevronDown,
  Tag,
  Database,
  BarChart3,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { apiGet, apiPost, apiPut, apiDelete, apiUpload } from '@/services/api';
import Layout from '@/components/layout/Layout';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';

interface UploadedFile {
  _id: string;
  userId: string;
  fileName: string;
  originalFileName: string;
  fileType: string;
  fileSize: number;
  tags: string[];
  category: string;
  status: 'uploading' | 'processing' | 'completed' | 'failed';
  processingError?: string;
  metadata?: {
    keyPoints?: string[];
    textLength?: number;
  };
  createdAt: string;
}

interface EvidenceChain {
  _id: string;
  userId: string;
  name: string;
  description?: string;
  evidenceItems: {
    id: string;
    fileId: string;
    fileName: string;
    keyPoints: string[];
    timestamp?: string;
    relevanceScore: number;
  }[];
  structureType: 'timeline' | 'logical' | 'hierarchy';
  createdAt: string;
  updatedAt: string;
}

type TabType = 'files' | 'chains';

export default function KnowledgeBase() {
  const navigate = useNavigate();
  const { token, user, loading: authLoading, fetchProfile } = useAuth();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('files');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [chains, setChains] = useState<EvidenceChain[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedStructureType, setSelectedStructureType] = useState<'timeline' | 'logical' | 'hierarchy'>('timeline');
  const [stats, setStats] = useState({ totalFiles: 0, completedFiles: 0, totalChains: 0, totalSize: 0 });
  const [categories, setCategories] = useState<string[]>([]);
  const [showFilePreview, setShowFilePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!token) {
      setIsRedirecting(true);
      setTimeout(() => navigate('/login'), 2000);
      return;
    }
  }, [token, authLoading, navigate]);

  useEffect(() => {
    if (token && !authLoading) {
      if (!user) fetchProfile();
      loadFiles();
      loadChains();
      loadStats();
      loadCategories();
    }
  }, [token, authLoading]);

  const loadFiles = async () => {
    try {
      const res = await apiGet('/knowledge/files');
      if (res.success && res.data) {
        setFiles(res.data);
      }
    } catch (err) {
      console.error('Failed to load files:', err);
    }
  };

  const loadChains = async () => {
    try {
      const res = await apiGet('/knowledge/evidence-chains');
      if (res.success && res.data) {
        setChains(res.data);
      }
    } catch (err) {
      console.error('Failed to load chains:', err);
    }
  };

  const loadStats = async () => {
    try {
      const res = await apiGet('/knowledge/stats');
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await apiGet('/knowledge/categories');
      if (res.success && res.data) {
        setCategories(res.data);
      }
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);
    setError('');

    const file = files[0];
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await apiUpload('/knowledge/upload', formData);
      
      if (res.success) {
        setUploadProgress(100);
        setTimeout(() => {
          setIsUploading(false);
          setUploadProgress(0);
          loadFiles();
          loadStats();
        }, 500);
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || '文件上传失败');
      setIsUploading(false);
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('确定要删除该文件吗？')) return;
    
    try {
      const res = await apiDelete(`/knowledge/files/${fileId}`);
      if (res.success) {
        setFiles(files.filter(f => f._id !== fileId));
        loadStats();
      }
    } catch (err) {
      console.error('Failed to delete file:', err);
    }
  };

  const handleGenerateChain = async () => {
    if (selectedFiles.length === 0) {
      setError('请选择至少一个文件');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setIsLoading(true);
    setShowGenerateModal(false);

    try {
      const res = await apiPost('/knowledge/evidence-chain', {
        fileIds: selectedFiles,
        structureType: selectedStructureType
      });

      if (res.success) {
        setSelectedFiles([]);
        loadChains();
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || '生成证据链失败');
      setTimeout(() => setError(''), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteChain = async (chainId: string) => {
    if (!confirm('确定要删除该证据链吗？')) return;
    
    try {
      const res = await apiDelete(`/knowledge/evidence-chains/${chainId}`);
      if (res.success) {
        setChains(chains.filter(c => c._id !== chainId));
        loadStats();
      }
    } catch (err) {
      console.error('Failed to delete chain:', err);
    }
  };

  const filteredFiles = useMemo(() => {
    return files.filter(file => {
      const matchesSearch = !searchQuery || 
        file.originalFileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === 'all' || file.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [files, searchQuery, selectedCategory]);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDate = (dateStr: string): string => {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (authLoading || isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-warm to-white">
        <div className="text-center">
          {isRedirecting ? (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gold/10 mb-6">
                <AlertCircle className="h-10 w-10 text-gold" />
              </div>
              <h2 className="text-2xl font-bold text-navy mb-3">请先登录</h2>
              <p className="text-navy/60 mb-6">知识库功能需要登录后才能使用</p>
              <div className="flex items-center justify-center gap-2 text-navy/40">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>正在跳转到登录页面...</span>
              </div>
            </>
          ) : (
            <>
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gold/10 mb-6">
                <Loader2 className="h-10 w-10 text-gold animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-navy mb-3">正在加载...</h2>
            </>
          )}
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 text-gold text-sm font-medium mb-4">
            <Database className="h-4 w-4" />
            个人知识库
          </div>
          <h1 className="font-serif text-3xl font-bold text-navy sm:text-4xl">我的案件文书库</h1>
          <p className="mt-2 text-navy/50">管理您上传的案件文书和证据材料，自动生成证据链条</p>
        </div>

        {error && (
          <div className="mb-6 flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-red-600">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-navy">{stats.totalFiles}</div>
                <div className="text-sm text-navy/50">文件总数</div>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-navy">{stats.completedFiles}</div>
                <div className="text-sm text-navy/50">已处理完成</div>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <GitBranch className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-navy">{stats.totalChains}</div>
                <div className="text-sm text-navy/50">证据链条</div>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-navy">{formatFileSize(stats.totalSize)}</div>
                <div className="text-sm text-navy/50">存储空间</div>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex gap-2 mb-6">
          <Button
            className={cn(
              'px-6',
              activeTab === 'files' ? 'bg-gold text-white' : 'bg-white text-navy border border-gray-200'
            )}
            onClick={() => setActiveTab('files')}
          >
            <FileText className="mr-2 h-4 w-4" />
            文件管理
          </Button>
          <Button
            className={cn(
              'px-6',
              activeTab === 'chains' ? 'bg-gold text-white' : 'bg-white text-navy border border-gray-200'
            )}
            onClick={() => setActiveTab('chains')}
          >
            <GitBranch className="mr-2 h-4 w-4" />
            证据链条
          </Button>
        </div>

        {activeTab === 'files' && (
          <Card className="overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-navy/30" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索文件名或标签..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all"
                  />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-navy/30" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="appearance-none pl-10 pr-8 py-2.5 rounded-lg border border-gray-200 bg-white focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all cursor-pointer"
                  >
                    <option value="all">全部分类</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat || '未分类'}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="p-4 border-b border-gray-100">
              <div
                className="relative border-2 border-dashed rounded-xl p-8 text-center hover:border-gold transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {isUploading ? (
                  <>
                    <Loader2 className="mx-auto h-12 w-12 text-gold animate-spin mb-4" />
                    <p className="text-navy/70 mb-2">上传中...</p>
                    <div className="w-full max-w-xs mx-auto h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gold transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="mx-auto h-12 w-12 text-navy/30 mb-4" />
                    <p className="text-navy/70 mb-1">点击或拖拽上传文件</p>
                    <p className="text-sm text-navy/40">支持 PDF、Word、Excel、TXT 格式，单个文件不超过 50MB</p>
                  </>
                )}
              </div>
            </div>

            <div className="max-h-[500px] overflow-y-auto">
              {filteredFiles.length === 0 ? (
                <div className="text-center py-16">
                  <FolderOpen className="mx-auto h-16 w-16 text-navy/20 mb-4" />
                  <h4 className="text-lg font-medium text-navy/70 mb-2">
                    {searchQuery ? '未找到匹配的文件' : '暂无文件'}
                  </h4>
                  <p className="text-sm text-navy/50 mb-6">
                    {searchQuery ? '请尝试调整搜索条件' : '点击上方区域上传您的案件文书'}
                  </p>
                </div>
              ) : (
                <div className="p-2">
                  {filteredFiles.map((file) => (
                    <div
                      key={file._id}
                      className={cn(
                        'flex items-center gap-4 p-4 rounded-xl border transition-all mb-2',
                        selectedFiles.includes(file._id)
                          ? 'border-gold bg-gold/5'
                          : 'border-gray-100 hover:border-gold/30'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={selectedFiles.includes(file._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedFiles([...selectedFiles, file._id]);
                          } else {
                            setSelectedFiles(selectedFiles.filter(id => id !== file._id));
                          }
                        }}
                        className="w-5 h-5 rounded border-gray-300 text-gold focus:ring-gold"
                      />
                      <div className="w-10 h-10 rounded-lg bg-navy/5 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-navy/50" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-navy truncate">
                          {file.originalFileName}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-navy/50">
                          <span>{formatFileSize(file.fileSize)}</span>
                          <span>{formatDate(file.createdAt)}</span>
                          <span className={cn(
                            'px-2 py-0.5 rounded-full text-xs',
                            file.status === 'completed' ? 'bg-green-100 text-green-600' :
                            file.status === 'processing' ? 'bg-yellow-100 text-yellow-600' :
                            file.status === 'failed' ? 'bg-red-100 text-red-600' :
                            'bg-gray-100 text-gray-600'
                          )}>
                            {file.status === 'completed' ? '已完成' :
                             file.status === 'processing' ? '处理中' :
                             file.status === 'failed' ? '失败' : '上传中'}
                          </span>
                        </div>
                        {file.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {file.tags.map((tag, idx) => (
                              <span key={idx} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-navy/5 text-navy/60 text-xs">
                                <Tag className="h-3 w-3" />
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setShowFilePreview(file._id)}
                          className="p-2 rounded-lg hover:bg-gray-50 text-navy/50 hover:text-navy transition-colors"
                          title="预览"
                        >
                          <Eye className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => window.open(`/api/knowledge/files/${file._id}/download`, '_blank')}
                          className="p-2 rounded-lg hover:bg-gray-50 text-navy/50 hover:text-navy transition-colors"
                          title="下载"
                        >
                          <Download className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteFile(file._id)}
                          className="p-2 rounded-lg hover:bg-red-50 text-navy/50 hover:text-red-600 transition-colors"
                          title="删除"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedFiles.length > 0 && (
              <div className="p-4 border-t border-gray-100 bg-warm/30">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-navy/60">
                    已选择 {selectedFiles.length} 个文件
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setSelectedFiles([])}>
                      取消选择
                    </Button>
                    <Button onClick={() => setShowGenerateModal(true)}>
                      <Sparkles className="mr-2 h-4 w-4" />
                      生成证据链
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Card>
        )}

        {activeTab === 'chains' && (
          <div className="space-y-4">
            {chains.length === 0 ? (
              <Card className="p-12 text-center">
                <GitBranch className="mx-auto h-16 w-16 text-navy/20 mb-4" />
                <h4 className="text-lg font-medium text-navy/70 mb-2">暂无证据链</h4>
                <p className="text-sm text-navy/50 mb-6">在文件管理中选择文件后生成证据链</p>
                <Button onClick={() => setActiveTab('files')}>
                  <Plus className="mr-2 h-4 w-4" />
                  去上传文件
                </Button>
              </Card>
            ) : (
              chains.map((chain) => (
                <Card key={chain._id} className="overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-navy">{chain.name}</h3>
                        <p className="text-sm text-navy/50 mt-1">
                          {chain.evidenceItems.length} 份证据 · 按{chain.structureType === 'timeline' ? '时间顺序' : chain.structureType === 'logical' ? '逻辑关联' : '层级关系'}组织
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDeleteChain(chain._id)}
                          className="p-2 rounded-lg hover:bg-red-50 text-navy/50 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {chain.structureType === 'timeline' && (
                        chain.evidenceItems.map((item, index) => (
                          <div key={item.id} className="flex items-start gap-4 p-3 rounded-lg bg-blue-50">
                            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                              {index + 1}
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-navy">{item.fileName}</div>
                              <div className="text-sm text-navy/50 mt-1">
                                {item.keyPoints.slice(0, 3).join(' · ')}
                              </div>
                            </div>
                            <Clock className="h-4 w-4 text-navy/30" />
                          </div>
                        ))
                      )}

                      {chain.structureType === 'logical' && (
                        chain.evidenceItems.map((item) => (
                          <div key={item.id} className="flex items-start gap-4 p-3 rounded-lg bg-green-50">
                            <div className={cn(
                              'w-2 h-2 rounded-full mt-2',
                              item.relevanceScore > 80 ? 'bg-green-500' :
                              item.relevanceScore > 50 ? 'bg-yellow-500' : 'bg-gray-400'
                            )} />
                            <div className="flex-1">
                              <div className="font-medium text-navy">{item.fileName}</div>
                              <div className="text-sm text-navy/50 mt-1">
                                相关度: {item.relevanceScore}%
                              </div>
                            </div>
                            <div className="text-xs text-navy/40">{item.keyPoints.length} 个关键点</div>
                          </div>
                        ))
                      )}

                      {chain.structureType === 'hierarchy' && (
                        chain.evidenceItems.map((item, index) => (
                          <div key={item.id} className={cn(
                            'flex items-start gap-4 p-3 rounded-lg',
                            index < 2 ? 'bg-purple-50' : index < 5 ? 'bg-purple-25' : 'bg-gray-50'
                          )} style={{ paddingLeft: `${(index < 2 ? 1 : index < 5 ? 2 : 3) * 12 + 12}px` }}>
                            <div className="font-medium text-navy">{item.fileName}</div>
                            <div className="text-xs text-navy/50">{item.keyPoints.length} 个关键点</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {showGenerateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-md mx-4 rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-navy">生成证据链</h2>
                <button onClick={() => setShowGenerateModal(false)} className="p-2 hover:bg-gray-50 rounded-lg">
                  <X className="h-5 w-5 text-navy/50" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-navy/80 mb-2">组织结构</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:border-gold transition-colors">
                      <input
                        type="radio"
                        name="structure"
                        checked={selectedStructureType === 'timeline'}
                        onChange={() => setSelectedStructureType('timeline')}
                        className="w-4 h-4 text-gold focus:ring-gold"
                      />
                      <div>
                        <div className="font-medium text-navy">时间顺序</div>
                        <div className="text-sm text-navy/50">按文件上传时间顺序排列</div>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:border-gold transition-colors">
                      <input
                        type="radio"
                        name="structure"
                        checked={selectedStructureType === 'logical'}
                        onChange={() => setSelectedStructureType('logical')}
                        className="w-4 h-4 text-gold focus:ring-gold"
                      />
                      <div>
                        <div className="font-medium text-navy">逻辑关联</div>
                        <div className="text-sm text-navy/50">按证据相关性排序</div>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:border-gold transition-colors">
                      <input
                        type="radio"
                        name="structure"
                        checked={selectedStructureType === 'hierarchy'}
                        onChange={() => setSelectedStructureType('hierarchy')}
                        className="w-4 h-4 text-gold focus:ring-gold"
                      />
                      <div>
                        <div className="font-medium text-navy">层级关系</div>
                        <div className="text-sm text-navy/50">按证据重要程度分级</div>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-warm/30">
                  <div className="text-sm text-navy/70">
                    已选择 <span className="font-semibold text-navy">{selectedFiles.length}</span> 个文件
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button variant="outline" className="flex-1" onClick={() => setShowGenerateModal(false)}>
                  取消
                </Button>
                <Button className="flex-1" onClick={handleGenerateChain} loading={isLoading}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  生成证据链
                </Button>
              </div>
            </div>
          </div>
        )}

        {showFilePreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-2xl mx-4 rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-navy">文件详情</h2>
                <button onClick={() => setShowFilePreview(null)} className="p-2 hover:bg-gray-50 rounded-lg">
                  <X className="h-5 w-5 text-navy/50" />
                </button>
              </div>
              {files.find(f => f._id === showFilePreview) && (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-navy/5">
                    <div className="font-medium text-navy">
                      {files.find(f => f._id === showFilePreview)?.originalFileName}
                    </div>
                  </div>
                  {files.find(f => f._id === showFilePreview)?.metadata?.keyPoints && (
                    <div>
                      <h3 className="font-medium text-navy mb-2">提取的关键信息</h3>
                      <ul className="space-y-1">
                        {files.find(f => f._id === showFilePreview)?.metadata.keyPoints.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-navy/70">
                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
