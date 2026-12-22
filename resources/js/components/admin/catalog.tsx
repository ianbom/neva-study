import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    conflict,
    money,
    sold,
    total,
    type Course,
    type Product,
    type Session,
} from './data';
import { go, useAdmin } from './store';
import {
    Actions,
    Active,
    Badge,
    Card,
    Choice,
    Field,
    Header,
    Identity,
    List,
    Note,
    read,
    Stats,
    Upload,
} from './ui';

export function Catalog() {
    const { page, title, query, data } = useAdmin();
    const digital = page === 'produk-digital';
    const rows: (Course | Product)[] = digital ? data.products : data.courses;
    const action = query.get('action');
    const label = digital ? 'Produk' : 'Paket';
    const active = rows.filter((r) => r.active).length;
    const bought = (id: string) =>
        data.orders.filter((o) => o.item === id && o.status === 'paid').length;
    const subject = (id: string) =>
        data.subjects.find((s) => s.id === id)?.name ?? '—';
    const status = (r: Course | Product) =>
        !digital && bought(r.id) ? 'Terjual' : r.active ? 'Aktif' : 'Nonaktif';
    if (action === 'create' || action === 'edit') {
        const current = rows.find((r) => r.id === query.get('id'));
        if (action === 'edit' && !current)
            return (
                <Header
                    title="Data tidak ditemukan"
                    description="Kembali ke daftar untuk memilih data."
                    back={() => go(page)}
                />
            );
        return (
            <CatalogForm current={action === 'edit' ? current : undefined} />
        );
    }
    return (
        <>
            <Header
                title={title}
                description={
                    digital
                        ? 'Kelola video pembelajaran dan modul PDF.'
                        : 'Kelola harga dan pertemuan kursus privat.'
                }
            >
                <Button onClick={() => go(page, { action: 'create' })}>
                    <Plus />
                    Tambah {label}
                </Button>
            </Header>
            <Stats
                items={[
                    [digital ? 'Total produk' : 'Total paket', rows.length],
                    ['Aktif', active],
                    [
                        digital ? 'Video' : 'Terjual',
                        digital
                            ? data.products.filter((p) => p.format === 'Video')
                                  .length
                            : rows.filter((r) => bought(r.id)).length,
                    ],
                    [
                        digital ? 'Total penjualan' : 'Jumlah sesi',
                        digital
                            ? data.orders.filter(
                                  (o) => !o.course && o.status === 'paid',
                              ).length
                            : data.courses.flatMap((c) => c.sessions).length,
                    ],
                ]}
            />
            <List
                style="products"
                rows={rows}
                search={(r) =>
                    [
                        r.name,
                        r.id,
                        subject(r.subject),
                        'format' in r ? r.format : '',
                    ].join(' ')
                }
                placeholder={'Cari ' + label.toLowerCase() + '…'}
                columns={[
                    {
                        label,
                        cell: (r) => (
                            <Identity
                                name={r.name}
                                sub={r.id}
                                image={r.image}
                            />
                        ),
                        sort: (r) => r.name,
                    },
                    {
                        label: 'Mata pelajaran',
                        cell: (r) => (
                            <Badge tone="blue">{subject(r.subject)}</Badge>
                        ),
                        sort: (r) => subject(r.subject),
                    },
                    {
                        label: digital ? 'Harga' : 'Harga dasar',
                        cell: (r) => money(r.price),
                        sort: (r) => r.price,
                    },
                    {
                        label: digital ? 'Jenis' : 'Peserta dasar',
                        cell: (r) => ('format' in r ? r.format : r.included),
                        sort: (r) => ('format' in r ? r.format : r.included),
                    },
                    ...(!digital
                        ? [
                              {
                                  label: 'Biaya tambahan',
                                  cell: (r: Course | Product) =>
                                      'extra' in r ? money(r.extra) : '',
                                  sort: (r: Course | Product) =>
                                      'extra' in r ? r.extra : 0,
                              },
                          ]
                        : []),
                    {
                        label: digital ? 'Penjualan' : 'Pertemuan',
                        cell: (r) =>
                            'sessions' in r ? r.sessions.length : bought(r.id),
                        sort: (r) =>
                            'sessions' in r ? r.sessions.length : bought(r.id),
                    },
                    {
                        label: 'Status',
                        cell: (r) => (
                            <Badge
                                tone={
                                    status(r) === 'Terjual'
                                        ? 'blue'
                                        : r.active
                                          ? 'green'
                                          : 'gray'
                                }
                            >
                                {status(r)}
                            </Badge>
                        ),
                        sort: status,
                    },
                ]}
                actions={(r) => (
                    <Actions
                        name={r.name}
                        items={[
                            [
                                `Edit ${label.toLowerCase()}`,
                                () => go(page, { action: 'edit', id: r.id }),
                            ],
                            ...(!digital
                                ? [
                                      [
                                          'Lihat jadwal',
                                          () =>
                                              go('jadwal-belajar', {
                                                  paket: r.id,
                                              }),
                                      ] as [string, () => void],
                                  ]
                                : []),
                        ]}
                    />
                )}
            />
        </>
    );
}

