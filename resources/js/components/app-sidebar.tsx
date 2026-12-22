import { usePage } from '@inertiajs/react';
import { GraduationCap } from 'lucide-react';
import { menus, counts, go, useAdmin } from '@/components/admin/store';
import { Icon, ProfileMenu } from '@/components/admin-demo';
import {
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarFooter,
    SidebarRail,
    useSidebar,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

export function AppSidebar({
    variant,
    collapsible,
}: {
    variant: 'inset' | 'sidebar' | 'floating';
    collapsible: 'icon' | 'offcanvas';
}) {
    const { open, isMobile, setOpenMobile } = useSidebar();
    const compact = !open && !isMobile;
    const { component } = usePage();
    const { data, page } = useAdmin();
    const badges = counts(data);
    return (
        <Sidebar variant={variant} collapsible={collapsible}>
            <SidebarHeader>
                <button
                    aria-label="NAVA Study"
                    className={cn(
                        'flex h-12 items-center gap-2 rounded-md p-2 text-left text-sm hover:bg-sidebar-accent',
                        compact && 'size-8 p-0',
                    )}
                    onClick={() => {
                        setOpenMobile(false);
                        go('');
                    }}
                >
                    <span
                        className={cn(
                            'grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground',
                            compact && 'size-8',
                        )}
                    >
                        <GraduationCap className="size-5" />
                    </span>
                    {!compact && (
                        <span className="grid leading-tight">
                            <span className="font-semibold tracking-tight">
                                NAVA Study
                            </span>
                            <span className="text-xs text-muted-foreground">
                                Admin Panel
                            </span>
                        </span>
                    )}
                </button>
            </SidebarHeader>
            <SidebarContent className="[scrollbar-width:none] gap-0 overscroll-contain group-data-[collapsible=icon]:overflow-y-auto">
                <nav aria-label="Menu admin">
                    {menus.map(([group, entries]) => (
                        <section key={group} className="p-2">
                            {!compact && group !== 'Utama' && (
                                <h2 className="flex h-8 items-center px-2 text-xs font-medium text-sidebar-foreground/70">
                                    {group}
                                </h2>
                            )}
                            {entries.map(([key, title, icon]) => (
                                <button
                                    key={key}
                                    aria-label={title}
                                    title={compact ? title : undefined}
                                    aria-current={
                                        component === 'dashboard' &&
                                        page === key
                                            ? 'page'
                                            : undefined
                                    }
                                    onClick={() => {
                                        setOpenMobile(false);
                                        go(key);
                                    }}
                                    className="flex h-8 w-full items-center gap-2 rounded-md p-2 text-sm group-data-[collapsible=icon]:w-8 hover:bg-sidebar-accent aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium"
                                >
                                    <Icon name={icon} />
                                    {!compact && (
                                        <>
                                            <span className="truncate">
                                                {title}
                                            </span>
                                            {!!badges[key] && (
                                                <span className="ml-auto rounded-md bg-primary px-1.5 text-xs font-medium text-primary-foreground tabular-nums">
                                                    {badges[key]}
                                                </span>
                                            )}
                                        </>
                                    )}
                                </button>
                            ))}
                        </section>
                    ))}
                </nav>
            </SidebarContent>
            <SidebarFooter>
                <ProfileMenu sidebar compact={compact} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
