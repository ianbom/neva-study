import { Head, useForm } from '@inertiajs/react';
import { CalendarDays, CheckCircle2, Clock3, CircleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { destroy, propose, store } from '@/routes/order-lookup';

type TimeRange = { start: string; end: string };
type Change = {
    id: number;
    status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    admin: boolean;
    oldStart: string;
    oldEnd: string;
    newStart: string;
    newEnd: string;
    reason: string | null;
};
type Session = TimeRange & {
    id: number;
    number: number;
    title: string | null;
    tutor: string | null;
    notes: string | null;
    original: string;
    canPropose: boolean;
    changes: Change[];
};
type Order = {
    name: string;
    status: keyof typeof statuses;
    reason: string | null;
    participants: number | null;
    expiresIn: number;
    sessions: Session[];
};

const statuses = {
    pending: 'Menunggu verifikasi pembayaran',
    paid: 'Pembayaran disetujui',
    rejected: 'Pembayaran ditolak',
    refund_pending: 'Menunggu pengembalian dana',
    refunded: 'Dana dikembalikan',
};
const changes = {
    pending: 'Menunggu Persetujuan',
    approved: 'Pengajuan disetujui',
    rejected: 'Pengajuan ditolak',
    cancelled: 'Pengajuan dibatalkan',
};
const date = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'full',
    timeZone: 'Asia/Jakarta',
});
const time = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
});
const primary =
    'min-h-11 bg-[#4b146c] text-white hover:bg-[#e5b135] hover:text-[#4b146c]';
const control = 'min-h-11 border-[#897590] bg-white text-[#281b30]';

function schedule(start: string, end: string) {
    const first = new Date(start);
    const last = new Date(end);
    const day = date.format(first);
    const lastDay = date.format(last);

    return `${day}, ${time.format(first)}–${lastDay === day ? '' : `${lastDay}, `}${time.format(last)} WIB`;
}

