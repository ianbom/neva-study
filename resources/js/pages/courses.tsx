import { Head } from '@inertiajs/react';
import { Contact, Course } from '@/components/coursiva';
import { catalog, paths } from '@/components/coursiva-data';

export default function Courses() {
    return (
        <>
            <Head title="All courses | Coursiva" />
            <section className="course-hero grain">
                <div className="wrap">
                    <small>[All courses]</small>
                    <h1>
                        Every course.
                        <br />
                        Five paths.
                    </h1>
                    <p>
                        Pick a path, then a course. Every course has live
                        sessions, a mentor who reviews your work and a project
                        you can show.
                    </p>
                    <nav aria-label="Learning paths">
                        {paths.map((path, i) => (
                            <a key={path.id} href={'#' + path.id}>
                                0{i + 1} {path.name}
                            </a>
                        ))}
                    </nav>
                </div>
            </section>
            <div className="wrap course-blocks">
                {paths.map((path, i) => (
                    <section className="category" key={path.id} id={path.id}>
                        <div>
                            <small>0{i + 1}</small>
                            <h2>{path.name}</h2>
                            <p>{path.description}</p>
                            <small>
                                {path.duration} · {path.level}
                            </small>
                        </div>
                        <div className="grid content-start gap-6">
                            {catalog
                                .filter(
                                    (course) => course.category === path.name,
                                )
                                .map((course) => (
                                    <Course key={course.slug} course={course} />
                                ))}
                        </div>
                    </section>
                ))}
                <section className="closing">
                    <div>
                        <h3>Not sure where to start?</h3>
                        <p>
                            Tell us what you do today and where you want to be.
                            An advisor replies with a suggested first course
                            within a day.
                        </p>
                    </div>
                    <Contact advisor />
                </section>
            </div>
        </>
    );
}
