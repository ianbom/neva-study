import { Head, Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Action, Contact, instagram } from '@/components/coursiva';
import {
    about,
    courses,
    dashboard,
    digitalProducts,
    home,
    login,
} from '@/routes';
import { show as orderLookup } from '@/routes/order-lookup';
import '../../css/student.css';

function Logo() {
    return (
        <Link className="brand" href={home()} aria-label="NAVA Study, beranda">
            <img
                src="/logo/logo-horizontal.webp"
                alt="NAVA Study"
                width="600"
                height="174"
            />
        </Link>
    );
}

function Navigation() {
    const { component, props } = usePage();
    const user = props.auth.user;
    const [open, setOpen] = useState(false);
    return (
        <header
            className="student-nav"
            onKeyDown={(e) => {
                if (e.key === 'Escape' && open) {
                    setOpen(false);
                    document.getElementById('menu-toggle')?.focus();
                }
            }}
        >
            <Logo />
            <button
                type="button"
                aria-label={open ? 'Tutup menu' : 'Buka menu'}
                id="menu-toggle"
                aria-expanded={open}
                aria-controls="student-menu"
                onClick={() => setOpen(!open)}
            >
                {open ? <X /> : <Menu size={20} />}
            </button>
            <div
                id="student-menu"
                data-open={open}
                onClick={(e) => {
                    if ((e.target as Element).closest('a')) setOpen(false);
                }}
            >
                <nav aria-label="Utama">
                    <Link href={about()}>Tentang NAVA</Link>
                    <a href={home.url() + '#paths'}>Mata kuliah</a>
                    <Link href={courses()}>Paket belajar</Link>
                    <Link
                        href={digitalProducts()}
                        aria-current={
                            component === 'digital-products'
                                ? 'page'
                                : undefined
                        }
                    >
                        Produk Digital
                    </Link>
                    <a href={home.url() + '#mentors'}>Tutor</a>
                    <a href={home.url() + '#faq'}>FAQ</a>
                    <Link
                        href={orderLookup()}
                        aria-current={
                            component === 'order-lookup' ? 'page' : undefined
                        }
                    >
                        Cek Pesanan
                    </Link>
                </nav>
                <div className="accounts">
                    {user ? (
                        <Action href={dashboard.url()}>Dasbor</Action>
                    ) : (
                        <Action href={login.url()}>Masuk</Action>
                    )}
                </div>
            </div>
        </header>
    );
}

function Footer() {
    return (
        <footer className="dark-panel">
            <div className="wrap">
                <div className="footer-top">
                    <div>
                        <Logo />
                        <p>
                            Pendampingan mata kuliah untuk mahasiswa S1
                            Manajemen, di Surabaya dan secara daring di seluruh
                            Indonesia.
                        </p>
                        <a href={instagram}>@NAVASTUDY.ID</a>
                    </div>
                    <nav aria-label="Navigasi bawah">
                        <div>
                            <small>Belajar</small>
                            <a href={home.url() + '#paths'}>Mata kuliah</a>
                            <Link href={courses()}>Paket belajar</Link>
                            <Link href={digitalProducts()}>Produk Digital</Link>
                            <a href={home.url() + '#courses'}>Pilihan kelas</a>
                            <a href={home.url() + '#how'}>Fasilitas belajar</a>
                        </div>
                        <div>
                            <small>NAVA Study</small>
                            <Link href={about()}>Tentang NAVA</Link>
                            <a href={home.url() + '#mentors'}>Tutor</a>
                            <a href={home.url() + '#faq'}>FAQ</a>
                        </div>
                        <div>
                            <small>Kontak</small>
                            <a href={instagram}>Instagram</a>
                            <Contact />
                        </div>
                    </nav>
                </div>
                <div className="wordmark" aria-hidden="true">
                    NAVA STUDY
                </div>
                <div className="legal">
                    <span>© 2026 NAVA Study</span>
                    <span lang="en">Understand More, Achieve Better.</span>
                </div>
            </div>
        </footer>
    );
}

export default function StudentLayout({ children }: { children: ReactNode }) {
    const { component } = usePage();
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries)
                if (entry.isIntersecting) {
                    entry.target.classList.add('shown');
                    observer.unobserve(entry.target);
                }
        });
        document
            .querySelectorAll(
                '.student main h1,.student main h2,.student .reveal',
            )
            .forEach((node) => observer.observe(node));
        return () => observer.disconnect();
    }, [component]);
    return (
        <div className="student" lang="id">
            <Head>
                <link
                    rel="icon"
                    type="image/webp"
                    href="/logo/monogram-berwarna.webp"
                />
            </Head>
            <Navigation key={component} />
            <main>{children}</main>
            <Footer />
        </div>
    );
}
