import { Copy, Monitor } from 'lucide-react';
import { useLayoutEffect, useState } from 'react';
import { toast } from 'sonner';
import { Icon } from '@/components/admin-demo';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
    SheetDescription,
} from '@/components/ui/sheet';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

const colors = {
    Neutral: '',
    Blue: '#2563eb',
    Violet: '#7c3aed',
    Green: '#16a34a',
    Teal: '#0d9488',
    Amber: '#d97706',
    Orange: '#ea580c',
    Rose: '#e11d48',
};
const fonts = {
    Geist: 'Geist, sans-serif',
    System: 'system-ui',
    Serif: 'Georgia, serif',
    Mono: 'Geist Mono, monospace',
};
const options = {
    Mode: ['Light', 'Dark', 'Auto'],
    'Accent color': Object.keys(colors),
    Radius: ['0', '0.3', '0.5', '0.65', '0.75', '1.0'],
    Font: Object.keys(fonts),
    'Sidebar style': ['Inset', 'Sidebar', 'Floating'],
    'Sidebar collapse': ['Icon', 'Off-canvas'],
    'Content layout': ['Full width', 'Centered'],
};
const defaults = {
    Mode: 'Auto',
    'Accent color': 'Neutral',
    Radius: '0.65',
    Font: 'Geist',
    'Sidebar style': 'Floating',
    'Sidebar collapse': 'Icon',
    'Content layout': 'Full width',
};
type Theme = typeof defaults;
const keys = Object.keys(options) as (keyof Theme)[];
const storage = 'orbyn:admin-theme';
function readTheme() {
    const initial = { ...defaults };
    if (typeof window === 'undefined') return initial;
    try {
        const saved = JSON.parse(localStorage.getItem(storage) ?? '{}');
        for (const key of keys)
            if (options[key].includes(saved[key])) initial[key] = saved[key];
    } catch {
        return initial;
    }
    return initial;
}

export function useAdminTheme() {
    const [theme, setTheme] = useState(readTheme);
    const { resolvedAppearance } = useAppearance();
    const dark =
        theme.Mode === 'Auto'
            ? resolvedAppearance === 'dark'
            : theme.Mode === 'Dark';
    useLayoutEffect(() => {
        const root = document.documentElement;
        const initialDark = resolvedAppearance === 'dark';
        root.dataset.admin = '';
        root.classList.toggle('dark', dark);
        root.style.setProperty('--admin-radius', theme.Radius + 'rem');
        root.style.setProperty(
            '--admin-font',
            fonts[theme.Font as keyof typeof fonts],
        );
        root.style.setProperty(
            '--admin-primary',
            colors[theme['Accent color'] as keyof typeof colors],
        );
        try {
            localStorage.setItem(storage, JSON.stringify(theme));
        } catch {
            /* Browsers may block storage. */
        }
        return () => {
            delete root.dataset.admin;
            root.classList.toggle('dark', initialDark);
            for (const key of ['radius', 'font', 'primary'])
                root.style.removeProperty('--admin-' + key);
        };
    }, [theme, dark, resolvedAppearance]);
    return { theme, setTheme, dark };
}

export function ThemeControls({
    theme,
    setTheme,
    dark,
}: ReturnType<typeof useAdminTheme>) {
    return (
        <>
            <Button
                aria-label="Toggle theme"
                size="icon"
                variant="ghost"
                onClick={() =>
                    setTheme({ ...theme, Mode: dark ? 'Light' : 'Dark' })
                }
            >
                <Icon name={dark ? 'sun' : 'moon'} className="size-5" />
            </Button>
            <Sheet>
                <SheetTrigger asChild>
                    <Button
                        aria-label="Customize theme"
                        size="icon"
                        variant="ghost"
                    >
                        <Icon name="palette" className="size-5" />
                    </Button>
                </SheetTrigger>
                <SheetContent className="w-full gap-0 bg-card p-0 duration-200! sm:max-w-sm">
                    <div className="space-y-1 border-b p-4">
                        <SheetTitle className="leading-[22px] font-medium">
                            Customize
                        </SheetTitle>
                        <SheetDescription>
                            Tune the theme and copy the config into your
                            project.
                        </SheetDescription>
                    </div>
                    <div className="flex-1 space-y-6 overflow-y-auto p-4">
                        {keys.map((key) => (
                            <div
                                role="group"
                                aria-label={key}
                                key={key}
                                className={
                                    key === 'Sidebar style'
                                        ? 'border-t pt-6'
                                        : undefined
                                }
                            >
                                <p className="mb-2 text-xs leading-[18px] font-medium text-muted-foreground uppercase">
                                    {key}
                                </p>
                                <div
                                    className={cn(
                                        'grid gap-2',
                                        key === 'Radius'
                                            ? 'grid-cols-6'
                                            : key === 'Sidebar style' ||
                                                key === 'Mode'
                                              ? 'grid-cols-3'
                                              : 'grid-cols-2',
                                    )}
                                >
                                    {options[key].map((value) => (
                                        <button
                                            key={value}
                                            aria-pressed={theme[key] === value}
                                            className={cn(
                                                'flex h-9 items-center justify-center gap-1.5 rounded-md border text-xs font-medium text-muted-foreground hover:bg-accent aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-foreground',
                                                key === 'Accent color' &&
                                                    'h-[30px] justify-start gap-2 px-2 text-foreground aria-pressed:bg-transparent',
                                            )}
                                            onClick={() =>
                                                setTheme({
                                                    ...theme,
                                                    [key]: value,
                                                })
                                            }
                                        >
                                            {key === 'Accent color' && (
                                                <span
                                                    className="size-4 rounded-full"
                                                    style={{
                                                        background:
                                                            colors[
                                                                value as keyof typeof colors
                                                            ] || '#525252',
                                                    }}
                                                />
                                            )}
                                            {key === 'Mode' &&
                                                (value === 'Auto' ? (
                                                    <Monitor className="size-4" />
                                                ) : (
                                                    <Icon
                                                        name={
                                                            value === 'Dark'
                                                                ? 'moon'
                                                                : 'sun'
                                                        }
                                                    />
                                                ))}
                                            {value}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-2 border-t p-4">
                        <Button
                            variant="outline"
                            className="flex-1 bg-transparent shadow-none dark:bg-input/30"
                            onClick={() => setTheme(defaults)}
                        >
                            Reset
                        </Button>
                        <Button
                            className="flex-1"
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(
                                        JSON.stringify(theme, null, 2),
                                    );
                                    toast.success('Config copied');
                                } catch {
                                    toast.error('Unable to copy config');
                                }
                            }}
                        >
                            <Copy /> Copy config
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
}
