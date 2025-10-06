import React from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css';


interface Message {
    message: string;
    isUser: boolean;
    uuid: string;
};

const _Compo: React.FC<{ value: Message }> = ({ value }) => {
    return (

        <Markdown remarkPlugins={[remarkGfm]}
            rehypePlugins={[[rehypeHighlight, { detect: true }]]}
            components={{
                p: (p) => <p className="text-base leading-7 text-zinc-200 mb-3">{p.children}</p>,
                h1: (p) => <h1 className="text-3xl font-semibold mt-6 mb-3 text-zinc-50">{p.children}</h1>,
                h2: (p) => <h2 className="text-2xl font-semibold mt-5 mb-2 text-zinc-100">{p.children}</h2>,
                ul: (p) => <ul className="list-disc pl-6 space-y-1 marker:text-cyan-400 text-zinc-200">{p.children}</ul>,
                ol: (p) => <ol className="list-decimal pl-6 space-y-1 text-zinc-200">{p.children}</ol>,
                li: (p) => <li className="text-zinc-200 leading-8">{p.children}</li>,
                a: ({ children, ...props }) => <a {...props} className="text-cyan-400 hover:underline" target='_blank'>{children}</a>,
                pre: (p) => <pre className="rounded-lg  overflow-x-auto">{p.children}</pre>,
                code: ({ className, children, ...p }) => (
                    <code
                        className={["custom", "overflow-x-auto rounded-xl", className].filter(Boolean).join(" ")}
                        {...p}
                    >{children} </code>
                ),
                table: (p) => <table className="w-full text-left border-collapse my-3">{p.children}</table>,
                thead: (p) => <thead className="bg-zinc-900/60">{p.children}</thead>,
                th: (p) => <th className="border border-zinc-700 px-3 py-2 font-medium text-zinc-100">{p.children}</th>,
                td: (p) => <td className="border border-zinc-700 px-3 py-2 text-zinc-200">{p.children}</td>,
                hr: () => <hr className="my-6 border-zinc-800" />,
            }}
        >
            {value.message}
        </Markdown>

    )
};

const Compo = React.memo(_Compo);

export default Compo;
