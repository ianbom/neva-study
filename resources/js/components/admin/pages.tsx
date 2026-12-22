import { useState } from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Master } from './master';
import { Catalog } from './catalog';
import { Changes, Schedule } from './schedule';
import { Orders } from './orders';
import {
    dateLabel,
    money,
    total,
    stamp,
    timeLabel,
    notify,
    orderStatus,
    type Order,
} from './data';
import { go, useAdmin, type Page } from './store';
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
        case 'verifikasi-pembayaran':
        case 'refund':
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
    const [filter, setFilter] = useState('');
    const [ids, setIds] = useState<string[]>([]);
    const [current, select] = useState('');
    const byEmail = new Map<string, Order[]>();
    for (const o of data.orders) {
        const key = o.email.trim().toLowerCase();
        const list = byEmail.get(key) ?? [];
        list.push(o);
        byEmail.set(key, list);
    }
    const students = Array.from(byEmail, ([id, history]) => {
        const orders = history.toSorted((a, b) => b.time.localeCompare(a.time));
        const paid = orders.filter((o) => o.status === 'paid');
        return {
            id,
            name: orders[0].customer,
            email: id,
            phone: orders.find((o) => o.phone)?.phone,
            orders,
            digital: paid.filter((o) => !o.course).length,
            courses: paid.filter((o) => o.course).length,
            spent: paid.reduce((sum, o) => sum + total(o), 0),
            last: orders[0].time,
            first: orders[orders.length - 1].time,
        };
    });
    const selected = students.find((s) => s.id === current);
    const paid = data.orders.filter((o) => o.status === 'paid');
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
                    ['Total pelajar', students.length],
                    [
                        'Pembeli kursus',
                        students.filter((s) => s.courses).length,
                    ],
                    [
                        'Baru bulan ini',
                        students.filter(
                            (s) => s.first.slice(0, 7) === stamp().slice(0, 7),
                        ).length,
                    ],
                    [
                        'Rata-rata transaksi lunas',
                        money(
                            Math.round(
                                paid.reduce((n, o) => n + total(o), 0) /
                                    (paid.length || 1),
                            ),
                        ),
                    ],
                ]}
            />
            <List
                style="customers"
                count="pelajar"
                rows={students.filter(
                    (s) =>
                        !filter ||
                        (filter === options[0]
                            ? s.courses > 0
                            : filter === options[1]
                              ? s.digital > 0
                              : !s.courses && !s.digital),
                )}
                selection={{ ids, set: setIds }}
                placeholder="Cari nama atau email…"
                search={(s) => [s.name, s.email, s.phone].join(' ')}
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
                        selected.email +
                        ' · ' +
                        (selected.phone ?? 'Tanpa WhatsApp')
                    }
                >
                    <p className="text-sm font-medium">
                        Riwayat pesanan · {money(selected.spent)} lunas
                    </p>
                    {selected.orders.map((o) => (
                        <button
                            key={o.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-left text-sm hover:bg-muted"
                            onClick={() => go('pesanan', { id: o.id })}
                        >
                            <span>
                                #{o.id} · {o.name}
                                <span className="block text-muted-foreground">
                                    {dateLabel(o.time)} · {money(total(o))}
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
    const { data, query, save } = useAdmin();
    const [tab, setTab] = useState('Semua');
    const [id, setId] = useState(query.get('id') ?? '');
    const orders = data.orders.filter((o) => !o.course && o.status === 'paid');
    const invited = orders.filter((o) => o.invited);
    const order = orders.find((o) => o.id === id);
    const product = data.products.find((p) => p.id === order?.item);
    const tabs = ['Semua', 'Menunggu undangan', 'Sudah diundang'];
    function close() {
        setId('');
        if (query.has('id')) go('akses-drive');
    }
    return (
        <>
            <Header
                title="Akses Google Drive"
                description="Tinjau pembelian digital yang lunas dan catat undangan manual."
            />
            <Stats
                items={[
                    ['Pembelian lunas', orders.length],
                    ['Menunggu undangan', orders.length - invited.length],
                    ['Sudah diundang', invited.length],
                    [
                        'Diundang hari ini',
                        invited.filter((o) =>
                            o.invited?.startsWith(stamp().slice(0, 10)),
                        ).length,
                    ],
                ]}
            />
            <List
                rows={orders.filter(
                    (o) => tab === tabs[0] || !!o.invited === (tab === tabs[2]),
                )}
                filter={<Tabs items={tabs} value={tab} onChange={setTab} />}
                search={(o) => [o.customer, o.email, o.name, o.id].join(' ')}
                placeholder="Cari pembeli atau produk…"
                columns={[
                    {
                        label: 'Pesanan',
                        cell: (o) => (
                            <button onClick={() => go('pesanan', { id: o.id })}>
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
                        onClick={() => setId(o.id)}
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
                                  save((d) => {
                                      d.orders.find(
                                          (o) => o.id === order.id,
                                      )!.invited = stamp();
                                      notify(
                                          d,
                                          order,
                                          'Undangan Drive',
                                          'Akses untuk ' +
                                              order.name +
                                              ' telah diberikan.',
                                          'Email',
                                      );
                                  }, 'Undangan dicatat dalam simulasi');
                                  close();
                              }
                    }
                    label="Tandai sudah diundang"
                >
                    <p className="text-sm break-all">{order.email}</p>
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
                            : 'Simulasi ini hanya mencatat status. Tidak ada undangan yang dikirim.'}
                    </p>
                </Modal>
            )}
        </>
    );
}

const delivery = {
    sent: 'Terkirim',
    pending: 'Terjadwal',
    failed: 'Gagal',
    cancelled: 'Dibatalkan',
};
function Notifications() {
    const { data, save, query } = useAdmin();
    const [id, choose] = useState(query.get('id') ?? '');
    const [tab, select] = useState('Semua');
    const [channel, filter] = useState('');
    const rows = data.notices;
    const n = rows.find((r) => r.id === id);
    const count = (key: string) => rows.filter((r) => r.status === key).length;
    function close() {
        choose('');
        if (query.has('id')) go('notifikasi');
    }
    return (
        <>
            <Header
                title="Notifikasi"
                description="Pantau pesan WhatsApp dan email. Semua pengiriman di halaman ini merupakan simulasi."
            />
            <Stats
                items={[
                    ['Total pesan', rows.length],
                    ['Terkirim', count('sent')],
                    ['Terjadwal', count('pending')],
                    ['Gagal', count('failed')],
                ]}
            />
            <List
                rows={rows.filter(
                    (r) =>
                        (tab === 'Semua' || delivery[r.status] === tab) &&
                        (!channel || channel === r.channel),
                )}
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
                search={(r) => [r.recipient, r.type, r.order].join(' ')}
                placeholder="Cari penerima atau pesanan…"
                columns={[
                    { label: 'Penerima', cell: (r) => r.recipient },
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
                        onClick={() => choose(r.id)}
                    >
                        Detail
                    </Button>
                )}
            />
            {n && (
                <Modal
                    title={n.type}
                    description={n.channel + ' · ' + n.recipient}
                    close={close}
                    label="Kirim ulang"
                    submit={
                        n.status === 'failed'
                            ? () => {
                                  save((d) => {
                                      const entry = d.notices.find(
                                          (v) => v.id === n.id,
                                      )!;
                                      entry.attempts++;
                                      entry.status = 'sent';
                                      entry.sent = stamp();
                                      delete entry.error;
                                  }, 'Simulasi pengiriman ulang berhasil');
                                  close();
                              }
                            : undefined
                    }
                >
                    <p className="rounded-lg bg-muted p-3 text-sm">
                        {n.message}
                    </p>
                    <div className="space-y-2 text-sm">
                        <p>
                            #{n.order} · {delivery[n.status]} · {n.attempts}{' '}
                            percobaan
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
