import { invite, retry } from '@/routes/admin';
import { useState } from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Master } from './master';
import { Catalog } from './catalog';
import { Changes, Schedule } from './schedule';
import { Orders } from './orders';
import { dateLabel, money, timeLabel, orderStatus } from './data';
import { go, useAdmin, useParam, type Page } from './store';
import {
    Actions,
    Badge,
    Filter,
    Header,
    Identity,
    List,
    Modal,
    Stats,
    Tabs,
} from './ui';

export default function AdminPages({ page }: { page: Page }) {
    switch (page) {
        case 'mata-pelajaran':
        case 'mentor':
        case 'rekening-bank':
            return <Master />;
        case 'paket-belajar':
        case 'produk-digital':
            return <Catalog />;
        case 'jadwal-belajar':
            return <Schedule />;
        case 'perubahan-jadwal':
            return <Changes />;
        case 'pesanan':
        case 'pesanan-kelas':
        case 'pesanan-produk-digital':
        case 'verifikasi-kelas':
        case 'verifikasi-produk-digital':
        case 'refund-kelas':
        case 'refund-produk-digital':
            return <Orders />;
        case 'pelajar':
            return <Students />;
        case 'akses-drive':
            return <Drive />;
        case 'notifikasi':
            return <Notifications />;
    }
}

