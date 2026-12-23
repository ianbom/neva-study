import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Copy, Minus, Plus, Upload } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
    store,
    storeProduct,
} from '@/actions/App/Http/Controllers/CheckoutController';
import { instagram } from '@/components/coursiva';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { CoursePackage } from '@/lib/course-catalog';
import { courses, digitalProducts } from '@/routes';
import type { Product } from './digital-products';

type Bank = {
    id: number;
    name: string;
    holder: string;
    number: string;
    demo: boolean;
};

const money = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});
const date = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeZone: 'Asia/Jakarta',
});
const time = new Intl.DateTimeFormat('id-ID', {
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
});
const inputs = [
    {
        name: 'name',
        label: 'Nama lengkap',
        type: 'text',
        autoComplete: 'name',
        placeholder: 'Contoh: Ayu Putri',
    },
    {
        name: 'whatsapp',
        label: 'Nomor WhatsApp',
        type: 'tel',
        autoComplete: 'tel',
        placeholder: 'Contoh: 081234567890',
    },
    {
        name: 'email',
        label: 'Alamat email',
        type: 'email',
        autoComplete: 'email',
        placeholder: 'Contoh: ayu@example.com',
    },
] as const;
const maxStudents = 9999;
const notice =
    'Sudah transfer? Simpan buktinya dan hubungi admin. Jangan transfer lagi.';
const panelClass =
    'grid min-w-0 content-start gap-4 rounded-xl border border-(--tint) bg-white p-5 sm:p-6';
const headingClass = 'text-2xl! font-sans! leading-tight! font-bold!';
const buttonClass = 'min-h-11 bg-(--ink) text-white hover:bg-(--student-muted)';
const outlineClass =
    'min-h-11 border-(--student-muted) bg-white text-(--ink) hover:bg-(--tint) hover:text-(--ink)';
const inputClass = 'mt-1 h-11 border-(--student-muted) bg-white text-(--ink)';

function FieldError({ field, error }: { field: string; error?: string }) {
    if (!error) return null;
    return (
        <p className="mt-1 text-sm text-red-800" id={field + '-error'}>
            {error}
        </p>
    );
}

