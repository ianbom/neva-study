import { Head } from '@inertiajs/react';
import { Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
    Action,
    Contact,
    Heading,
    Mentors,
    instagram,
} from '@/components/coursiva';
import { paths, questions, steps } from '@/components/coursiva-data';
import { about, courses } from '@/routes';

function Hero() {
    return (
        <section className="hero grain">
            <div className="orbit" />
            <div className="wrap hero-content">
                <div className="flex justify-between">
                    <small>[S1 Manajemen]</small>
                    <small>[Sejak 2023]</small>
                </div>
                <div className="wordmark">NAVA STUDY</div>
                <div className="hero-bottom">
                    <h1>
                        Pahami
                        <br />
                        materi
                        <br />
                        kuliahmu.
                    </h1>
                    <div>
                        <p>
                            Bahas konsep dan latihan soal bersama tutor S1
                            Manajemen UNAIR, di Surabaya atau secara daring.
                        </p>
                        <Action href="#paths">Pilih mata kuliah</Action>
                    </div>
                </div>
            </div>
            <img
                className="student-portrait"
                src="/coursiva/student.webp"
                fetchPriority="high"
                width="674"
                height="1065"
                alt=""
            />
            <div className="ticker subjects">
                {[0, 1].map((copy) => (
                    <div key={copy} aria-hidden={copy !== 0}>
                        {paths.map(({ name: subject }) => (
                            <span key={subject}>{subject}</span>
                        ))}
                    </div>
                ))}
            </div>
        </section>
    );
}