function Students() {
    const { data } = useAdmin();
    const [filter, setFilter] = useParam('filter');
    const [ids, setIds] = useState<string[]>([]);
    const [current, select] = useState('');
    const students = data.students;
    const selected = students.find((s) => s.id === current);
    const options = ['Pembeli kursus', 'Pembeli digital', 'Belum lunas'];
    return (
        <>
            <Header
                title="Daftar Pelajar"
                description="Pemesan kursus dan produk digital berdasarkan email."
            >
                {ids.length > 0 && (
                    <Button variant="outline" onClick={() => setIds([])}>
                        Hapus pilihan ({ids.length})
                    </Button>
                )}
            </Header>
            <Stats
                items={[
                    ['Total pelajar', data.stats.all],
                    ['Pembeli kursus', data.stats.courses],
                    ['Baru bulan ini', data.stats.new],
                    ['Rata-rata transaksi lunas', money(data.stats.average)],
                ]}
            />
            <List
                style="customers"
                count="pelajar"
                rows={students}
                selection={{ ids, set: setIds }}
                placeholder="Cari nama atau email…"
                filter={
                    <Filter
                        label="Semua pelajar"
                        items={options}
                        onChange={setFilter}
                        value={filter}
                    />
                }
                columns={[
                    {
                        label: 'Pelajar',
                        cell: (s) => (
                            <button
                                className="text-left hover:underline"
                                onClick={() => select(s.id)}
                            >
                                <Identity name={s.name} sub={s.email} round />
                            </button>
                        ),
                    },
                    { label: 'WhatsApp', cell: (s) => s.phone ?? '—' },
                    { label: 'Pesanan', cell: (s) => s.orders.length },
                    {
                        label: 'Kursus',
                        cell: (s) => <Badge tone="blue">{s.courses}</Badge>,
                    },
                    {
                        label: 'Produk digital',
                        cell: (s) => <Badge tone="green">{s.digital}</Badge>,
                    },
                    {
                        label: 'Total lunas',
                        cell: (s) => money(s.spent),
                        right: true,
                    },
                    {
                        label: 'Transaksi terakhir',
                        cell: (s) => dateLabel(s.last),
                    },
                ]}
                actions={(s) => (
                    <Actions
                        name={s.name}
                        items={[['Riwayat pesanan', () => select(s.id)]]}
                    />
                )}
            />
            {selected && (
                <Modal
                    title={selected.name}
                    close={() => select('')}
                    description={
                        <>
                            <bdi>{selected.email}</bdi> ·{' '}
                            {selected.phone ?? 'Tanpa WhatsApp'}
                        </>
                    }
                >
                    <p className="text-sm font-medium">
                        Riwayat pesanan · {money(selected.spent)} lunas
                    </p>
                    {selected.orders.map((o) => (
                        <button
                            key={o.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-left text-sm hover:bg-muted"
                            onClick={() =>
                                go(
                                    o.course
                                        ? 'pesanan-kelas'
                                        : 'pesanan-produk-digital',
                                    { id: o.id },
                                )
                            }
                        >
                            <span>
                                #{o.id} · {o.name}
                                <span className="block text-muted-foreground">
                                    {dateLabel(o.time)} · {money(o.amount)}
                                </span>
                            </span>
                            <Badge>{orderStatus[o.status]}</Badge>
                        </button>
                    ))}
                </Modal>
            )}
        </>
    );
}
function Drive() {
    const { data, save, update } = useAdmin();
    const [tab, setTab] = useParam('filter', 'Semua');
    const orders = data.orders;
    const order = data.invitation;
    const product = data.products.find((p) => p.id === order?.item);
    const tabs = ['Semua', 'Menunggu undangan', 'Sudah diundang'];
    function close() {
        update({ id: '' });
    }
    return (
        <>
            <Header
                title="Akses Google Drive"
                description="Tinjau pembelian digital yang lunas dan catat undangan manual."
            />
            <Stats
                items={[
                    ['Pembelian lunas', data.stats.all],
                    ['Menunggu undangan', data.stats.all - data.stats.invited],
                    ['Sudah diundang', data.stats.invited],
                    ['Diundang hari ini', data.stats.today],
                ]}
            />
            <List
                rows={orders}
                filter={<Tabs items={tabs} value={tab} onChange={setTab} />}
                placeholder="Cari pembeli atau produk…"
                columns={[
                    {
                        label: 'Pesanan',
                        cell: (o) => (
                            <button
                                onClick={() =>
                                    go('pesanan-produk-digital', { id: o.id })
                                }
                            >
                                #{o.id}
                            </button>
                        ),
                    },
                    {
                        label: 'Pembeli',
                        cell: (o) => (
                            <Identity name={o.customer} sub={o.email} round />
                        ),
                    },
                    { label: 'Produk', cell: (o) => o.name },
                    {
                        label: 'Pembayaran',
                        cell: (o) => dateLabel(o.reviewed ?? o.time),
                    },
                    {
                        label: 'Status',
                        cell: (o) => (
                            <Badge tone={o.invited ? 'green' : 'amber'}>
                                {tabs[o.invited ? 2 : 1]}
                            </Badge>
                        ),
                    },
                ]}
                actions={(o) => (
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => update({ id: o.id })}
                    >
                        Detail
                    </Button>
                )}
            />
            {order && product && (
                <Modal
                    title={order.name}
                    description={'#' + order.id + ' · ' + order.customer}
                    close={close}
                    submit={
                        order.invited
                            ? undefined
                            : () => {
                                  save(
                                      invite(order.id),
                                      {},
                                      'Undangan dicatat',
                                      close,
                                  );
                              }
                    }
                    label="Tandai sudah diundang"
                >
                    <p className="text-sm break-all">
                        <bdi>{order.email}</bdi>
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(
                                        order.email,
                                    );
                                    toast.success('Email disalin');
                                } catch {
                                    toast.error('Salin email secara manual.');
                                }
                            }}
                        >
                            <Copy />
                            Salin email
                        </Button>
                        <Button type="button" variant="outline" asChild>
                            <a
                                target="_blank"
                                rel="noopener noreferrer"
                                href={
                                    product.drive.startsWith(
                                        'https://drive.google.com/',
                                    ) &&
                                    !product.drive.includes('neva-study-demo-')
                                        ? product.drive
                                        : 'https://drive.google.com/'
                                }
                            >
                                <ExternalLink />
                                Buka Drive
                            </a>
                        </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {order.invited
                            ? 'Diundang pada ' +
                              timeLabel(order.invited) +
                              ' WIB'
                            : 'Undang email pembeli di Drive sebelum mencatat undangan.'}
                    </p>
                </Modal>
            )}
        </>
    );
}

