import { Link } from '@inertiajs/react';
import { GraduationCap } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <main className="grid min-h-svh lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-4 p-6 md:p-10">
                <Link
                    href={home()}
                    className="flex items-center gap-2 self-center font-medium md:self-start"
                >
                    <span className="grid size-6 place-items-center rounded-md bg-primary text-primary-foreground">
                        <GraduationCap className="size-4" aria-hidden="true" />
                    </span>
                    NAVA Study
                </Link>
                <div className="flex flex-1 items-center justify-center">
                    <div className="flex w-full max-w-xs flex-col gap-6">
                        <header className="flex flex-col items-center gap-1 text-center">
                            <h1 className="text-2xl font-bold">{title}</h1>
                            <p className="text-sm text-balance text-muted-foreground">
                                {description}
                            </p>
                        </header>
                        {children}
                    </div>
                </div>
            </div>
            <div className="relative hidden bg-muted lg:block">
                <img
                    src="/coursiva/review.jpg"
                    alt=""
                    className="absolute inset-0 size-full object-cover dark:brightness-[0.2] dark:grayscale"
                />
            </div>
        </main>
    );
}
