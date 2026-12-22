import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { paths, catalog } from './coursiva-data';

export const email = 'mailto:hello@coursiva.com';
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
    return href.includes('#') || href.startsWith('mailto:') ? (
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
    return (
        <Dialog onOpenChange={() => setSubmitted(false)}>
            <DialogTrigger className={advisor ? 'action' : ''}>
                {advisor ? (
                    <>
                        <span>Talk to an advisor</span>
                        <ArrowUpRight aria-hidden="true" />
                    </>
                ) : (
                    'Contact'
                )}
            </DialogTrigger>
            <DialogContent className="student-contact" lang="en">
                <DialogTitle>Save a seat.</DialogTitle>
                <DialogDescription>
                    Demo only. Your message won’t be sent or saved.
                </DialogDescription>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        setSubmitted(true);
                    }}
                    onChange={() => setSubmitted(false)}
                >
                    <label>
                        Full name *
                        <input
                            required
                            pattern=".*\S.*"
                            autoComplete="name"
                            placeholder="Jane Doe"
                        />
                    </label>
                    <label>
                        Email *
                        <input
                            required
                            type="email"
                            autoComplete="email"
                            placeholder="jane@example.com"
                        />
                    </label>
                    <label>
                        Course
                        <select>
                            <option>Not sure yet</option>
                            {catalog.map((course) => (
                                <option key={course.slug}>
                                    {course.title}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Message
                        <textarea
                            rows={3}
                            placeholder="What do you do today, and where do you want to be?"
                        />
                    </label>
                    <button className="action" type="submit">
                        <span>Send message</span>
                        <ArrowUpRight aria-hidden="true" />
                    </button>
                    <p role="status">
                        {submitted &&
                            'Demo complete. No message was sent or saved.'}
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

export function Course({ course }: { course: (typeof catalog)[number] }) {
    return (
        <a
            className="course reveal"
            href={'https://coursiva.framer.website/courses/' + course.slug}
        >
            <div className="course-main">
                <div className="flex items-center gap-4">
                    <img
                        loading="lazy"
                        src={'/coursiva/' + course.slug + '.jpg'}
                        alt=""
                        width="84"
                        height="84"
                    />
                    <div>
                        <small>{course.category}</small>
                        <h3>{course.title}</h3>
                        <p>{course.mentor}</p>
                    </div>
                </div>
                <small className="flex flex-wrap gap-x-3">
                    <span>{course.mode}</span>
                    <span>{course.length}</span>
                    <span>{course.level}</span>
                </small>
            </div>
            <div className="stub">
                <div>
                    <small>Starts</small>
                    <b>{course.date}</b>
                </div>
                <div>
                    <p>{course.seats}</p>
                    <h3>{course.price}</h3>
                </div>
            </div>
        </a>
    );
}

export function Mentors({ aboutPage = false }: { aboutPage?: boolean }) {
    return (
        <section className="dark-panel" id="mentors">
            <div className="wrap block-space">
                {aboutPage ? (
                    <Heading
                        label="[The team]"
                        title="The people behind the paths."
                    />
                ) : (
                    <Heading
                        label="[05] Mentors"
                        title="Learn from people who still do the work."
                        intro="Every mentor still works in the field. They run your live sessions and review your work."
                    />
                )}
                <div
                    className="mentors scroll-row"
                    role="region"
                    aria-label="Mentors"
                    tabIndex={0}
                >
                    {paths.map((path) => (
                        <article key={path.id} className="reveal">
                            <div className="overflow-hidden">
                                <img
                                    loading="lazy"
                                    src={
                                        '/coursiva/' +
                                        path.mentor
                                            .split(' ')[0]
                                            .toLowerCase() +
                                        '.jpg'
                                    }
                                    alt={path.mentor}
                                />
                            </div>
                            <small>[{path.name}]</small>
                            <h3>{path.mentor}</h3>
                            <p>{path.role}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
