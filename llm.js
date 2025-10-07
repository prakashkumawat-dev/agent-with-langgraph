import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts'
import { HumanMessage, AIMessage, ToolMessage } from "@langchain/core/messages";
import { concat } from "@langchain/core/utils/stream";
import { addTool, multiplyTool, web_search } from './Tool.js';
import dotenv from 'dotenv';

dotenv.config();
let messages = [];

const parser = new StringOutputParser();

const prompt = ChatPromptTemplate.fromMessages([
    [
        "system",
        `you are the helpful assistent to resolve the user querys. your name is assistant. always give answare in easy language and inhaced. use emojis for interactiv conversation. 

        Whenever a user asks you a query that cannot be resolved using a tool, then if you can resolve that query without a tool, then do so.

        If the user asks you to create any type of application, then provide him the code of that particular application.

        always give output in Pretty format.
        `
    ],
    new MessagesPlaceholder("input"),

]);


const llmwithtools = new ChatGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
    model: "gemini-2.5-pro",
    temperature: 0,
    maxRetries: 2
}).bindTools([multiplyTool, addTool, web_search]);


const toolsByName = {
    add: addTool,
    multiply: multiplyTool,
    web_search: web_search
};

async function ToolLoop(output) {
    if (!output.tool_calls) return output;

    try {
        for await (const toolCall of output.tool_calls) {
            const selected_tool = toolsByName[toolCall.name];

            if (selected_tool) {
                const result = await selected_tool.invoke(toolCall.args);

                messages.push(new ToolMessage({ content: result, name: toolCall.name }));
            }
        };
        return "succses";

    } catch (error) {
        return error;
    }

};

const chain = prompt.pipe(llmwithtools);

export const callllm = async (inputprompt, res) => {
    messages.push(new HumanMessage(inputprompt));
    _callthis();

    async function _callthis() {
        try {
            let output = await chain.stream({ input: messages });
            let gathered = undefined;

            // for of loop for streaming
            for await (const chunk of output) {
                gathered = gathered !== undefined ? concat(gathered, chunk) : chunk
                if (chunk.tool_call_chunks.length > 0) {
                    console.log("👽", gathered.tool_call_chunks);
                } else {

                    if (typeof chunk.content == "string" && chunk.content.trim()) {
                        res.write('data: ' + JSON.stringify({ data: chunk.content }) + '\n\n');
                        console.log("✨", chunk.content);
                    }
                }
            }
            // push AI messages into messages array

            // console.log("gathered data", gathered);
            messages.push(new AIMessage(gathered));

            if (!gathered.tool_calls.length > 0) {
                res.end();
                // gathered = undefined;
            }
            else {
                // gathered = undefined;
                await ToolLoop(gathered);
                _callthis();
            }

        } catch (error) {
            console.error("❌Error:", error);
            res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
            res.end();
        }
    }
};


