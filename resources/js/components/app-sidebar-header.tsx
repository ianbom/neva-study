import { usePage } from '@inertiajs/react';
import { menus, go, useAdmin } from '@/components/admin/store';
import { timeLabel } from '@/components/admin/data';
import { dashboard } from '@/routes';
import { PanelLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Icon, ProfileMenu } from '@/components/admin-demo';
import { ThemeControls, type useAdminTheme } from '@/components/admin-theme';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSidebar } from '@/components/ui/sidebar';
import type { BreadcrumbItem } from '@/types';

function Search() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    useEffect(() => {
        function shortcut(event: KeyboardEvent) {
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                setOpen((v) => !v);
                setQuery('');
            }
        }
        document.addEventListener('keydown', shortcut);
        return () => document.removeEventListener('keydown', shortcut);
    }, []);
    const matches = menus
        .map(([heading, items]) => ({
            heading,
            items: items
                .map(([key, label, icon]) => ({ key, label, icon }))
                .filter((item) =>
                    item.label
                        .toLowerCase()
                        .includes(query.trim().toLowerCase()),
                ),
        }))
        .filter((group) => group.items.length);
    return (
        <>
            <button
                aria-label="Cari"
                className="flex size-9 items-center justify-center gap-2 rounded-lg bg-clip-padding text-sm font-medium text-foreground hover:bg-muted md:w-56 md:justify-start md:border md:border-input md:px-3 md:text-muted-foreground md:max-[812px]:w-44 md:dark:bg-input/30"
                onClick={() => {
                    setQuery('');
                    setOpen(true);
                }}
            >
                <Icon name="search" className="size-5 md:size-4" />
                <span className="hidden md:inline">Cari…</span>
                <span className="ml-auto hidden items-center gap-1 text-[11px] md:flex">
                    <kbd>
                        {typeof navigator !== 'undefined' &&
                        /Mac/.test(navigator.platform)
                            ? '⌘'
                            : 'Ctrl'}
                    </kbd>
                    +<kbd>K</kbd>
                </span>
            </button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    className="top-1/3 max-h-[64dvh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-sm [&>button:not(:focus)]:sr-only"
                    onKeyDown={(e) => {
                        if (
                            e.key === 'Enter' &&
                            e.target instanceof HTMLInputElement
                        ) {
                            e.currentTarget
                                .querySelector<HTMLButtonElement>(
                                    'button[data-result]',
                                )
                                ?.click();
                            return;
                        }
                        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')
                            return;
                        e.preventDefault();
                        const items = Array.from(
                            e.currentTarget.querySelectorAll<HTMLElement>(
                                'input, button[data-result]',
                            ),
                        );
                        const current = items.findIndex(
                            (item) => item === document.activeElement,
                        );
                        const step = e.key === 'ArrowUp' ? -1 : 1;
                        items[
                            (current + step + items.length) % items.length
                        ]?.focus();
                    }}
                >
                    <DialogTitle className="sr-only">
                        Pencarian menu
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Pilih halaman admin.
                    </DialogDescription>
                    <label className="m-2 flex h-8 items-center gap-1.5 rounded-lg border border-black/5 bg-input/30 px-2 text-muted-foreground">
                        <Icon name="search" />
                        <input
                            aria-label="Cari halaman"
                            className="min-w-0 flex-1 text-sm text-foreground outline-none"
                            placeholder="Cari halaman…"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </label>
                    <div className="max-h-[min(52dvh,296px)] [scrollbar-width:none] overflow-y-auto p-2 [&:not(:has(button:is(:hover,:focus)))_section:first-child_button:first-of-type]:bg-muted">
                        {matches.length === 0 && (
                            <p className="p-6 text-center text-sm">
                                Halaman tidak ditemukan.
                            </p>
                        )}
                        {matches.map(({ heading, items }) => (
                            <section key={heading}>
                                <h3 className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                                    {heading}
                                </h3>
                                {items.map(({ key, label, icon }) => (
                                    <button
                                        key={label}
                                        data-result
                                        className="flex h-8 w-full items-center gap-2 rounded-lg px-2 text-sm hover:bg-muted focus:bg-muted"
                                        onClick={() => {
                                            setOpen(false);
                                            go(key);
                                        }}
                                    >
                                        <Icon name={icon} />
                                        {label}
                                    </button>
                                ))}
                            </section>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
export function AppSidebarHeader({
    breadcrumbs = [],
    controls,
}: {
    breadcrumbs?: BreadcrumbItem[];
    controls: ReturnType<typeof useAdminTheme>;
}) {
    const { toggleSidebar } = useSidebar();
    const { data, page, title, query } = useAdmin();
    const onDashboard = usePage().component === 'dashboard';
    const failed = data.notices.filter((n) => n.status === 'failed');
    const action = query.get('action');
    const detail =
        action === 'create'
            ? 'Tambah'
            : action === 'edit'
              ? 'Edit'
              : query.get('id');
    const path =
        page && onDashboard
            ? [
                  { title, href: dashboard({ query: { page } }) },
                  ...(detail ? [{ title: detail, href: '#' }] : []),
              ]
            : breadcrumbs;
    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <Button
                size="icon"
                className="-ml-1 size-7"
                variant="ghost"
                onClick={toggleSidebar}
                aria-label="Toggle Sidebar"
            >
                <PanelLeft />
            </Button>
            <div className="mr-1 h-5 w-px bg-border" />
            <div className="hidden min-w-0 sm:block [&_a]:truncate [&_li]:min-w-0 [&_li]:truncate [&_ol]:flex-nowrap [&_span]:truncate">
                <Breadcrumbs breadcrumbs={path} />
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-1.5">
                <Search />
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative border border-transparent"
                            aria-label="Notifikasi"
                        >
                            <Icon name="bell" className="size-5" />
                            {failed.length > 0 && (
                                <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive ring-2 ring-background" />
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="w-80 max-w-[calc(100vw-1rem)]"
                    >
                        <DropdownMenuLabel className="flex items-center justify-between text-xs text-muted-foreground">
                            Notifikasi{' '}
                            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-foreground">
                                {failed.length} gagal
                            </span>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {[
                            ...failed,
                            ...data.notices.filter(
                                (n) => n.status !== 'failed',
                            ),
                        ]
                            .slice(0, 4)
                            .map((n) => (
                                <DropdownMenuItem
                                    key={n.id}
                                    className="grid gap-1"
                                    onSelect={() =>
                                        go('notifikasi', { id: n.id })
                                    }
                                >
                                    <span className="font-medium">
                                        {n.type} · {n.order}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {n.channel} · {timeLabel(n.time)}
                                    </span>
                                </DropdownMenuItem>
                            ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            className="justify-center py-[5px] font-medium"
                            onSelect={() => go('notifikasi')}
                        >
                            Lihat semua notifikasi
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <ThemeControls {...controls} />
                <div className="mx-1 h-5 w-px bg-border" />
                <ProfileMenu />
            </div>
        </header>
    );
}
