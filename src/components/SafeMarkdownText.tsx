import React from 'react';

interface SafeMarkdownTextProps {
  text: string;
}

/** Renders AI mentor responses cleanly as React nodes without raw HTML injection. */
export function SafeMarkdownText({ text }: SafeMarkdownTextProps) {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[#e8dfd4]">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, '');
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-lg border border-[#2a241f] bg-[#0c0b0a] p-3 font-mono text-xs text-orange-100"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        const lines = block.split('\n').filter((line) => line.trim().length > 0);
        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              const isBullet = /^[-*•]\s+/.test(trimmed);
              const content = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : trimmed;
              return (
                <p key={lIdx} className={isBullet ? 'flex gap-2 pl-1' : ''}>
                  {isBullet && (
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-orange-400" />
                  )}
                  <span>{renderInline(content)}</span>
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function renderInline(line: string): React.ReactNode[] {
  const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded bg-[#221d18] px-1.5 py-0.5 font-mono text-[12px] text-orange-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-[#f4efe8]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
