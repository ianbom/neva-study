import { receipt, review, refund as refundOrder } from '@/routes/admin';
import {
    Banknote,
    CalendarDays,
    Check,
    FileText,
    Landmark,
    Users,
    ZoomIn,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    money,
    slot,
    stamp,
    dateLabel,
    timeLabel,
    orderStatus,
    type Order,
    type Status,
} from './data';
import { useAdmin, useParam, go } from './store';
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

function PaymentReceiptLink({ order }: { order: Order }) {
    if (order.status !== 'paid' || !order.reviewed) return null;

    return (
        <Button asChild size="sm" variant="outline">
            <a
                href={receipt.url(order.id)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Lihat PDF bukti pembayaran ${order.id} di tab baru`}
            >
                <FileText aria-hidden="true" />
                Lihat PDF
            </a>
        </Button>
    );
}

export function Orders() {
    const { data, page, title, id } = useAdmin();
    const [tab, setTab] = useParam('filter', 'Semua');
    const verify = page.startsWith('verifikasi-');
    const refund = page.startsWith('refund-');
    const classes = page.endsWith('-kelas');
    const digital = page.endsWith('-produk-digital');
    const showEmail = digital && (verify || refund);
    const rows = data.orders;
    const count = (s: Status) => data.stats[s] ?? 0;
    const sum = (s: Status) => money(data.stats['sum_' + s] ?? 0);
    const tabs = refund
        ? ['Semua', 'Menunggu refund', 'Dikembalikan']
        : ['Semua', ...Object.values(orderStatus)];
    function open(order: Order) {
        go(page, { id: order.id });
    }
    if (id) {
        const order = data.orders.find((o) => o.id === id);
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
                          : classes
                            ? 'Pantau pembayaran dan jumlah peserta setiap kelas.'
                            : digital
                              ? 'Pantau pembayaran dan undangan Google Drive untuk pembeli.'
                              : 'Pantau pesanan kursus dan produk digital.'
                }
            />
            <Stats
                items={
                    verify
                        ? [
                              ['Menunggu verifikasi', data.stats.all],
                              ['Pemesan', data.stats.buyers],
                              ['Rekening Tujuan', data.stats.banks],
                              ['Total tagihan', sum('pending')],
                          ]
                        : refund
                          ? [
                                ['Total refund', data.stats.all],
                                ['Menunggu refund', count('refund_pending')],
                                ['Dikembalikan', count('refunded')],
                                ['Dana dikembalikan', sum('refunded')],
                            ]
                          : [
                                ['Total pesanan', data.stats.all],
                                ['Total pendapatan', sum('paid')],
                                ['Menunggu verifikasi', count('pending')],
                                ['Total refund', count('refunded')],
                            ]
                }
            />
            <List
                rows={rows}
                filter={
                    verify ? (
                        <Badge tone="amber">Menunggu verifikasi</Badge>
                    ) : (
                        <Tabs items={tabs} value={tab} onChange={setTab} />
                    )
                }
                placeholder="Cari pesanan…"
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
                        label: classes
                            ? 'Paket Kelas'
                            : digital
                              ? 'Produk Digital'
                              : 'Item',
                        cell: (o) => (
                            <span className="text-muted-foreground">
                                {o.name}
                            </span>
                        ),
                    },
                    {
                        label: classes
                            ? 'Peserta'
                            : digital
                              ? showEmail
                                  ? 'Email Penerima'
                                  : 'Akses Drive'
                              : 'Jenis',
                        cell: (o) => {
                            if (classes) return o.students;
                            if (showEmail) return <bdi>{o.email}</bdi>;
                            if (!digital)
                                return o.course ? 'Kursus' : 'Digital';
                            if (o.status !== 'paid') return '—';
                            return o.invited
                                ? 'Sudah Diundang'
                                : 'Menunggu Undangan';
                        },
                    },
                    { label: 'Tanggal', cell: (o) => dateLabel(o.time) },
                    {
                        label: 'Rekening',
                        cell: (o) =>
                            data.banks.find((b) => b.id === o.bank)?.name,
                    },
                    {
                        label: verify ? 'Status Pembayaran' : 'Status',
                        cell: (o) => <OrderBadge status={o.status} />,
                    },
                    ...(page === 'pesanan-kelas' ||
                    page === 'pesanan-produk-digital'
                        ? [
                              {
                                  label: 'Bukti Pembayaran',
                                  cell: (o: Order) =>
                                      o.status === 'paid' && o.reviewed ? (
                                          <PaymentReceiptLink order={o} />
                                      ) : (
                                          '—'
                                      ),
                              },
                          ]
                        : []),
                    {
                        label: 'Nominal',
                        right: true,
                        cell: (o) => (
                            <span className="font-medium">
                                {money(o.amount)}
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
        'proof' | 'approve' | 'reject' | 'queueRefund' | 'refund' | 'receipt'
    >();
    const bank = data.banks.find((b) => b.id === o.bank)!;
    const course = o.course
        ? data.courses.find((c) => c.id === o.item)
        : undefined;
    const duplicate = o.winner && o.winner !== o.id;
    const amount = money(o.amount);
    const amountExtra = Math.max(0, o.students - o.included);
    const timeline = [
        ['Bukti pembayaran diterima', o.time],
        [
            o.status === 'rejected'
                ? 'Pembayaran ditolak'
                : o.status === 'paid'
                  ? 'Pembayaran disetujui'
                  : o.course
                    ? 'Transfer kedua dikonfirmasi'
                    : 'Masuk antrean refund',
            o.reviewed,
        ],
        ['Undangan Drive dikirim', o.invited],
        ['Dana dikembalikan', o.refund?.time],
    ];
    const back = () => go(page);
    function decide(form: FormData) {
        form.set(
            'decision',
            dialog === 'queueRefund'
                ? 'refund'
                : dialog === 'reject'
                  ? 'reject'
                  : duplicate
                    ? 'duplicate'
                    : 'approve',
        );
        save(review(o.id), form, 'Keputusan pembayaran disimpan', () =>
            show(undefined),
        );
    }
    function complete(form: FormData) {
        save(refundOrder(o.id), form, 'Refund dicatat', () => show(undefined));
    }
    const proof = (
        <img
            className="mx-auto max-h-96 object-contain"
            src={o.proof}
            alt={'Bukti transfer ' + o.id}
        />
    );
    return (
        <>
            <Header
                title={'#' + o.id}
                description={
                    (o.demo ? 'Data contoh · ' : '') +
                    timeLabel(o.time) +
                    ' WIB · ' +
                    (o.course ? 'Paket belajar' : 'Produk digital')
                }
                back={back}
                badge={<OrderBadge status={o.status} />}
            >
                <PaymentReceiptLink order={o} />
                {o.status === 'pending' && (
                    <>
                        <Button
                            variant="outline"
                            onClick={() => show('reject')}
                        >
                            Tolak
                        </Button>
                        {!o.course && (
                            <Button
                                variant="outline"
                                onClick={() => show('queueRefund')}
                            >
                                Ajukan Refund
                            </Button>
                        )}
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
            {o.status === 'pending' && bank.active === false && (
                <p
                    role="alert"
                    className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm"
                >
                    Rekening tujuan sudah nonaktif. Periksa mutasi pada rekening
                    ini sebelum memutuskan pembayaran.
                </p>
            )}
            {o.status === 'pending' && o.priceChanged && (
                <p role="alert" className="text-sm font-medium">
                    Harga katalog telah berubah. Cocokkan mutasi dengan nominal
                    saat pemesanan.
                </p>
            )}
            {o.status === 'pending' && duplicate && (
                <p
                    role="alert"
                    className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm"
                >
                    Paket sudah lunas pada #{o.winner}. Pastikan ada dua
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
                                    Bukti refund tidak tersedia.
                                </p>
                            )}
                        </Card>
                    )}
                </div>
                <aside className="min-w-0 space-y-6">
                    <Card title="Pemesan">
                        <Identity name={o.customer} round />
                        <p className="break-all">
                            <bdi>{o.email}</bdi>
                        </p>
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
            {(dialog === 'approve' ||
                dialog === 'reject' ||
                dialog === 'queueRefund') && (
                <Modal
                    title={
                        dialog === 'queueRefund'
                            ? 'Refund Produk Digital'
                            : dialog === 'reject'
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
                            : duplicate || dialog === 'queueRefund'
                              ? 'Masukkan ke refund'
                              : 'Setujui'
                    }
                >
                    {dialog === 'reject' ? (
                        <Note label="Alasan penolakan" name="reason" />
                    ) : (
                        <label className="flex items-start gap-2 text-sm">
                            <input
                                className="mt-1"
                                required
                                name="confirmed"
                                type="checkbox"
                            />
                            {dialog === 'queueRefund'
                                ? 'Transfer sudah diterima dan harus dikembalikan penuh. Akses Drive belum diberikan.'
                                : duplicate
                                  ? 'Mutasi menunjukkan transfer berbeda dari pembayaran pertama.'
                                  : 'Nominal dan rekening sesuai mutasi pembayaran.'}
                        </label>
                    )}
                </Modal>
            )}
            {dialog === 'refund' && (
                <Modal
                    title="Selesaikan refund"
                    description="Catat pengembalian dana penuh beserta bukti transfer."
                    submit={complete}
                    close={() => show(undefined)}
                    label="Catat refund"
                >
                    <Field
                        label="Nominal (Rp)"
                        name="amount"
                        readOnly
                        value={o.amount}
                    />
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
                        value={o.course ? 'Paket sudah terjual' : ''}
                    />
                    <Upload label="Bukti transfer balik" required />
                </Modal>
            )}
        </>
    );
}