const delivery = {
    sent: 'Terkirim',
    processing: 'Diproses',
    pending: 'Terjadwal',
    failed: 'Gagal',
    cancelled: 'Dibatalkan',
};
function Notifications() {
    const { data, save, update } = useAdmin();
    const [tab, select] = useParam('filter', 'Semua');
    const [channel, filter] = useParam('channel');
    const rows = data.notices,
        n = data.notice;
    const count = (key: string) => data.stats[key] ?? 0;
    function close() {
        update({ id: '' });
    }
    return (
        <>
            <Header
                title="Notifikasi"
                description="Pantau pesan WhatsApp dan email. Pesan contoh tidak dikirim ke penerima."
            />
            <Stats
                items={[
                    [
                        'Total pesan',
                        Object.values(data.stats).reduce((a, b) => a + b, 0),
                    ],
                    ['Terkirim', count('sent')],
                    ['Terjadwal', count('pending')],
                    ['Gagal', count('failed')],
                ]}
            />
            <List
                rows={rows}
                filter={
                    <>
                        <Tabs
                            items={['Semua', ...Object.values(delivery)]}
                            value={tab}
                            onChange={select}
                        />
                        <Filter
                            label="Semua kanal"
                            value={channel}
                            items={['WhatsApp', 'Email']}
                            onChange={filter}
                        />
                    </>
                }
                placeholder="Cari penerima atau pesanan…"
                columns={[
                    {
                        label: 'Penerima',
                        cell: (r) => <bdi>{r.recipient}</bdi>,
                    },
                    {
                        label: 'Kanal',
                        cell: (r) => (
                            <Badge
                                tone={r.channel === 'Email' ? 'blue' : 'green'}
                            >
                                {r.channel}
                            </Badge>
                        ),
                    },
                    { label: 'Jenis', cell: (r) => r.type },
                    {
                        label: 'Jadwal',
                        cell: (r) => timeLabel(r.time),
                        sort: (r) => r.time,
                    },
                    {
                        label: 'Dikirim',
                        cell: (r) => (r.sent ? timeLabel(r.sent) : '—'),
                    },
                    {
                        label: 'Status',
                        cell: (r) => (
                            <Badge
                                tone={
                                    r.status === 'sent'
                                        ? 'green'
                                        : r.status === 'failed'
                                          ? 'red'
                                          : 'gray'
                                }
                            >
                                {delivery[r.status]}
                            </Badge>
                        ),
                    },
                ]}
                actions={(r) => (
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => update({ id: r.id })}
                    >
                        Detail
                    </Button>
                )}
            />
            {n && (
                <Modal
                    title={n.type}
                    description={
                        <>
                            {n.channel} · <bdi>{n.recipient}</bdi>
                        </>
                    }
                    close={close}
                    label="Kirim ulang"
                    submit={
                        n.status === 'failed'
                            ? () => {
                                  save(
                                      retry(Number(n.id)),
                                      {},
                                      'Pengiriman ulang dijadwalkan',
                                      close,
                                  );
                              }
                            : undefined
                    }
                >
                    <p className="rounded-lg bg-muted p-3 text-sm">
                        {n.message}
                    </p>
                    <div className="space-y-2 text-sm">
                        <p className="flex flex-wrap gap-x-3 gap-y-1">
                            <span>#{n.order}</span>
                            <span>{delivery[n.status]}</span>
                            <span>{n.attempts} percobaan</span>
                        </p>
                        <p>Jadwal · {timeLabel(n.time)} WIB</p>
                        {n.sent && <p>Terkirim · {timeLabel(n.sent)} WIB</p>}
                        {n.error && (
                            <p className="text-destructive">{n.error}</p>
                        )}
                    </div>
                </Modal>
            )}
        </>
    );
}
