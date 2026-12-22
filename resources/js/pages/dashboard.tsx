import { go, useAdmin } from '@/components/admin/store';
import { Head } from '@inertiajs/react';
import { lazy, Suspense, useState } from 'react';
import { toast } from 'sonner';
import {
    Icon,
    activity,
    ActivityText,
    Portrait,
} from '@/components/admin-demo';
import {
    Panel,
    DashboardCharts,
    download,
} from '@/components/dashboard-charts';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogTrigger,
    DialogClose,
    DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';

const AdminPages = lazy(() => import('@/components/admin/pages'));
const metrics = [
    ['Pendapatan (ribu Rp)', '284.392', '12,5'],
    ['Pelajar baru', '2.318', '8,2'],
    ['Total pesanan', '18.472', '3,1'],
    ['Tingkat refund', '1,8%', '0,4'],
];
const products = [
    ['Statistika Bisnis', 'Kursus', '1.019', '478.930', '18,2', 11],
    ['Manajemen Keuangan', 'Kursus', '930', '398.970', '12,4', 10],
    ['Akuntansi Biaya', 'Kursus', '841', '326.308', '9,6', 9],
    ['Manajemen Kuantitatif', 'Kursus', '1.197', '86.184', '6,1', 13],
    ['Analisis Laporan Keuangan', 'Modul PDF', '1.108', '34.348', '4,3', 12],
] as const;
const orders = [
    ['Anisa Putri', 'Modul Keuangan', 'Lunas', 29],
    ['Bagas Pratama', 'Statistika Bisnis', 'Refund', 82],
    ['Citra Lestari', 'Analisis Laporan', 'Lunas', 135],
    ['Dimas Saputra', 'Kelas Kuantitatif', 'Refund', 188],
    ['Eka Wulandari', 'Video Statistika', 'Lunas', 241],
    ['Fajar Ramadhan', 'Paket Statistika', 'Menunggu', 294],
] as const;
const statusColor = {
    Lunas: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    Refund: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
    Menunggu: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
};

function Actions() {
    const [open, setOpen] = useState(false);
    function exportSummary() {
        const csv = [
            'Metrik,Nilai,Perubahan',
            ...metrics.map(
                ([title, value, change]) => `${title},"${value}","${change}%"`,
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
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button className="gap-1.5 border border-transparent bg-clip-padding shadow-none has-[>svg]:px-2.5">
                        <Icon name="plus" />
                        Tambah widget
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[95dvh] overflow-y-auto p-4 sm:max-w-sm">
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-base leading-none font-medium">
                            Tambah widget
                        </DialogTitle>
                        <DialogDescription>
                            Pilih jenis widget untuk dashboard.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            const input = new FormData(event.currentTarget).get(
                                'name',
                            );
                            if (typeof input !== 'string' || !input.trim())
                                return;
                            const name = input.trim();
                            setOpen(false);
                            toast.success('Widget ditambahkan', {
                                description: `“${name}” disematkan di dashboard.`,
                            });
                        }}
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="widget-name">Nama widget</Label>
                            <Input
                                name="name"
                                id="widget-name"
                                className="h-8 px-2.5 shadow-none focus-visible:ring-ring/50"
                                required
                                pattern={String.raw`.*\S.*`}
                                placeholder="Contoh: Pesanan mingguan"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="widget-type">Jenis</Label>
                            <Select defaultValue="Kartu ringkasan" name="type">
                                <SelectTrigger
                                    id="widget-type"
                                    className="h-8! w-full px-2.5 shadow-none"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[
                                        'Kartu ringkasan',
                                        'Grafik garis',
                                        'Grafik batang',
                                        'Tabel',
                                    ].map((type) => (
                                        <SelectItem key={type} value={type}>
                                            {type}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter className="-mx-4 mt-2 -mb-4 border-t bg-muted/50 p-4">
                            <DialogClose asChild>
                                <Button
                                    variant="outline"
                                    type="button"
                                    className="px-2.5 shadow-none"
                                >
                                    Batal
                                </Button>
                            </DialogClose>
                            <Button
                                type="submit"
                                className="gap-1.5 border border-transparent shadow-none has-[>svg]:px-2.5"
                            >
                                <Icon name="plus" />
                                Tambah widget
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function Summary() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map(([title, value, change]) => {
                const down = title === 'Tingkat refund';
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
                                {change}%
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
                            ([name, product, status, amount], index) => (
                                <tr
                                    className="border-b last:border-0 hover:bg-muted/50"
                                    key={name}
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
                                                statusColor[status],
                                            )}
                                        >
                                            {status}
                                        </span>
                                    </td>
                                    <td className="text-right font-medium tabular-nums">
                                        Rp{amount}.000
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
    return (
        <Panel
            title="Program terlaris"
            description="Berdasarkan pendapatan tahun ini"
        >
            <ol className="space-y-0.5 px-4">
                {products.map(
                    ([title, category, sold, total, growth, seed], index) => (
                        <li
                            key={title}
                            className="-mx-2 flex items-center gap-3 rounded-lg p-2 hover:bg-muted/50"
                        >
                            <span className="w-4 shrink-0 text-center font-medium text-muted-foreground tabular-nums">
                                {index + 1}
                            </span>
                            <img
                                alt=""
                                src={`/admin/prd${seed}.svg`}
                                className="size-10 shrink-0 rounded-md border bg-muted object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">{title}</p>
                                <p className="truncate text-xs text-muted-foreground">
                                    {category} · {sold} terjual
                                </p>
                            </div>
                            <div className="shrink-0 text-right font-medium tabular-nums">
                                <p>Rp{total}.000</p>
                                <p className="text-xs text-emerald-600 dark:text-emerald-400">
                                    +{growth}%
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
    const { page, query, title } = useAdmin();
    if (page)
        return (
            <div className="space-y-6 p-4 md:p-6">
                <Head title={title} />
                <Suspense fallback={<p role="status">Memuat halaman…</p>}>
                    <AdminPages key={query.toString()} page={page} />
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
                        {activity.map((entry) => (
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
