import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Clock3, Copy } from 'lucide-react';
import { useState } from 'react';
import { instagram } from '@/components/coursiva';
import { Button } from '@/components/ui/button';
import { courses, digitalProducts } from '@/routes';
import { show as orderLookup } from '@/routes/order-lookup';

type Receipt = {
    number: string;
    name: string;
    total: number;
    demo: boolean;
    status: keyof typeof paymentStatus;
    email?: string;
    invited?: boolean;
    reason?: string | null;
};

const paymentStatus = {
    pending: [
        'Menunggu verifikasi admin',
        'Admin sedang memeriksa bukti pembayaranmu. Pantau email dan WhatsApp untuk kabar pesanan.',
    ],
    paid: ['Pembayaran disetujui', 'Periksa email untuk bukti pembayaran PDF.'],
    rejected: [
        'Pembayaran ditolak',
        'Hubungi admin dengan nomor pesanan untuk menanyakan hasil pemeriksaan.',
    ],
    refund_pending: [
        'Menunggu pengembalian dana',
        'Hubungi admin dengan nomor pesanan untuk menanyakan pengembalian dana.',
    ],
    refunded: [
        'Dana dikembalikan',
        'Periksa email untuk bukti transfer balik dan pastikan dana masuk ke rekening penerima.',
    ],
};

const digitalStatus = {
    ...paymentStatus,
    pending: [
        'Menunggu verifikasi admin',
        'Admin sedang memeriksa bukti transfer. Pantau email dan WhatsApp untuk kabar pesanan.',
    ],
    paid: [
        'Menunggu undangan Drive',
        'Periksa email untuk bukti pembayaran PDF. Admin akan mengirim undangan Google Drive ke email penerima.',
    ],
    invited: [
        'Undangan sudah dikirim',
        'Periksa kotak masuk dan folder spam untuk membuka undangan Google Drive.',
    ],
};

export default function CheckoutSuccess({ receipt }: { receipt: Receipt }) {
    const [copyStatus, setCopyStatus] = useState('');
    const digital = !!receipt.email;
    const [title, nextStep] = digital
        ? digitalStatus[
              receipt.status === 'paid' && receipt.invited
                  ? 'invited'
                  : receipt.status
          ]
        : paymentStatus[receipt.status];
    const amount = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(receipt.total);

    return (
        <section className="wrap py-10 text-base sm:py-16">
            <Head title={title} />
            <div className="mx-auto grid max-w-2xl gap-5 rounded-xl border border-(--tint) bg-white p-5 sm:p-8">
                <div className="flex size-11 items-center justify-center rounded-full bg-(--tint)">
                    <Clock3 aria-hidden />
                </div>
                <h1 className="text-4xl! leading-tight! sm:text-5xl!">
                    {title}
                </h1>
                <dl className="grid gap-3 rounded-lg bg-(--tint) p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <dt>Nomor pesanan</dt>
                        <dd className="flex flex-wrap items-center gap-2 font-semibold">
                            <span className="wrap-anywhere">
                                {receipt.number}
                            </span>
                            <Button
                                type="button"
                                variant="outline"
                                className="min-h-11 border-(--student-muted) bg-white text-(--ink) hover:bg-(--tint)"
                                onClick={async () => {
                                    try {
                                        await navigator.clipboard.writeText(
                                            receipt.number,
                                        );
                                        setCopyStatus('Nomor pesanan disalin.');
                                    } catch {
                                        setCopyStatus(
                                            'Nomor pesanan belum tersalin. Salin nomor dari ringkasan.',
                                        );
                                    }
                                }}
                            >
                                <Copy aria-hidden /> Salin
                            </Button>
                        </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-x-3">
                        <dt>{digital ? 'Produk digital' : 'Paket belajar'}</dt>
                        <dd className="font-semibold wrap-anywhere">
                            {receipt.name}
                        </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-x-3">
                        <dt>Total pembayaran</dt>
                        <dd className="font-semibold">{amount}</dd>
                    </div>
                    {digital && (
                        <div className="flex flex-wrap justify-between gap-x-3">
                            <dt>Email penerima akses</dt>
                            <dd className="font-semibold wrap-anywhere">
                                <bdi>{receipt.email}</bdi>
                            </dd>
                        </div>
                    )}
                </dl>
                {copyStatus && (
                    <p role="status" className="text-sm">
                        {copyStatus}
                    </p>
                )}
                {!digital && (
                    <p>
                        Gunakan nomor pesanan dan WhatsApp yang dipakai saat
                        memesan untuk melihat status dan jadwal.
                    </p>
                )}
                {receipt.status === 'rejected' && receipt.reason && (
                    <p className="wrap-anywhere text-red-800">
                        Alasan penolakan: {receipt.reason}
                    </p>
                )}
                <p className="text-(--student-muted)">
                    {digital && receipt.demo && 'Ini pesanan simulasi. '}
                    {nextStep}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                    {!digital && (
                        <Link
                            href={orderLookup()}
                            className="font-semibold underline"
                        >
                            Cek Pesanan
                        </Link>
                    )}
                    <Button
                        asChild
                        className="min-h-11 bg-(--ink) text-white hover:bg-(--student-muted)"
                    >
                        <Link href={digital ? digitalProducts() : courses()}>
                            <ArrowLeft aria-hidden /> Kembali ke{' '}
                            {digital ? 'produk digital' : 'paket belajar'}
                        </Link>
                    </Button>
                    <a href={instagram} className="font-semibold underline">
                        Hubungi admin
                    </a>
                </div>
            </div>
        </section>
    );
}
