import mongoose, { Schema, Document } from 'mongoose';

export interface UploadedFile extends Document {
  userId: string;
  fileName: string;
  originalFileName: string;
  fileType: string;
  filePath: string;
  fileSize: number;
  tags: string[];
  category: string;
  status: 'uploading' | 'processing' | 'completed' | 'failed';
  processingError?: string;
  embedding?: number[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface EvidenceChain extends Document {
  userId: string;
  caseId?: string;
  name: string;
  description?: string;
  evidenceItems: EvidenceItem[];
  structureType: 'timeline' | 'logical' | 'hierarchy';
  createdAt: Date;
  updatedAt: Date;
}

export interface EvidenceItem {
  id: string;
  fileId: string;
  fileName: string;
  keyPoints: string[];
  timestamp?: string;
  relevanceScore: number;
}

const UploadedFileSchema: Schema = new Schema({
  userId: { type: String, required: true, index: true },
  fileName: { type: String, required: true },
  originalFileName: { type: String, required: true },
  fileType: { type: String, required: true },
  filePath: { type: String, required: true },
  fileSize: { type: Number, required: true },
  tags: { type: [String], default: [] },
  category: { type: String, default: 'uncategorized' },
  status: { 
    type: String, 
    enum: ['uploading', 'processing', 'completed', 'failed'], 
    default: 'uploading' 
  },
  processingError: { type: String },
  embedding: { type: [Number] },
  metadata: { type: Object, default: {} },
}, { timestamps: true });

const EvidenceChainSchema: Schema = new Schema({
  userId: { type: String, required: true, index: true },
  caseId: { type: String, index: true },
  name: { type: String, required: true },
  description: { type: String },
  evidenceItems: { type: Array, default: [] },
  structureType: { 
    type: String, 
    enum: ['timeline', 'logical', 'hierarchy'], 
    default: 'timeline' 
  },
}, { timestamps: true });

export const UploadedFileModel = mongoose.model<UploadedFile>('UploadedFile', UploadedFileSchema);
export const EvidenceChainModel = mongoose.model<EvidenceChain>('EvidenceChain', EvidenceChainSchema);
