import { ToolResultPart } from "ai";
import { computeExpenses } from "../tools/compute-expenses";
import { computeByCategory } from "../tools/compute-expenses-by-category";
import { getExpensesList } from "../tools/get-expenses-list";
import { CategoryFilter, ComputeFilter, Expense, ListFilter } from "../agent/types";

export const toolCalls = (response: { toolCalls: any; }, expenses: Expense[]): {results: ToolResultPart[], listAmount: number} => {
    const toolCalls = response.toolCalls;
    const toolResponses: ToolResultPart[] = [];
    let listAmount = 0;
    for (const tool of toolCalls) {
        let toolOutput;
        try {
            if (tool.invalid) throw new Error(`tool call was invalid: ${tool.error}`);
            switch (tool.toolName) {
                case 'computeExpenses':
                    toolOutput = computeExpenses(tool.input as ComputeFilter, expenses);
                    break;
                case 'computeByCategory':
                    toolOutput = computeByCategory(tool.input as CategoryFilter, expenses);
                    break;
                case 'getExpensesList':
                     toolOutput = getExpensesList(tool.input as ListFilter, expenses);
                     listAmount = toolOutput.length;
                    break;
                default:
                    throw new Error(`tool name is not valid: ${tool.toolName}`);
            }
            toolResponses.push({
                toolName: tool.toolName, 
                toolCallId: tool.toolCallId,
                type: 'tool-result',
                output: { type: 'text', value: JSON.stringify(toolOutput) }
            });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : '';
            toolResponses.push({
                toolName: tool.toolName, toolCallId: tool.toolCallId,
                type: 'tool-result',
                output: { type: 'text', value: `an error occurred while calling tool ${tool.toolName}: ${errorMessage}` }
            });
        }
    }
    return {results: toolResponses, listAmount: listAmount};
}