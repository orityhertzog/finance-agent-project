import { generateText, ModelMessage } from 'ai';
import { google } from '@ai-sdk/google';
import { Expense } from './types';
import path from 'path';
import { fileURLToPath } from 'url';
import { readFile } from 'fs/promises';
import { getTools } from '../tools';
import { toolCalls } from '../utils/tools-helper';
import { cleanContext } from '../utils/general';

const systemPromptPath  = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "/prompts/systemPrompt.txt");
const systemPrompt = await readFile(systemPromptPath , 'utf-8');
const model = google(fetchEnvVariable('GEMINI_MODEL'));
const MAX_ITERATIONS = 5;
const MAX_ITERATION_MESSAGE = "reached max iterations limit";

export class FinanceAgent {
  private expenses: Expense[];
  private messages: ModelMessage[];
  private tools;

  constructor(expenses: Expense[]) {
    this.expenses = expenses;
    this.messages = [{
      role: "system",
      content: systemPrompt.replace('{{DATE}}', "Today is 2025-12-30 (Tuesday)")
    }];
    const categories: string[] = getCategoriesFromData(expenses);
    this.tools = getTools(categories);
  }

  async run(query: string): Promise<string> {
    this.messages.push({ role: 'user', content: query });
    let listAmount = 0;
    const turnStart = this.messages.length;
    for (let i = 0; i < MAX_ITERATIONS; i++) {
      const response = await generateText({
        model: model,
        messages: this.messages,
        tools: this.tools
      });
      const responseMessages = response.response.messages;
      this.messages.push(...responseMessages);
      const finishReason = response.finishReason;
      if (finishReason !== 'tool-calls') {
        if (listAmount != 0) {
          cleanContext(this.messages, turnStart, listAmount);
        }
        return response.text;
      }
      const toolResponses = toolCalls(response, this.expenses);
      listAmount += toolResponses.listAmount;
      this.messages.push({ role: 'tool', content: toolResponses.results })
    }
    return MAX_ITERATION_MESSAGE
  }
}

function fetchEnvVariable(variableName: string): string {
  const envVar = process.env[variableName];
  if (!envVar) throw new Error(`missing env variable: ${variableName}`);
  return envVar;
}

function getCategoriesFromData(expenses: Expense[]): string[] {
  return Array.from(new Set(expenses.map(expense => expense.category).filter(category => category !== null)));
}



