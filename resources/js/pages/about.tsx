import { Head } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { Action, Heading, Mentors } from '@/components/coursiva';
import { courses } from '@/routes';

const history = [
    [
        '2023',
        'Tiga kelompok pertama',
        'NAVA berawal dari pengalaman mahasiswa yang kesulitan mengikuti materi kuliah yang padat. Sekitar tiga kelompok mulai belajar bersama.',
    ],
    [
        '2026',
        '75 kelompok belajar',
        'Pada Semester Ganjil 2026, NAVA mendampingi 75 kelompok dalam satu periode, menurut rekap internal NAVA Study.',
    ],
    [
        'Saat ini',
        'Fokus pada Manajemen',
        'Mahasiswa S1 Manajemen bisa mengikuti kelas tatap muka di Surabaya atau kelas daring dari seluruh Indonesia.',
    ],
    [
        'Ke depan',
        'Rencana perluasan',
        'NAVA berencana menjangkau program studi lain di Fakultas Ekonomi dan Bisnis, lalu memperluas layanan ke universitas lain.',
    ],
];

function Stats() {
    const row = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const element = row.current;
        if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;
        const numbers = Array.from(element.querySelectorAll('b'));
        const targets = numbers.map((n) => n.innerText);
        let frame = 0;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            const start = performance.now();
            const tick = (time: number) => {
                const ratio =
                    1 - Math.pow(1 - Math.min(1, (time - start) / 1200), 3);
                numbers.forEach((node, i) => {
                    node.innerText = targets[i].replace(/[\d.]+/, (value) =>
                        Math.round(
                            Number(value.replaceAll('.', '')) * ratio,
                        ).toLocaleString('id-ID'),
                    );
                });
                if (ratio < 1) frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        });
        observer.observe(element);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, []);
    return (
        <div className="stats" ref={row}>
            <div>
                <b>400+</b>Kelompok belajar sejak 2023
            </div>
            <div>
                <b>3.000+</b>Mahasiswa yang didampingi sejak 2023
            </div>
            <div>
                <b>5</b>Tutor aktif dari S1 Manajemen UNAIR
            </div>
            <div>
                <b>90%</b>Pelanggan yang memesan kembali
            </div>
        </div>
    );
}

export default function About() {
    return (
        <>
            <Head title="Tentang NAVA Study" />
            <section className="about-hero dark-panel">
                <div className="wrap section-heading">
                    <div>
                        <small>[Tentang NAVA Study]</small>
                        <h1>Ruang untuk bertanya dan memahami</h1>
                    </div>
                    <p>
                        NAVA berarti{' '}
                        <span lang="en">
                            Nurturing Academic Value &amp; Ability
                        </span>
                        . Kami mendampingi mahasiswa memahami konsep perkuliahan
                        lewat diskusi dan latihan soal.
                    </p>
                </div>
                <div className="ticker photo-strip" aria-hidden="true">
                    {[0, 1].map((i) => (
                        <div key={i}>
                            {[
                                'workshop',
                                'review',
                                'team',
                                'presentation',
                                'live',
                                'project',
                            ].map((photo) => (
                                <img
                                    src={'/coursiva/' + photo + '.jpg'}
                                    alt=""
                                    key={photo}
                                />
                            ))}
                        </div>
                    ))}
                </div>
                <div className="wrap">
                    <Stats />
                    <p className="mt-8 max-w-3xl">
                        Sumber angka ini adalah rekap internal NAVA Study.
                        Pemesanan ulang mencakup mahasiswa yang kembali saat
                        pergantian semester atau melanjutkan program mingguan
                        dari UTS ke UAS.
                    </p>
                </div>
            </section>
            <section className="wrap block-space timeline">
                <Heading
                    label="[Perjalanan NAVA]"
                    title="Perjalanan NAVA sejak 2023"
                />
                <div>
                    {history.map(([year, title, body]) => (
                        <article key={year} className="reveal">
                            <b>{year}</b>
                            <h3>{title}</h3>
                            <p>{body}</p>
                        </article>
                    ))}
                </div>
            </section>
            <section className="grain">
                <div className="wrap block-space principles">
                    <Heading
                        label="[Nilai NAVA]"
                        title="Cara kami mendampingi mahasiswa"
                    />
                    <div>
                        {[
                            'Terarah. Tutor menyusun materi secara runtut agar kamu bisa mengikuti penjelasan langkah demi langkah.',
                            'Interaktif. Kamu punya waktu untuk bertanya, berdiskusi, dan membandingkan cara menyelesaikan soal.',
                            'Bertumbuh. Setiap latihan membantumu mengenali konsep yang sudah dikuasai dan bagian yang perlu diulang.',
                        ].map((item, i) => (
                            <div key={item}>
                                <small>0{i + 1}</small>
                                <h3>{item}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <Mentors />
            <div className="wrap block-space">
                <section className="closing">
                    <div>
                        <h2>Mulai dari mata kuliahmu</h2>
                        <p>
                            Pilih paket tatap muka di Surabaya dan periksa
                            jadwal, tutor, serta biaya per kelompok.
                        </p>
                    </div>
                    <Action href={courses.url()}>Lihat paket belajar</Action>
                </section>
            </div>
        </>
    );
}
