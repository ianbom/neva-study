import { useAdminTheme } from '@/components/admin-theme';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    const controls = useAdminTheme();
    const { theme } = controls;
    const variant =
        theme['Sidebar style'] === 'Inset'
            ? 'inset'
            : theme['Sidebar style'] === 'Floating'
              ? 'floating'
              : 'sidebar';
    return (
        <AppShell variant="sidebar">
            <AppSidebar
                variant={variant}
                collapsible={
                    theme['Sidebar collapse'] === 'Icon' ? 'icon' : 'offcanvas'
                }
            />
            <AppContent variant="sidebar" className="min-w-0 overflow-x-clip">
                <AppSidebarHeader
                    breadcrumbs={breadcrumbs}
                    controls={controls}
                />
                <div
                    className={
                        theme['Content layout'] === 'Centered'
                            ? 'mx-auto w-full max-w-7xl'
                            : 'w-full'
                    }
                >
                    {children}
                </div>
            </AppContent>
        </AppShell>
    );
}
