import { useRef, useState, type ReactNode } from 'react';
import {
    AreaChart,
    Area,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    XAxis,
    YAxis,
    PieChart,
    Pie,
} from 'recharts';
import { toast } from 'sonner';
import { go } from '@/components/admin/store';
import { Icon } from '@/components/admin-demo';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
    DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const monthly = [
    [18600, 6200],
    [22050, 7400],
    [19700, 6800],
    [27340, 9100],
    [31200, 10800],
    [28900, 9600],
    [34800, 12200],
    [38100, 13400],
    [35600, 12600],
    [42300, 15100],
    [46800, 16800],
    [52400, 19200],
].map(([revenue, profit], i) => ({
    month: 'Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des'.split(' ')[i],
    revenue,
    profit,
}));
const traffic = [
    { name: 'Pencarian', value: 4820 },
    { name: 'Langsung', value: 3210 },
    { name: 'Rujukan', value: 2140 },
    { name: 'Media sosial', value: 1680 },
    { name: 'Email', value: 940 },
].map((row, i) => ({ ...row, fill: `var(--chart-${i + 1})` }));
const tooltipStyle = {
    background: 'var(--popover)',
    color: 'var(--popover-foreground)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    boxShadow: '0 2px 8px #0001',
};

export function Panel({
    title,
    description,
    action,
    children,
    className,
}: {
    title: string;
    description: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={cn(
                'flex min-w-0 flex-col gap-4 overflow-hidden rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10',
                className,
            )}
        >
            <div className="flex items-start justify-between gap-1 px-4">
                <div>
                    <h2 className="text-base leading-[22px] font-medium">
                        {title}
                    </h2>
                    <p className="mt-1 text-muted-foreground">{description}</p>
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

export function download(url: string, name: string) {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
}

async function downloadChart(svg: SVGSVGElement) {
    const copy = svg.cloneNode(true) as SVGSVGElement;
    const nodes = copy.querySelectorAll('*');
    svg.querySelectorAll('*').forEach((node, index) => {
        const style = getComputedStyle(node);
        for (const key of [
            'font-size',
            'font-family',
            'fill',
            'stroke',
            'stop-color',
        ]) {
            const value = style.getPropertyValue(key);
            nodes[index].setAttribute(
                key,
                value.startsWith('url(')
                    ? value.replace(/url\(["']?[^#]+#/, 'url("#')
                    : value,
            );
        }
    });
    const img = new Image();
    img.src =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(new XMLSerializer().serializeToString(copy));
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = svg.clientWidth * 2;
    canvas.height = svg.clientHeight * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.fillStyle = getComputedStyle(svg.closest('section')!).backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    download(canvas.toDataURL(), 'pendapatan.png');
}

export function DashboardCharts() {
    const [revision, refresh] = useState(0);
    const chart = useRef<HTMLDivElement>(null);
    const menu = (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Opsi grafik pendapatan"
                >
                    <Icon name="dots-vertical" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem
                    onSelect={() => {
                        refresh((n) => n + 1);
                        toast.success('Grafik diperbarui');
                    }}
                >
                    Muat ulang
                </DropdownMenuItem>
                <DropdownMenuItem
                    onSelect={() => {
                        const svg = chart.current?.querySelector('svg');
                        if (svg)
                            void downloadChart(svg).catch(() =>
                                toast.error('Grafik gagal diunduh'),
                            );
                    }}
                >
                    Unduh PNG
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => go('pesanan')}>
                    Lihat semua pesanan
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
    return (
        <div className="grid gap-4 lg:grid-cols-3">
            <Panel
                className="lg:col-span-2"
                title="Pendapatan bulanan"
                description="Kursus dan produk digital dalam jutaan rupiah"
                action={menu}
            >
                <div className="h-[280px] px-4" ref={chart}>
                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                        minWidth={0}
                    >
                        <AreaChart
                            key={revision}
                            data={monthly}
                            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                        >
                            <defs>
                                {['revenue', 'profit'].map((key, i) => (
                                    <linearGradient
                                        key={key}
                                        id={key}
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor={`var(--chart-${i + 1})`}
                                            stopOpacity={
                                                key === 'revenue' ? 0.35 : 0.3
                                            }
                                        />
                                        <stop
                                            offset="100%"
                                            stopColor={`var(--chart-${i + 1})`}
                                            stopOpacity={0.02}
                                        />
                                    </linearGradient>
                                ))}
                            </defs>
                            <CartesianGrid
                                vertical={false}
                                strokeDasharray="3 3"
                            />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                            />
                            <YAxis
                                width={48}
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                tickFormatter={(v) =>
                                    (v / 1000).toLocaleString('id-ID')
                                }
                            />
                            <Tooltip
                                contentStyle={tooltipStyle}
                                formatter={(v) =>
                                    'Rp' +
                                    (Number(v) * 1000).toLocaleString('id-ID')
                                }
                            />
                            <Area
                                isAnimationActive={false}
                                type="monotone"
                                dataKey="profit"
                                name="Produk digital"
                                stroke="var(--chart-2)"
                                fill="url(#profit)"
                                fillOpacity={0.6}
                                strokeWidth={2}
                            />
                            <Area
                                isAnimationActive={false}
                                type="monotone"
                                dataKey="revenue"
                                name="Kursus"
                                stroke="var(--chart-1)"
                                fill="url(#revenue)"
                                fillOpacity={0.6}
                                strokeWidth={2}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </Panel>
            <Panel
                title="Sumber kunjungan"
                description="Asal pengunjung situs NAVA Study"
                className="pb-0"
            >
                <div className="relative mx-auto h-60 w-full max-w-60">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Tooltip
                                contentStyle={tooltipStyle}
                                itemStyle={{ color: 'inherit' }}
                                formatter={(v) =>
                                    Number(v).toLocaleString('id-ID')
                                }
                            />
                            <Pie
                                data={traffic}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={60}
                                outerRadius={92}
                                strokeWidth={4}
                                isAnimationActive={false}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                        <strong className="text-2xl font-semibold">
                            12,8 rb
                        </strong>
                        <span className="text-xs text-muted-foreground">
                            Pengunjung
                        </span>
                    </div>
                </div>
                <ul className="grid gap-2 border-t bg-muted/50 p-4">
                    {traffic.map((source) => (
                        <li
                            className="flex items-center gap-2"
                            key={source.name}
                        >
                            <span
                                className="size-2.5 rounded-full"
                                style={{ backgroundColor: source.fill }}
                            />
                            <span className="text-muted-foreground">
                                {source.name}
                            </span>
                            <span className="ml-auto font-medium tabular-nums">
                                {source.value.toLocaleString('id-ID')}
                            </span>
                        </li>
                    ))}
                </ul>
            </Panel>
        </div>
    );
}
