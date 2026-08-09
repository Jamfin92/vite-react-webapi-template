import * as React from 'react'
import { Popover as PopoverPrimitive, Switch as SwitchPrimitive } from 'radix-ui'
import { MoonIcon, SunDimIcon, SunIcon, SunsetIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  applyResolvedMode,
  displayModes,
  getAutoEnabled,
  getAutoSlot,
  getDisplayMode,
  getStyleProfile,
  resolveDisplayMode,
  setAutoEnabled,
  setAutoSlot,
  setDisplayMode,
  setStyleProfile,
  styleProfiles,
  type DisplayMode,
  type StyleProfile,
} from '@/lib/theme'

function HoverPopover({
  open,
  onOpenChange,
  trigger,
  contentClassName,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: React.ReactNode
  contentClassName?: string
  children: React.ReactNode
}) {
  // Closing is delayed so the pointer can cross the sideOffset gap between
  // the trigger and the content without the menu unmounting mid-travel.
  const closeTimer = React.useRef<number | null>(null)

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }
  const openNow = () => {
    cancelClose()
    onOpenChange(true)
  }
  const scheduleClose = () => {
    cancelClose()
    closeTimer.current = window.setTimeout(() => onOpenChange(false), 200)
  }
  React.useEffect(() => cancelClose, [])

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <div onMouseEnter={openNow} onMouseLeave={scheduleClose}>
        <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
        <PopoverPrimitive.Content
          align="end"
          sideOffset={4}
          className={cn(
            'z-50 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md outline-none',
            contentClassName,
          )}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          {children}
        </PopoverPrimitive.Content>
      </div>
    </PopoverPrimitive.Root>
  )
}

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
    <HoverPopover
      open={open}
      onOpenChange={setOpen}
      contentClassName="flex w-44 flex-col gap-0.5"
      trigger={
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Style profile: ${current.label}`}
        >
          <Swatch primary={current.primary} secondary={current.secondary} />
        </Button>
      }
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
    </HoverPopover>
  )
}

const modeIcons: Record<DisplayMode, React.ComponentType<{ className?: string }>> = {
  day: SunIcon,
  noon: SunDimIcon,
  evening: SunsetIcon,
  night: MoonIcon,
}

function SlotPicker({
  label,
  value,
  onChange,
}: {
  label: string
  value: DisplayMode
  onChange: (mode: DisplayMode) => void
}) {
  return (
    <div className="flex items-center justify-between gap-2 px-2 py-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex gap-0.5 rounded-md border p-0.5" role="radiogroup" aria-label={label}>
        {displayModes.map((m) => {
          const Icon = modeIcons[m.id]
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={value === m.id}
              aria-label={m.label}
              title={m.label}
              onClick={() => onChange(m.id)}
              className={cn(
                'rounded-sm p-1 transition-colors hover:bg-muted',
                value === m.id && 'bg-muted text-foreground',
              )}
            >
              <Icon className="size-3.5" />
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function DisplayModePicker() {
  const [open, setOpen] = React.useState(false)
  const [mode, setMode] = React.useState<DisplayMode>(getDisplayMode)
  const [auto, setAuto] = React.useState<boolean>(getAutoEnabled)
  const [daySlot, setDaySlot] = React.useState<DisplayMode>(() => getAutoSlot('day'))
  const [nightSlot, setNightSlot] = React.useState<DisplayMode>(() => getAutoSlot('night'))
  const [resolved, setResolved] = React.useState<DisplayMode>(resolveDisplayMode)

  // While auto is on, re-resolve as the clock crosses the day/night boundary.
  React.useEffect(() => {
    if (!auto) return
    const refresh = () => setResolved(applyResolvedMode())
    const id = setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [auto])

  const selectMode = (m: DisplayMode) => {
    setMode(m)
    setDisplayMode(m)
    setAuto(false)
    setAutoEnabled(false)
    setResolved(applyResolvedMode())
    setOpen(false)
  }

  const toggleAuto = (on: boolean) => {
    setAuto(on)
    setAutoEnabled(on)
    setResolved(applyResolvedMode())
  }

  const changeSlot = (slot: 'day' | 'night', m: DisplayMode) => {
    if (slot === 'day') setDaySlot(m)
    else setNightSlot(m)
    setAutoSlot(slot, m)
    setResolved(applyResolvedMode())
  }

  const ResolvedIcon = modeIcons[resolved]
  const resolvedMeta = displayModes.find((m) => m.id === resolved)!

  return (
    <HoverPopover
      open={open}
      onOpenChange={setOpen}
      contentClassName="flex w-52 flex-col gap-0.5"
      trigger={
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Display mode: ${resolvedMeta.label}${auto ? ' (auto)' : ''}`}
        >
          <ResolvedIcon />
          {auto && (
            <span className="absolute top-1 right-1 size-1.5 rounded-full bg-primary" />
          )}
        </Button>
      }
    >
      {displayModes.map((m) => {
        const Icon = modeIcons[m.id]
        const checked = auto ? resolved === m.id : mode === m.id
        return (
          <button
            key={m.id}
            type="button"
            role="menuitemradio"
            aria-checked={checked}
            onClick={() => selectMode(m.id)}
            className={cn(
              'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-muted',
              checked && 'bg-muted font-medium',
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span className="flex flex-col">
              {m.label}
              <span className="text-xs font-normal text-muted-foreground">
                {m.description}
              </span>
            </span>
          </button>
        )
      })}
      <div className="my-0.5 border-t" />
      <label className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm">
        Auto (7 am – 7 pm)
        <SwitchPrimitive.Root
          checked={auto}
          onCheckedChange={toggleAuto}
          className="h-4.5 w-8 shrink-0 rounded-full bg-input transition-colors data-[state=checked]:bg-primary"
        >
          <SwitchPrimitive.Thumb className="block size-3.5 translate-x-0.5 rounded-full bg-background shadow-xs transition-transform data-[state=checked]:translate-x-4" />
        </SwitchPrimitive.Root>
      </label>
      {auto && (
        <>
          <SlotPicker
            label="Daytime shows"
            value={daySlot}
            onChange={(m) => changeSlot('day', m)}
          />
          <SlotPicker
            label="Nighttime shows"
            value={nightSlot}
            onChange={(m) => changeSlot('night', m)}
          />
        </>
      )}
    </HoverPopover>
  )
}
