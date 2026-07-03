import { EvidenceChainModel, EvidenceItem, UploadedFileModel } from '../models/KnowledgeBase';
import { llmService } from './llmService';

export interface ChainGenerationOptions {
  structureType: 'timeline' | 'logical' | 'hierarchy';
  fileIds: string[];
  caseId?: string;
}

export class EvidenceChainGenerator {
  async generateEvidenceChain(
    userId: string,
    options: ChainGenerationOptions
  ) {
    const { structureType, fileIds, caseId } = options;

    const files = await UploadedFileModel.find({
      _id: { $in: fileIds },
      userId,
      status: 'completed'
    });

    if (files.length === 0) {
      throw new Error('未找到已处理完成的文件');
    }

    const evidenceItems: EvidenceItem[] = [];
    const allKeyPoints: string[] = [];

    files.forEach((file) => {
      const keyPoints = file.metadata?.keyPoints || [];
      allKeyPoints.push(...keyPoints.map(kp => `${file.originalFileName}: ${kp}`));

      evidenceItems.push({
        id: file._id.toString(),
        fileId: file._id.toString(),
        fileName: file.originalFileName,
        keyPoints: keyPoints.slice(0, 5),
        timestamp: file.createdAt.toISOString(),
        relevanceScore: this.calculateRelevance(keyPoints)
      });
    });

    const sortedItems = this.sortItems(evidenceItems, structureType);

    const chainName = this.generateChainName(files, caseId);
    const description = await this.generateDescription(sortedItems, structureType);

    const chain = await EvidenceChainModel.create({
      userId,
      caseId,
      name: chainName,
      description,
      evidenceItems: sortedItems,
      structureType
    });

    return chain;
  }

  private sortItems(items: EvidenceItem[], structureType: string): EvidenceItem[] {
    switch (structureType) {
      case 'timeline':
        return [...items].sort((a, b) => 
          new Date(a.timestamp || '').getTime() - new Date(b.timestamp || '').getTime()
        );
      
      case 'logical':
        return [...items].sort((a, b) => b.relevanceScore - a.relevanceScore);
      
      case 'hierarchy':
        const sorted = [...items].sort((a, b) => b.relevanceScore - a.relevanceScore);
        sorted.forEach((item, index) => {
          (item as any).level = index < 2 ? 1 : index < 5 ? 2 : 3;
        });
        return sorted;
      
      default:
        return items;
    }
  }

  private calculateRelevance(keyPoints: string[]): number {
    let score = 0;
    
    const keywords = ['日期', '金额', '合同', '工资', '赔偿', '解除', '通知'];
    const datePattern = /\d{4}[\-/]\d{1,2}[\-/]\d{1,2}/;
    const moneyPattern = /\d+(?:\.\d{1,2})?\s*(元|¥)/;

    keyPoints.forEach(point => {
      keywords.forEach(keyword => {
        if (point.includes(keyword)) score += 2;
      });
      
      if (datePattern.test(point)) score += 3;
      if (moneyPattern.test(point)) score += 5;
    });

    return Math.min(score / keyPoints.length, 100);
  }

  private generateChainName(files: any[], caseId?: string): string {
    if (caseId) {
      return `案件 ${caseId.slice(-8)} 证据链`;
    }
    
    const types = [...new Set(files.map(f => f.originalFileName.split('.').pop()))];
    return `${types.join(', ')} 证据链`;
  }

  private async generateDescription(items: EvidenceItem[], structureType: string): Promise<string> {
    const descriptions = items.map((item, index) => {
      const points = item.keyPoints.join('; ');
      return `${index + 1}. ${item.fileName}: ${points}`;
    }).join('\n');

    return `共 ${items.length} 份证据，按${this.getStructureLabel(structureType)}方式组织。\n${descriptions}`;
  }

  private getStructureLabel(type: string): string {
    const labels: Record<string, string> = {
      timeline: '时间顺序',
      logical: '逻辑关联',
      hierarchy: '层级关系'
    };
    return labels[type] || '默认';
  }

  async analyzeEvidenceRelationships(
    userId: string,
    fileIds: string[]
  ): Promise<{ relationships: any[]; summary: string }> {
    const files = await UploadedFileModel.find({
      _id: { $in: fileIds },
      userId,
      status: 'completed'
    });

    const allContent = files.map(f => ({
      name: f.originalFileName,
      keyPoints: f.metadata?.keyPoints || []
    }));

    const relationships: any[] = [];
    
    for (let i = 0; i < files.length; i++) {
      for (let j = i + 1; j < files.length; j++) {
        const similarity = this.calculateSimilarity(
          files[i].metadata?.keyPoints || [],
          files[j].metadata?.keyPoints || []
        );
        
        if (similarity > 0.3) {
          relationships.push({
            file1: files[i].originalFileName,
            file2: files[j].originalFileName,
            similarity: Math.round(similarity * 100),
            commonPoints: this.findCommonPoints(
              files[i].metadata?.keyPoints || [],
              files[j].metadata?.keyPoints || []
            )
          });
        }
      }
    }

    return {
      relationships,
      summary: `发现 ${relationships.length} 对证据关联，最高相似度 ${relationships.length > 0 ? Math.max(...relationships.map(r => r.similarity)) : 0}%`
    };
  }

  private calculateSimilarity(points1: string[], points2: string[]): number {
    if (points1.length === 0 || points2.length === 0) return 0;
    
    const set1 = new Set(points1.map(p => p.toLowerCase()));
    const set2 = new Set(points2.map(p => p.toLowerCase()));
    
    let intersection = 0;
    set1.forEach(point => {
      if (set2.has(point)) intersection++;
    });
    
    return intersection / Math.max(set1.size, set2.size);
  }

  private findCommonPoints(points1: string[], points2: string[]): string[] {
    const set1 = new Set(points1.map(p => p.toLowerCase()));
    const set2 = new Set(points2.map(p => p.toLowerCase()));
    
    const common: string[] = [];
    set1.forEach(point => {
      if (set2.has(point)) {
        common.push(point);
      }
    });
    
    return common;
  }

  async listChains(userId: string): Promise<any[]> {
    return EvidenceChainModel.find({ userId }).sort({ updatedAt: -1 });
  }

  async getChain(userId: string, chainId: string): Promise<any | null> {
    return EvidenceChainModel.findOne({ _id: chainId, userId });
  }

  async deleteChain(userId: string, chainId: string): Promise<void> {
    await EvidenceChainModel.deleteOne({ _id: chainId, userId });
  }

  async updateChain(
    userId: string,
    chainId: string,
    updates: { name?: string; description?: string; structureType?: string }
  ): Promise<any | null> {
    return EvidenceChainModel.findOneAndUpdate(
      { _id: chainId, userId },
      updates,
      { new: true }
    );
  }
}

export const evidenceChainGenerator = new EvidenceChainGenerator();
