import { SelectItem } from '@/components/ui/select';
import {
    session as updateSession,
    change as reviewChange,
} from '@/routes/admin';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { slot, dateLabel, stamp, type Session, type Change } from './data';
import { SessionFields } from './catalog';
import { go, useAdmin, useParam } from './store';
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
    const [month, setMonth] = useParam('month', today.slice(0, 7));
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
    const { data, save, update } = useAdmin();
    const [view, setView] = useParam('view', 'Tabel');
    const [mentor, setMentor] = useParam('mentor');
    const [course, setCourse] = useParam('paket');
    const [date, setDate] = useParam('date');
    const [entry, setEntry] = useState<Entry>();
    const [draft, setDraft] = useState<Session>();
    const rows = data.agenda;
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
        save(
            updateSession(Number(entry.id)),
            { ...draft, reason },
            'Jadwal diperbarui',
            () => setEntry(undefined),
        );
    }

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
                    ['Total sesi', data.stats.all],
                    ['Hari ini', data.stats.today],
                    ['Mentor', data.stats.mentors],
                    ['Paket belajar', data.courses.length],
                ]}
            />
            <div className="flex flex-wrap items-end gap-3">
                <Choice
                    label="Paket"
                    empty="Semua paket"
                    value={course}
                    onValueChange={setCourse}
                >
                    {data.courses.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                            {c.name}
                        </SelectItem>
                    ))}
                </Choice>
                <Choice
                    label="Mentor"
                    empty="Semua mentor"
                    value={mentor}
                    onValueChange={setMentor}
                >
                    {data.mentors.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                            {m.name}
                        </SelectItem>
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
                        update({ paket: '', date: '', mentor: '' });
                    }}
                >
                    Reset
                </Button>
            </div>
            {view === 'Kalender' ? (
                <Calendar rows={rows} open={open} />
            ) : (
                <List
                    style="products"
                    rows={rows}
                    placeholder="Cari jadwal…"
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
    const [filter, setFilter] = useParam('filter');
    const [change, show] = useState<Change>();
    const [decision, decide] = useState<'approved' | 'rejected'>('approved');
    function review(form: FormData) {
        if (!change || change.status !== 'pending') return;
        const note = read(form, 'note');
        if (decision === 'rejected' && !note)
            return toast.error('Tuliskan alasan penolakan.');
        save(
            reviewChange(Number(change.id)),
            { decision, note },
            'Keputusan disimpan',
            () => show(undefined),
        );
    }
    const n = (status: string) => data.stats[status] ?? 0;
    return (
        <>
            <Header
                title="Perubahan Jadwal"
                description="Tinjau usulan pelajar dan riwayat perubahan oleh admin."
            />
            <Stats
                items={[
                    [
                        'Total perubahan',
                        Object.values(data.stats).reduce((a, b) => a + b, 0),
                    ],
                    ['Menunggu', n('pending')],
                    ['Disetujui', n('approved')],
                    ['Ditolak', n('rejected')],
                ]}
            />
            <List
                style="products"
                rows={data.changes}
                filter={
                    <Filter
                        label="Semua status"
                        items={Object.values(labels)}
                        value={filter}
                        onChange={setFilter}
                    />
                }
                columns={[
                    {
                        label: 'Pemesan',
                        cell: (c) => c.customer ?? '—',
                        sort: (c) => c.customer ?? '',
                    },
                    {
                        label: 'Paket',
                        cell: (c) => c.name,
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
                            : 'Diajukan oleh ' + change.customer) +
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