function LearningPaths() {
    const [active, setActive] = useState(0);
    const section = useRef<HTMLElement>(null);
    useEffect(() => {
        const panel = section.current;
        if (!panel) return;
        const update = () => {
            const distance = panel.offsetHeight - window.innerHeight;
            if (
                distance <= 0 ||
                getComputedStyle(panel.children[0]).position !== 'sticky'
            )
                return;
            const progress = -panel.getBoundingClientRect().top / distance;
            setActive(
                Math.round(
                    Math.min(1, Math.max(0, progress)) * (paths.length - 1),
                ),
            );
        };
        update();
        window.addEventListener('scroll', update);
        return () => window.removeEventListener('scroll', update);
    }, []);

    function selectPath(index: number) {
        const panel = section.current;
        if (
            panel &&
            getComputedStyle(panel.children[0]).position === 'sticky'
        ) {
            const distance = panel.offsetHeight - window.innerHeight;
            window.scrollBy(
                0,
                panel.getBoundingClientRect().top +
                    (distance * index) / (paths.length - 1),
            );
        }
        setActive(index);
    }

    const path = paths[active];
    return (
        <section ref={section} className="dark-panel" id="paths">
            <div className="wrap block-space path-panel">
                <Heading
                    label="[02] Mata kuliah"
                    title="Apa yang ingin kamu pelajari?"
                    intro="Pilih mata kuliah yang ingin kamu bahas bersama tutor."
                />
                <div className="path-desktop">
                    <div>
                        {paths.map((item, i) => (
                            <button
                                type="button"
                                key={item.name}
                                aria-pressed={active === i}
                                onClick={() => selectPath(i)}
                            >
                                <span>
                                    <small>0{i + 1}</small>
                                    <b>{item.name}</b>
                                </span>
                                {active === i && (
                                    <span className="path-description">
                                        {item.description}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                    <article key={path.name}>
                        <img
                            loading="lazy"
                            src={'/coursiva/' + path.image + '.jpg'}
                            alt=""
                        />
                        <div>
                            <small className="flex justify-between">
                                <span>[0{active + 1} / 05]</span>S1 Manajemen
                            </small>
                            <h3>{path.name}</h3>
                            <p>
                                Belajar privat atau bersama kelompok. Jadwal dan
                                jumlah pertemuan mengikuti paket yang kamu
                                pilih.
                            </p>
                            <div className="path-progress">
                                <div
                                    style={{ width: (active + 1) * 20 + '%' }}
                                />
                            </div>
                            <Action
                                href={courses.url({
                                    query: { mata_kuliah: path.name },
                                })}
                            >
                                Lihat paket
                            </Action>
                        </div>
                    </article>
                </div>
                <div className="path-carousel scroll-row">
                    {paths.map((item, i) => (
                        <a
                            key={item.name}
                            href={courses.url({
                                query: { mata_kuliah: item.name },
                            })}
                        >
                            <img
                                loading="lazy"
                                src={'/coursiva/' + item.image + '.jpg'}
                                alt=""
                            />
                            <small className="flex justify-between">
                                [0{i + 1}]<span>Lihat paket ↗</span>
                            </small>
                            <h3>{item.name}</h3>
                            <p>{item.description}</p>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}

function FAQ() {
    const [active, setActive] = useState(0);
    return (
        <section id="faq" className="wrap block-space">
            <div>
                <Heading
                    label="[07] FAQ"
                    title="Pertanyaan umum"
                    intro="Masih ada yang ingin kamu tanyakan? Kirim pesan ke admin NAVA Study lewat Instagram."
                />
                <Action href={instagram}>Tanya admin</Action>
            </div>
            <div>
                {questions.map(({ question, answer }, i) => (
                    <div key={question} className="question">
                        <h3>
                            <button
                                type="button"
                                aria-expanded={active === i}
                                aria-controls={'answer-' + i}
                                onClick={() => setActive(active === i ? -1 : i)}
                            >
                                {question}
                                {active === i ? (
                                    <Minus aria-hidden="true" />
                                ) : (
                                    <Plus aria-hidden="true" />
                                )}
                            </button>
                        </h3>
                        <p hidden={active !== i} id={'answer-' + i}>
                            {answer}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default function Welcome() {
    return (
        <>
            <Head title="NAVA Study | Tutor mata kuliah S1 Manajemen" />
            <Hero />
            <LearningPaths />
            <section id="courses" className="wrap block-space">
                <Heading
                    label="[03] Pilihan kelas"
                    title="Privat atau bersama teman?"
                    intro="Kelas tatap muka tersedia di Surabaya. Untuk kelas daring, kamu bisa belajar dari mana saja di Indonesia."
                />
                <div className="featured">
                    {[
                        [
                            'Privat',
                            'Bahas bagian yang paling ingin kamu pahami langsung bersama tutor.',
                            'Peserta',
                            '1',
                            'review',
                        ],
                        [
                            'Kelompok',
                            'Ajak teman berdiskusi dan bandingkan cara kalian menyelesaikan soal.',
                            'Rata-rata',
                            '4–10',
                            'team',
                        ],
                    ].map(([title, description, label, count, image]) => (
                        <article className="course reveal" key={title}>
                            <div className="course-main">
                                <div className="flex items-center gap-4">
                                    <img
                                        loading="lazy"
                                        src={'/coursiva/' + image + '.jpg'}
                                        alt=""
                                        width="84"
                                        height="84"
                                    />
                                    <div>
                                        <h3>{title}</h3>
                                        <p>{description}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="stub">
                                <div>
                                    <small>{label}</small>
                                    <b>{count}</b>
                                </div>
                                <p>mahasiswa</p>
                            </div>
                        </article>
                    ))}
                </div>
                <Action href={courses.url()}>Lihat paket tatap muka</Action>
            </section>
            <section id="how" className="wrap block-space">
                <Heading
                    label="[04] Fasilitas belajar"
                    title="Dari memahami konsep sampai latihan ujian"
                    intro="Fasilitas belajar menyesuaikan mata kuliah dan program yang kamu ikuti."
                />
                {steps.map((step, i) => (
                    <article
                        className={
                            'step reveal ' + (i === 2 ? 'dark-panel' : '')
                        }
                        key={step.title}
                    >
                        <div>
                            <div className="flex items-center justify-between">
                                <b>0{i + 1}</b>
                            </div>
                            <h3>{step.title}</h3>
                            <p>{step.body}</p>
                        </div>
                        <img
                            loading="lazy"
                            src={'/coursiva/' + step.image + '.jpg'}
                            alt=""
                        />
                    </article>
                ))}
            </section>
            <Mentors />
            <section className="wrap block-space" id="stories">
                <Heading
                    label="[06] Cerita NAVA"
                    title="Berawal dari tiga kelompok belajar"
                    intro="Pada 2023, sekelompok mahasiswa mencari cara untuk memahami materi kuliah yang padat. Dari situlah NAVA Study bermula."
                />
                <div className="story">
                    <img loading="lazy" src="/coursiva/team.jpg" alt="" />
                    <div>
                        <small>[Tujuan NAVA Study]</small>
                        <blockquote>
                            “Membantu mahasiswa memahami materi perkuliahan,
                            bukan sekadar melewati ujian.”
                        </blockquote>
                        <div className="mt-8">
                            <Action href={about.url()}>Tentang NAVA</Action>
                        </div>
                    </div>
                </div>
            </section>
            <FAQ />
            <section className="enrol grain">
                <div className="orbit" />
                <div className="wrap">
                    <div>
                        <small>[08] Pendaftaran</small>
                        <h2>Siap belajar bersama NAVA?</h2>
                        <div>
                            <Contact advisor />
                            <p>
                                Untuk mendaftar, kirim pesan ke{' '}
                                <a className="underline" href={instagram}>
                                    @NAVASTUDY.ID
                                </a>{' '}
                                di Instagram.
                            </p>
                        </div>
                    </div>
                    <aside className="dark-panel">
                        <small>Per mata kuliah</small>
                        <b>3–4 sesi</b>
                        <p>90–120 menit per pertemuan</p>
                        <small>
                            Durasi dan jumlah sesi mengikuti program yang
                            disepakati.
                        </small>
                    </aside>
                </div>
            </section>
        </>
    );
}
