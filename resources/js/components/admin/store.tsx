import { router, usePage } from '@inertiajs/react';
import { useRef } from 'react';
import { toast } from 'sonner';
import { dashboard } from '@/routes';
import { create, edit, index, notification, show } from '@/routes/admin/pages';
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
        'Transaksi Kelas',
        [
            ['pesanan-kelas', 'Pesanan Kelas', 'calendar-event'],
            ['verifikasi-kelas', 'Verifikasi Kelas', 'checklist'],
            ['refund-kelas', 'Refund Kelas', 'coin'],
        ],
    ],
    [
        'Transaksi Produk Digital',
        [
            [
                'pesanan-produk-digital',
                'Pesanan Produk Digital',
                'shopping-bag',
            ],
            [
                'verifikasi-produk-digital',
                'Verifikasi Produk Digital',
                'checklist',
            ],
            ['refund-produk-digital', 'Refund Produk Digital', 'coin'],
        ],
    ],
    ['Pelajar', [['pelajar', 'Daftar Pelajar', 'users']]],
    ['Komunikasi', [['notifikasi', 'Notifikasi', 'bell']]],
] as const;
export type Page = (typeof menus)[number][1][number][0] | 'pesanan';
export const items = menus.flatMap<readonly [Page, string, string]>(
    ([, entries]) => entries,
);
items.push(['pesanan', 'Semua Pesanan', 'shopping-bag']);
export function go(page: Page, extra: Record<string, string> = {}) {
    router.visit(adminUrl(page, extra));
}
type PageContext = {
    page: Page;
    action: 'create' | 'edit' | null;
    id: string | null;
};

export function adminUrl(
    page: Page,
    { id, action, ...query }: Record<string, string | number> = {},
): string {
    if (!page) return dashboard.url({ query });
    if (action === 'create') return create.url(page, { query });
    if (action === 'edit' && id) return edit.url({ page, id }, { query });
    if (id && page === 'notifikasi') return notification.url(id, { query });
    if (id) return show.url({ page, id }, { query });
    return index.url(page, { query });
}
type Header = { badges: Partial<Record<Page, number>>; recent: Notice[] };
export function useAdmin() {
    const { url, props } = usePage<{
        admin: Data;
        adminPage?: PageContext;
        adminHeader: Header | null;
    }>();
    const query = new URL(url, 'https://nava.test').searchParams;
    const { page, action, id } = props.adminPage ?? {
        page: '',
        action: null,
        id: null,
    };
    const title = items.find(([key]) => key === page)?.[1] ?? 'Dashboard';
    const busy = useRef(false);
    function save(
        route: { url: string; method: 'post' | 'patch' },
        body: FormData | Record<string, string | number>,
        message: string,
        close?: () => void,
    ) {
        if (busy.current) return;
        busy.current = true;
        const multipartPatch =
            route.method === 'patch' && body instanceof FormData;
        if (multipartPatch) body.set('_method', 'PATCH');
        router.visit(route.url, {
            method: multipartPatch ? 'post' : route.method,
            data: body,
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
        const params = {
            ...Object.fromEntries(query),
            ...(id ? { id } : {}),
            ...(action ? { action } : {}),
            p: 1,
            ...fields,
        };
        router.get(
            adminUrl(page, params),
            {},
            {
                replace: true,
                preserveScroll: true,
                preserveState: true,
            },
        );
    }
    return {
        data: props.admin,
        header: props.adminHeader ?? { badges: {}, recent: [] },
        save,
        update,
        query,
        page,
        action,
        id,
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
