import { ModelMessage } from "ai";

export const sleep = (ms: number): Promise<void> => {
    return new Promise((resolve) => setTimeout(resolve, ms));
};

// Useful for deleting unnecessary properties from objects, like the `providerOptions` that return from some LLM calls
export function deepDelete(obj: any, keyToDelete: string) {
    if (Array.isArray(obj)) {
        for (let item of obj) {
            deepDelete(item, keyToDelete);
        }
    } else if (obj && typeof obj === "object") {
        for (let key in obj) {
            if (key === keyToDelete) {
                delete obj[key];
            } else {
                deepDelete(obj[key], keyToDelete);
            }
        }
    }
    return obj;
}

const replacementMessageBlueprint: string = `[Showed the user a table of {amount} expenses. Re-fetch with the same filters if needed.]`;
export function cleanContext(messages: ModelMessage[], turnStart: number, listAmount: number): void {
    const replaceMessage = replacementMessageBlueprint.replace('{amount}', listAmount.toString());
    let hasListToolCall = false;
    for (let i = turnStart; i < messages.length; i++) {
        const element: ModelMessage = messages[i];
        if (element.role === 'tool') {
            for (const results of element.content) {
                if (results.toolName === 'getExpensesList') {
                    results.output.value = replaceMessage;
                    hasListToolCall = true;
                }
            }

        }
    }
    if (hasListToolCall) {
        const modelElement: ModelMessage = messages[messages.length - 1];
        if (modelElement.role === 'assistant') {
            if (typeof modelElement.content === 'string') {
                modelElement.content = replaceMessage;
            }
            else if (Array.isArray(modelElement.content)) {
                for (const part of modelElement.content) {
                    if (part.type === 'text') {
                        part.text = replaceMessage;
                    }
                }
            }
        }
    }
}