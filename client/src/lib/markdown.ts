export type Block =
  | { type: 'p'; text: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'list'; items: string[] }
  | { type: 'img'; alt: string; src: string }

export type GuideSection = {
  step: number | null
  title: string
  blocks: Block[]
}

export type Guide = {
  title: string
  intro: Block[]
  sections: GuideSection[]
}

/**
 * A deliberately small parser for one known document: this repo's README.
 * It understands exactly what the README uses — `##` sections, fenced code,
 * paragraphs, and dash lists — and nothing more. For arbitrary markdown,
 * use a real parser; for a file this repo owns, 60 lines beat a dependency.
 */
export function parseGuide(raw: string): Guide {
  const lines = raw.split('\n')
  let title = 'Guide'
  const intro: Block[] = []
  const sections: GuideSection[] = []
  let current: Block[] = intro

  let paragraph: string[] = []
  let list: string[] = []
  let fence: { lang: string; code: string[] } | null = null

  const flush = () => {
    if (paragraph.length) {
      current.push({ type: 'p', text: paragraph.join(' ') })
      paragraph = []
    }
    if (list.length) {
      current.push({ type: 'list', items: list })
      list = []
    }
  }

  for (const line of lines) {
    if (fence) {
      if (line.startsWith('```')) {
        current.push({ type: 'code', lang: fence.lang, code: fence.code.join('\n') })
        fence = null
      } else {
        fence.code.push(line)
      }
      continue
    }
    if (line.startsWith('```')) {
      flush()
      fence = { lang: line.slice(3).trim(), code: [] }
    } else if (line.startsWith('## ')) {
      flush()
      const heading = line.slice(3).trim()
      const match = /^Step (\d+) — (.*)$/.exec(heading)
      const section: GuideSection = {
        step: match ? Number(match[1]) : null,
        title: match ? match[2] : heading,
        blocks: [],
      }
      sections.push(section)
      current = section.blocks
    } else if (line.startsWith('# ')) {
      title = line.slice(2).trim()
    } else if (line.startsWith('![')) {
      flush()
      const match = /^!\[([^\]]*)\]\(([^)]+)\)/.exec(line)
      if (match) {
        // README paths are repo-relative for GitHub; the dev server serves
        // client/public/* from the web root.
        const src = match[2].replace(/^client\/public/, '')
        current.push({ type: 'img', alt: match[1], src })
      }
    } else if (line.startsWith('- ')) {
      paragraph.length && flush()
      list.push(line.slice(2).trim())
    } else if (line.trim() === '') {
      flush()
    } else if (list.length) {
      list[list.length - 1] += ' ' + line.trim()
    } else {
      paragraph.push(line.trim())
    }
  }
  flush()

  return { title, intro, sections }
}
