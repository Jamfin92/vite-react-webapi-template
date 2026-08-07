import { useEffect, useState } from 'react'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel'
import { Card, CardContent } from '@/components/ui/card'

const slides = [
  { title: 'Embla under the hood', body: 'The shadcn carousel wraps embla-carousel-react. You style it; embla does the physics.' },
  { title: 'Keyboard accessible', body: 'Focus the carousel and use arrow keys — navigation comes free from the component.' },
  { title: 'Composable slides', body: 'CarouselItem is just a div with slide sizing. Put any component inside, like this Card.' },
  { title: 'No effects needed', body: 'Slide position lives in embla, not React state. We only mirror it for the counter below — via an event handler, not useEffect.' },
  { title: 'Own the source', body: 'The whole carousel is ~200 lines in src/components/ui/carousel.tsx. Edit it freely.' },
]

export function CarouselPage() {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(1)

  // A legitimate useEffect: embla is an external system, and subscribing to
  // its events (with cleanup) is exactly what effects are for. See the
  // dos-and-don'ts page for the cases where an effect is the wrong tool.
  useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap() + 1)
    api.on('select', onSelect)
    return () => {
      api.off('select', onSelect)
    }
  }, [api])

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Carousel</h1>
        <p className="text-muted-foreground">shadcn/ui carousel with card slides and a position counter.</p>
      </div>
      <Carousel setApi={setApi} className="mx-auto w-full max-w-md" opts={{ loop: true }}>
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide.title}>
              <Card className="h-52">
                <CardContent className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <h2 className="text-lg font-semibold">{slide.title}</h2>
                  <p className="text-sm text-muted-foreground">{slide.body}</p>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <p className="text-center text-sm text-muted-foreground">
        Slide {current} of {slides.length}
      </p>
    </section>
  )
}
