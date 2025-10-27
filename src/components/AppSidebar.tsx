import { LayoutDashboard, TrendingUp, History, Star, LogOut, BookOpen, Newspaper, Info } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';

const navigation = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Trade', url: '/trade', icon: TrendingUp },
  { title: 'Tutorial', url: '/tutorial', icon: BookOpen },
  { title: 'News', url: '/news', icon: Newspaper },
  { title: 'Transactions', url: '/transactions', icon: History },
  { title: 'Watchlist', url: '/watchlist', icon: Star },
  { title: 'About', url: '/about', icon: Info },
];

export function AppSidebar() {
  const { signOut } = useAuth();
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <Sidebar className={isCollapsed ? 'w-16' : 'w-64'}>
      <SidebarContent className="pt-6 pb-6 bg-transparent">
        <SidebarGroup>
          <SidebarGroupLabel>
            {!isCollapsed && (
              <div className="flex items-center gap-3 px-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-[#5b21b6] to-[#3b82f6] text-white shadow-neon-sm">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-lg font-semibold bg-gradient-to-r from-primary via-accent-1 to-accent-2 text-transparent bg-clip-text">TradienT</div>
                  <div className="text-xs text-muted-foreground">Trade Smarter, Learn Better</div>
                </div>
              </div>
            )}
          </SidebarGroupLabel>
          <SidebarGroupContent className="mt-6">
            <SidebarMenu className="space-y-1">
              {navigation.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 ${
                          isActive ? 'bg-gradient-to-r from-[#1e3a8a] to-[#4c1d95] text-white shadow-neon-glow' : 'text-muted-foreground hover:bg-[rgba(255,255,255,0.02)] hover:text-white'
                        }`
                      }
                    >
                      <item.icon className="h-5 w-5" />
                      {!isCollapsed && <span className="text-sm">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-4 pb-6">
        <Button
          variant="ghost"
          className="w-full justify-start text-sm"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          {!isCollapsed && <span>Sign Out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}