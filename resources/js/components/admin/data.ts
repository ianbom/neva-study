export type Base = {
    id: string;
    name: string;
    active: boolean;
    image?: string;
};
export type Subject = Base & { description: string };
export type Mentor = Base & { email: string; phone: string };
export type Bank = Base & { number: string; holder: string };
export type Session = {
    id: string;
    title: string;
    mentor: string;
    date: string;
    start: string;
    end: string;
    notes: string;
};
export type Item = Subject & { subject: string; price: number };
export type Course = Item & {
    included: number;
    extra: number;
    sessions: Session[];
};
export type Product = Item & { format: 'Video' | 'PDF'; drive: string };
export type Status =
    | 'pending'
    | 'paid'
    | 'rejected'
    | 'refund_pending'
    | 'refunded';
export type Order = {
    id: string;
    course: boolean;
    item: string;
    name: string;
    price: number;
    included: number;
    extra: number;
    students: number;
    bank: string;
    customer: string;
    email: string;
    phone: string;
    time: string;
    status: Status;
    reviewed?: string;
    reason?: string;
    invited?: string;
    refund?: {
        time: string;
        amount: number;
        reason: string;
        file: string;
        image?: string;
    };
};
export type Change = {
    id: string;
    course: string;
    session: string;
    old: Session;
    next: Session;
    reason: string;
    admin: boolean;
    status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    note: string;
    time: string;
};
export type Notice = {
    id: string;
    order: string;
    channel: 'WhatsApp' | 'Email';
    recipient: string;
    type: string;
    message: string;
    status: 'pending' | 'sent' | 'failed' | 'cancelled';
    time: string;
    sent?: string;
    error?: string;
    attempts: number;
    session?: string;
};
export type Data = {
    subjects: Subject[];
    mentors: Mentor[];
    banks: Bank[];
    courses: Course[];
    products: Product[];
    orders: Order[];
    changes: Change[];
    notices: Notice[];
};
export const money = (value: number) => 'Rp' + value.toLocaleString('id-ID');
export const stamp = (date = new Date()) =>
    new Date(date.getTime() + 7 * 3600000).toISOString().slice(0, 16);
export const dateLabel = (date: string) =>
    new Date(date.slice(0, 10) + 'T00:00:00').toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
export const timeLabel = (time: string) =>
    dateLabel(time) + ' · ' + time.slice(11, 16);
export const slot = (s: Session) =>
    dateLabel(s.date) + ' · ' + s.start + '–' + s.end;
export const total = (
    o: Pick<Order, 'price' | 'students' | 'included' | 'extra'>,
) => o.price + Math.max(0, o.students - o.included) * o.extra;
export const orderStatus: Record<Status, string> = {
    pending: 'Menunggu verifikasi',
    paid: 'Lunas',
    rejected: 'Ditolak',
    refund_pending: 'Menunggu refund',
    refunded: 'Dikembalikan',
};
export const sold = (data: Data, id: string) =>
    data.orders.find((o) => o.course && o.item === id && o.status === 'paid');
export function conflict(s: Session, all: Session[]) {
    return all.some(
        (t) =>
            t.id !== s.id &&
            t.mentor === s.mentor &&
            t.date === s.date &&
            t.start < s.end &&
            t.end > s.start,
    );
}
export function notify(
    data: Data,
    o: Order,
    type: string,
    message: string,
    channel: Notice['channel'] = 'WhatsApp',
    session?: Session,
) {
    const now = stamp();
    let time = now;
    if (session) {
        const start = session.date + 'T' + session.start;
        if (start <= now) return;
        const reminder = stamp(
            new Date(Date.parse(start + ':00+07:00') - 8 * 3600000),
        );
        if (reminder > now) time = reminder;
    }
    data.notices.unshift({
        id: 'N-' + data.notices.length,
        order: o.id,
        channel,
        recipient: channel === 'Email' ? o.email : o.phone,
        type,
        message,
        status: 'pending',
        time,
        attempts: 0,
        session: session?.id,
    });
}
export function remind(data: Data, o: Order, s: Session) {
    notify(
        data,
        o,
        'Pengingat belajar',
        `${o.name} · ${s.title} dijadwalkan ${slot(s)} WIB. ${s.notes}`,
        'WhatsApp',
        s,
    );
}
export function reschedule(data: Data, change: Change) {
    const course = data.courses.find((c) => c.id === change.course)!;
    const s = course.sessions.find((t) => t.id === change.session)!;
    const o = sold(data, course.id);
    Object.assign(s, change.next);
    for (const other of data.changes)
        if (other.session === s.id && other.status === 'pending')
            other.status = 'cancelled';
    for (const n of data.notices)
        if (n.session === s.id && n.status !== 'sent') n.status = 'cancelled';
    if (o) {
        notify(
            data,
            o,
            'Jadwal berubah',
            `Pertemuan ${s.title} diubah menjadi ${slot(s)} WIB.`,
        );
        remind(data, o, s);
    }
}

