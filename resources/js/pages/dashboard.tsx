import { money, orderStatus } from '@/components/admin/data';
import { go, useAdmin } from '@/components/admin/store';
import { Head } from '@inertiajs/react';
import { lazy, Suspense } from 'react';
import { toast } from 'sonner';
import { Icon, ActivityText, Portrait } from '@/components/admin-demo';
import {
    Panel,
    DashboardCharts,
    download,
} from '@/components/dashboard-charts';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';

const AdminPages = lazy(() => import('@/components/admin/pages'));
const statusColor = {
    Lunas: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    Refund: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
    Menunggu: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
};

function Actions() {
    const { metrics } = useAdmin().data.overview;
    function exportSummary() {
        const csv = [
            'Metrik,Nilai,Perubahan',
            ...metrics.map(
                ([title, value, change]) =>
                    `${title},"${value}","${change === null ? '—' : change.toLocaleString('id-ID') + '%'}"`,
            ),
        ].join('\r\n');
        download(
            'data:text/csv;charset=utf-8,' + encodeURIComponent(csv),
            'dashboard.csv',
        );
        toast.success('Ekspor CSV berhasil', {
            description: 'Ringkasan dashboard sedang diunduh.',
        });
    }
    return (
        <div className="flex items-center gap-2">
            <Button
                className="gap-1.5 border bg-clip-padding shadow-none has-[>svg]:px-2.5 dark:bg-input/30 dark:hover:bg-input/50"
                variant="outline"
                onClick={exportSummary}
            >
                <Icon name="download" />
                Ekspor
            </Button>
        </div>
    );
}

function Summary() {
    const { metrics } = useAdmin().data.overview;
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map(([title, value, change]) => {
                const down = (change ?? 0) < 0;
                return (
                    <section
                        key={title}
                        className="@container space-y-2.5 overflow-hidden rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10"
                    >
                        <p className="text-sm font-medium text-muted-foreground">
                            {title}
                        </p>
                        <div className="flex items-end justify-between gap-2">
                            <span className="text-3xl font-semibold tracking-tight tabular-nums @max-[170px]:text-xl">
                                {value}
                            </span>
                            <span
                                className={cn(
                                    'inline-flex h-5 items-center gap-1 rounded-full px-2 text-xs font-medium',
                                    down
                                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                        : statusColor.Lunas,
                                )}
                            >
                                <Icon
                                    name={
                                        down ? 'trending-down' : 'trending-up'
                                    }
                                    className="size-3.5"
                                />
                                {change === null
                                    ? '—'
                                    : Math.abs(change).toLocaleString('id-ID') +
                                      '%'}
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            dibanding bulan lalu
                        </p>
                    </section>
                );
            })}
        </div>
    );
}

function RecentOrders() {
    const { orders } = useAdmin().data.overview;
    return (
        <Panel
            title="Pesanan terbaru"
            description="Kursus dan produk digital"
            className="lg:col-span-2"
            action={
                <Button
                    size="sm"
                    className="h-7 gap-1 border border-transparent text-[12.8px] has-[>svg]:px-2.5"
                    variant="ghost"
                    onClick={() => go('pesanan')}
                >
                    Lihat semua <Icon name="arrow-up-right" />
                </Button>
            }
        >
            <div className="overflow-x-auto">
                <table
                    aria-label="Pesanan terbaru"
                    className="w-full text-left whitespace-nowrap [&_td]:p-2 [&_td:first-child]:pl-6 [&_td:last-child]:pr-6 [&_th]:h-10 [&_th]:px-2 [&_th]:font-medium [&_th:first-child]:pl-6 [&_th:last-child]:pr-6"
                >
                    <thead>
                        <tr className="border-b">
                            <th>Pelajar</th>
                            <th>Program</th>
                            <th>Status</th>
                            <th className="text-right">Nominal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(
                            (
                                {
                                    id,
                                    customer: name,
                                    name: product,
                                    status,
                                    amount,
                                },
                                index,
                            ) => (
                                <tr
                                    className="border-b last:border-0 hover:bg-muted/50"
                                    key={id}
                                >
                                    <td>
                                        <div className="flex items-center gap-2.5">
                                            <Portrait seed={index + 13} />
                                            <span className="font-medium">
                                                {name}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="text-muted-foreground">
                                        {product}
                                    </td>
                                    <td>
                                        <span
                                            className={cn(
                                                'inline-flex h-5 items-center rounded-full border border-transparent px-2 text-xs font-medium',
                                                statusColor[
                                                    status === 'paid'
                                                        ? 'Lunas'
                                                        : status === 'pending'
                                                          ? 'Menunggu'
                                                          : 'Refund'
                                                ],
                                            )}
                                        >
                                            {orderStatus[status]}
                                        </span>
                                    </td>
                                    <td className="text-right font-medium tabular-nums">
                                        {money(amount)}
                                    </td>
                                </tr>
                            ),
                        )}
                    </tbody>
                </table>
            </div>
        </Panel>
    );
}

