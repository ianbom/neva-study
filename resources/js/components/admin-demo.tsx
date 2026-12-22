import { Link, router, usePage } from '@inertiajs/react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSidebar } from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import { edit as appearance } from '@/routes/appearance';
import { edit as security } from '@/routes/security';
export function Icon({
    name,
    className,
}: {
    name: string;
    className?: string;
}) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn('size-4 shrink-0', className)}
        >
            <use href={`/admin/icons.svg#${name}`} />
        </svg>
    );
}

export function Portrait({
    seed,
    className,
}: {
    seed: number;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'relative inline-flex size-7 shrink-0 overflow-hidden rounded-full bg-background after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten',
                className,
            )}
        >
            <img
                className="size-full rounded-full object-cover"
                alt=""
                src={`/admin/${seed}.svg`}
            />
        </span>
    );
}

export const activity = [
    [1, 'Emma Carter', 'created a new order', '#ORD-7241', '2 min ago'],
    [12, 'Liam Nguyen', 'upgraded to', 'Enterprise plan', '18 min ago'],
    [5, 'Olivia Patel', 'left a review on', 'Pulse Watch', '1 hour ago'],
    [13, 'Noah Kim', 'requested a refund for', '#ORD-7188', '3 hours ago'],
    [9, 'Ava Brooks', 'invited a teammate to', 'Vertex Labs', '5 hours ago'],
    [15, 'Ethan Silva', 'completed onboarding', '', 'Yesterday'],
] as const;

export function ActivityText({ entry }: { entry: (typeof activity)[number] }) {
    const [, name, action, target, time] = entry;
    return (
        <div>
            <p className="text-sm">
                <span className="font-medium">{name}</span> {action}{' '}
                <span className="font-medium">{target}</span>
            </p>
            <span className="text-xs text-muted-foreground">{time}</span>
        </div>
    );
}

export function ProfileMenu({
    sidebar = false,
    compact = false,
}: {
    sidebar?: boolean;
    compact?: boolean;
}) {
    const {
        auth: { user },
    } = usePage().props;
    const { isMobile, setOpenMobile } = useSidebar();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={'Akun ' + user.name}
                className={cn(
                    'flex min-w-0 items-center gap-2 rounded-lg text-left text-sm hover:bg-muted',
                    sidebar
                        ? 'h-12 w-full p-2'
                        : 'h-9 max-w-44 px-1.5 max-lg:[&>div]:hidden',
                    compact && 'size-8 p-0 [&>div]:hidden',
                )}
            >
                <UserInfo user={user} showEmail={sidebar} />
                {sidebar && !compact && (
                    <Icon
                        name="dots-vertical"
                        className="text-muted-foreground"
                    />
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                side={sidebar && !isMobile ? 'right' : 'bottom'}
                className="w-56"
            >
                <DropdownMenuLabel className="flex gap-2">
                    <UserInfo user={user} showEmail />
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {[
                    { label: 'Profil Saya', route: edit() },
                    { label: 'Keamanan', route: security() },
                    { label: 'Tampilan', route: appearance() },
                ].map(({ label, route }) => (
                    <DropdownMenuItem key={label} asChild>
                        <Link href={route} onClick={() => setOpenMobile(false)}>
                            {label}
                        </Link>
                    </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link
                        href={logout()}
                        as="button"
                        className="w-full"
                        data-test="logout-button"
                        onClick={() => router.flushAll()}
                    >
                        Keluar
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
