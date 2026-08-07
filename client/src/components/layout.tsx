import { NavLink, Outlet, useLocation } from 'react-router'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import { routes } from '@/routes'
import {
  DisplayModePicker,
  StyleProfilePicker,
} from '@/components/theme-controls'

export function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <NavLink to="/" className="font-semibold tracking-tight">
            vite<span className="text-muted-foreground">/</span>react
            <span className="text-muted-foreground">/</span>webapi
          </NavLink>
          <div className="flex items-center gap-2">
            <NavigationMenu>
              <NavigationMenuList>
                {routes.map(({ path, label }) => (
                  <NavigationMenuItem key={path}>
                    <NavigationMenuLink
                      asChild
                      data-active={pathname === path || undefined}
                      className={navigationMenuTriggerStyle()}
                    >
                      <NavLink to={path}>{label}</NavLink>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
            <div className="flex items-center gap-0.5 border-l pl-2">
              <StyleProfilePicker />
              <DisplayModePicker />
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10">
        <Outlet />
      </main>
    </div>
  )
}