function CheckoutForm({
    item,
    banks,
    token,
}: {
    item: CoursePackage | Product;
    banks: Bank[];
    token: string;
}) {
    const course = 'sessions' in item ? item : null;
    const product = 'type' in item ? item : null;
    const form = useForm({
        token,
        name: '',
        whatsapp: '',
        email: '',
        students: '1',
        bank_account_id: '',
        image: null as File | null,
    });
    const { errors } = form;
    const checkoutError = usePage<{ errors: { checkout?: string } }>().props
        .errors.checkout;
    const conflict = checkoutError || errors.token;
    const [preview, setPreview] = useState('');
    const [copied, setCopied] = useState('');
    const fileInput = useRef<HTMLInputElement>(null);
    const bank = banks.find(
        (bank) => String(bank.id) === form.data.bank_account_id,
    );
    const students = Number(form.data.students);
    const validStudents =
        !course ||
        (Number.isInteger(students) &&
            students >= 1 &&
            students <= maxStudents);
    const extra =
        course && validStudents
            ? Math.max(0, students - course.includedStudents)
            : 0;
    const total =
        'price' in item
            ? item.price
            : item.basePrice + extra * item.extraStudentPrice;
    const cannotUpload = form.processing || !bank || !!conflict;
    const cannotSubmit =
        cannotUpload || !validStudents || !form.data.image || !!errors.image;

    useEffect(
        () => () => {
            if (preview) URL.revokeObjectURL(preview);
        },
        [preview],
    );

    function selectFile(file: File | null) {
        form.setData('image', file);
        form.clearErrors('image');
        setPreview('');
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            form.setError('image', 'Pilih gambar JPG, PNG, atau WebP.');
        } else if (file.size > 5 * 1024 * 1024) {
            form.setError('image', 'Ukuran gambar maksimal 5 MB.');
        } else {
            setPreview(URL.createObjectURL(file));
        }
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (cannotSubmit) return;
        if (product) {
            form.transform(
                ({ token, name, whatsapp, email, bank_account_id, image }) => ({
                    token,
                    name,
                    whatsapp,
                    email,
                    bank_account_id,
                    image,
                }),
            );
        }
        form.post(product ? storeProduct.url(item.id) : store.url(item.id), {
            forceFormData: true,
            onError: () =>
                requestAnimationFrame(() => {
                    const invalid = document.querySelector<HTMLElement>(
                        'form [aria-invalid="true"], form [role="alert"]',
                    );
                    invalid?.scrollIntoView({ block: 'center' });
                    invalid?.focus({ preventScroll: true });
                }),
        });
    }

    return (
        <form
            onSubmit={submit}
            aria-busy={form.processing}
            className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)]"
        >
            {conflict && (
                <div
                    role="alert"
                    className="grid gap-2 rounded-lg bg-red-50 p-4 text-red-900 lg:col-span-2"
                >
                    <p>{conflict}</p>
                    <p>
                        {notice}{' '}
                        <a href={instagram} className="underline">
                            Hubungi admin
                        </a>
                    </p>
                </div>
            )}
            {Object.keys(errors).length > 0 && (
                <p aria-live="polite" className="sr-only">
                    Periksa pesan kesalahan pada formulir.
                </p>
            )}
            <section aria-labelledby="contact-heading" className={panelClass}>
                <h2 id="contact-heading" className={headingClass}>
                    Data Pemesan
                </h2>
                {inputs.map(
                    ({ name, label, type, autoComplete, placeholder }) => (
                        <div key={name}>
                            <label htmlFor={name} className="font-semibold">
                                {product && name === 'email'
                                    ? 'Email penerima akses Google Drive'
                                    : label}
                            </label>
                            <Input
                                required
                                id={name}
                                name={name}
                                type={type}
                                autoComplete={autoComplete}
                                placeholder={placeholder}
                                maxLength={name === 'whatsapp' ? 20 : 255}
                                value={form.data[name]}
                                onChange={(event) =>
                                    form.setData(name, event.target.value)
                                }
                                aria-invalid={!!errors[name]}
                                aria-describedby={
                                    errors[name] ? name + '-error' : undefined
                                }
                                className={inputClass}
                            />
                            <FieldError field={name} error={errors[name]} />
                        </div>
                    ),
                )}
                {course && (
                    <div>
                        <label htmlFor="students" className="font-semibold">
                            Jumlah pelajar
                        </label>
                        <div className="mt-1 flex max-w-56 gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className={outlineClass + ' min-w-11'}
                                aria-label="Kurangi jumlah pelajar"
                                disabled={students <= 1}
                                onClick={() =>
                                    form.setData(
                                        'students',
                                        String(Math.max(1, students - 1)),
                                    )
                                }
                            >
                                <Minus aria-hidden />
                            </Button>
                            <Input
                                required
                                id="students"
                                name="students"
                                placeholder="Contoh: 3"
                                type="number"
                                inputMode="numeric"
                                min={1}
                                max={maxStudents}
                                step={1}
                                value={form.data.students}
                                onChange={(event) =>
                                    form.setData('students', event.target.value)
                                }
                                aria-invalid={
                                    !validStudents || !!errors.students
                                }
                                aria-describedby={
                                    !validStudents || errors.students
                                        ? 'students-error'
                                        : undefined
                                }
                                className={inputClass + ' mt-0 text-center'}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className={outlineClass + ' min-w-11'}
                                aria-label="Tambah jumlah pelajar"
                                disabled={students >= maxStudents}
                                onClick={() =>
                                    form.setData(
                                        'students',
                                        String(Math.max(1, students + 1)),
                                    )
                                }
                            >
                                <Plus aria-hidden />
                            </Button>
                        </div>
                        <FieldError
                            field="students"
                            error={
                                !validStudents
                                    ? 'Masukkan 1 sampai 9.999 pelajar dalam bilangan bulat.'
                                    : errors.students
                            }
                        />
                    </div>
                )}
            </section>
            <aside
                aria-labelledby="summary-heading"
                className={panelClass + ' lg:col-start-2 lg:row-span-2'}
            >
                <h2 id="summary-heading" className={headingClass}>
                    Ringkasan Pesanan
                </h2>
                <div className="flex items-center gap-4">
                    <img
                        src={
                            (course
                                ? course.subject.imageUrl
                                : product?.imageUrl) ||
                            '/logo/monogram-berwarna.webp'
                        }
                        alt=""
                        className="size-16 shrink-0 rounded-lg border border-(--tint) object-cover"
                    />
                    <div className="min-w-0 wrap-anywhere">
                        <p className="text-sm text-(--student-muted)">
                            {course
                                ? course.subject.name
                                : (product?.subject ?? 'Umum')}
                        </p>
                        <h3 className="font-sans! text-lg! leading-snug! font-bold!">
                            {item.name}
                        </h3>
                    </div>
                </div>
                {product && (
                    <div className="grid gap-2 rounded-lg bg-(--tint) p-4 text-sm">
                        <strong>
                            {product.type === 'video'
                                ? 'Video pembelajaran'
                                : 'Modul PDF'}
                        </strong>
                        <p>
                            Setelah pembayaran disetujui, admin akan mengirim
                            undangan Google Drive ke email berikut.
                        </p>
                        <strong className="wrap-anywhere">
                            {form.data.email.trim() ? (
                                <bdi>{form.data.email.trim()}</bdi>
                            ) : (
                                'Isi Alamat Email Penerima'
                            )}
                        </strong>
                        <p>
                            Pastikan alamat email sudah benar sebelum transfer.
                        </p>
                    </div>
                )}
                {course && (
                    <ul className="grid gap-2 rounded-lg bg-(--tint) p-4 text-sm">
                        {course.sessions.map((session) => (
                            <li
                                key={session.id}
                                className="flex flex-wrap justify-between gap-x-3"
                            >
                                <time dateTime={session.startsAt}>
                                    {date.format(new Date(session.startsAt))}
                                </time>
                                <span>
                                    {time.format(new Date(session.startsAt))} –{' '}
                                    {time.format(new Date(session.endsAt))} WIB
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
                <dl className="grid gap-3" aria-live="polite">
                    {product && (
                        <div className="flex flex-wrap justify-between gap-x-3">
                            <dt>Harga produk</dt>
                            <dd className="font-semibold">
                                {money.format(product.price)}
                            </dd>
                        </div>
                    )}
                    {course && (
                        <>
                            <div className="flex flex-wrap justify-between gap-x-3">
                                <dt>
                                    Harga untuk maksimal{' '}
                                    {course.includedStudents} Pelajar
                                </dt>
                                <dd className="font-semibold">
                                    {money.format(course.basePrice)}
                                </dd>
                            </div>
                            <div className="flex flex-wrap justify-between gap-x-3">
                                <dt>
                                    {extra} tambahan ×{' '}
                                    {money.format(course.extraStudentPrice)}
                                </dt>
                                <dd className="font-semibold">
                                    {money.format(
                                        extra * course.extraStudentPrice,
                                    )}
                                </dd>
                            </div>
                        </>
                    )}
                    <div className="flex flex-wrap justify-between gap-x-3 border-t border-(--tint) pt-3 text-lg font-bold">
                        <dt>Total pembayaran</dt>
                        <dd>{validStudents ? money.format(total) : '—'}</dd>
                    </div>
                </dl>
                {!conflict && validStudents && bank?.demo && (
                    <p className="text-sm text-(--student-muted)">
                        Gunakan bukti simulasi. Jangan transfer uang sungguhan.
                        Notifikasi dapat dikirim ke email dan WhatsApp yang
                        diisi.
                    </p>
                )}
                {!conflict && !bank && (
                    <p className="text-sm text-(--student-muted)">
                        Pilih rekening tujuan untuk melihat instruksi transfer.
                    </p>
                )}
                <div className="hidden lg:block">
                    <SubmitButton
                        disabled={cannotSubmit}
                        processing={form.processing}
                        progress={form.progress?.percentage}
                    />
                </div>
            </aside>
            <section
                aria-labelledby="payment-heading"
                className={panelClass + ' lg:col-start-1'}
            >
                <h2 id="payment-heading" className={headingClass}>
                    Pembayaran manual
                </h2>
                {!conflict && (
                    <p className="text-sm text-(--student-muted)">
                        Silakan transfer ke bank yang dipilih sesuai nominal
                        yang tertera. Kemudian simpan bukti transfer dan unggah
                        melalui kolom di bawah.
                    </p>
                )}
                <fieldset
                    disabled={!!conflict || form.processing}
                    className="grid gap-2"
                    aria-invalid={!!errors.bank_account_id}
                    aria-describedby={
                        errors.bank_account_id
                            ? 'bank_account_id-error'
                            : undefined
                    }
                >
                    <legend className="mb-2 font-semibold">
                        Rekening tujuan
                    </legend>
                    {banks.map((account) => (
                        <label
                            key={account.id}
                            className="flex min-h-12 cursor-pointer items-center rounded-lg border border-(--student-muted) p-3 has-checked:border-(--ink) has-checked:bg-(--tint) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--ink)"
                        >
                            <input
                                required
                                type="radio"
                                name="bank_account_id"
                                value={account.id}
                                checked={account.id === bank?.id}
                                className="sr-only"
                                onChange={() => {
                                    form.setData(
                                        'bank_account_id',
                                        String(account.id),
                                    );
                                    setCopied('');
                                }}
                            />
                            <span className="grid min-w-0 gap-0.5 wrap-anywhere">
                                <span className="font-semibold">
                                    {account.name}
                                </span>
                                <span>
                                    {account.number} atas nama {account.holder}
                                </span>
                            </span>
                        </label>
                    ))}
                    <FieldError
                        field="bank_account_id"
                        error={errors.bank_account_id}
                    />
                </fieldset>
                {bank && !conflict && (
                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            className={outlineClass}
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(
                                        bank.number,
                                    );
                                    setCopied('Nomor rekening disalin.');
                                } catch {
                                    setCopied(
                                        'Nomor rekening belum tersalin. Salin dari kartu rekening.',
                                    );
                                }
                            }}
                        >
                            <Copy aria-hidden /> Salin nomor rekening
                        </Button>
                        <p role="status" className="text-sm">
                            {copied}
                        </p>
                    </div>
                )}
                <div
                    className="grid gap-2"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                        event.preventDefault();
                        if (cannotUpload) return;
                        const file = event.dataTransfer.files[0];
                        if (file) {
                            if (fileInput.current) fileInput.current.value = '';
                            selectFile(file);
                        }
                    }}
                >
                    <label className="font-semibold" htmlFor="image">
                        Bukti transfer
                    </label>
                    <div className="grid gap-2 rounded-lg border border-dashed border-(--student-muted) p-4">
                        {preview && (
                            <img
                                src={preview}
                                alt="Pratinjau bukti transfer"
                                className="max-h-48 w-auto max-w-full rounded object-contain object-left"
                            />
                        )}
                        {form.data.image && (
                            <p className="wrap-anywhere normal-case">
                                {form.data.image.name}
                            </p>
                        )}
                        <input
                            ref={fileInput}
                            id="image"
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            disabled={cannotUpload}
                            tabIndex={-1}
                            aria-invalid={!!errors.image}
                            aria-describedby={
                                errors.image
                                    ? 'image-help image-error'
                                    : 'image-help'
                            }
                            className="sr-only"
                            onChange={(event) => {
                                if (event.target.files?.[0])
                                    selectFile(event.target.files[0]);
                            }}
                        />
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                className={outlineClass}
                                disabled={cannotUpload}
                                aria-describedby={
                                    errors.image
                                        ? 'image-help image-error'
                                        : 'image-help'
                                }
                                onClick={() => fileInput.current?.click()}
                            >
                                <Upload aria-hidden />{' '}
                                {form.data.image
                                    ? 'Ganti bukti'
                                    : 'Pilih gambar'}
                            </Button>
                            {form.data.image && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className={outlineClass}
                                    disabled={form.processing}
                                    onClick={() => {
                                        if (fileInput.current)
                                            fileInput.current.value = '';
                                        selectFile(null);
                                    }}
                                >
                                    Hapus gambar
                                </Button>
                            )}
                        </div>
                        <p
                            id="image-help"
                            className="text-sm text-(--student-muted)"
                        >
                            {conflict
                                ? 'Hubungi admin untuk melanjutkan.'
                                : bank
                                  ? 'Pilih atau seret gambar JPG, PNG, atau WebP maksimal 5 MB.'
                                  : 'Pilih rekening tujuan sebelum mengunggah gambar.'}
                        </p>
                    </div>
                    <FieldError field="image" error={errors.image} />
                </div>
            </section>
            <div className="lg:hidden">
                <SubmitButton
                    disabled={cannotSubmit}
                    processing={form.processing}
                    progress={form.progress?.percentage}
                />
            </div>
        </form>
    );
}

