import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type Rule = {
  title: string
  why: string
  dont: string
  do_: string
  inThisApp?: string
}

const rules: Rule[] = [
  {
    title: 'Derive values during render — never sync them with an effect',
    why: 'An effect that only calls setState from other state adds an extra render pass and a second source of truth that can disagree with the first. If it can be computed, compute it.',
    dont: `const [items, setItems] = useState<Item[]>([])
const [total, setTotal] = useState(0)

useEffect(() => {
  setTotal(items.reduce((sum, i) => sum + i.price, 0))
}, [items])`,
    do_: `const [items, setItems] = useState<Item[]>([])
const total = items.reduce((sum, i) => sum + i.price, 0)
// expensive? wrap it: useMemo(() => ..., [items])`,
    inThisApp: 'The pagination page derives the page number from the URL — there is no copy of it in state to keep in sync.',
  },
  {
    title: 'Put event logic in event handlers, not in effects that watch flags',
    why: 'State that exists only to trigger an effect ("submitRequested") is an event pretending to be data. The logic runs a render later than the click, and every reader must reconstruct the chain.',
    dont: `const [shouldSave, setShouldSave] = useState(false)

useEffect(() => {
  if (!shouldSave) return
  api.save(draft)
  setShouldSave(false)
}, [shouldSave, draft])

<Button onClick={() => setShouldSave(true)}>`,
    do_: `async function handleSave() {
  await api.save(draft)
}

<Button onClick={handleSave}>`,
    inThisApp: 'The form page POSTs from its submit handler and stores the outcome in one useState. No effect involved.',
  },
  {
    title: 'Use effects for what they are for: synchronizing with external systems',
    why: 'Subscriptions, timers, DOM APIs the framework does not own — that is the legitimate home of useEffect. The test: is there a system outside React that must be attached on mount and detached on unmount?',
    dont: `// an "effect" that talks only to React state
useEffect(() => {
  setGreeting(\`Hello \${user.name}\`)
}, [user])`,
    do_: `useEffect(() => {
  const onSelect = () => setCurrent(api.selectedScrollSnap() + 1)
  api.on('select', onSelect)
  return () => { api.off('select', onSelect) }
}, [api])`,
    inThisApp: 'That is the carousel page verbatim — embla is an external system, so subscribing to it (with cleanup) is exactly right.',
  },
  {
    title: 'If you fetch in an effect, make stale responses impossible',
    why: 'Two renders → two requests → whichever resolves last wins, even if it is the older one. Every fetch effect needs an abort (or ignore) in its cleanup. At scale, reach for a data library (TanStack Query, SWR) or router loaders instead.',
    dont: `useEffect(() => {
  fetch(\`/api/packages?page=\${page}\`)
    .then(r => r.json())
    .then(setData) // stale page can overwrite fresh one
}, [page])`,
    do_: `useEffect(() => {
  const controller = new AbortController()
  fetch(url, { signal: controller.signal })
    .then(r => r.json()).then(setData)
    .catch(e => { if (!controller.signal.aborted) setError(e) })
  return () => controller.abort()
}, [url])`,
    inThisApp: 'This is src/lib/useApi.ts — the only fetch effect in the app; every page goes through it.',
  },
  {
    title: 'Reset state with a key, not an effect',
    why: 'When a page should start fresh for a different item, remounting via key is declarative and instant. An effect that watches the id and manually clears every field always misses one eventually.',
    dont: `useEffect(() => {
  setDraft('')
  setErrors(null)
  setTouched(false)
}, [userId])`,
    do_: `<ProfileEditor key={userId} userId={userId} />
// state resets because it is a new component instance`,
  },
  {
    title: 'Be suspicious of generated useEffect code',
    why: 'LLMs trained on a decade of pre-hooks-wisdom blogs over-produce effects: effect-per-variable, missing cleanups, state mirrored from props. The fix is not "never useEffect" — it is reviewing each one against a checklist.',
    dont: `// classic AI output: three effects, zero external systems
useEffect(() => { setFullName(first + ' ' + last) }, [first, last])
useEffect(() => { setValid(fullName.length > 0) }, [fullName])
useEffect(() => { onChange(fullName) }, [fullName])`,
    do_: `// ask of every effect:
// 1. External system involved? If no — delete it.
// 2. Cleanup present? If no — write it.
// 3. Could an event handler do this? If yes — move it.
const fullName = first + ' ' + last`,
    inThisApp: 'This template ships exactly two effects: the abort-safe fetch in useApi and the embla subscription. Both pass the checklist.',
  },
]

function CodeBlock({ label, code, tone }: { label: string; code: string; tone: 'bad' | 'good' }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <span
        className={
          tone === 'bad'
            ? 'text-xs font-semibold uppercase tracking-wide text-destructive'
            : 'text-xs font-semibold uppercase tracking-wide text-muted-foreground'
        }
      >
        {label}
      </span>
      <pre className="overflow-x-auto rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function DosDontsPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">React dos &amp; don&apos;ts</h1>
        <p className="max-w-2xl text-muted-foreground">
          Mostly about <code className="font-mono text-sm">useEffect</code>, because that is where
          React code — human- and AI-written alike — goes wrong first. Distilled from the React
          docs&apos; &ldquo;You Might Not Need an Effect&rdquo;, and practiced by this template&apos;s own code.
        </p>
      </div>
      <div className="space-y-4">
        {rules.map((rule) => (
          <Card key={rule.title}>
            <CardHeader>
              <CardTitle className="text-base">{rule.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{rule.why}</p>
              <div className="grid gap-4 lg:grid-cols-2">
                <CodeBlock label="Don't" code={rule.dont} tone="bad" />
                <CodeBlock label="Do" code={rule.do_} tone="good" />
              </div>
              {rule.inThisApp && (
                <p className="border-l-2 pl-3 text-sm italic text-muted-foreground">
                  In this app: {rule.inThisApp}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
