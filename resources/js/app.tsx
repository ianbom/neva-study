import { createInertiaApp, router } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import StudentLayout from '@/layouts/student-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

router.on('navigate', ({ detail }) => {
    if (detail.type === 'history' && detail.page.component === 'order-lookup') {
        window.location.reload();
    }
});

void createInertiaApp({
    title: (title) =>
        title
            ? `${title.replace(/\b[a-z]/g, (letter) => letter.toUpperCase())} - ${appName}`
            : appName,
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
            case name === 'courses':
            case name === 'checkout':
            case name === 'checkout-success':
            case name === 'order-lookup':
            case name === 'digital-products':
            case name === 'about':
                return StudentLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