export function createDemo(): Data {
    const names = [
        'Anisa Putri',
        'Bagas Pratama',
        'Citra Lestari',
        'Dimas Saputra',
        'Eka Wulandari',
        'Fajar Ramadhan',
        'Gita Maharani',
        'Haris Nugraha',
        'Intan Sari',
        'Jihan Aulia',
        'Kevin Wijaya',
        'Laras Dewi',
        'Maya Kartika',
        'Nadia Permata',
        'Oscar Santoso',
        'Putra Aditya',
        'Rani Safitri',
        'Salsa Nuraini',
        'Teguh Kurnia',
        'Wahyu Hidayat',
    ];
    const email = (name: string) =>
        name.toLowerCase().replaceAll(' ', '.') + '@example.com';
    const phone = (i: number) => '08120000' + String(1000 + i);
    const image = (i: number) => '/admin/prd' + (9 + (i % 5)) + '.svg';
    const subjects = [
        'Statistika',
        'Matematika',
        'Fisika',
        'Kimia',
        'Bahasa Inggris',
        'Biologi',
        'Ekonomi',
        'Akuntansi',
        'Bahasa Indonesia',
        'Informatika',
        'Geografi',
        'Sejarah',
    ].map((name, i) => ({
        id: 'MP-' + (101 + i),
        name,
        description:
            'Pembelajaran ' + name + ' dengan latihan dan pembahasan soal.',
        active: i !== 11,
        image: image(i),
    }));
    const mentors = [
        'Ayu Prameswari',
        'Bayu Setiawan',
        'Dian Puspita',
        'Farhan Hakim',
        'Indah Susanti',
        'Ratna Utami',
        'Yusuf Firmansyah',
        'Dewi Anggraeni',
        'Ilham Akbar',
        'Adit Kurniawan',
        'Bunga Melati',
    ].map((name, i) => ({
        id: 'M-' + (101 + i),
        name,
        phone: phone(100 + i),
        email: email(name),
        active: i !== 10,
        image: '/admin/' + [1, 5, 8, 9, 12, 13, 14, 15, 16, 17, 18][i] + '.svg',
    }));
    const banks = [
        'BCA',
        'Mandiri',
        'BNI',
        'BRI',
        'Bank Syariah Indonesia',
    ].map((name, i) => ({
        id: 'RK-' + (i + 1),
        name,
        number: '00987000' + (i + 31),
        holder: 'Neva Study',
        active: i !== 4,
    }));
    const today = stamp().slice(0, 10);
    const day = (offset: number) =>
        new Date(Date.parse(today) + 86400000 * offset)
            .toISOString()
            .slice(0, 10);
    const courses = subjects.map((s, i) => ({
        id: 'PKT-' + (101 + i),
        name: 'Paket ' + s.name,
        description: s.description,
        subject: s.id,
        price: 900000 + i * 50000,
        included: 9,
        extra: 100000,
        image: s.image,
        active: s.active,
        sessions: Array.from({ length: 4 }, (_, j) => ({
            id: `S-${i}-${j}`,
            title: 'Pertemuan ' + (j + 1),
            mentor: mentors[i % 10].id,
            date: day(1 + j + i),
            start: i % 2 ? '16:00' : '09:00',
            end: i % 2 ? '18:00' : '11:00',
            notes: 'Ruang ' + (i + 1),
        })),
    }));
    const products: Product[] = subjects.map((s, i) => ({
        id: 'DIG-' + (201 + i),
        name: (i % 2 ? 'Modul Latihan ' : 'Video Dasar ') + s.name,
        description: s.description,
        subject: s.id,
        price: 45000 + 5000 * i,
        image: image(i + 2),
        active: s.active,
        format: i % 2 ? 'PDF' : 'Video',
        drive: 'https://drive.google.com/drive/folders/neva-study-demo-' + i,
    }));
    const orders: Order[] = Array.from({ length: 32 }, (_, i) => {
        const course = i < 16;
        const item = course
            ? courses[i < 9 ? i : [9, 10, 0, 1, 3, 4, 5][i - 9]]
            : products[(i - 16) % 11];
        const customer = names[i % names.length];
        const status: Status =
            i < 9
                ? 'paid'
                : i < 12
                  ? 'pending'
                  : i < 14
                    ? 'refund_pending'
                    : i === 14
                      ? 'refunded'
                      : i % 5 === 0
                        ? 'rejected'
                        : i % 3 === 0
                          ? 'pending'
                          : 'paid';
        const time = day(-1 - i) + 'T10:15';
        return {
            id: 'ORD-' + (7100 + i),
            course,
            item: item.id,
            name: item.name,
            price: item.price,
            students: course ? 9 + (i % 4) : 0,
            included: course ? 9 : 0,
            extra: course ? 100000 : 0,
            bank: banks[i % 4].id,
            customer,
            email: email(customer),
            phone: course || i % 2 ? phone(i % names.length) : '',
            time,
            status,
            reviewed: status === 'pending' ? undefined : day(-1 - i) + 'T11:00',
            invited:
                !course && status === 'paid' && i % 2
                    ? day(-1 - i) + 'T12:35'
                    : undefined,
            reason:
                status === 'rejected' ? 'Bukti tidak sesuai mutasi' : undefined,
            refund:
                status === 'refunded'
                    ? {
                          amount: item.price + 100000 * (i % 4),
                          time: day(-i) + 'T12:00',
                          reason: 'Paket sudah terjual',
                          file: 'Bukti refund demo',
                      }
                    : undefined,
        };
    });
    const changes: Change[] = courses.slice(0, 4).map((c, i) => ({
        id: 'U-' + (i + 1),
        course: c.id,
        session: c.sessions[0].id,
        old: { ...c.sessions[0] },
        next: { ...c.sessions[0], start: '13:00', end: '15:00' },
        reason: 'Ada kegiatan kampus pada jam semula.',
        admin: false,
        status: i === 3 ? 'rejected' : 'pending',
        note: i === 3 ? 'Ruang penuh.' : '',
        time: day(-1) + 'T12:00',
    }));
    const notices: Notice[] = orders
        .filter((o) => o.status === 'paid')
        .map((o, i) => ({
            id: 'N-' + i,
            order: o.id,
            channel: i % 2 || !o.phone ? 'Email' : 'WhatsApp',
            recipient: i % 2 || !o.phone ? o.email : o.phone,
            type: 'Pembayaran disetujui',
            message: `Pembayaran ${o.id} untuk ${o.name} sebesar ${money(total(o))} telah diterima.`,
            status: i % 7 ? 'sent' : 'failed',
            time: o.reviewed!,
            attempts: 1,
            sent: i % 7 ? o.reviewed : undefined,
            error: i % 7 ? undefined : 'Waktu tunggu layanan habis.',
        }));
    const data = {
        subjects,
        mentors,
        banks,
        courses,
        products,
        orders,
        changes,
        notices,
    };
    courses
        .slice(0, 9)
        .forEach((course, i) =>
            course.sessions.forEach((s) => remind(data, orders[i], s)),
        );
    return data;
}
