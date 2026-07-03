/**
 * 统一的LLM服务层 - 封装DeepSeek API调用
 */

import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { config } from '../config/index.js';

export interface LLMConfig {
  apiKey?: string;
  baseUrl?: string;
  modelName?: string;
  temperature?: number;
  maxTokens?: number;
}

export class LLMService {
  private model: ChatOpenAI;

  constructor(config?: LLMConfig) {
    const apiKey = config?.apiKey || config?.apiKey || config?.deepseekApiKey;
    const baseUrl = config?.baseUrl || config?.deepseekBaseUrl || 'https://api.deepseek.com';
    this.model = new ChatOpenAI({
      modelName: config?.modelName || 'deepseek-chat',
      temperature: config?.temperature ?? 0.7,
      maxTokens: config?.maxTokens ?? 2000,
      apiKey: config?.apiKey || apiKey,
      configuration: {
        baseURL: baseUrl,
      },
    });
    console.log('[LLMService] 初始化完成，使用模型:', 'deepseek-chat');
  }

  /**
   * 调用LLM进行文本生成
   */
  async generate(
    systemPrompt: string,
    userMessage: string,
    chatHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<string> {
    try {
      const prompt = ChatPromptTemplate.fromMessages([
        ['system', systemPrompt],
        new MessagesPlaceholder('history'),
        ['human', '{input}'],
      ]);

      const chain = prompt.pipe(this.model).pipe(new StringOutputParser());

      const history = chatHistory?.map(msg => ({
        role: msg.role,
        content: msg.content,
      })) || [];

      const result = await chain.invoke({
        history,
        input: userMessage,
      });

      return result;
    } catch (error) {
      console.error('[LLMService] 调用失败:', error);
      throw new Error(`LLM调用失败: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * 流式调用LLM
   */
  async generateStream(
    systemPrompt: string,
    userMessage: string,
    chatHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<AsyncIterable<string>> {
    try {
      const prompt = ChatPromptTemplate.fromMessages([
        ['system', systemPrompt],
        new MessagesPlaceholder('history'),
        ['human', '{input}'],
      ]);

      const chain = prompt.pipe(this.model).pipe(new StringOutputParser());

      const history = chatHistory?.map(msg => ({
        role: msg.role,
        content: msg.content,
      })) || [];

      const stream = await chain.stream({
        history,
        input: userMessage,
      });

      return stream;
    } catch (error) {
      console.error('[LLMService] 流式调用失败:', error);
      throw new Error(`LLM流式调用失败`);
    }
  }

  /**
   * 生成结构化JSON响应
   */
  async generateJSON<T>(
    systemPrompt: string,
    userMessage: string,
    schema?: any
  ): Promise<T> {
    const jsonSystemPrompt = `${systemPrompt}\n\n请以JSON格式返回结果，不要添加任何额外的文本。`;

    const result = await this.generate(jsonSystemPrompt, userMessage);

    try {
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as T;
      }
      return JSON.parse(result) as T;
    } catch {
      console.warn('[LLMService] 无法解析JSON，返回原始结果');
      throw new Error('LLM返回结果不是有效的JSON');
    }
  }
}

export const llmService = new LLMService({
  apiKey: config.deepseekApiKey,
  baseUrl: config.deepseekBaseUrl,
  temperature: 0.8,
});