function SubmitButton({
    disabled,
    processing,
    progress,
}: {
    disabled: boolean;
    processing: boolean;
    progress?: number;
}) {
    return (
        <Button
            type="submit"
            disabled={disabled}
            className={buttonClass + ' w-full'}
        >
            {processing
                ? 'Mengirim bukti…' +
                  (progress == null ? '' : ' ' + progress + '%')
                : 'Kirim Bukti Pembayaran'}
            {!processing && <ArrowRight aria-hidden />}
        </Button>
    );
}

export default function Checkout({
    course,
    product,
    banks,
    token,
}: {
    course?: CoursePackage | null;
    product?: Product | null;
    banks: Bank[];
    token: string | null;
}) {
    const digital = product !== undefined;
    const item = product ?? course;
    const title = digital ? 'Pembayaran produk digital' : 'Pembayaran kelas';
    return (
        <section className="wrap grid gap-6 py-8 text-base sm:py-12">
            <Head title={title} />
            <Link
                href={digital ? digitalProducts() : courses()}
                className="inline-flex w-fit items-center gap-2 text-sm font-semibold hover:underline"
            >
                <ArrowLeft className="size-4" aria-hidden /> Kembali ke{' '}
                {digital ? 'produk digital' : 'paket belajar'}
            </Link>
            <div className="grid gap-3">
                <h1 className="text-5xl! leading-none! sm:text-6xl!">
                    {title}
                </h1>
                <p className="text-(--student-muted)">
                    {digital
                        ? 'Beli produk dengan transfer bank.'
                        : 'Pesan kelas dengan transfer bank.'}{' '}
                    Admin akan memeriksa bukti pembayaranmu.
                </p>
            </div>
            {item && token && banks.length ? (
                <CheckoutForm
                    key={token}
                    item={item}
                    banks={banks}
                    token={token}
                />
            ) : (
                <div role="alert" className={panelClass}>
                    <h2 className={headingClass}>
                        {item
                            ? 'Rekening belum tersedia'
                            : digital
                              ? 'Produk belum dapat dibeli'
                              : 'Paket belum dapat dipesan'}
                    </h2>
                    <p>{notice}</p>
                    <Button asChild className={buttonClass + ' w-fit'}>
                        <a href={instagram}>Hubungi admin</a>
                    </Button>
                </div>
            )}
        </section>
    );
}
