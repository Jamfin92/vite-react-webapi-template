import * as React from 'react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { MoonIcon, SunIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  getNightMode,
  getStyleProfile,
  setNightMode,
  setStyleProfile,
  styleProfiles,
  type StyleProfile,
} from '@/lib/theme'

function Swatch({
  primary,
  secondary,
  className,
}: {
  primary: string
  secondary: string
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'size-4.5 shrink-0 rounded-full border border-foreground/20',
        className,
      )}
      style={{
        background: `linear-gradient(90deg, ${primary} 50%, ${secondary} 50%)`,
      }}
    />
  )
}

export function StyleProfilePicker() {
  const [profile, setProfile] = React.useState<StyleProfile>(getStyleProfile)
  const [open, setOpen] = React.useState(false)
  const current =
    styleProfiles.find((p) => p.id === profile) ?? styleProfiles[0]

  const select = (id: StyleProfile) => {
    setProfile(id)
    setStyleProfile(id)
    setOpen(false)
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <div
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <PopoverPrimitive.Trigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Style profile: ${current.label}`}
          >
            <Swatch primary={current.primary} secondary={current.secondary} />
          </Button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Content
          align="end"
          sideOffset={4}
          className="z-50 flex w-44 flex-col gap-0.5 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md outline-none"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          {styleProfiles.map((p) => (
            <button
              key={p.id}
              type="button"
              role="menuitemradio"
              aria-checked={p.id === profile}
              onClick={() => select(p.id)}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted',
                p.id === profile && 'bg-muted font-medium',
              )}
            >
              <Swatch primary={p.primary} secondary={p.secondary} />
              <span className="flex flex-col">
                {p.label}
                <span className="text-xs font-normal text-muted-foreground">
                  {p.description}
                </span>
              </span>
            </button>
          ))}
        </PopoverPrimitive.Content>
      </div>
    </PopoverPrimitive.Root>
  )
}

export function NightModeToggle() {
  const [night, setNight] = React.useState(getNightMode)

  const toggle = () => {
    const next = !night
    setNight(next)
    setNightMode(next)
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={night ? 'Switch to day mode' : 'Switch to night mode'}
    >
      {night ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}
