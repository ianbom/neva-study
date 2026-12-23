import { router, usePage } from '@inertiajs/react';
import { useRef } from 'react';
import { toast } from 'sonner';
import { dashboard } from '@/routes';
import type { Data, Notice } from './data';
export const menus = [
    ['Utama', [['', 'Dashboard', 'layout-dashboard']]],
    [
        'Master Data',
        [
            ['mata-pelajaran', 'Mata Pelajaran', 'notes'],
            ['mentor', 'Mentor', 'user-circle'],
            ['rekening-bank', 'Rekening Bank', 'building-skyscraper'],
        ],
    ],
    [
        'Manajemen Kursus',
        [
            ['paket-belajar', 'Paket Belajar', 'box'],
            ['jadwal-belajar', 'Jadwal Belajar', 'calendar-event'],
            ['perubahan-jadwal', 'Perubahan Jadwal', 'activity'],
        ],
    ],
    [
        'Produk Digital',
        [
            ['produk-digital', 'Daftar Produk', 'folder'],
            ['akses-drive', 'Akses Google Drive', 'puzzle'],
        ],
    ],
    [
        'Transaksi',
        [
            ['pesanan', 'Semua Pesanan', 'shopping-bag'],
            ['verifikasi-pembayaran', 'Verifikasi Pembayaran', 'checklist'],
            ['refund', 'Refund', 'coin'],
        ],
    ],
    ['Pelajar', [['pelajar', 'Daftar Pelajar', 'users']]],
    ['Komunikasi', [['notifikasi', 'Notifikasi', 'bell']]],
] as const;
export type Page = (typeof menus)[number][1][number][0];
export const items = menus.flatMap<readonly [Page, string, string]>(
    ([, entries]) => entries,
);
export function go(page: Page, extra: Record<string, string> = {}) {
    const url = dashboard.url({ query: page ? { page, ...extra } : {} });

    router.visit(url);
}
type Header = { badges: Partial<Record<Page, number>>; recent: Notice[] };
export function useAdmin() {
    const { url, props, component } = usePage<{
        admin: Data;
        adminHeader: Header | null;
    }>();
    const query = new URL(url, 'https://nava.test').searchParams;
    const [page, title] =
        items.find(([key]) => key === query.get('page')) ?? items[0];
    const busy = useRef(false);
    function save(
        route: { url: string },
        body: FormData | Record<string, string | number>,
        message: string,
        close?: () => void,
    ) {
        if (busy.current) return;
        busy.current = true;
        router.post(route.url, body, {
            preserveScroll: true,
            onSuccess: () => {
                close?.();
                toast.success(message);
            },
            onError: (errors) => {
                const messages = [...new Set(Object.values(errors).flat())];
                toast.error(messages[0], {
                    description: messages.slice(1).join(' '),
                    duration: messages.length > 1 ? 10000 : 5000,
                    closeButton: true,
                });
            },
            onFinish: () => {
                busy.current = false;
            },
        });
    }
    function update(fields: Record<string, string | number>) {
        const params = { ...Object.fromEntries(query), p: 1, ...fields };
        router.get(dashboard.url(), params, {
            replace: true,
            preserveScroll: true,
            preserveState: true,
        });
    }
    return {
        data: props.admin,
        header: props.adminHeader ?? { badges: {}, recent: [] },
        save,
        update,
        query,
        page: component === 'dashboard' ? page : '',
        title,
    };
}
export function useParam(
    name: string,
    fallback = '',
): [string, (value: string) => void] {
    const { query, update } = useAdmin();
    return [query.get(name) ?? fallback, (value) => update({ [name]: value })];
}
