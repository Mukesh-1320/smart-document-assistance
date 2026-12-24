import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatTextProps {
  text: string;
}

export default function ChatText({ text }: ChatTextProps) {
  return (
    <div className="text-sm leading-7 break-words
      [&_h1]:text-xl [&_h1]:font-bold [&_h1]:mb-3
      [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mt-4
      [&_h3]:font-semibold [&_h3]:mt-3
      [&_p]:mb-3
      [&_ul]:list-disc [&_ul]:pl-5
      [&_ol]:list-decimal [&_ol]:pl-5
      [&_li]:mb-1
      [&_strong]:font-bold
      [&_code]:bg-slate-200 [&_code]:px-1 [&_code]:rounded">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {text}
      </ReactMarkdown>
    </div>
  );
}