import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Action, Contact, email } from '@/components/coursiva';
import { about, courses, dashboard, home, login, register } from '@/routes';
import '../../css/student.css';

function Logo() {
    return (
        <Link className="brand" href={home()} aria-label="Coursiva home">
            <span />
            Coursiva
        </Link>
    );
}

function Navigation() {
    const user = usePage().props.auth.user;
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
                aria-label={open ? 'Close menu' : 'Open menu'}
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
                <nav aria-label="Main">
                    <Link href={about()}>About</Link>
                    <a href={home.url() + '#paths'}>Paths</a>
                    <Link href={courses()}>Courses</Link>
                    <a href={home.url() + '#mentors'}>Mentors</a>
                    <a href={home.url() + '#pricing'}>Pricing</a>
                </nav>
                <div className="accounts">
                    {user ? (
                        <Action href={dashboard.url()}>Dashboard</Action>
                    ) : (
                        <>
                            <Link href={login()}>Log in</Link>
                            <Action href={register.url()}>Register</Action>
                        </>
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
                            Live, mentor-led courses in design, code, data,
                            marketing and product.
                        </p>
                        <a href={email}>hello@coursiva.com</a>
                    </div>
                    <nav aria-label="Footer">
                        <div>
                            <small>Learn</small>
                            <a href={home.url() + '#paths'}>Paths</a>
                            <Link href={courses()}>Courses</Link>
                            <a href={home.url() + '#how'}>How it works</a>
                            <a href={home.url() + '#pricing'}>Pricing</a>
                        </div>
                        <div>
                            <small>Company</small>
                            <Link href={about()}>About</Link>
                            <a href={home.url() + '#stories'}>Stories</a>
                            <a href={home.url() + '#faq'}>FAQ</a>
                            <Contact />
                        </div>
                        <div>
                            <small>Follow</small>
                            <a href="https://www.instagram.com/">Instagram</a>
                            <a href="https://www.linkedin.com/">LinkedIn</a>
                            <a href="https://www.youtube.com/">YouTube</a>
                            <a href="https://x.com/">X</a>
                        </div>
                    </nav>
                </div>
                <div className="wordmark" aria-hidden="true">
                    COURSIVA
                </div>
                <div className="legal">
                    <span>© 2026 Coursiva. All rights reserved.</span>
                    <div className="flex gap-6">
                        <a href="https://coursiva.framer.website/privacy">
                            Privacy
                        </a>
                        <a href="https://coursiva.framer.website/terms">
                            Terms
                        </a>
                    </div>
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
        <div className="student" lang="en">
            <Navigation key={component} />
            <main>{children}</main>
            <Footer />
        </div>
    );
}
