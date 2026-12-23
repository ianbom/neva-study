import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { paths } from './coursiva-data';

export const instagram = 'https://www.instagram.com/navastudy.id/';
export function Action({
    href,
    children,
}: {
    href: string;
    children: ReactNode;
}) {
    const content = (
        <>
            <span>{children}</span>
            <ArrowUpRight aria-hidden="true" />
        </>
    );
    return href.includes('#') || href.startsWith('https:') ? (
        <a className="action" href={href}>
            {content}
        </a>
    ) : (
        <Link className="action" href={href}>
            {content}
        </Link>
    );
}

export function Contact({ advisor = false }: { advisor?: boolean }) {
    const [submitted, setSubmitted] = useState(false);
    const { component, props } = usePage<{
        courses?: { id: number; name: string }[];
    }>();
    const isCatalog = component === 'courses';
    const options = isCatalog ? (props.courses ?? []) : paths;
    return (
        <Dialog onOpenChange={() => setSubmitted(false)}>
            <DialogTrigger className={advisor ? 'action' : ''}>
                {advisor ? (
                    <>
                        <span>
                            {isCatalog ? 'Tanya soal paket' : 'Formulir minat'}
                        </span>
                        <ArrowUpRight aria-hidden="true" />
                    </>
                ) : (
                    'Hubungi admin'
                )}
            </DialogTrigger>
            <DialogContent className="student-contact" lang="id">
                <DialogTitle>Minat belajar</DialogTitle>
                <DialogDescription>
                    Formulir demo ini tidak mengirim atau menyimpan pesan. Untuk
                    mendaftar, hubungi{' '}
                    <a className="underline" href={instagram}>
                        @NAVASTUDY.ID
                    </a>{' '}
                    di Instagram.
                </DialogDescription>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        setSubmitted(true);
                    }}
                    onChange={() => setSubmitted(false)}
                >
                    <label>
                        Nama lengkap *
                        <input required pattern=".*\S.*" autoComplete="name" />
                    </label>
                    <label>
                        Email *
                        <input
                            required
                            type="email"
                            autoComplete="email"
                            placeholder="nama@contoh.id"
                        />
                    </label>
                    <label>
                        {isCatalog ? 'Paket belajar' : 'Mata kuliah'}
                        <select>
                            <option>Belum menentukan</option>
                            {options.map((item) => (
                                <option
                                    key={'id' in item ? item.id : item.name}
                                >
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Pesan
                        <textarea
                            rows={3}
                            placeholder="Ceritakan materi yang ingin kamu bahas dan pilihan kelasmu."
                        />
                    </label>
                    <button className="action" type="submit">
                        <span>Coba kirim pesan</span>
                        <ArrowUpRight aria-hidden="true" />
                    </button>
                    <p role="status">
                        {submitted &&
                            'Demo selesai. Pesan tidak dikirim atau disimpan.'}
                    </p>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function Heading({
    label,
    title,
    intro,
}: {
    label: string;
    title: string;
    intro?: string;
}) {
    return (
        <div className="section-heading">
            <div>
                <small>{label}</small>
                <h2>{title}</h2>
            </div>
            {intro && <p>{intro}</p>}
        </div>
    );
}

export function Mentors() {
    return (
        <section className="dark-panel" id="mentors">
            <div className="wrap block-space">
                <Heading
                    label="[Tim tutor]"
                    title="Cara NAVA memilih tutor"
                    intro="Lima tutor aktif NAVA berasal dari S1 Manajemen Universitas Airlangga. Setiap tutor mengajar sesuai bidang yang dikuasainya."
                />
                <div
                    className="mentors scroll-row"
                    role="region"
                    aria-label="Seleksi dan penugasan tutor"
                    tabIndex={0}
                >
                    {[
                        [
                            'design',
                            'Seleksi administrasi',
                            'Tim NAVA meninjau informasi dan kelengkapan berkas calon tutor.',
                        ],
                        [
                            'presentation',
                            'Praktik mengajar',
                            'Lewat microteaching, tim menilai cara calon tutor menjelaskan materi.',
                        ],
                        [
                            'marketing',
                            'Penugasan tutor',
                            'NAVA mencocokkan mata kuliah yang kamu pilih dengan keahlian tutor.',
                        ],
                    ].map(([image, title, body], i) => (
                        <article key={title} className="reveal">
                            <div className="overflow-hidden">
                                <img
                                    loading="lazy"
                                    src={'/coursiva/' + image + '.jpg'}
                                    alt=""
                                />
                            </div>
                            <small>[0{i + 1}]</small>
                            <h3>{title}</h3>
                            <p>{body}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