export function SessionFields({
    value,
    onChange,
}: {
    value: Session;
    onChange: (s: Session) => void;
}) {
    const { data } = useAdmin();
    function input(key: keyof Session) {
        return {
            value: value[key],
            onChange: (
                e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
            ) => onChange({ ...value, [key]: e.target.value }),
        };
    }
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama pertemuan" {...input('title')} />
            <Choice label="Mentor" {...input('mentor')}>
                <option value="">Pilih mentor</option>
                {data.mentors
                    .filter((m) => m.active || m.id === value.mentor)
                    .map((m) => (
                        <option key={m.id} value={m.id} disabled={!m.active}>
                            {m.name}
                        </option>
                    ))}
            </Choice>
            <Field label="Tanggal" type="date" {...input('date')} />
            <div className="grid grid-cols-2 gap-2">
                <Field type="time" label="Mulai" {...input('start')} />
                <Field type="time" label="Selesai" {...input('end')} />
            </div>
            <div className="sm:col-span-2">
                <Field
                    label="Catatan atau lokasi"
                    required={false}
                    {...input('notes')}
                />
            </div>
        </div>
    );
}
function emptySession(index: number): Session {
    return {
        id: 'session-' + Date.now() + '-' + index,
        title: 'Pertemuan ' + (index + 1),
        date: '',
        mentor: '',
        start: '',
        end: '',
        notes: '',
    };
}
function CatalogForm({ current }: { current?: Course | Product }) {
    const { page, data, save } = useAdmin();
    const digital = page === 'produk-digital',
        label = digital ? 'produk' : 'paket';
    const course = current && 'sessions' in current ? current : undefined;
    const product = current && 'format' in current ? current : undefined;
    const locked = !!course && !!sold(data, course.id);
    const [sessions, setSessions] = useState(
        () => course?.sessions ?? [emptySession(0)],
    );
    const [price, setPrice] = useState(current?.price ?? 0);
    const [included, setIncluded] = useState(course?.included ?? 1);
    const [extra, setExtra] = useState(course?.extra ?? 0);
    const [students, setStudents] = useState(course?.included ?? 1);
    const cancel = () => go(page);
    const buttons = (
        <>
            <Button variant="outline" type="button" onClick={cancel}>
                Batal
            </Button>
            <Button type="submit">
                <Save />
                Simpan {label}
            </Button>
        </>
    );
    function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const base = {
            id:
                current?.id ??
                (digital
                    ? 'DIG-' + (201 + data.products.length)
                    : 'PKT-' + (101 + data.courses.length)),
            name: read(form, 'name'),
            subject: read(form, 'subject'),
            description: read(form, 'description'),
            price,
            active: form.has('active'),
            image: read(form, 'image') || undefined,
        };
        const drive = read(form, 'drive');
        if (digital) {
            if (!/^https:\/\/drive\.google\.com\/.+/i.test(drive))
                return toast.error('Gunakan tautan HTTPS Google Drive.');
            const next: Product = {
                ...base,
                format: read(form, 'format') === 'PDF' ? 'PDF' : 'Video',
                drive,
            };
            save((d) => {
                if (current)
                    d.products[d.products.findIndex((p) => p.id === next.id)] =
                        next;
                else d.products.unshift(next);
            }, 'Produk disimpan');
        } else {
            const all = [
                ...data.courses
                    .filter((c) => c.id !== course?.id)
                    .flatMap((c) => c.sessions),
                ...sessions,
            ];
            if (!locked)
                for (const [index, s] of sessions.entries()) {
                    if (
                        !s.title.trim() ||
                        !s.date ||
                        !s.start ||
                        !s.mentor ||
                        s.end <= s.start
                    )
                        return toast.error(
                            'Periksa nama, mentor dan waktu pertemuan ' +
                                (index + 1),
                        );
                    if (conflict(s, all))
                        return toast.error(
                            'Jadwal mentor bentrok pada pertemuan ' +
                                (index + 1),
                        );
                }
            const next: Course = { ...base, sessions, included, extra };
            save((d) => {
                if (current)
                    d.courses[d.courses.findIndex((c) => c.id === next.id)] =
                        next;
                else d.courses.unshift(next);
            }, 'Paket disimpan');
        }
        cancel();
    }
    return (
        <form className="space-y-6" onSubmit={submit}>
            <Button
                variant="ghost"
                type="button"
                className="-ml-3 text-muted-foreground"
                onClick={cancel}
            >
                <ArrowLeft />
                Kembali ke daftar {label}
            </Button>
            <Header
                title={
                    (current ? 'Edit ' : 'Tambah ') +
                    (digital ? 'Produk Digital' : 'Paket Belajar')
                }
                description={
                    'Lengkapi informasi ' + label + ' untuk katalog Neva Study.'
                }
            >
                {buttons}
            </Header>
            <div className="grid items-start gap-6 lg:grid-cols-3">
                <div className="min-w-0 space-y-6 lg:col-span-2">
                    <Card
                        title="Informasi umum"
                        summary={'Informasi dasar ' + label + '.'}
                    >
                        <Field
                            label={'Nama ' + label}
                            name="name"
                            defaultValue={current?.name}
                        />
                        <Note
                            label="Deskripsi"
                            name="description"
                            value={current?.description}
                            optional
                        />
                        <Choice
                            label="Mata pelajaran"
                            name="subject"
                            required={!digital}
                            defaultValue={current?.subject ?? ''}
                        >
                            <option value="">
                                {digital
                                    ? 'Tanpa mata pelajaran'
                                    : 'Pilih mata pelajaran'}
                            </option>
                            {data.subjects
                                .filter(
                                    (s) =>
                                        s.active || s.id === current?.subject,
                                )
                                .map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name}
                                    </option>
                                ))}
                        </Choice>
                    </Card>
                    <Card
                        title="Harga"
                        summary="Masukkan nominal dalam rupiah."
                    >
                        <Field
                            label={
                                digital ? 'Harga jual (Rp)' : 'Harga dasar (Rp)'
                            }
                            type="number"
                            min="0"
                            max="999999999999"
                            defaultValue={current?.price}
                            placeholder="0"
                            onChange={(e) => setPrice(Number(e.target.value))}
                        />
                        {!digital && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field
                                    label="Jumlah peserta dasar"
                                    type="number"
                                    min="1"
                                    max="9999"
                                    defaultValue={included}
                                    onChange={(e) =>
                                        setIncluded(Number(e.target.value))
                                    }
                                />
                                <Field
                                    label="Tambahan per peserta (Rp)"
                                    type="number"
                                    min="0"
                                    max="99999999999"
                                    defaultValue={extra}
                                    onChange={(e) =>
                                        setExtra(Number(e.target.value))
                                    }
                                />
                            </div>
                        )}
                    </Card>
                    <Card title="Media">
                        <Upload
                            initial={current?.image}
                            label="Gambar sampul"
                        />
                    </Card>
                    {!digital && (
                        <Card
                            title="Daftar pertemuan"
                            summary={
                                locked
                                    ? 'Ubah sesi paket lunas melalui Jadwal Belajar agar riwayat tersimpan.'
                                    : 'Atur waktu dan mentor untuk tiap sesi tatap muka dalam WIB.'
                            }
                        >
                            {sessions.map((session, i) => (
                                <fieldset
                                    key={session.id}
                                    disabled={locked}
                                    className="min-w-0 space-y-3 border-t pt-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <strong>Sesi {i + 1}</strong>
                                        <Button
                                            aria-label={'Hapus sesi ' + (i + 1)}
                                            variant="ghost"
                                            size="icon"
                                            type="button"
                                            disabled={sessions.length === 1}
                                            onClick={() =>
                                                setSessions(
                                                    sessions.filter(
                                                        (s) => s !== session,
                                                    ),
                                                )
                                            }
                                        >
                                            <Trash2 />
                                        </Button>
                                    </div>
                                    <SessionFields
                                        value={session}
                                        onChange={(next) =>
                                            setSessions(
                                                sessions.map((s) =>
                                                    s === session ? next : s,
                                                ),
                                            )
                                        }
                                    />
                                </fieldset>
                            ))}
                            {locked ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        go('jadwal-belajar', {
                                            paket: course.id,
                                        })
                                    }
                                >
                                    Lihat jadwal
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        setSessions([
                                            ...sessions,
                                            emptySession(sessions.length),
                                        ])
                                    }
                                >
                                    <Plus />
                                    Tambah pertemuan
                                </Button>
                            )}
                        </Card>
                    )}
                </div>
                <aside className="min-w-0 space-y-6 lg:sticky lg:top-20">
                    <Card title="Publikasi">
                        {digital && (
                            <>
                                <Choice
                                    name="format"
                                    label="Jenis produk"
                                    defaultValue={product?.format}
                                >
                                    <option>Video</option>
                                    <option>PDF</option>
                                </Choice>
                                <Field
                                    name="drive"
                                    type="url"
                                    label="Tautan Google Drive"
                                    defaultValue={product?.drive}
                                    placeholder="https://drive.google.com/…"
                                />
                            </>
                        )}
                        <Active initial={current?.active} />
                    </Card>
                    <Card
                        title={digital ? 'Ringkasan produk' : 'Simulasi harga'}
                    >
                        {!digital && (
                            <>
                                <p>
                                    {sessions.length} pertemuan · {included}{' '}
                                    peserta dasar
                                </p>
                                <Field
                                    type="number"
                                    label="Jumlah peserta"
                                    min="1"
                                    max="9999"
                                    defaultValue={students}
                                    onChange={(e) =>
                                        setStudents(Number(e.target.value))
                                    }
                                />
                                <p className="text-muted-foreground">
                                    {Math.max(students - included, 0)} peserta
                                    tambahan × {money(extra)}
                                </p>
                            </>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                            Total{' '}
                            <output className="text-lg font-semibold">
                                {money(
                                    digital
                                        ? price
                                        : total({
                                              price,
                                              included,
                                              extra,
                                              students,
                                          }),
                                )}
                            </output>
                        </div>
                    </Card>
                </aside>
            </div>
            <div className="flex justify-end gap-2 border-t pt-4">
                {buttons}
            </div>
        </form>
    );
}
