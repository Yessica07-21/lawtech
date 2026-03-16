'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  Kanban,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useSidebar } from '@/contexts/SidebarContext';

const navigation = [
  {
    name: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    name: 'Clientes',
    href: '/clients',
    icon: Users,
  },
  {
    name: 'Casos',
    href: '/cases',
    icon: Briefcase,
  },
  {
    name: 'Tablero Kanban',
    href: '/cases/board',
    icon: Kanban,
  }
];

function NavigationLinks({ onLinkClick }: { onLinkClick?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 px-2 space-y-1">
      {navigation.map((item) => {
        // Check for exact match first, then for child routes (but not if a more specific route exists)
        const isExactMatch = pathname === item.href;
        const isChildRoute = item.href !== '/' && pathname.startsWith(item.href + '/');
        const hasMoreSpecificMatch = navigation.some(nav =>
          nav.href !== item.href &&
          nav.href.startsWith(item.href) &&
          (pathname === nav.href || pathname.startsWith(nav.href + '/'))
        );
        const isActive = isExactMatch || (isChildRoute && !hasMoreSpecificMatch);
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={onLinkClick}
            className={cn(
              'group flex items-center px-2 py-2 text-sm font-medium rounded-md',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <item.icon
              className={cn(
                'mr-3 flex-shrink-0 h-5 w-5',
                isActive
                  ? 'text-primary-foreground'
                  : 'text-muted-foreground group-hover:text-foreground'
              )}
            />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const { isOpen, setIsOpen } = useSidebar();

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col">
        <div className="flex flex-col flex-grow pt-5 overflow-y-auto border-r bg-background">
          <div className="flex-grow flex flex-col">
            <NavigationLinks />
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="px-4 py-5 border-b">
            <SheetTitle className="text-xl font-semibold">Lawtech</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col flex-grow pt-5 overflow-y-auto">
            <NavigationLinks onLinkClick={() => setIsOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
