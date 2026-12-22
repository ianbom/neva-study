import {
    BookOpen,
    UserRound,
    Landmark,
    CheckCircle2,
    CircleOff,
    Layers,
    Plus,
    Pencil,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { Subject, Mentor, Bank } from './data';
import { useAdmin } from './store';
import {
    Active,
    Badge,
    Field,
    Filter,
    Header,
    Identity,
    List,
    Modal,
    Note,
    read,
    Stats,
    Upload,
} from './ui';

type Row = Subject | Mentor | Bank;
export function Master() {
    const { data, save, page, title } = useAdmin();
    const subject = page === 'mata-pelajaran',
        mentor = page === 'mentor';
    const name = mentor ? 'Mentor' : subject ? 'Mata Pelajaran' : 'Rekening';
    const rows: Row[] = subject
        ? data.subjects
        : mentor
          ? data.mentors
          : data.banks;
    const [editing, edit] = useState<Row | 'new' | null>(null);
    const [filter, setFilter] = useState('');
    const [confirm, setConfirm] = useState(false);
    const current = editing === 'new' ? null : editing;
    const fixed =
        current &&
        'number' in current &&
        data.orders.some((o) => o.bank === current.id);
    const active = rows.filter((r) => r.active).length;
    const close = () => {
        edit(null);
        setConfirm(false);
    };
    const packages = (id: string) =>
        data.courses.filter((c) => c.subject === id).length;
    const sessions = (id: string) =>
        data.courses.flatMap((c) => c.sessions).filter((s) => s.mentor === id)
            .length;
    const usage = (id: string) =>
        data.orders.filter((o) => o.bank === id).length;
    function submit(form: FormData) {
        const base = {
            id:
                current?.id ??
                (subject ? 'MP-' : mentor ? 'M-' : 'RK-') + (rows.length + 101),
            name: read(form, 'name'),
            active: form.has('active'),
            image: read(form, 'image') || undefined,
        };
        if (
            subject &&
            data.subjects.some(
                (s) =>
                    s.id !== base.id &&
                    s.name.toLowerCase() === base.name.toLowerCase(),
            )
        )
            return toast.error('Nama mata pelajaran sudah digunakan.');
        const email = read(form, 'email').toLowerCase();
        if (
            mentor &&
            data.mentors.some((m) => m.id !== base.id && m.email === email)
        )
            return toast.error('Email sudah digunakan.');
        if (mentor && form.get('password') !== form.get('confirm'))
            return toast.error('Konfirmasi kata sandi tidak sesuai.');
        const number = read(form, 'number');
        if (
            !subject &&
            !mentor &&
            data.banks.some(
                (b) =>
                    b.id !== base.id &&
                    b.number === number &&
                    b.name.toLowerCase() === base.name.toLowerCase(),
            )
        )
            return toast.error('Rekening sudah terdaftar.');
        if (current && base.active !== current.active && !confirm) {
            setConfirm(true);
            return;
        }
        save((d) => {
            function upsert<T extends Row>(list: T[], entry: T) {
                const index = list.findIndex((r) => r.id === entry.id);
                if (index < 0) list.unshift(entry);
                else list[index] = entry;
            }
            if (subject)
                upsert(d.subjects, {
                    ...base,
                    description: read(form, 'description'),
                });
            else if (mentor)
                upsert(d.mentors, {
                    ...base,
                    email,
                    phone: read(form, 'phone'),
                });
            else
                upsert(d.banks, {
                    ...base,
                    number,
                    holder: read(form, 'holder'),
                });
        }, name + ' disimpan');
        close();
    }
    return (
        <>
            <Header
                title={title}
                description={
                    subject
                        ? 'Kelola mata pelajaran untuk kursus dan produk digital.'
                        : mentor
                          ? 'Kelola profil dan penugasan mentor.'
                          : 'Kelola rekening tujuan transfer pembayaran.'
                }
            >
                <Button onClick={() => edit('new')}>
                    <Plus />
                    Tambah {name}
                </Button>
            </Header>
            <Stats
                items={[
                    [
                        title,
                        rows.length,
                        subject ? BookOpen : mentor ? UserRound : Landmark,
                    ],
                    ['Aktif', active, CheckCircle2],
                    ['Nonaktif', rows.length - active, CircleOff],
                    [
                        subject
                            ? 'Paket belajar'
                            : mentor
                              ? 'Jumlah sesi'
                              : 'Transaksi',
                        subject
                            ? data.courses.length
                            : mentor
                              ? data.courses.flatMap((c) => c.sessions).length
                              : data.orders.length,
                        Layers,
                    ],
                ]}
            />
            <List
                style="master"
                count={title.toLowerCase()}
                rows={rows.filter(
                    (r) => !filter || r.active === (filter === 'Aktif'),
                )}
                search={(r) =>
                    [
                        r.name,
                        r.id,
                        'email' in r
                            ? r.email + ' ' + r.phone
                            : 'number' in r
                              ? r.number + ' ' + r.holder
                              : r.description,
                    ].join(' ')
                }
                placeholder={'Cari ' + name.toLowerCase() + '…'}
                filter={
                    <Filter
                        value={filter}
                        label="Semua status"
                        items={['Aktif', 'Nonaktif']}
                        onChange={setFilter}
                    />
                }
                columns={[
                    {
                        label: subject
                            ? 'Mata pelajaran'
                            : mentor
                              ? 'Nama mentor'
                              : 'Bank',
                        cell: (r) => (
                            <Identity
                                name={r.name}
                                image={r.image}
                                round={mentor}
                            />
                        ),
                    },
                    {
                        label: subject
                            ? 'Jumlah paket'
                            : mentor
                              ? 'Email'
                              : 'Nomor rekening',
                        cell: (r) =>
                            'email' in r
                                ? r.email
                                : 'number' in r
                                  ? r.number
                                  : packages(r.id),
                    },
                    {
                        label: subject
                            ? 'Produk digital'
                            : mentor
                              ? 'WhatsApp'
                              : 'Pemilik rekening',
                        cell: (r) =>
                            'phone' in r
                                ? r.phone
                                : 'holder' in r
                                  ? r.holder
                                  : data.products.filter(
                                        (p) => p.subject === r.id,
                                    ).length,
                    },
                    ...(!subject
                        ? [
                              {
                                  label: mentor ? 'Jumlah sesi' : 'Transaksi',
                                  cell: (r: Row) =>
                                      mentor ? sessions(r.id) : usage(r.id),
                              },
                          ]
                        : []),
                    {
                        label: 'Status',
                        cell: (r) => (
                            <Badge tone={r.active ? 'green' : 'gray'}>
                                {r.active ? 'Aktif' : 'Nonaktif'}
                            </Badge>
                        ),
                    },
                ]}
                actions={(r) => (
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 gap-1 text-xs"
                        onClick={() => edit(r)}
                    >
                        <Pencil />
                        Edit
                    </Button>
                )}
            />
            {editing && (
                <Modal
                    title={(current ? 'Edit ' : 'Tambah ') + name}
                    description={
                        fixed
                            ? 'Rekening sudah digunakan. Hanya status yang bisa diubah.'
                            : mentor
                              ? 'Simulasi akun mentor. Gunakan data contoh. Kata sandi tidak disimpan.'
                              : 'Lengkapi informasi ' + name.toLowerCase() + '.'
                    }
                    close={close}
                    submit={submit}
                    label={confirm ? 'Konfirmasi perubahan' : 'Simpan'}
                >
                    <Field
                        label={
                            subject
                                ? 'Nama mata pelajaran'
                                : mentor
                                  ? 'Nama lengkap'
                                  : 'Nama bank'
                        }
                        name="name"
                        defaultValue={current?.name}
                        readOnly={!!fixed}
                    />
                    {subject ? (
                        <Note
                            label="Deskripsi"
                            name="description"
                            optional
                            value={
                                current && 'description' in current
                                    ? current.description
                                    : ''
                            }
                        />
                    ) : mentor ? (
                        <>
                            <Field
                                label="Email"
                                name="email"
                                type="email"
                                defaultValue={
                                    current && 'email' in current
                                        ? current.email
                                        : ''
                                }
                            />
                            <Field
                                label="WhatsApp"
                                type="tel"
                                name="phone"
                                pattern="[+]?[0-9]{8,15}"
                                defaultValue={
                                    current && 'phone' in current
                                        ? current.phone
                                        : ''
                                }
                            />
                            <div className="grid gap-3 sm:grid-cols-2">
                                <Field
                                    label={
                                        current
                                            ? 'Kata sandi baru (opsional)'
                                            : 'Kata sandi'
                                    }
                                    required={!current}
                                    type="password"
                                    autoComplete="new-password"
                                    name="password"
                                />
                                <Field
                                    label="Konfirmasi kata sandi"
                                    name="confirm"
                                    type="password"
                                    required={!current}
                                    autoComplete="new-password"
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <Field
                                label="Nomor rekening"
                                inputMode="numeric"
                                name="number"
                                pattern="[0-9]+"
                                maxLength={50}
                                defaultValue={
                                    current && 'number' in current
                                        ? current.number
                                        : ''
                                }
                                readOnly={!!fixed}
                            />
                            <Field
                                label="Nama pemilik"
                                name="holder"
                                defaultValue={
                                    current && 'holder' in current
                                        ? current.holder
                                        : ''
                                }
                                readOnly={!!fixed}
                            />
                        </>
                    )}
                    {(subject || mentor) && (
                        <Upload
                            label={mentor ? 'Foto mentor' : 'Gambar'}
                            initial={current?.image}
                        />
                    )}
                    <div onChange={() => setConfirm(false)}>
                        <Active initial={current?.active} />
                    </div>
                    {confirm && (
                        <p role="alert" className="text-sm">
                            Konfirmasi untuk{' '}
                            {current?.active ? 'menonaktifkan' : 'mengaktifkan'}{' '}
                            {current?.name}.
                        </p>
                    )}
                </Modal>
            )}
        </>
    );
}
