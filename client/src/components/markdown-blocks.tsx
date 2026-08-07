import type { JSX } from 'react'
import type { Block } from '@/lib/markdown'

/** Renders **bold**, *italic*, `code`, and [links](…) inside a text run. */
function Inline({ text }: { text: string }) {
  const parts: (string | JSX.Element)[] = []
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let key = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    const token = match[0]
    if (token.startsWith('**')) {
      parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>)
    } else if (token.startsWith('`')) {
      parts.push(
        <code key={key++} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">
          {token.slice(1, -1)}
        </code>,
      )
    } else if (token.startsWith('[')) {
      const [, label, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token) ?? []
      parts.push(
        <a key={key++} href={href} className="underline underline-offset-2" target="_blank" rel="noreferrer">
          {label}
        </a>,
      )
    } else {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>)
    }
    last = match.index + token.length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

export function MarkdownBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-3">
      {blocks.map((block, i) => {
        if (block.type === 'code') {
          return (
            <pre
              key={i}
              className="overflow-x-auto rounded-lg border bg-muted/50 p-3 font-mono text-xs leading-relaxed"
            >
              <code>{block.code}</code>
            </pre>
          )
        }
        if (block.type === 'img') {
          return (
            <img
              key={i}
              src={block.src}
              alt={block.alt}
              loading="lazy"
              className="max-h-80 w-full rounded-lg border object-cover object-top"
            />
          )
        }
        if (block.type === 'list') {
          return (
            <ul key={i} className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {block.items.map((item, j) => (
                <li key={j}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          )
        }
        return (
          <p key={i} className="text-sm leading-relaxed text-muted-foreground">
            <Inline text={block.text} />
          </p>
        )
      })}
    </div>
  )
}
