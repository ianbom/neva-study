import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    Clock3,
    Search,
} from 'lucide-react';
import { useState } from 'react';
import { Contact, instagram } from '@/components/coursiva';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { filterCourses, type CoursePackage } from '@/lib/course-catalog';
import { show as checkout } from '@/routes/checkout';
import '../../css/courses.css';

const date = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeZone: 'Asia/Jakarta',
});
const time = new Intl.DateTimeFormat('id-ID', {
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
});
const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const pageSize = 5;

function hours(session: CoursePackage['sessions'][number]) {
    return (
        time.format(new Date(session.startsAt)) +
        ' – ' +
        time.format(new Date(session.endsAt))
    );
}

function PackageCard({ course }: { course: CoursePackage }) {
    const { sessions, subject } = course;
    const { imageUrl } = subject;
    const [failed, setFailed] = useState<string>();
    const first = new Date(sessions[0].startsAt);
    const last = new Date(sessions[sessions.length - 1].endsAt);
    const times = new Set(sessions.map(hours));
    const dates = date.formatRange(first, last);
    return (
        <article className="package-ticket">
            <img
                src={
                    imageUrl && imageUrl !== failed
                        ? imageUrl
                        : '/logo/monogram-berwarna.webp'
                }
                alt=""
                loading="lazy"
                onError={() => setFailed(imageUrl ?? undefined)}
            />
            <div className="ticket-info">
                <h3>{course.name}</h3>
                <p>
                    <CalendarDays aria-hidden />
                    {dates}
                </p>
                <p>
                    <Clock3 aria-hidden />
                    {times.size === 1
                        ? hours(sessions[0]) + ' WIB'
                        : 'Jam berbeda tiap sesi'}
                </p>
            </div>
            <div className="ticket-price">
                <div>
                    <p>Harga Paket</p>
                    <strong>
                        {rupiah.format(course.basePrice).replace(/\s/g, '')}
                    </strong>
                    <Dialog>
                        <DialogTrigger
                            className="ticket-detail"
                            aria-label={'Lihat Detail ' + course.name}
                        >
                            Lihat Detail <ArrowUpRight aria-hidden />
                        </DialogTrigger>
                        <DialogContent
                            className="student-contact wrap-anywhere"
                            aria-describedby={undefined}
                            lang="id"
                        >
                            <DialogTitle className="pr-6">
                                {course.name}
                            </DialogTitle>
                            <ol className="divide-y">
                                {sessions.map((session) => (
                                    <li key={session.id} className="py-2">
                                        <strong>
                                            {date.format(
                                                new Date(session.startsAt),
                                            )}
                                        </strong>{' '}
                                        · {hours(session)} WIB
                                    </li>
                                ))}
                            </ol>
                            <div className="bg-(--tint) p-4">
                                <strong>
                                    {rupiah.format(course.basePrice)} untuk
                                    hingga {course.includedStudents} peserta
                                </strong>
                                <p>
                                    Tambahan{' '}
                                    {rupiah.format(course.extraStudentPrice)}{' '}
                                    per peserta berikutnya
                                </p>
                            </div>
                            <Link
                                className="action justify-self-end"
                                href={checkout(course.id)}
                            >
                                <span>Pesan Kelas</span>
                                <ArrowRight aria-hidden />
                            </Link>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
        </article>
    );
}

export default function Courses({ courses }: { courses: CoursePackage[] }) {
    const requested = new URLSearchParams(usePage().url.split('?')[1]).get(
        'mata_kuliah',
    );
    const [search, setSearch] = useState(requested ?? '');
    const [page, setPage] = useState(1);
    const filtered = filterCourses(courses, search);
    const pages = Math.ceil(filtered.length / pageSize);
    const current = Math.min(page, pages || 1);
    const offset = (current - 1) * pageSize;
    function navigate(next: number) {
        setPage(next);
        document.getElementById('package-list')?.scrollIntoView();
    }
    return (
        <div className="package-page">
            <Head title="Paket Belajar | NAVA Study" />
            <section className="package-hero grain">
                <div className="wrap">
                    <img
                        src="/coursiva/package-student.webp"
                        width="410"
                        height="419"
                        alt=""
                        fetchPriority="high"
                    />
                    <span>[Paket Belajar]</span>
                    <h1>
                        Pilih kelas.
                        <br />
                        Mulai belajar.
                    </h1>
                    <p>
                        Pilih kelas tatap muka S1 Manajemen di Surabaya. Cek
                        jadwal dan biaya setiap paket.
                    </p>
                </div>
            </section>
            <div className="wrap package-catalog">
                <div className="catalog-input" role="search">
                    <Search aria-hidden />
                    <input
                        aria-label="Cari paket belajar"
                        type="search"
                        placeholder="Cari paket belajar..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>
                <div id="package-list">
                    <h2>Paket Belajar</h2>
                    <span role="status">
                        [{filtered.length} kelas tersedia]
                    </span>
                </div>
                {filtered.slice(offset, offset + pageSize).map((course) => (
                    <PackageCard key={course.id} course={course} />
                ))}
                {!filtered.length && (
                    <div className="py-10 text-center text-base">
                        <p>
                            {courses.length
                                ? 'Tidak ada paket yang cocok dengan pencarian ini.'
                                : 'Belum ada paket belajar yang tersedia.'}
                        </p>
                        {search && (
                            <button
                                className="min-h-11 underline"
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setPage(1);
                                }}
                            >
                                Hapus pencarian
                            </button>
                        )}
                    </div>
                )}
                {pages > 1 && (
                    <nav aria-label="Halaman paket" className="catalog-pages">
                        <button
                            aria-label="Halaman sebelumnya"
                            disabled={current === 1}
                            onClick={() => navigate(current - 1)}
                        >
                            <ArrowLeft />
                        </button>
                        {Array.from({ length: pages }, (_, i) => (
                            <button
                                key={i}
                                aria-current={
                                    current === i + 1 ? 'page' : undefined
                                }
                                onClick={() => navigate(i + 1)}
                            >
                                {i + 1}
                            </button>
                        ))}
                        <button
                            aria-label="Halaman berikutnya"
                            disabled={current === pages}
                            onClick={() => navigate(current + 1)}
                        >
                            <ArrowRight />
                        </button>
                    </nav>
                )}
                <section className="closing mt-20">
                    <div>
                        <h3>Ingin belajar secara daring?</h3>
                        <p>
                            Kelas daring tersedia di seluruh Indonesia. Tanyakan
                            jadwal atau cara mendaftar lewat Instagram{' '}
                            <a className="underline" href={instagram}>
                                @NAVASTUDY.ID
                            </a>
                            .
                        </p>
                    </div>
                    <Contact advisor />
                </section>
            </div>
        </div>
    );
}
