'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Components } from 'react-markdown'

interface MarkdownOutputProps {
  text: string
  fontSize?: string
}

const COMPONENTS: Components = {
  p: ({ children }) => (
    <p style={{ margin: '0 0 8px', lineHeight: 1.7 }}>{children}</p>
  ),
  strong: ({ children }) => (
    <strong style={{ fontWeight: 700, color: '#2A2623' }}>{children}</strong>
  ),
  em: ({ children }) => (
    <em style={{ fontStyle: 'italic' }}>{children}</em>
  ),
  h1: ({ children }) => (
    <p style={{ fontWeight: 800, fontSize: '13px', color: '#2A2623', margin: '12px 0 4px', borderBottom: '1px solid #E4E0E0', paddingBottom: '4px' }}>{children}</p>
  ),
  h2: ({ children }) => (
    <p style={{ fontWeight: 700, fontSize: '12px', color: '#2A2623', margin: '10px 0 4px' }}>{children}</p>
  ),
  h3: ({ children }) => (
    <p style={{ fontWeight: 700, fontSize: '11px', color: '#47403C', margin: '8px 0 3px' }}>{children}</p>
  ),
  hr: () => (
    <hr style={{ border: 'none', borderTop: '1px solid #E4E0E0', margin: '10px 0' }} />
  ),
  ul: ({ children }) => (
    <ul style={{ margin: '4px 0 8px', paddingLeft: '18px' }}>{children}</ul>
  ),
  ol: ({ children }) => (
    <ol style={{ margin: '4px 0 8px', paddingLeft: '18px' }}>{children}</ol>
  ),
  li: ({ children }) => (
    <li style={{ margin: '2px 0', lineHeight: 1.6 }}>{children}</li>
  ),
  blockquote: ({ children }) => (
    <blockquote style={{ borderLeft: '3px solid #FFFC00', margin: '6px 0', paddingLeft: '10px', color: '#47403C' }}>{children}</blockquote>
  ),
  code: ({ children, className }) => {
    const isBlock = className?.startsWith('language-')
    if (isBlock) {
      return (
        <pre style={{ background: '#1a1816', borderRadius: '8px', padding: '10px 12px', overflowX: 'auto', margin: '6px 0' }}>
          <code style={{ fontSize: '10px', color: 'rgba(255,255,255,0.85)', fontFamily: 'ui-monospace, monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{children}</code>
        </pre>
      )
    }
    return (
      <code style={{ background: '#F4F3F3', borderRadius: '4px', padding: '1px 5px', fontSize: '10px', fontFamily: 'ui-monospace, monospace', color: '#2A2623' }}>{children}</code>
    )
  },
  pre: ({ children }) => <>{children}</>,
  table: ({ children }) => (
    <div style={{ overflowX: 'auto', margin: '8px 0' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead style={{ background: '#F4F3F3' }}>{children}</thead>
  ),
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => (
    <tr style={{ borderBottom: '1px solid #E4E0E0' }}>{children}</tr>
  ),
  th: ({ children }) => (
    <th style={{ padding: '6px 10px', textAlign: 'left', fontWeight: 700, color: '#2A2623', whiteSpace: 'nowrap', borderBottom: '2px solid #2A2623' }}>{children}</th>
  ),
  td: ({ children }) => (
    <td style={{ padding: '6px 10px', color: '#47403C', verticalAlign: 'top', lineHeight: 1.5 }}>{children}</td>
  ),
}

export function MarkdownOutput({ text, fontSize = '12px' }: MarkdownOutputProps) {
  return (
    <div style={{ fontSize, color: '#47403C', lineHeight: 1.7 }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {text}
      </ReactMarkdown>
      <span style={{ display: 'block', marginTop: '8px', fontSize: '9px', color: '#918C8C', letterSpacing: '.04em' }}>
        KI-generiert · Kein Ersatz für Primärquellen
      </span>
    </div>
  )
}
