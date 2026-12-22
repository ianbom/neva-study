import { router, usePage } from '@inertiajs/react';
import {
    createContext,
    useContext,
    useState,
    useLayoutEffect,
    type ReactNode,
} from 'react';
import { toast } from 'sonner';
import { dashboard } from '@/routes';
import { createDemo, type Data } from './data';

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
    if (location.pathname !== dashboard.url()) return router.visit(url);
    router.push({
        url,
        component: 'dashboard',
        preserveState: true,
        preserveScroll: false,
    });
}
export function counts(data: Data): Partial<Record<Page, number>> {
    return {
        'perubahan-jadwal': data.changes.filter((c) => c.status === 'pending')
            .length,
        'akses-drive': data.orders.filter(
            (o) => !o.course && o.status === 'paid' && !o.invited,
        ).length,
        'verifikasi-pembayaran': data.orders.filter(
            (o) => o.status === 'pending',
        ).length,
        refund: data.orders.filter((o) => o.status === 'refund_pending').length,
        notifikasi: data.notices.filter((n) => n.status === 'failed').length,
    };
}
type Store = {
    data: Data;
    save: (update: (draft: Data) => void, message: string) => void;
    query: URLSearchParams;
    page: Page;
    title: string;
};
const Admin = createContext<Store | null>(null);
export function useAdmin() {
    const value = useContext(Admin);
    if (!value) throw new Error('AdminProvider diperlukan');
    return value;
}
export function AdminProvider({ children }: { children: ReactNode }) {
    const { url, props, component } = usePage();
    const storage = 'neva:demo:v1:' + props.auth.user.id;
    const query = new URL(url, 'https://neva.test').searchParams;
    const [page, title] =
        items.find(([key]) => key === query.get('page')) ?? items[0];
    const [data, setData] = useState(createDemo);
    useLayoutEffect(() => {
        try {
            const cached = sessionStorage.getItem(storage);
            if (cached) {
                const saved: Data | null = JSON.parse(cached);
                if (!saved) return;
                setData((demo) =>
                    Object.keys(demo).every((key) =>
                        Array.isArray(saved[key as keyof Data]),
                    )
                        ? saved
                        : demo,
                );
            }
        } catch {
            /* Data demo awal tetap bisa dipakai. */
        }
    }, [storage]);
    function save(update: (draft: Data) => void, message: string) {
        const next = structuredClone(data);
        update(next);
        setData(next);
        try {
            sessionStorage.setItem(
                storage,
                JSON.stringify(next, (key, value) =>
                    key === 'image' && String(value).startsWith('blob:')
                        ? undefined
                        : value,
                ),
            );
        } catch {
            toast.warning(
                'Penyimpanan tab tidak tersedia. Perubahan hanya bertahan sampai halaman dimuat ulang.',
            );
        }
        toast.success(message);
    }
    return (
        <Admin.Provider
            value={{
                data,
                save,
                query,
                page: component === 'dashboard' ? page : '',
                title,
            }}
        >
            {children}
        </Admin.Provider>
    );
}
