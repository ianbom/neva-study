import { Head } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { Action, Heading, Mentors } from '@/components/coursiva';
import { courses } from '@/routes';

const history = [
    [
        '2019',
        'Twelve designers in a borrowed loft',
        'Our first cohort met twice a week after work. Ten of them changed jobs within a year.',
    ],
    [
        '2021',
        'Fully online, still live',
        'We moved every class online but kept the live sessions and the weekly reviews. Cohorts grew to learners in over 30 countries.',
    ],
    [
        '2023',
        'Three new paths',
        'Development, Data and AI, and Marketing joined Design, each led by working mentors.',
    ],
    [
        '2026',
        'Five paths, one promise',
        'Product joined as the fifth path. More than 2,300 graduates, and every course still ends with a real portfolio project.',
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
                    node.innerText = targets[i].replace(/[\d,.]+/, (value) =>
                        (Number(value.replace(',', '')) * ratio).toLocaleString(
                            'en-US',
                            { maximumFractionDigits: i === 3 ? 1 : 0 },
                        ),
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
                <b>2,300+</b>Graduates since 2019
            </div>
            <div>
                <b>40</b>Mentors still in the field
            </div>
            <div>
                <b>120+</b>Courses, live and self-paced
            </div>
            <div>
                <b>4.9 / 5</b>Average course rating
            </div>
        </div>
    );
}

export default function About() {
    return (
        <>
            <Head title="About | Coursiva" />
            <section className="about-hero dark-panel">
                <div className="wrap section-heading">
                    <div>
                        <small>[About]</small>
                        <h1>We teach skills the way work happens.</h1>
                    </div>
                    <p>
                        Small live cohorts, mentors who still do the job, and
                        projects you can show. That is the whole idea behind it.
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
                </div>
            </section>
            <section className="wrap block-space timeline">
                <Heading
                    label="[Our story]"
                    title="From one cohort to five paths."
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
                        label="[What we believe]"
                        title="Three things we will not compromise on."
                    />
                    <div>
                        {[
                            'Live beats recorded. You learn faster when someone answers.',
                            'Mentors who still do the work, not career teachers.',
                            'Projects over certificates. Your portfolio does the talking.',
                        ].map((item, i) => (
                            <div key={item}>
                                <small>0{i + 1}</small>
                                <h3>{item}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <Mentors aboutPage />
            <div className="wrap block-space">
                <section className="closing">
                    <div>
                        <h2>Ready when you are.</h2>
                        <p>
                            Browse every course by path, or tell us where you
                            want to be and we will suggest a first step.
                        </p>
                    </div>
                    <Action href={courses.url()}>Browse courses</Action>
                </section>
            </div>
        </>
    );
}
