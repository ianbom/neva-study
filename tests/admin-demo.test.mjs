import assert from 'node:assert/strict';
import test from 'node:test';
import {
    conflict,
    createDemo,
    reschedule,
    total,
} from '../resources/js/components/admin/data.ts';

test('Harga dasar berlaku sampai sembilan peserta', () => {
    const price = { price: 900000, included: 9, extra: 100000 };
    assert.deepEqual(
        [1, 9, 10, 12].map((students) => total({ ...price, students })),
        [900000, 900000, 1000000, 1200000],
    );
});

test('Hanya waktu yang tumpang tindih untuk mentor yang sama yang bentrok', () => {
    const [session] = createDemo().courses[0].sessions;
    const second = { ...session, id: 'second', start: '10:30', end: '12:00' };
    assert.equal(conflict(session, [session]), false);
    assert.equal(conflict(second, [session]), true);
    assert.equal(conflict({ ...second, start: session.end }, [session]), false);
    assert.equal(conflict({ ...second, mentor: 'other' }, [session]), false);
});

test('Penjadwalan ulang mengganti pengingat dan membatalkan usulan lama', () => {
    const data = createDemo();
    const change = data.changes[0];
    const old = data.notices.find((n) => n.session === change.session);
    const initial = data.notices.length;
    reschedule(data, { ...change, admin: true, status: 'approved' });
    assert.equal(change.status, 'cancelled');
    assert.equal(old.status, 'cancelled');
    assert.deepEqual(data.courses[0].sessions[0], change.next);
    assert.equal(data.notices.length, initial + 2);
    const pending = data.notices.filter(
        (n) => n.session === change.session && n.status === 'pending',
    );
    assert.equal(pending.length, 1);
    assert.ok(pending[0].message.includes(change.next.start));
    assert.equal(data.notices[1].type, 'Jadwal berubah');
});
