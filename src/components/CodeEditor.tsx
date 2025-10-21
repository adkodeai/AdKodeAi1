import { useState } from 'react';
import { Code2, Copy, Check } from 'lucide-react';

export default function CodeEditor() {
  const [code, setCode] = useState(`// Define an MCP server
const mcpServer = new MCP({
  name: 'my-protocol',
  url: 'https://api.example.com'
});

mcpServer.addNode({
  name: 'fetchData',
  fetchFunction: [fetch({
    name: 'getData',
    dedefinition: {
      endpoint: '/data',
      method: 'GET'
    }
  })]
});`);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden flex flex-col">
      <div className="border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Code2 className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-300">MCP Definition</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-green-400" />
              <span className="text-xs text-green-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-slate-400" />
              <span className="text-xs text-slate-400">Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="flex-1 p-4 overflow-auto">
        <div className="font-mono text-sm leading-relaxed">
          <pre className="text-slate-300">
            <code className="language-typescript">
              {code.split('\n').map((line, i) => (
                <div key={i} className="flex">
                  <span className="text-slate-600 select-none mr-4 text-right w-8">
                    {i + 1}
                  </span>
                  <span className="flex-1">
                    <span className="text-slate-500">{line.match(/^\s*/)?.[0]}</span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: line
                          .trim()
                          .replace(
                            /(const|new|async|await|return|function|import|export|from)/g,
                            '<span class="text-pink-400">$1</span>'
                          )
                          .replace(
                            /('.*?'|".*?")/g,
                            '<span class="text-green-400">$1</span>'
                          )
                          .replace(
                            /\/\/.*/g,
                            '<span class="text-slate-500">$&</span>'
                          )
                          .replace(
                            /\b(MCP|mcpServer|fetchFunction|fetch)\b/g,
                            '<span class="text-blue-400">$1</span>'
                          ),
                      }}
                    />
                  </span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}
