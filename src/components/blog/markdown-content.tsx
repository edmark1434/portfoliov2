import type { ReactNode } from 'react'

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g)
  return tokens.map((token, index) => {
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code className="md-inline-code" key={index}>
          {token.slice(1, -1)}
        </code>
      )
    }
    if (token.startsWith('**') && token.endsWith('**')) {
      return <strong key={index}>{token.slice(2, -2)}</strong>
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (linkMatch) {
      return (
        <a
          className="md-link"
          href={linkMatch[2]}
          key={index}
          rel="noreferrer"
          target="_blank"
        >
          {linkMatch[1]}
        </a>
      )
    }
    return token
  })
}

export default function MarkdownContent({ content }: { content: string }) {
  const blocks: ReactNode[] = []
  const lines = content.replace(/\r\n/g, '\n').split('\n')

  let i = 0
  let keyIndex = 0

  while (i < lines.length) {
    const line = lines[i]

    if (line.trim().startsWith('```')) {
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      i += 1
      blocks.push(
        <pre className="lab-code-block md-code-block" key={`code-${keyIndex++}`}>
          <code>{codeLines.join('\n')}</code>
        </pre>,
      )
      continue
    }

    if (line.trim() === '') {
      i += 1
      continue
    }

    if (line.startsWith('### ')) {
      blocks.push(
        <h3 className="md-h3" key={`h3-${keyIndex++}`}>
          {renderInline(line.slice(4))}
        </h3>,
      )
      i += 1
      continue
    }

    if (line.startsWith('## ')) {
      blocks.push(
        <h2 className="md-h2" key={`h2-${keyIndex++}`}>
          {renderInline(line.slice(3))}
        </h2>,
      )
      i += 1
      continue
    }

    if (line.startsWith('# ')) {
      blocks.push(
        <h2 className="md-h2" key={`h1-${keyIndex++}`}>
          {renderInline(line.slice(2))}
        </h2>,
      )
      i += 1
      continue
    }

    if (line.trim().startsWith('- ')) {
      const listItems: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        listItems.push(lines[i].trim().slice(2))
        i += 1
      }
      blocks.push(
        <ul className="detail-bullet-list md-list" key={`ul-${keyIndex++}`}>
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      )
      continue
    }

    const paragraphLines: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].startsWith('#') &&
      !lines[i].trim().startsWith('- ')
    ) {
      paragraphLines.push(lines[i])
      i += 1
    }

    blocks.push(
      <p className="md-p" key={`p-${keyIndex++}`}>
        {renderInline(paragraphLines.join(' '))}
      </p>,
    )
  }

  return <div className="md-prose">{blocks}</div>
}
