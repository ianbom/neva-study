import { store, update } from '@/routes/admin/catalog';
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

import { Button } from '@/components/ui/button';
import type { Subject, Mentor, Bank } from './data';
import { useAdmin, useParam } from './store';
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
    const [filter, setFilter] = useParam('filter');
    const [confirm, setConfirm] = useState(false);
    const current = editing === 'new' ? null : editing;
    const fixed = current && 'number' in current && current.count > 0;
    const active = data.stats.active;
    const close = () => {
        edit(null);
        setConfirm(false);
    };
    function submit(form: FormData) {
        const active = form.has('active');
        if (current && current.active !== active && !confirm) {
            setConfirm(true);
            return;
        }
        form.set('active', active ? '1' : '0');
        save(
            current ? update({ kind: page, id: current.id }) : store(page),
            form,
            name + ' disimpan',
            close,
        );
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
                        data.stats.all,
                        subject ? BookOpen : mentor ? UserRound : Landmark,
                    ],
                    ['Aktif', active, CheckCircle2],
                    ['Nonaktif', data.stats.all - active, CircleOff],
                    [
                        subject
                            ? 'Paket belajar'
                            : mentor
                              ? 'Jumlah sesi'
                              : 'Transaksi',
                        data.stats.related,
                        Layers,
                    ],
                ]}
            />
            <List
                style="master"
                count={title.toLowerCase()}
                rows={rows}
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
                            'email' in r ? (
                                <bdi>{r.email}</bdi>
                            ) : 'number' in r ? (
                                r.number
                            ) : (
                                r.count
                            ),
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
                                  : r.productCount,
                    },
                    ...(!subject
                        ? [
                              {
                                  label: mentor ? 'Jumlah sesi' : 'Transaksi',
                                  cell: (r: Row) => r.count,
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
                              ? 'Gunakan email mentor dan kata sandi minimal 8 karakter.'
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
                                    name="password_confirmation"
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
