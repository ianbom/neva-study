export type CoursePackage = {
    id: number;
    name: string;
    subject: { id: number; name: string; imageUrl: string | null };
    basePrice: number;
    includedStudents: number;
    extraStudentPrice: number;
    sessions: {
        id: number;
        startsAt: string;
        endsAt: string;
    }[];
};

export function filterCourses(courses: CoursePackage[], search: string) {
    const query = search.trim().toLowerCase();
    return courses.filter(
        (course) =>
            course.name.toLowerCase().includes(query) ||
            course.subject.name.toLowerCase().includes(query),
    );
}
