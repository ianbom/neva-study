import {
    Banknote,
    CalendarDays,
    Check,
    Landmark,
    Users,
    ZoomIn,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    money,
    slot,
    total,
    stamp,
    dateLabel,
    timeLabel,
    orderStatus,
    notify,
    remind,
    sold,
    type Order,
    type Status,
} from './data';
import { useAdmin, go } from './store';
import {
    Actions,
    Badge,
    Card,
    Field,
    Header,
    Identity,
    List,
    Modal,
    Note,
    read,
    Stats,
    Tabs,
    Upload,
} from './ui';

function OrderBadge({ status }: { status: Status }) {
    return (
        <Badge
            tone={
                status === 'paid'
                    ? 'green'
                    : status === 'rejected'
                      ? 'red'
                      : status === 'refunded'
                        ? 'gray'
                        : 'amber'
            }
        >
            {orderStatus[status]}
        </Badge>
    );
}

export function Orders() {
    const { data, page, title, query } = useAdmin();
    const [tab, setTab] = useState('Semua');
    const verify = page === 'verifikasi-pembayaran',
        refund = page === 'refund';
    const rows = data.orders.filter((o) =>
        verify
            ? o.status === 'pending'
            : refund
              ? ['refund_pending', 'refunded'].includes(o.status)
              : true,
    );
    const count = (s: Status) => rows.filter((o) => o.status === s).length;
    const sum = (s: Status) =>
        money(
            rows
                .filter((o) => o.status === s)
                .reduce((n, o) => n + total(o), 0),
        );
    const tabs = refund
        ? ['Semua', 'Menunggu refund', 'Dikembalikan']
        : ['Semua', ...Object.values(orderStatus)];
    function open(order: Order) {
        go(page, { id: order.id });
    }
    if (query.has('id')) {
        const order = data.orders.find((o) => o.id === query.get('id'));
        if (!order)
            return (
                <Header
                    title="Pesanan tidak ditemukan"
                    description="Pilih pesanan dari daftar."
                    back={() => go(page)}
                />
            );
        return <OrderDetail order={order} />;
    }
    return (
        <>
            <Header
                title={title}
                description={
                    verify
                        ? 'Cocokkan bukti transfer dengan mutasi rekening sebelum memutuskan.'
                        : refund
                          ? 'Pantau pengembalian dana dan bukti transfer balik.'
                          : 'Pantau pesanan kursus dan produk digital.'
                }
            />
            <Stats
                items={
                    verify
                        ? [
                              ['Menunggu verifikasi', rows.length],
                              ['Kursus', rows.filter((o) => o.course).length],
                              [
                                  'Produk digital',
                                  rows.filter((o) => !o.course).length,
                              ],
                              ['Total tagihan', sum('pending')],
                          ]
                        : refund
                          ? [
                                ['Total refund', rows.length],
                                ['Menunggu refund', count('refund_pending')],
                                ['Dikembalikan', count('refunded')],
                                ['Dana dikembalikan', sum('refunded')],
                            ]
                          : [
                                ['Total pesanan', rows.length],
                                ['Total pendapatan', sum('paid')],
                                ['Menunggu verifikasi', count('pending')],
                                ['Total refund', count('refunded')],
                            ]
                }
            />
            <List
                rows={rows.filter(
                    (o) => tab === 'Semua' || orderStatus[o.status] === tab,
                )}
                filter={
                    verify ? (
                        <Badge tone="amber">Menunggu verifikasi</Badge>
                    ) : (
                        <Tabs items={tabs} value={tab} onChange={setTab} />
                    )
                }
                placeholder="Cari pesanan…"
                search={(o) => [o.id, o.customer, o.email, o.name].join(' ')}
                columns={[
                    {
                        label: 'Pesanan',
                        cell: (o) => (
                            <button
                                className="font-medium hover:underline"
                                onClick={() => open(o)}
                            >
                                #{o.id}
                            </button>
                        ),
                    },
                    {
                        label: 'Pemesan',
                        cell: (o) => <Identity name={o.customer} round />,
                    },
                    {
                        label: 'Item',
                        cell: (o) => (
                            <span className="text-muted-foreground">
                                {o.name}
                            </span>
                        ),
                    },
                    {
                        label: 'Jenis',
                        cell: (o) => (o.course ? 'Kursus' : 'Digital'),
                    },
                    { label: 'Tanggal', cell: (o) => dateLabel(o.time) },
                    {
                        label: 'Rekening',
                        cell: (o) =>
                            data.banks.find((b) => b.id === o.bank)?.name,
                    },
                    {
                        label: 'Status',
                        cell: (o) => <OrderBadge status={o.status} />,
                    },
                    {
                        label: 'Nominal',
                        right: true,
                        cell: (o) => (
                            <span className="font-medium">
                                {money(total(o))}
                            </span>
                        ),
                    },
                ]}
                actions={(o) => (
                    <Actions
                        name={o.id}
                        items={[
                            [
                                verify
                                    ? 'Periksa pembayaran'
                                    : refund
                                      ? 'Detail refund'
                                      : 'Detail pesanan',
                                () => open(o),
                            ],
                        ]}
                    />
                )}
            />
        </>
    );
}

