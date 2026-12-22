import { Head } from '@inertiajs/react';
import { Check, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Action, Course, email, Heading, Mentors } from '@/components/coursiva';
import {
    catalog,
    paths,
    plans,
    questions,
    steps,
    stories,
} from '@/components/coursiva-data';
import { courses } from '@/routes';

const subjects = [
    'UX design',
    'Python',
    'Product management',
    'Data analytics',
    'Motion design',
    'AI for builders',
    'Growth marketing',
    'Frontend',
];

function Hero() {
    return (
        <section className="hero grain">
            <div className="orbit" />
            <div className="wrap hero-content">
                <div className="flex justify-between">
                    <small>[Online academy]</small>
                    <small>[120+ courses]</small>
                </div>
                <div className="wordmark">COURSIVA</div>
                <div className="hero-bottom">
                    <h1>
                        Learn it.
                        <br />
                        Build it.
                        <br />
                        Get hired.
                    </h1>
                    <div>
                        <p>
                            Live cohorts and self-paced courses in design, code,
                            data and marketing.
                        </p>
                        <Action href="#paths">Find your path</Action>
                    </div>
                </div>
            </div>
            <img
                className="student-portrait"
                src="/coursiva/student.webp"
                fetchPriority="high"
                width="674"
                height="1065"
                alt="Smiling student in a green sweater holding a notebook and laptop"
            />
            <div className="ticker subjects">
                {[0, 1].map((copy) => (
                    <div key={copy} aria-hidden={copy !== 0}>
                        {subjects.map((subject) => (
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
                    label="[02] Learning paths"
                    title="Pick a path. We map the rest."
                    intro="Five career paths. Each one has a mentor, a weekly rhythm and a capstone."
                />
                <div className="path-desktop">
                    <div>
                        {paths.map((item, i) => (
                            <button
                                type="button"
                                key={item.id}
                                aria-pressed={active === i}
                                onClick={() => selectPath(i)}
                            >
                                <span>
                                    <small>0{i + 1}</small>
                                    <b>{item.name}</b>
                                    <small>[{item.count} courses]</small>
                                </span>
                                {active === i && (
                                    <>
                                        <span className="path-description">
                                            {item.description}
                                        </span>
                                        <small className="flex gap-5">
                                            <span>{item.duration}</span>
                                            {item.level}
                                        </small>
                                    </>
                                )}
                            </button>
                        ))}
                    </div>
                    <article key={path.id}>
                        <img
                            loading="lazy"
                            src={'/coursiva/' + path.id + '.jpg'}
                            alt=""
                        />
                        <div>
                            <small className="flex justify-between">
                                <span>[0{active + 1} / 05]</span>Next cohort:{' '}
                                {path.date}
                            </small>
                            <h3>{path.name} path</h3>
                            <p>{path.bio}</p>
                            <div className="path-progress">
                                <div
                                    style={{ width: (active + 1) * 20 + '%' }}
                                />
                            </div>
                            <Action href={courses.url() + '#' + path.id}>
                                Explore path
                            </Action>
                        </div>
                    </article>
                </div>
                <div className="path-carousel scroll-row">
                    {paths.map((item, i) => (
                        <a key={item.id} href={courses.url() + '#' + item.id}>
                            <img
                                loading="lazy"
                                src={'/coursiva/' + item.id + '.jpg'}
                                alt=""
                            />
                            <small className="flex justify-between">
                                [0{i + 1}]<span>[{item.count} courses]</span>
                            </small>
                            <h3>{item.name}</h3>
                            <p>
                                {item.duration} · {item.level}
                            </p>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Stories() {
    const [selected, setSelected] = useState(0);
    const story = stories[selected];
    return (
        <section id="stories" className="wrap block-space">
            <Heading
                label="[06] Student stories"
                title="Real people. Real new jobs."
                intro="Rated 4.9 out of 5 by more than 2,300 graduates across five paths."
            />
            <div className="story" key={story.name} aria-live="polite">
                <img
                    loading="lazy"
                    src={
                        '/coursiva/' +
                        story.name.split(' ')[0].toLowerCase() +
                        '.jpg'
                    }
                    alt={story.name}
                />
                <div>
                    <small>{story.tag}</small>
                    <blockquote>{story.quote}</blockquote>
                    <h3>{story.name}</h3>
                    <p>{story.job}</p>
                </div>
            </div>
            <div className="story-tabs scroll-row">
                {stories.map((item, i) => (
                    <button
                        type="button"
                        key={item.name}
                        aria-pressed={selected === i}
                        onClick={() => setSelected(i)}
                    >
                        <small>0{i + 1}</small>
                        <span>{item.name}</span>
                        <span>{item.label}</span>
                    </button>
                ))}
            </div>
        </section>
    );
}

function Pricing() {
    return (
        <section id="pricing" className="wrap block-space">
            <Heading
                label="[07] Pricing"
                title="Honest pricing."
                intro="Pay per course, or go further with a full path. Every plan includes live sessions and weekly mentor feedback."
            />
            <div className="plans">
                {plans.map((plan, i) => (
                    <article
                        key={plan.name}
                        className={i === 1 ? 'dark-panel reveal' : 'reveal'}
                    >
                        <div className="flex items-center justify-between">
                            <h3>{plan.name}</h3>
                            <small>{plan.tag}</small>
                        </div>
                        <b>{plan.price}</b>
                        <p>{plan.note}</p>
                        <ul>
                            {plan.features.map((feature) => (
                                <li key={feature}>
                                    <Check size={16} aria-hidden="true" />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                        <Action href={[courses.url(), '#paths', email][i]}>
                            {plan.button}
                        </Action>
                    </article>
                ))}
            </div>
            <div className="benefits">
                {[
                    'Full refund within the first 14 days',
                    'Pay in full or in three parts',
                    'Switch path for free in your first week',
                ].map((note) => (
                    <span key={note}>
                        <Check size={16} aria-hidden="true" />
                        {note}
                    </span>
                ))}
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
                    label="[08] FAQ"
                    title="Good questions."
                    intro="Still unsure about something? Write to us and a real person replies within a day."
                />
                <Action href={email}>Email us</Action>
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
            <Head title="Coursiva | Online courses and career paths for new skills" />
            <Hero />
            <LearningPaths />
            <section id="courses" className="wrap block-space">
                <Heading
                    label="[03] Starting soon"
                    title="Grab a seat."
                    intro="Small live cohorts with a mentor who knows your name. These four start next."
                />
                <div className="featured">
                    {catalog
                        .filter((course) => course.featured)
                        .map((course) => (
                            <Course key={course.slug} course={course} />
                        ))}
                </div>
                <Action href={courses.url()}>See all courses</Action>
            </section>
            <section id="how" className="wrap block-space">
                <Heading
                    label="[04] How it works"
                    title="Four simple steps to hired."
                    intro="No endless video libraries. A clear weekly rhythm you can keep next to a job."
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
                                <small>{step.week}</small>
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
            <Stories />
            <Pricing />
            <FAQ />
            <section className="enrol grain">
                <div className="orbit" />
                <div className="wrap">
                    <div>
                        <small>[09] Start learning</small>
                        <h2>Your next skill starts in just a few weeks.</h2>
                        <div>
                            <Action href="#paths">Find your path</Action>
                            <p>
                                Free path quiz, no card needed. Seats in each
                                cohort are limited.
                            </p>
                        </div>
                    </div>
                    <aside className="dark-panel">
                        <small className="flex justify-between">
                            <span>[Next cohort]</span>12 weeks, live
                        </small>
                        <b>NOV 18</b>
                        <p>Mondays and Thursdays, 19:00 CET</p>
                        <small className="flex justify-between">
                            <span>Seats taken</span>16 of 30
                        </small>
                        <div className="seats" />
                    </aside>
                </div>
            </section>
        </>
    );
}
