import { motion } from 'motion/react'
import readmeRaw from '../../../README.md?raw'
import { MarkdownBlocks } from '@/components/markdown-blocks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { parseGuide } from '@/lib/markdown'
import { useApi } from '@/lib/useApi'

// Parsed once at module load — the README is static within any given build.
const guide = parseGuide(readmeRaw)

// Bento rhythm: card widths cycle through this pattern on large screens.
const spans = [
  'lg:col-span-4',
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-4',
  'lg:col-span-3',
  'lg:col-span-3',
]

const cardMotion = (index: number) => ({
  initial: { opacity: 0, y: 24, scale: 0.98 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, margin: '-40px' },
  whileHover: { y: -4 },
  transition: { type: 'spring' as const, stiffness: 260, damping: 24, delay: (index % 3) * 0.07 },
})

function ServerStatusCard() {
  const hello = useApi<{ message: string }>('/api/hello')
  return (
    <motion.div className="lg:col-span-2" {...cardMotion(1)}>
      <Card className="h-full border-dashed">
        <CardContent className="flex h-full flex-col justify-center gap-2 text-sm">
          <div className="flex items-center gap-2">
            <span
              className={`size-2 rounded-full ${
                hello.status === 'success'
                  ? 'bg-emerald-500'
                  : hello.status === 'error'
                    ? 'bg-destructive'
                    : 'animate-pulse bg-muted-foreground'
              }`}
            />
            <span className="font-medium">Live wire</span>
          </div>
          <p className="text-muted-foreground">
            {hello.status === 'loading' && 'Calling /api/hello through the Vite proxy…'}
            {hello.status === 'error' && `Server not running — start it and this card goes green. (${hello.error})`}
            {hello.status === 'success' && `The server says: “${hello.data.message}”`}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function GuidePage() {
  return (
    <section className="space-y-8">
      <motion.header
        className="space-y-3 py-6 text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
      >
        <h1 className="text-4xl font-bold tracking-tight">
          {guide.title}
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          This page <em>is</em> the README — parsed from <code className="font-mono text-sm">README.md?raw</code> and
          rendered as a bento grid, so the docs and the demo can never drift apart.
        </p>
      </motion.header>

      <div className="grid gap-4 lg:grid-cols-6">
        <motion.div className="lg:col-span-4" {...cardMotion(0)}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-base">
                <h2>About this template</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MarkdownBlocks blocks={guide.intro} />
            </CardContent>
          </Card>
        </motion.div>

        <ServerStatusCard />

        {guide.sections.map((section, i) => (
          <motion.div key={section.title} className={spans[i % spans.length]} {...cardMotion(i + 2)}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader className="space-y-1">
                {section.step !== null && (
                  <span className="w-fit rounded-full border bg-muted/50 px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
                    Step {section.step}
                  </span>
                )}
                <CardTitle className="text-base">
                  <h2>{section.title}</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <MarkdownBlocks blocks={section.blocks} />
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
