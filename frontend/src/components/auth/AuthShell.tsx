import { Skeleton } from '../shared/Skeleton'
import type { ReactNode } from 'react'
import { BrandPanel } from './BrandPanel'
import { ThemeToggle } from './ThemeToggle'
import { useAuthShellLogic } from './AuthShell.logic'

type AuthShellProps = { children: ReactNode; pending: boolean }
export function AuthShell({ children, pending }: AuthShellProps) {
  const { dark, toggleTheme } = useAuthShellLogic()

  return (
    <main className={`auth-shell min-h-screen lg:grid lg:grid-cols-2 ${dark ? 'theme-dark' : ''}`}>
      <BrandPanel />
      <section className="auth-panel flex min-h-[600px] items-center justify-center bg-[#eaf0f7] px-6 py-12 sm:px-10 lg:min-h-screen lg:px-12">
        <div className="w-full max-w-[342px]">
          <div className="mb-5 flex items-center justify-between gap-4"><span aria-hidden="true" className="h-6" /><ThemeToggle dark={dark} onClick={toggleTheme} /></div>
          {pending && <Skeleton layout="form" label="Processing account request" />}
          <div hidden={pending}>{children}</div>
        </div>
      </section>
    </main>
  )
}
