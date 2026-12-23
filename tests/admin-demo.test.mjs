import assert from 'node:assert/strict';
import test from 'node:test';
import { conflict, total } from '../resources/js/components/admin/data.ts';

test('Harga dasar berlaku sampai sembilan peserta', () => {
    const price = { price: 900000, included: 9, extra: 100000 };
    assert.deepEqual(
        [1, 9, 10, 12].map((students) => total({ ...price, students })),
        [900000, 900000, 1000000, 1200000],
    );
});

test('Hanya waktu yang tumpang tindih untuk mentor yang sama yang bentrok', () => {
    const session = {
        id: 'first',
        date: '2026-12-25',
        mentor: 'A',
        start: '09:00',
        end: '11:00',
    };
    const second = { ...session, id: 'second', start: '10:30', end: '12:00' };
    assert.equal(conflict(session, [session]), false);
    assert.equal(conflict(second, [session]), true);
    assert.equal(conflict({ ...second, start: session.end }, [session]), false);
    assert.equal(conflict({ ...second, mentor: 'other' }, [session]), false);
});
