import { tool } from '@langchain/core/tools'
import * as z from "zod";
import { TavilySearch } from '@langchain/tavily';
import { YoutubeLoader } from "@langchain/community/document_loaders/web/youtube";
import dotenv from 'dotenv';
import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio"
import { loadSummarizationChain } from "langchain/chains";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';


dotenv.config();
const TAVILY_API_KEY = process.env.TAVILY_API_KEY

const _tool = new TavilySearch({
    tavilyApiKey: TAVILY_API_KEY,
    topic: 'general',
    maxResults: 4
});

export const addTool = tool(
    async ({ a, b }) => {
        return a + b;
    },
    {
        name: "add",
        schema: z.object({
            a: z.number(),
            b: z.number(),
        }),
        description: "Adds a and b.",
    }
);

export const multiplyTool = tool(
    async ({ a, b }) => {
        return a * b;
    },
    {
        name: "multiply",
        schema: z.object({
            a: z.number(),
            b: z.number(),
        }),
        description: "Multiplies a and b.",
    }
);

export const web_search = tool(
    async (query) => {
        console.log("⚒️", query);
        const result = await _tool.invoke({
            query: query.query
        });
        console.log("result of web_search tool", result);
        return result;

    },
    {
        name: "web_search",
        schema: z.object({
            query: z.string().describe("the query for real time web searching")
        }),
        description: "this tool provides the web searching for updated , latest things and data accuracy like weather updates, latest news etc and more. It provides accurate and up-to-date facts from trusted web sources."
    }
);

export const youtube_transcript = tool(
    async (url) => {
        const loader = YoutubeLoader.createFromUrl(url.url, {
            language: "en",
            addVideoInfo: true,
        });

        const docs = await loader.load();
        console.log(docs);
    },
    {
        name: "youtube_transcript",
        schema: z.object({
            url: z.string().describe("the video url for youtube transcript")
        }),
        description: "This tool takes a YouTube video link, automatically extracts the video content and give transcript. and then llm can pick the transcript and can summariz"
    }
);

export const web_content_parser = tool(
    async ({ url }) => {
        const loader = new CheerioWebBaseLoader(url, {
            selector: "p,h1,h2,span,a,code",
        });
        const docs = await loader.load();
        // const llm = new ChatGoogleGenerativeAI({
        //     model: "gemini-2.5-flash",
        //     apiKey: process.env.GEMINI_API_KEY,
        // });
        // const textSplitter = new RecursiveCharacterTextSplitter({
        //     chunkSize: 1000,
        //     chunkOverlap: 200,
        // });
        // const allSplits = await textSplitter.splitDocuments(docs);

        // const chain = loadSummarizationChain(llm, { type: 'map_reduce' });
        // const res = await chain.invoke({ input_documents: allSplits });
        console.log("length",docs.length);
        console.log("✨",docs);
        // console.log("📄", allSplits);
        return docs;
    },
    {
        name: "web_content_parser",
        schema: z.object({
            url: z.string().describe("url of webpage")
        }),
        description: "this tool takes url of webpage and parse the content of url then give the content"
    }
);

// web_content_parser.invoke({ url: "https://docs.langchain.com/oss/javascript/langchain/overview" });

