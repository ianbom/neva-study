export type Base = {
    id: string;
    name: string;
    active: boolean;
    count?: number;
    image?: string;
};
export type Subject = Base & { description: string; productCount?: number };
export type Mentor = Base & { email: string; phone: string };
export type Bank = Base & { number: string; holder: string; count: number };
export type Session = {
    original?: string;
    id: string;
    title: string;
    mentor: string;
    date: string;
    start: string;
    end: string;
    notes: string;
};
export type Item = Subject & { subject: string; sales: number; price: number };
export type Course = Item & {
    sessionCount: number;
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
    demo: boolean;
    priceChanged?: boolean;
    amount: number;
    proof?: string;
    winner?: string;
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
    customer: string;
    name: string;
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
    status: 'pending' | 'sent' | 'processing' | 'failed' | 'cancelled';
    time: string;
    sent?: string;
    error?: string;
    attempts: number;
    session?: string;
};
export type Activity = [number, string, string, string, string];
export type Data = {
    total: number;
    p: number;
    size: number;
    stats: Record<string, number>;
    notice?: Notice;
    invitation?: Order;
    agenda: {
        id: string;
        course: string;
        name: string;
        mentor: string;
        session: Session;
    }[];
    students: {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        orders: Order[];
        digital: number;
        courses: number;
        spent: number;
        last: string;
    }[];
    overview: {
        metrics: [string, string, number | null][];
        monthly: { month: string; revenue: number; profit: number }[];
        traffic: { name: string; value: number }[];
        products: [string, string, number, number, string][];
        orders: Order[];
        activity: Activity[];
    };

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
export const timeRange = ({ start, end }: Pick<Session, 'start' | 'end'>) =>
    start + '–' + end + (end < start ? ' (+1 hari)' : '');
export const slot = (s: Session) => dateLabel(s.date) + ' · ' + timeRange(s);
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