function ProposalDialog({
    session,
    focusStatus,
}: {
    session: Session;
    focusStatus: () => void;
}) {
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const form = useForm({
        original: session.original,
        date: '',
        start: '',
        reason: '',
    });
    const proposed = Date.parse(
        `${form.data.date}T${form.data.start}:00+07:00`,
    );
    const duration = Date.parse(session.end) - Date.parse(session.start);
    const end = Number.isFinite(proposed)
        ? new Date(proposed + duration)
        : null;
    const today = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Jakarta',
    }).format();

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (form.processing) return;
                setOpen(next);
                if (next) {
                    form.resetAndClearErrors();
                    form.setData('original', session.original);
                }
            }}
        >
            <DialogTrigger asChild>
                <Button ref={trigger} type="button" className={primary}>
                    Ajukan Perubahan Jadwal
                </Button>
            </DialogTrigger>
            <DialogContent
                lang="id"
                className="max-h-[calc(100dvh-2rem)] overflow-y-auto border-[#e6d4ef] bg-white text-[#281b30] normal-case"
                onCloseAutoFocus={(event) => {
                    if (!trigger.current) {
                        event.preventDefault();
                        focusStatus();
                    }
                }}
            >
                <DialogTitle className="pr-5 text-[#4b146c]">
                    Ajukan Perubahan Jadwal
                </DialogTitle>
                <DialogDescription className="text-[#62566b]">
                    Sesi {session.number} ·{' '}
                    {schedule(session.start, session.end)}. Jadwal ini tetap
                    berlaku selama pengajuan ditinjau.
                </DialogDescription>
                <form
                    className="grid gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.submit(propose(session.id), {
                            preserveScroll: true,
                            onSuccess: () => setOpen(false),
                        });
                    }}
                >
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="proposal-date">Tanggal baru</Label>
                            <Input
                                id="proposal-date"
                                type="date"
                                min={today}
                                required
                                className={control}
                                value={form.data.date}
                                onChange={(e) =>
                                    form.setData('date', e.target.value)
                                }
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="proposal-start">
                                Jam mulai WIB
                            </Label>
                            <Input
                                id="proposal-start"
                                type="time"
                                required
                                className={control}
                                value={form.data.start}
                                onChange={(e) =>
                                    form.setData('start', e.target.value)
                                }
                            />
                        </div>
                    </div>
                    <p className="text-sm text-[#62566b]" aria-live="polite">
                        Jam selesai otomatis{' '}
                        {end
                            ? `${date.format(end)}, ${time.format(end)} WIB`
                            : 'mengikuti durasi sesi.'}
                    </p>
                    <div className="grid gap-2">
                        <Label htmlFor="proposal-reason">
                            Alasan perubahan
                        </Label>
                        <textarea
                            id="proposal-reason"
                            className={`rounded-md border p-3 ${control}`}
                            rows={3}
                            required
                            maxLength={2000}
                            value={form.data.reason}
                            onChange={(e) =>
                                form.setData('reason', e.target.value)
                            }
                        />
                    </div>
                    {form.hasErrors && (
                        <ul
                            role="alert"
                            className="list-inside list-disc text-sm text-[#a51d39]"
                        >
                            {Object.entries(form.errors).map(
                                ([key, message]) => (
                                    <li key={key}>{message}</li>
                                ),
                            )}
                        </ul>
                    )}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            className={control}
                            disabled={form.processing}
                            onClick={() => setOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            className={primary}
                            disabled={form.processing}
                        >
                            {form.processing ? 'Mengirim…' : 'Kirim Pengajuan'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function SessionCard({ session }: { session: Session }) {
    const status = useRef<HTMLParagraphElement>(null);
    const pending = session.changes.some(
        (change) => change.status === 'pending',
    );

    return (
        <article className="grid gap-4 border border-[#e6d4ef] bg-white p-5 sm:p-6">
            <div>
                <p className="text-sm font-semibold text-[#62566b]">
                    Sesi {session.number}
                </p>
                {session.title && (
                    <h3 className="mt-1 text-xl font-bold">{session.title}</h3>
                )}
            </div>
            <div className="grid gap-2 text-[#281b30]">
                <p className="flex items-start gap-2 font-semibold">
                    <CalendarDays
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden
                    />
                    {schedule(session.start, session.end)}
                </p>
                {session.tutor && <p>Tutor {session.tutor}</p>}
                {session.notes && (
                    <p className="wrap-anywhere whitespace-pre-line text-[#62566b]">
                        {session.notes}
                    </p>
                )}
            </div>
            <p
                ref={status}
                role="status"
                tabIndex={-1}
                className={pending ? 'font-semibold text-[#774600]' : 'sr-only'}
            >
                {pending && `Sesi ${session.number} · ${changes.pending}`}
            </p>
            {session.changes.map((change) => (
                <div
                    key={change.id}
                    className="grid gap-2 border-l-4 border-[#e5b135] bg-[#f4e8fc] p-3 text-sm"
                >
                    {change.status !== 'pending' && (
                        <p className="font-semibold">
                            {change.admin
                                ? 'Diubah oleh admin'
                                : changes[change.status]}
                        </p>
                    )}
                    <div className="grid gap-2 lg:grid-cols-2">
                        <p>
                            Jadwal semula ·{' '}
                            {schedule(change.oldStart, change.oldEnd)}
                        </p>
                        <p>
                            {change.status === 'approved'
                                ? 'Jadwal baru'
                                : 'Usulan'}{' '}
                            · {schedule(change.newStart, change.newEnd)}
                        </p>
                    </div>
                    {change.reason && (
                        <p className="wrap-anywhere text-[#a51d39]">
                            Alasan penolakan · {change.reason}
                        </p>
                    )}
                </div>
            ))}
            {session.canPropose && (
                <div>
                    <ProposalDialog
                        session={session}
                        focusStatus={() => status.current?.focus()}
                    />
                </div>
            )}
        </article>
    );
}

export default function OrderLookup({
    order,
    errors,
}: {
    order: Order | null;
    errors: { lookup?: string };
}) {
    const lookup = useForm({ order_number: '', whatsapp: '' });
    const exit = useForm({});
    const [expiredOrder, setExpiredOrder] = useState<Order | null>(null);

    useEffect(() => {
        if (!order) return;

        const deadline =
            performance.now() + Math.max(0, order.expiresIn * 1000);
        const expire = () => {
            if (performance.now() >= deadline) setExpiredOrder(order);
        };
        const restore = (event: PageTransitionEvent) => {
            if (event.persisted) window.location.reload();
        };
        const timer = window.setTimeout(
            () => setExpiredOrder(order),
            Math.max(0, order.expiresIn * 1000),
        );
        window.addEventListener('pageshow', restore);
        document.addEventListener('visibilitychange', expire);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('pageshow', restore);
            document.removeEventListener('visibilitychange', expire);
        };
    }, [order]);

    const expired = !!order && expiredOrder === order;
    const failed = order?.status === 'rejected';
    const settled = order?.status === 'paid' || order?.status === 'refunded';
    const StatusIcon = failed ? CircleAlert : settled ? CheckCircle2 : Clock3;

    return (
        <section className="bg-linear-to-b from-[#f4e8fc] to-white normal-case">
            <Head title="Cek Pesanan" />
            <div className="wrap space-y-8 py-10 sm:py-16">
                <header className="mx-auto w-full max-w-4xl">
                    <h1 className="text-5xl! leading-tight! sm:text-6xl!">
                        Cek Pesanan
                    </h1>
                    {(!order || expired) && (
                        <p className="mt-3 max-w-xl text-[#62566b]">
                            Periksa status pembayaran dan jadwal kelas dengan
                            nomor pesanan serta WhatsApp yang kamu gunakan saat
                            memesan.
                        </p>
                    )}
                </header>
                {order && !expired ? (
                    <div className="mx-auto grid max-w-4xl gap-6">
                        <div className="grid gap-5 border-t-4 border-[#e5b135] bg-white p-5 shadow-sm sm:grid-cols-[1fr_auto] sm:p-7">
                            <div className="grid gap-2">
                                <h2 className="text-3xl! leading-tight!">
                                    {order.name}
                                </h2>
                                <p
                                    role="status"
                                    className={`flex items-center gap-2 font-semibold ${failed ? 'text-[#a51d39]' : settled ? 'text-[#176341]' : 'text-[#774600]'}`}
                                >
                                    <StatusIcon
                                        aria-hidden
                                        className="size-5 shrink-0"
                                    />
                                    {statuses[order.status]}
                                </p>
                                {order.reason && (
                                    <p className="wrap-anywhere text-[#a51d39]">
                                        Alasan penolakan · {order.reason}
                                    </p>
                                )}
                                {order.participants !== null && (
                                    <p>{order.participants} peserta</p>
                                )}
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                className={`${control} self-start`}
                                disabled={exit.processing}
                                onClick={() => exit.submit(destroy())}
                            >
                                {exit.processing
                                    ? 'Mengakhiri akses…'
                                    : 'Cek Pesanan Lain'}
                            </Button>
                        </div>
                        {order.status === 'paid' && (
                            <section
                                className="grid gap-4"
                                aria-label="Jadwal belajar"
                            >
                                <h2 className="text-3xl! leading-tight!">
                                    Jadwal Belajar
                                </h2>
                                {order.sessions.length === 0 && (
                                    <p>Jadwal belum tersedia.</p>
                                )}
                                {order.sessions.map((session) => (
                                    <SessionCard
                                        key={session.id}
                                        session={session}
                                    />
                                ))}
                            </section>
                        )}
                    </div>
                ) : (
                    <form
                        autoComplete="off"
                        className="mx-auto grid max-w-4xl gap-5 border-t-4 border-[#e5b135] bg-white p-5 shadow-sm sm:p-7"
                        onSubmit={(event) => {
                            event.preventDefault();
                            lookup.submit(store(), {
                                onSuccess: () => lookup.reset(),
                            });
                        }}
                    >
                        {(errors.lookup || expired) && (
                            <p role="alert" className="text-[#a51d39]">
                                {errors.lookup ??
                                    'Akses berakhir. Cek pesanan kembali.'}
                            </p>
                        )}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="lookup-number">
                                    Kode Order (nomor pesanan ORD-…)
                                </Label>
                                <Input
                                    id="lookup-number"
                                    autoCapitalize="characters"
                                    spellCheck={false}
                                    required
                                    maxLength={64}
                                    className={control}
                                    value={lookup.data.order_number}
                                    onChange={(e) =>
                                        lookup.setData(
                                            'order_number',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="lookup-whatsapp">
                                    Nomor WhatsApp
                                </Label>
                                <Input
                                    id="lookup-whatsapp"
                                    type="tel"
                                    required
                                    maxLength={64}
                                    className={control}
                                    value={lookup.data.whatsapp}
                                    onChange={(e) =>
                                        lookup.setData(
                                            'whatsapp',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>
                        <Button
                            type="submit"
                            className={`justify-self-start ${primary}`}
                            disabled={lookup.processing}
                        >
                            {lookup.processing ? 'Memeriksa…' : 'Cek Pesanan'}
                        </Button>
                    </form>
                )}
            </div>
        </section>
    );
}
