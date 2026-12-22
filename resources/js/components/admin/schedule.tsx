import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    conflict,
    notify,
    slot,
    dateLabel,
    reschedule,
    sold,
    stamp,
    type Session,
    type Change,
} from './data';
import { SessionFields } from './catalog';
import { go, useAdmin } from './store';
import {
    Actions,
    Badge,
    Choice,
    Filter,
    Header,
    List,
    Modal,
    Note,
    read,
    Stats,
    Tabs,
} from './ui';

type Entry = {
    id: string;
    course: string;
    name: string;
    session: Session;
    mentor: string;
};
function Calendar({ rows, open }: { rows: Entry[]; open: (s: Entry) => void }) {
    const today = stamp().slice(0, 10);
    const [month, setMonth] = useState(today.slice(0, 7));
    const [selected, select] = useState('');
    const sessions = rows.filter((r) => r.session.date === selected);
    const [year, m] = month.split('-').map(Number);
    const first = new Date(year, m - 1, 1);
    const offset = (first.getDay() + 6) % 7;
    const count = offset + new Date(year, m, 0).getDate();
    function move(delta: number) {
        const date = new Date(year, m - 1 + delta, 1);
        setMonth(
            date.getFullYear() +
                '-' +
                String(date.getMonth() + 1).padStart(2, '0'),
        );
    }
    return (
        <div className="rounded-xl border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <h2 className="font-semibold">
                    {first.toLocaleDateString('id-ID', {
                        month: 'long',
                        year: 'numeric',
                    })}
                </h2>
                <div className="flex gap-1">
                    <Button
                        variant="outline"
                        size="icon"
                        aria-label="Bulan sebelumnya"
                        onClick={() => move(-1)}
                    >
                        <ChevronLeft />
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => setMonth(today.slice(0, 7))}
                    >
                        Hari ini
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        aria-label="Bulan berikutnya"
                        onClick={() => move(1)}
                    >
                        <ChevronRight />
                    </Button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <div className="grid grid-cols-7 text-xs">
                    {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(
                        (d) => (
                            <div
                                key={d}
                                className="border-t bg-muted/40 py-3 text-center font-medium"
                            >
                                {d}
                            </div>
                        ),
                    )}
                    {Array.from(
                        { length: Math.ceil(count / 7) * 7 },
                        (_, i) => {
                            const day = i - offset + 1;
                            const key =
                                month + '-' + String(day).padStart(2, '0');
                            return (
                                <div
                                    key={i}
                                    className={cn(
                                        'min-h-14 space-y-1 border-t border-r p-1 md:min-h-24 md:p-2',
                                        key === today && 'bg-primary/5',
                                    )}
                                >
                                    {day > 0 && i < count && (
                                        <>
                                            <button
                                                className="w-full rounded py-1 font-semibold hover:bg-muted md:text-left"
                                                aria-label={dateLabel(key)}
                                                onClick={() => select(key)}
                                            >
                                                {day}
                                                {rows.some(
                                                    (r) =>
                                                        r.session.date === key,
                                                ) && (
                                                    <span className="mx-auto mt-1 block size-1.5 rounded-full bg-primary md:hidden" />
                                                )}
                                            </button>
                                            {rows
                                                .filter(
                                                    (r) =>
                                                        r.session.date === key,
                                                )
                                                .map((r) => (
                                                    <button
                                                        key={r.id}
                                                        title={
                                                            r.name +
                                                            ' · ' +
                                                            r.mentor
                                                        }
                                                        className="hidden w-full truncate rounded bg-blue-500/10 p-1.5 text-left text-blue-700 hover:bg-blue-500/20 md:block dark:text-blue-300"
                                                        onClick={() => open(r)}
                                                    >
                                                        {r.session.start}{' '}
                                                        {r.name}
                                                    </button>
                                                ))}
                                        </>
                                    )}
                                </div>
                            );
                        },
                    )}
                </div>
            </div>
            {selected && (
                <Modal
                    title={dateLabel(selected)}
                    description={
                        sessions.length
                            ? sessions.length + ' sesi tatap muka'
                            : 'Tidak ada sesi untuk tanggal ini.'
                    }
                    close={() => select('')}
                >
                    {sessions.map((r) => (
                        <button
                            key={r.id}
                            className="rounded-lg border p-3 text-left text-sm hover:bg-muted"
                            onClick={() => {
                                select('');
                                open(r);
                            }}
                        >
                            {r.name} · {r.session.title}
                            <span className="block text-muted-foreground">
                                {r.session.start}–{r.session.end} WIB ·{' '}
                                {r.mentor}
                            </span>
                        </button>
                    ))}
                </Modal>
            )}
        </div>
    );
}
export function Schedule() {
    const { data, query, save } = useAdmin();
    const [view, setView] = useState('Tabel');
    const [mentor, setMentor] = useState('');
    const [course, setCourse] = useState(query.get('paket') ?? '');
    const [date, setDate] = useState('');
    const [entry, setEntry] = useState<Entry>();
    const [draft, setDraft] = useState<Session>();
    const rows = data.courses
        .flatMap((c) =>
            c.sessions.map((session) => ({
                id: session.id,
                course: c.id,
                name: c.name,
                session,
                mentor: data.mentors.find((m) => m.id === session.mentor)!.name,
            })),
        )
        .sort((a, b) =>
            (a.session.date + a.session.start).localeCompare(
                b.session.date + b.session.start,
            ),
        );
    function open(r: Entry) {
        setEntry(r);
        setDraft({ ...r.session });
    }
    function submit(form: FormData) {
        if (!entry || !draft) return;
        const reason = read(form, 'reason');
        if (!reason || draft.start >= draft.end)
            return toast.error('Periksa alasan serta waktu mulai dan selesai.');
        if (JSON.stringify(entry.session) === JSON.stringify(draft))
            return toast.error('Belum ada perubahan jadwal.');
        if (
            conflict(
                draft,
                rows.map((r) => r.session),
            )
        )
            return toast.error('Jadwal mentor bentrok dengan sesi lain.');
        save((d) => {
            const change: Change = {
                id: 'U-' + (d.changes.length + 1),
                course: entry.course,
                session: entry.id,
                old: entry.session,
                next: draft,
                reason,
                admin: true,
                status: 'approved',
                note: '',
                time: stamp(),
            };
            reschedule(d, change);
            d.changes.unshift(change);
        }, 'Jadwal diperbarui');
        setEntry(undefined);
    }
    const filtered = rows.filter(
        (r) =>
            (!mentor || r.session.mentor === mentor) &&
            (!course || r.course === course) &&
            (view === 'Kalender' || !date || r.session.date === date),
    );
    return (
        <>
            <Header
                title="Jadwal Belajar"
                description="Kelola jadwal tatap muka dan mentor dalam WIB."
            >
                <Tabs
                    value={view}
                    items={['Tabel', 'Kalender']}
                    onChange={setView}
                />
            </Header>
            <Stats
                items={[
                    ['Total sesi', rows.length],
                    [
                        'Hari ini',
                        rows.filter(
                            (r) => r.session.date === stamp().slice(0, 10),
                        ).length,
                    ],
                    ['Mentor', new Set(rows.map((r) => r.session.mentor)).size],
                    ['Paket belajar', data.courses.length],
                ]}
            />
            <div className="flex flex-wrap items-end gap-3">
                <Choice
                    label="Paket"
                    required={false}
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                >
                    <option value="">Semua paket</option>
                    {data.courses.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </Choice>
                <Choice
                    label="Mentor"
                    required={false}
                    value={mentor}
                    onChange={(e) => setMentor(e.target.value)}
                >
                    <option value="">Semua mentor</option>
                    {data.mentors.map((m) => (
                        <option key={m.id} value={m.id}>
                            {m.name}
                        </option>
                    ))}
                </Choice>
                {view === 'Tabel' && (
                    <label className="grid gap-2 text-sm font-medium">
                        Tanggal
                        <input
                            type="date"
                            value={date}
                            className="h-9 rounded-lg border bg-background px-2"
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </label>
                )}
                <Button
                    variant="ghost"
                    onClick={() => {
                        setCourse('');
                        setDate('');
                        setMentor('');
                    }}
                >
                    Reset
                </Button>
            </div>
            {view === 'Kalender' ? (
                <Calendar rows={filtered} open={open} />
            ) : (
                <List
                    style="products"
                    rows={filtered}
                    placeholder="Cari jadwal…"
                    search={(r) =>
                        [
                            r.name,
                            r.mentor,
                            r.session.title,
                            r.session.notes,
                        ].join(' ')
                    }
                    columns={[
                        {
                            label: 'Paket',
                            cell: (r) => r.name,
                            sort: (r) => r.name,
                        },
                        {
                            label: 'Pertemuan',
                            cell: (r) => r.session.title,
                            sort: (r) => r.session.title,
                        },
                        {
                            label: 'Tanggal',
                            cell: (r) => dateLabel(r.session.date),
                            sort: (r) => r.session.date,
                        },
                        {
                            label: 'Waktu',
                            cell: (r) => r.session.start + '–' + r.session.end,
                            sort: (r) => r.session.start,
                        },
                        {
                            label: 'Mentor',
                            cell: (r) => r.mentor,
                            sort: (r) => r.mentor,
                        },
                        {
                            label: 'Lokasi / catatan',
                            cell: (r) => r.session.notes || '—',
                        },
                    ]}
                    actions={(r) => (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => open(r)}
                        >
                            Detail
                        </Button>
                    )}
                />
            )}
            {entry && draft && (
                <Modal
                    title={entry.name}
                    description={
                        'Jadwal awal · ' + slot(entry.session) + ' WIB'
                    }
                    close={() => setEntry(undefined)}
                    submit={submit}
                    label="Simpan perubahan"
                >
                    <SessionFields value={draft} onChange={setDraft} />
                    <Note label="Alasan perubahan" name="reason" />
                </Modal>
            )}
        </>
    );
}
const labels = {
    pending: 'Menunggu',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    cancelled: 'Dibatalkan',
};
export function Changes() {
    const { data, save } = useAdmin();
    const [filter, setFilter] = useState('');
    const [change, show] = useState<Change>();
    const [decision, decide] = useState<'approved' | 'rejected'>('approved');
    const find = (r: Change) => sold(data, r.course);
    function review(form: FormData) {
        if (!change || change.status !== 'pending') return;
        const note = read(form, 'note');
        if (decision === 'rejected' && !note)
            return toast.error('Tuliskan alasan penolakan.');
        if (
            decision === 'approved' &&
            conflict(
                change.next,
                data.courses.flatMap((c) => c.sessions),
            )
        )
            return toast.error(
                'Jadwal mentor bentrok. Pilih waktu lain melalui Jadwal Belajar.',
            );
        save((d) => {
            const changed = d.changes.find((c) => c.id === change.id)!;
            changed.status = decision;
            changed.note = note;
            if (decision === 'approved') reschedule(d, changed);
            else {
                const order = find(change);
                if (order) notify(d, order, 'Perubahan ditolak', note);
            }
        }, 'Keputusan disimpan');
        show(undefined);
    }
    const n = (status: string) =>
        data.changes.filter((c) => c.status === status).length;
    return (
        <>
            <Header
                title="Perubahan Jadwal"
                description="Tinjau usulan pelajar dan riwayat perubahan oleh admin."
            />
            <Stats
                items={[
                    ['Total perubahan', data.changes.length],
                    ['Menunggu', n('pending')],
                    ['Disetujui', n('approved')],
                    ['Ditolak', n('rejected')],
                ]}
            />
            <List
                style="products"
                rows={data.changes.filter(
                    (c) => !filter || labels[c.status] === filter,
                )}
                filter={
                    <Filter
                        label="Semua status"
                        items={Object.values(labels)}
                        value={filter}
                        onChange={setFilter}
                    />
                }
                search={(c) =>
                    [
                        c.reason,
                        find(c)?.customer,
                        data.courses.find((p) => p.id === c.course)?.name,
                    ].join(' ')
                }
                columns={[
                    {
                        label: 'Pemesan',
                        cell: (c) => find(c)?.customer ?? '—',
                        sort: (c) => find(c)?.customer ?? '',
                    },
                    {
                        label: 'Paket',
                        cell: (c) =>
                            data.courses.find((p) => p.id === c.course)?.name,
                    },
                    {
                        label: 'Semula',
                        cell: (c) => slot(c.old),
                        sort: (c) => c.old.date,
                    },
                    {
                        label: 'Usulan',
                        cell: (c) => slot(c.next),
                        sort: (c) => c.next.date,
                    },
                    {
                        label: 'Mentor',
                        cell: (c) =>
                            data.mentors.find((m) => m.id === c.next.mentor)
                                ?.name,
                    },
                    {
                        label: 'Diajukan',
                        cell: (c) => dateLabel(c.time),
                        sort: (c) => c.time,
                    },
                    {
                        label: 'Status',
                        cell: (c) => (
                            <Badge
                                tone={
                                    c.status === 'pending'
                                        ? 'amber'
                                        : c.status === 'approved'
                                          ? 'green'
                                          : 'gray'
                                }
                            >
                                {labels[c.status]}
                            </Badge>
                        ),
                    },
                ]}
                actions={(c) => (
                    <Actions
                        name={c.id}
                        items={[
                            [
                                c.status === 'pending' ? 'Tinjau' : 'Detail',
                                () => {
                                    show(c);
                                    decide('approved');
                                },
                            ],
                            [
                                'Buka jadwal',
                                () => go('jadwal-belajar', { paket: c.course }),
                            ],
                        ]}
                    />
                )}
            />
            {change && (
                <Modal
                    title="Perubahan jadwal"
                    description={
                        (change.admin
                            ? 'Diubah admin'
                            : 'Diajukan oleh ' + find(change)?.customer) +
                        ' · ' +
                        change.old.title
                    }
                    close={() => show(undefined)}
                    submit={change.status === 'pending' ? review : undefined}
                    label={
                        decision === 'approved'
                            ? 'Setujui perubahan'
                            : 'Tolak perubahan'
                    }
                >
                    {[change.old, change.next].map((s, i) => (
                        <div
                            className="space-y-1 rounded-lg border p-3 text-sm"
                            key={i}
                        >
                            <b>{i ? 'Pengganti' : 'Semula'}</b>
                            <p>{slot(s)} WIB</p>
                            <p>
                                {
                                    data.mentors.find((m) => m.id === s.mentor)
                                        ?.name
                                }{' '}
                                · {s.notes}
                            </p>
                        </div>
                    ))}
                    <p className="text-sm">Alasan · {change.reason}</p>
                    {change.status === 'pending' ? (
                        <>
                            <Tabs
                                items={['Setujui', 'Tolak']}
                                value={
                                    decision === 'approved'
                                        ? 'Setujui'
                                        : 'Tolak'
                                }
                                onChange={(v) =>
                                    decide(
                                        v === 'Setujui'
                                            ? 'approved'
                                            : 'rejected',
                                    )
                                }
                            />
                            <Note
                                label={
                                    decision === 'rejected'
                                        ? 'Alasan penolakan'
                                        : 'Catatan admin (opsional)'
                                }
                                name="note"
                                optional={decision === 'approved'}
                            />
                        </>
                    ) : (
                        <p>
                            {labels[change.status]} {change.note}
                        </p>
                    )}
                </Modal>
            )}
        </>
    );
}
