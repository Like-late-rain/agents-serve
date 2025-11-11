import OpenAI from "openai";
import type { ChatMessage } from "./types.js";

const DEFAULT_MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

export class EmotionalSupportAgent {
  private readonly client: OpenAI;
  private readonly model: string;
  private readonly systemPrompt: string;

  constructor(apiKey: string, systemPrompt?: string, model: string = DEFAULT_MODEL) {
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY 未配置，无法启动情感咨询师 agent");
    }

    this.client = new OpenAI({ apiKey });
    this.model = model;
    this.systemPrompt =
      systemPrompt ??
      "你是一名温暖、共情能力强的情感咨询师。请在回答中体现真诚与尊重，帮助用户梳理情绪和可执行的建议，同时保持语言简洁易懂。";
  }

  async respond(history: ChatMessage[]) {
    const messagesForModel: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      { role: "system", content: this.systemPrompt },
      ...history.map((msg) => ({ role: msg.role, content: msg.content }))
    ];

    const completion = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0.8,
      presence_penalty: 0.3,
      messages: messagesForModel
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("OpenAI 返回的内容为空");
    }

    return content.trim();
  }
}