function OrderDetail({ order: o }: { order: Order }) {
    const { data, save, page } = useAdmin();
    const [dialog, show] = useState<
        'proof' | 'approve' | 'reject' | 'refund' | 'receipt'
    >();
    const bank = data.banks.find((b) => b.id === o.bank)!;
    const course = data.courses.find((c) => c.id === o.item);
    const winner = o.course ? sold(data, o.item) : undefined;
    const duplicate = winner && winner.id !== o.id;
    const amount = money(total(o));
    const amountExtra = Math.max(0, o.students - o.included);
    const timeline = [
        ['Bukti pembayaran diterima', o.time],
        [
            o.status === 'rejected'
                ? 'Pembayaran ditolak'
                : o.status === 'paid'
                  ? 'Pembayaran disetujui'
                  : 'Transfer kedua dikonfirmasi',
            o.reviewed,
        ],
        ['Undangan Drive dikirim', o.invited],
        ['Dana dikembalikan', o.refund?.time],
    ];
    const back = () => go(page);
    function decide(form: FormData) {
        if (
            o.status !== 'pending' ||
            (dialog !== 'approve' && dialog !== 'reject')
        )
            return;
        const reason = read(form, 'reason');
        if (dialog === 'reject' && !reason)
            return toast.error('Masukkan alasan penolakan.');
        const status =
            dialog === 'reject'
                ? 'rejected'
                : duplicate
                  ? 'refund_pending'
                  : 'paid';
        save((d) => {
            const row = d.orders.find((r) => r.id === o.id)!;
            row.status = status;
            row.reviewed = stamp();
            row.reason = reason;
            if (status === 'paid') {
                const text = `Pembayaran ${o.id} untuk ${o.name} sebesar ${amount} disetujui.${course ? ' Kode akses: [simulasi]' : ''}`;
                notify(d, o, 'Pembayaran disetujui', text, 'Email');
                if (course) {
                    notify(d, o, 'Pembayaran disetujui', text);
                    course.sessions.forEach((s) => remind(d, o, s));
                }
            } else if (status === 'rejected') {
                notify(d, o, 'Pembayaran ditolak', reason, 'Email');
            }
        }, 'Status diperbarui · ' + orderStatus[status]);
        show(undefined);
    }
    function complete(form: FormData) {
        const reason = read(form, 'reason'),
            time = read(form, 'time'),
            file = read(form, 'filename'),
            image = read(form, 'image');
        if (
            !reason ||
            !file ||
            !image ||
            o.status !== 'refund_pending' ||
            time > stamp() ||
            time < (o.reviewed ?? o.time)
        )
            return toast.error(
                'Periksa waktu, alasan, dan bukti transfer balik.',
            );
        save((d) => {
            const row = d.orders.find((r) => r.id === o.id)!;
            row.status = 'refunded';
            row.refund = { time, reason, amount: total(o), file, image };
            notify(
                d,
                o,
                'Dana dikembalikan',
                `Pengembalian ${amount} untuk ${o.id} sudah dicatat.`,
                'Email',
            );
        }, 'Refund demo selesai');
        show(undefined);
    }
    const proof = (
        <div className="space-y-3 rounded-xl border bg-muted/30 p-5 text-sm">
            <div className="flex items-center justify-between">
                <strong>{bank.name}</strong>
                <Badge>BUKTI DEMO</Badge>
            </div>
            <Banknote className="mx-auto size-8 text-muted-foreground" />
            <p className="text-center text-xl font-semibold">{amount}</p>
            <dl className="space-y-2 border-t pt-3">
                {[
                    ['Pemesan', o.customer],
                    ['Tujuan', bank.number],
                    ['Penerima', bank.holder],
                    ['Dikirim', timeLabel(o.time)],
                ].map(([k, v]) => (
                    <div
                        className="flex flex-wrap justify-between gap-2"
                        key={k}
                    >
                        <dt className="text-muted-foreground">{k}</dt>
                        <dd>{v}</dd>
                    </div>
                ))}
            </dl>
            <p className="text-center text-xs text-muted-foreground">
                Simulasi tampilan bukti transfer
            </p>
        </div>
    );
    return (
        <>
            <Header
                title={'#' + o.id}
                description={
                    timeLabel(o.time) +
                    ' WIB · ' +
                    (o.course ? 'Paket belajar' : 'Produk digital')
                }
                back={back}
                badge={<OrderBadge status={o.status} />}
            >
                {o.status === 'pending' && (
                    <>
                        <Button
                            variant="outline"
                            onClick={() => show('reject')}
                        >
                            Tolak
                        </Button>
                        <Button onClick={() => show('approve')}>
                            {duplicate
                                ? 'Periksa transfer kedua'
                                : 'Setujui pembayaran'}
                        </Button>
                    </>
                )}
                {o.status === 'refund_pending' && (
                    <Button onClick={() => show('refund')}>
                        Selesaikan refund
                    </Button>
                )}
                {!course && o.status === 'paid' && !o.invited && (
                    <Button onClick={() => go('akses-drive', { id: o.id })}>
                        Akses Google Drive
                    </Button>
                )}
            </Header>
            {o.status === 'pending' && duplicate && (
                <p
                    role="alert"
                    className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm"
                >
                    Paket sudah lunas pada #{winner.id}. Pastikan ada dua
                    transfer berbeda. Tolak salinan bukti yang sama tanpa
                    refund.
                </p>
            )}
            <Stats
                items={[
                    ['Total pesanan', amount, Banknote, 'Transfer manual'],
                    [
                        course ? 'Peserta' : 'Jumlah',
                        course ? o.students : 1,
                        Users,
                        course ? 'Satu kelompok' : 'Produk digital',
                    ],
                    ['Pembayaran', bank.name, Landmark, bank.number],
                    [
                        'Dipesan',
                        dateLabel(o.time),
                        CalendarDays,
                        o.time.slice(11) + ' WIB',
                    ],
                ]}
            />
            <div className="grid items-start gap-6 lg:grid-cols-3">
                <div className="min-w-0 space-y-6 lg:col-span-2">
                    <Card
                        title="Rincian pesanan"
                        summary="Satu item dalam pesanan ini."
                    >
                        <div className="overflow-x-auto">
                            <table className="w-full text-left whitespace-nowrap [&_td]:py-3 [&_th]:py-2 [&_th]:font-medium">
                                <thead>
                                    <tr className="border-b">
                                        <th>Item</th>
                                        <th className="text-right">Jumlah</th>
                                        <th className="text-right">Harga</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="border-b">
                                        <td>
                                            <Identity
                                                name={o.name}
                                                image={
                                                    course?.image ??
                                                    data.products.find(
                                                        (p) => p.id === o.item,
                                                    )?.image
                                                }
                                            />
                                        </td>
                                        <td className="px-3 text-right">1</td>
                                        <td className="text-right">
                                            {money(o.price)}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div className="ml-auto max-w-xs space-y-2 tabular-nums">
                            {course && (
                                <>
                                    <p className="flex justify-between">
                                        Termasuk {o.included} peserta
                                        <span>{money(o.price)}</span>
                                    </p>
                                    <p className="flex justify-between">
                                        {amountExtra} tambahan ×{' '}
                                        {money(o.extra)}
                                        <span>
                                            {money(amountExtra * o.extra)}
                                        </span>
                                    </p>
                                </>
                            )}
                            <p className="flex justify-between border-t pt-3 text-base font-semibold">
                                Total<span>{amount}</span>
                            </p>
                        </div>
                    </Card>
                    {course && (
                        <Card title="Pertemuan">
                            {course.sessions.map((s) => (
                                <div
                                    key={s.id}
                                    className="flex flex-wrap justify-between gap-2 border-t pt-3"
                                >
                                    <span>
                                        {s.title} ·{' '}
                                        {
                                            data.mentors.find(
                                                (m) => m.id === s.mentor,
                                            )?.name
                                        }
                                    </span>
                                    <span className="text-muted-foreground">
                                        {slot(s)} WIB
                                    </span>
                                </div>
                            ))}
                        </Card>
                    )}
                    <Card title="Bukti transfer">
                        {proof}
                        <Button variant="outline" onClick={() => show('proof')}>
                            <ZoomIn />
                            Perbesar bukti
                        </Button>
                    </Card>
                    {o.refund && (
                        <Card title="Bukti refund">
                            <p>
                                {o.refund.reason} · {money(o.refund.amount)}
                            </p>
                            <p>{timeLabel(o.refund.time)} WIB</p>
                            <p className="break-all">{o.refund.file}</p>
                            {o.refund.image ? (
                                <button onClick={() => show('receipt')}>
                                    <img
                                        src={o.refund.image}
                                        className="max-h-52 rounded-lg"
                                        alt="Perbesar bukti refund"
                                    />
                                </button>
                            ) : (
                                <p className="text-muted-foreground">
                                    Pratinjau hanya tersedia selama halaman
                                    belum dimuat ulang.
                                </p>
                            )}
                        </Card>
                    )}
                </div>
                <aside className="min-w-0 space-y-6">
                    <Card title="Pemesan">
                        <Identity name={o.customer} round />
                        <p className="break-all">{o.email}</p>
                        {o.phone && <p>{o.phone}</p>}
                    </Card>
                    <Card title="Rekening tujuan">
                        <Identity name={bank.name} sub={bank.number} />
                        <p>{bank.holder}</p>
                    </Card>
                    <Card title="Pembayaran">
                        <OrderBadge status={o.status} />
                        <p>Transfer manual · {amount}</p>
                        {o.reason && <p className="break-words">{o.reason}</p>}
                    </Card>
                    <Card title="Riwayat pesanan">
                        <ol className="ml-2 space-y-6 border-l pl-5">
                            {timeline.map(
                                ([text, time]) =>
                                    time && (
                                        <li key={text} className="relative">
                                            <Check className="absolute top-0 -left-[31px] size-5 rounded-full bg-emerald-500 p-1 text-white" />
                                            <p className="font-medium">
                                                {text}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {timeLabel(time)} WIB
                                            </p>
                                        </li>
                                    ),
                            )}
                        </ol>
                    </Card>
                </aside>
            </div>
            {(dialog === 'proof' || dialog === 'receipt') && (
                <Modal
                    title={
                        dialog === 'proof' ? 'Bukti transfer' : 'Bukti refund'
                    }
                    description={'#' + o.id}
                    close={() => show(undefined)}
                >
                    {dialog === 'proof' ? (
                        <div className="text-lg [&_dl]:text-base [&_p:first-of-type]:text-3xl">
                            {proof}
                        </div>
                    ) : (
                        <img
                            alt="Bukti refund"
                            src={o.refund?.image}
                            className="w-full"
                        />
                    )}
                </Modal>
            )}
            {(dialog === 'approve' || dialog === 'reject') && (
                <Modal
                    title={
                        dialog === 'reject'
                            ? 'Tolak pembayaran'
                            : duplicate
                              ? 'Konfirmasi transfer kedua'
                              : 'Setujui pembayaran'
                    }
                    description={o.id + ' · ' + amount + ' · ' + bank.name}
                    close={() => show(undefined)}
                    submit={decide}
                    label={
                        dialog === 'reject'
                            ? 'Tolak pembayaran'
                            : duplicate
                              ? 'Masukkan ke refund'
                              : 'Setujui'
                    }
                >
                    {dialog === 'reject' ? (
                        <Note label="Alasan penolakan" name="reason" />
                    ) : (
                        <label className="flex items-start gap-2 text-sm">
                            <input className="mt-1" required type="checkbox" />
                            {duplicate
                                ? 'Mutasi menunjukkan transfer berbeda dari pembayaran pertama.'
                                : 'Nominal dan rekening sesuai mutasi pembayaran.'}
                        </label>
                    )}
                </Modal>
            )}
            {dialog === 'refund' && (
                <Modal
                    title="Selesaikan refund"
                    description="Simulasi pencatatan pengembalian dana penuh."
                    submit={complete}
                    close={() => show(undefined)}
                    label="Catat refund"
                >
                    <Field label="Nominal (Rp)" readOnly value={total(o)} />
                    <Field
                        type="datetime-local"
                        name="time"
                        label="Waktu transfer balik (WIB)"
                        defaultValue={stamp()}
                        min={o.reviewed ?? o.time}
                        max={stamp()}
                    />
                    <Note
                        name="reason"
                        label="Alasan refund"
                        value="Paket sudah terjual"
                    />
                    <Upload label="Bukti transfer balik" required />
                </Modal>
            )}
        </>
    );
}