function TopProducts() {
    const { products } = useAdmin().data.overview;
    return (
        <Panel
            title="Program terlaris"
            description="Berdasarkan pendapatan tahun ini"
        >
            <ol className="space-y-0.5 px-4">
                {products.map(
                    ([title, category, sold, total, image], index) => (
                        <li
                            key={index}
                            className="-mx-2 flex items-center gap-3 rounded-lg p-2 hover:bg-muted/50"
                        >
                            <span className="w-4 shrink-0 text-center font-medium text-muted-foreground tabular-nums">
                                {index + 1}
                            </span>
                            <img
                                alt=""
                                src={image}
                                className="size-10 shrink-0 rounded-md border bg-muted object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">{title}</p>
                                <p className="truncate text-xs text-muted-foreground">
                                    {category} · {sold} terjual
                                </p>
                            </div>
                            <div className="shrink-0 text-right font-medium tabular-nums">
                                <p>{money(total)}</p>
                                <p className="text-xs text-emerald-600 dark:text-emerald-400">
                                    {money(Math.round(total / sold))} / unit
                                </p>
                            </div>
                        </li>
                    ),
                )}
            </ol>
        </Panel>
    );
}

export default function Dashboard() {
    const { page, query, title, data } = useAdmin();
    if (page)
        return (
            <div className="space-y-6 p-4 md:p-6">
                <Head title={title} />
                <Suspense fallback={<p role="status">Memuat halaman…</p>}>
                    <AdminPages
                        key={[page, query.get('action'), query.get('id')].join(
                            '/',
                        )}
                        page={page}
                    />
                </Suspense>
            </div>
        );
    return (
        <div className="space-y-6 p-4 md:p-6">
            <Head title="Dashboard" />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Selamat datang, Admin 👋
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Ringkasan kursus dan produk digital NAVA Study.
                    </p>
                </div>
                <Actions />
            </div>
            <Summary />
            <DashboardCharts />
            <div className="grid gap-4 lg:grid-cols-3">
                <RecentOrders />
                <TopProducts />
            </div>
            <Panel
                title="Aktivitas terbaru"
                description="Pemesanan, pembayaran, dan perubahan jadwal"
            >
                <div className="px-4">
                    <ol className="relative space-y-5 border-l pl-6">
                        {data.overview.activity.map((entry) => (
                            <li className="relative" key={entry[0]}>
                                <Portrait
                                    className="absolute top-0.5 -left-[31px] size-6 ring-4 ring-background"
                                    seed={entry[0]}
                                />
                                <ActivityText entry={entry} />
                            </li>
                        ))}
                    </ol>
                </div>
            </Panel>
        </div>
    );
}

Dashboard.layout = { breadcrumbs: [{ title: 'Dashboard', href: dashboard() }] };
