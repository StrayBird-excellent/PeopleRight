import * as fs from 'fs';
import * as path from 'path';
import { PDFParse } from 'pdf-parse';
import * as mammoth from 'mammoth';
import * as xlsx from 'xlsx';

export interface DocumentContent {
  text: string;
  metadata: Record<string, any>;
  keyPoints: string[];
}

export class DocumentProcessor {
  private supportedTypes = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt'];

  async extractText(filePath: string, fileType: string): Promise<DocumentContent> {
    const lowerType = fileType.toLowerCase();
    
    if (!this.supportedTypes.includes(lowerType)) {
      throw new Error(`不支持的文件类型: ${fileType}`);
    }

    let text = '';
    let metadata: Record<string, any> = {};

    try {
      switch (lowerType) {
        case 'pdf':
          const pdfParser = new PDFParse({ data: fs.readFileSync(filePath) });
          const textResult = await pdfParser.getText();
          const infoResult = await pdfParser.getInfo();
          text = textResult.text;
          metadata = infoResult.info || {};
          break;
        
        case 'docx':
        case 'doc':
          const docResult = await mammoth.extractRawText({ path: filePath });
          text = docResult.value;
          metadata.messages = docResult.messages;
          break;
        
        case 'xlsx':
        case 'xls':
          const workbook = xlsx.readFile(filePath);
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          text = xlsx.utils.sheet_to_csv(worksheet);
          metadata.sheets = workbook.SheetNames;
          break;
        
        case 'txt':
          text = fs.readFileSync(filePath, 'utf-8');
          break;
      }
    } catch (error) {
      throw new Error(`文档解析失败: ${error instanceof Error ? error.message : String(error)}`);
    }

    const keyPoints = await this.extractKeyPoints(text);

    return { text, metadata, keyPoints };
  }

  private async extractKeyPoints(text: string): Promise<string[]> {
    const keyPoints: string[] = [];
    
    const lines = text.split('\n').filter(line => line.trim().length > 10);
    
    const datePattern = /(\d{4}[\-/]\d{1,2}[\-/]\d{1,2})|(\d{1,2}[\-/]\d{1,2}[\-/]\d{4})/g;
    const moneyPattern = /(\d+(?:\.\d{1,2})?)\s*(元|人民币|¥|工资|奖金|赔偿)/g;
    const companyPattern = /(公司|企业|有限公司|集团)/g;
    const titlePattern = /(合同|协议|证明|通知|决定|报告)/g;

    lines.forEach(line => {
      if (datePattern.test(line)) {
        const dates = line.match(datePattern);
        dates?.forEach(date => {
          if (!keyPoints.includes(date)) {
            keyPoints.push(`日期: ${date}`);
          }
        });
      }
      
      if (moneyPattern.test(line)) {
        const matches = line.match(moneyPattern);
        matches?.forEach(match => {
          if (!keyPoints.includes(match)) {
            keyPoints.push(`金额: ${match}`);
          }
        });
      }
      
      if (companyPattern.test(line)) {
        const companies = line.match(companyPattern);
        companies?.forEach(company => {
          if (!keyPoints.includes(company)) {
            keyPoints.push(`单位: ${company}`);
          }
        });
      }
      
      if (titlePattern.test(line)) {
        keyPoints.push(`文件类型: ${line.substring(0, 50)}...`);
      }
    });

    return keyPoints.slice(0, 15);
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const trimmedText = text.substring(0, 8192);
      
      const chunkSize = 512;
      const chunks: string[] = [];
      for (let i = 0; i < trimmedText.length; i += chunkSize) {
        chunks.push(trimmedText.substring(i, i + chunkSize));
      }

      const mockEmbedding: number[] = [];
      for (let i = 0; i < 384; i++) {
        mockEmbedding.push(Math.random() * 2 - 1);
      }

      return mockEmbedding;
    } catch (error) {
      console.error('Embedding generation failed:', error);
      return Array(384).fill(0);
    }
  }

  validateFile(file: { originalname: string; size: number }): { valid: boolean; error?: string } {
    const fileName = file.originalname.toLowerCase();
    const ext = fileName.split('.').pop();
    
    if (!ext || !this.supportedTypes.includes(ext)) {
      return { 
        valid: false, 
        error: `不支持的文件格式: ${ext}，支持的格式: ${this.supportedTypes.join(', ')}` 
      };
    }

    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      return { valid: false, error: '单个文件大小不能超过50MB' };
    }

    return { valid: true };
  }

  generateFileName(originalName: string): string {
    const ext = originalName.split('.').pop();
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 9);
    return `${timestamp}-${random}.${ext}`;
  }
}

export const documentProcessor = new DocumentProcessor();
