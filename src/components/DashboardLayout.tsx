import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { ReactNode } from 'react';

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex-1">
          <header className="sticky top-4 z-40 mx-6 flex h-16 items-center gap-4 rounded-xl bg-[linear-gradient(90deg,rgba(255,255,255,0.02),rgba(255,255,255,0.01))] backdrop-blur-md shadow-neon-sm px-6">
            <SidebarTrigger />
            <div className="flex-1" />
            {/* place for a centered search or user avatar */}
          </header>
          <main className="p-8">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}