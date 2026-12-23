import assert from 'node:assert/strict';
import test from 'node:test';
import { filterCourses } from '../resources/js/lib/course-catalog.ts';

test('Pencarian mencocokkan nama paket atau mata kuliah sesuai urutan backend', () => {
    const subject = { name: 'Ekonomi' };
    const a = { name: 'Mikro', subject };
    const b = { name: 'Makro', subject };
    const c = { name: 'Kelas A', subject: { name: 'Statistika Bisnis' } };
    const courses = [a, b, c];
    assert.deepEqual(filterCourses(courses, ' mikro '), [a]);
    assert.deepEqual(filterCourses(courses, 'EKONOMI'), [a, b]);
    assert.deepEqual(filterCourses(courses, 'Statistika Bisnis'), [c]);
    assert.deepEqual(filterCourses(courses, 'Fisika'), []);
    assert.deepEqual(filterCourses(courses, '  '), [a, b, c]);
});
