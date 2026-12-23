<?php

namespace App\Services;

use App\Models\BankAccount;
use App\Models\CoursePackage;
use App\Models\CourseSession;
use App\Models\DigitalProduct;
use App\Models\DriveInvitation;
use App\Models\Notification;
use App\Models\Order;
use App\Models\ScheduleChange;
use App\Models\Subject;
use App\Models\User;
use App\OrderStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    /** @var array<string,mixed> */
    private array $data = [
        'mentors' => [],
        'subjects' => [],
        'banks' => [],
        'courses' => [],
        'products' => [],
        'changes' => [],
        'notices' => [],
        'orders' => [],
        'students' => [],
        'stats' => [],
        'total' => 0,
    ];

    private string $page;

    private string $filter;

    private string $id;

    /** @param array<string,mixed> $filters */
    public function __construct(private readonly array $filters)
    {
        $this->page = $this->param('page');
        $this->filter = $this->param('filter');
        $this->id = $this->param('id');
    }

    private function param(string $name): string
    {
        $value = $this->filters[$name] ?? null;

        return (string) $value;
    }

    private static function time(mixed $date): string
    {
        return $date ? CarbonImmutable::parse($date, 'UTC')->setTimezone('Asia/Jakarta')->format('Y-m-d\TH:i') : '';
    }

    /** @return array<string,mixed> */
    public static function header(): array
    {
        $queues = Order::whereIn('status', ['pending', 'refund_pending'])
            ->selectRaw("count(case when status = 'pending' and course_package_id is not null then 1 end) as course_pending,
                count(case when status = 'pending' and digital_product_id is not null then 1 end) as digital_pending,
                count(case when status = 'refund_pending' and course_package_id is not null then 1 end) as course_refund,
                count(case when status = 'refund_pending' and digital_product_id is not null then 1 end) as digital_refund")
            ->toBase()->first();

        return ['badges' => [
            'perubahan-jadwal' => ScheduleChange::where('status', 'pending')->count(),
            'akses-drive' => Order::whereNotNull('digital_product_id')->where('status', 'paid')->doesntHave('invitation')->count(),
            'verifikasi-kelas' => (int) $queues->course_pending,
            'verifikasi-produk-digital' => (int) $queues->digital_pending,
            'refund-kelas' => (int) $queues->course_refund,
            'refund-produk-digital' => (int) $queues->digital_refund,
            'notifikasi' => Notification::where('status', 'failed')->count(),
        ],
            'recent' => Notification::with('order:id,order_number')->orderByRaw("case when status='failed' then 0 else 1 end")->latest('id')->limit(4)->get()->map(fn ($n) => self::notice($n, false))];
    }

    /** @return array<string,mixed> */
    public function read(): array
    {
        match ($this->page) {
            'mata-pelajaran', 'mentor', 'rekening-bank' => $this->master(),
            'paket-belajar', 'produk-digital' => $this->catalog(),
            'jadwal-belajar', 'perubahan-jadwal' => $this->schedule(),
            'pesanan', 'pesanan-kelas', 'pesanan-produk-digital', 'verifikasi-kelas', 'verifikasi-produk-digital',
            'refund-kelas', 'refund-produk-digital', 'akses-drive' => $this->orders(),
            'pelajar' => $this->students(),
            'notifikasi' => $this->notices(),
            '' => $this->overview(),
            default => abort(404)
        };

        return $this->data;
    }

    /**
     * @template T of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<covariant T>  $query
     * @param  list<string>  $search
     * @param  array<string,string>  $sort
     * @return Collection<int,T>
     */
    private function listing(Builder $query, array $search, array $sort = [], string $fallback = ''): Collection
    {
        $term = trim($this->param('q'));
        if ($term !== '') {
            $query->where(function ($q) use ($term, $search): void {
                foreach ($search as $column) {
                    $q->orWhere($column, 'like', '%'.$term.'%');
                    if ($column === 'type' && $q->getModel() instanceof Notification) {
                        $q->orWhereIn('type', array_keys(array_filter(Notification::LABELS, fn ($label) => stripos($label, $term) !== false)));
                    }
                }
            });
        }
        $key = $sort[$this->param('sort')] ?? null;
        if ($key) {
            $query->orderBy($key, $this->param('dir') === 'desc' ? 'desc' : 'asc');
        } elseif ($fallback) {
            $query->orderBy($fallback);
        }
        $query->orderByDesc($query->getModel()->qualifyColumn('id'));
        $total = (clone $query)->count();
        $size = in_array($this->page, ['paket-belajar', 'produk-digital', 'perubahan-jadwal', 'jadwal-belajar'], true) ? (in_array($this->param('size'), ['8', '16', '24'], true) ? (int) $this->param('size') : 8) : 10;
        $page = max(1, min((int) $this->param('p'), (int) ceil($total / $size)));
        $this->data['total'] = $total;
        $this->data['size'] = $size;
        $this->data['p'] = $page;

        return $query->forPage($page, $size)->get();
    }

    private function master(): void
    {
        [$kind,$q,$columns,$related] = match ($this->page) {
            'mentor' => [
                'mentors',
                User::where('role', 'mentor')->with('photoFile')->withCount('sessions'),
                ['name', 'email', 'phone'],
                CourseSession::count(),
            ],
            'mata-pelajaran' => [
                'subjects',
                Subject::with('imageFile')->withCount(['products', 'packages']),
                ['name', 'description'],
                CoursePackage::count(),
            ],
            default => ['banks', BankAccount::withCount('orders'), ['bank_name', 'account_number', 'account_holder'], Order::count()]
        };
        $this->data['stats'] = [
            'all' => (clone $q)->count(),
            'active' => (clone $q)->where('is_active', true)->count(),
            'related' => $related,
        ];
        if ($this->filter) {
            $q->where('is_active', $this->filter === 'Aktif');
        }
        $this->data[$kind] = $this->listing($q, [...$columns, 'id'])->map(fn ($r) => ['id' => (string) $r->id, 'active' => $r->is_active, ...match (true) {
            $r instanceof User => [
                'name' => $r->name,
                'email' => $r->email,
                'phone' => $r->phone ?? '',
                'image' => $r->photoFile?->url(),
                'count' => $r->sessions_count,
            ],
            $r instanceof Subject => [
                'name' => $r->name,
                'description' => $r->description ?? '',
                'image' => $r->imageFile?->url(),
                'count' => $r->packages_count,
                'productCount' => $r->products_count,
            ],
            default => [
                'name' => $r->bank_name,
                'number' => $r->account_number,
                'holder' => $r->account_holder,
                'count' => $r->orders_count,
            ]
        }]);
    }

    private function mentors(): void
    {
        $this->data['mentors'] = User::where('role', 'mentor')->orderBy('name')->get(['id', 'name', 'is_active'])->map(fn ($m) => ['id' => (string) $m->id, 'name' => $m->name, 'active' => $m->is_active]);
    }

    /** @return array<string,mixed> */
    private static function session(CourseSession $s): array
    {
        $time = self::time($s->starts_at);

        return [
            'id' => (string) $s->id,
            'title' => $s->title ?? 'Pertemuan '.$s->session_number,
            'mentor' => (string) $s->mentor_id,
            'date' => substr($time, 0, 10),
            'start' => substr($time, 11),
            'end' => substr(self::time($s->ends_at), 11),
            'notes' => $s->notes ?? '',
            'original' => ScheduleService::revision($s),
        ];
    }

    private function catalog(): void
    {
        $digital = $this->page === 'produk-digital';
        $form = in_array($this->param('action'), ['create', 'edit'], true);
        $this->data['subjects'] = Subject::orderBy('name')->get(['id', 'name', 'is_active'])->map(fn ($s) => ['id' => (string) $s->id, 'name' => $s->name, 'active' => $s->is_active]);
        if ($form && ! $digital) {
            $this->mentors();
        }
        $q = $digital ? DigitalProduct::query() : CoursePackage::query();
        $table = $digital ? 'digital_products' : 'course_packages';
        $q->with($digital ? 'imageFile' : 'subject.imageFile')->withCount(['orders' => fn ($orders) => $orders->where('status', 'paid')]);
        if (! $digital) {
            $q->withCount('sessions');
            if ($form) {
                $q->with(['sessions' => fn ($sessions) => $sessions->orderBy('session_number')]);
            }
        }
        if ($form) {
            $rows = $q->whereKey((int) $this->id)->get();
        } else {
            $this->data['stats'] = [
                'all' => (clone $q)->count(),
                'active' => (clone $q)->where('is_active', true)->count(),
                'special' => $digital ? DigitalProduct::where('type', 'video')->count() : Order::whereNotNull('course_package_id')->where('status', 'paid')->count(),
                'related' => $digital ? Order::whereNotNull('digital_product_id')->where('status', 'paid')->count() : CourseSession::count(),
            ];
            $q->leftJoin('subjects', 'subjects.id', "$table.subject_id")->addSelect(DB::raw("CASE WHEN $table.is_active=1 THEN 1 ELSE 0 END as active_sort"));
            $rows = $this->listing($q, ["$table.name", "$table.id", 'subjects.name', ...($digital ? ['type'] : [])], [
                'Paket' => "$table.name",
                'Produk' => "$table.name",
                'Mata pelajaran' => 'subjects.name',
                'Status' => 'active_sort',
                ...($digital ? ['Harga' => 'price', 'Jenis' => 'type', 'Penjualan' => 'orders_count'] : [
                    'Harga dasar' => 'base_price',
                    'Peserta dasar' => 'included_students',
                    'Biaya tambahan' => 'extra_student_price',
                    'Pertemuan' => 'sessions_count',
                ]),
            ]);
        }
        $this->data[$digital ? 'products' : 'courses'] = $rows->toBase()->map(fn ($r) => self::item($r, $form));
    }

    /** @return array<string,mixed> */
    private static function item(CoursePackage|DigitalProduct $r, bool $form): array
    {
        return [
            'id' => (string) $r->id,
            'subject' => (string) $r->subject_id,
            'name' => $r->name,
            'description' => $form ? $r->description : '',
            'active' => $r->is_active,
            'image' => ($r instanceof CoursePackage ? $r->subject : $r)->imageFile?->url(),
            'sales' => $r->orders_count,
            ...($r instanceof DigitalProduct ? [
                'price' => $r->price,
                'format' => $r->type === 'pdf' ? 'PDF' : 'Video',
                'drive' => $form ? $r->drive_url : '',
            ] : [
                'price' => $r->base_price,
                'included' => $r->included_students,
                'extra' => $r->extra_student_price,
                'sessionCount' => $r->sessions_count,
                'sessions' => $form ? $r->sessions->map(self::session(...)) : [],
            ]),
        ];
    }

    private function schedule(): void
    {
        $this->mentors();
        if ($this->page === 'perubahan-jadwal') {
            $q = ScheduleChange::select('schedule_changes.*')->join('orders', 'orders.id', 'schedule_changes.order_id')->with('courseSession');
            $this->data['stats'] = ScheduleChange::groupBy('status')->selectRaw('status, count(*) as n')->pluck('n', 'status');
            $q->addSelect('orders.customer_name', 'orders.item_name');
            if ($this->filter) {
                $q->where('schedule_changes.status', [
                    'Menunggu' => 'pending',
                    'Disetujui' => 'approved',
                    'Ditolak' => 'rejected',
                    'Dibatalkan' => 'cancelled',
                ][$this->filter] ?? '');
            }
            $this->data['changes'] = $this->listing($q, ['reason', 'customer_name', 'item_name'], [
                'Pemesan' => 'customer_name',
                'Semula' => 'old_starts_at',
                'Usulan' => 'new_starts_at',
                'Diajukan' => 'schedule_changes.created_at',
            ])->map(function (ScheduleChange $c): array {

                $s = $c->courseSession ?? throw new \LogicException;
                $base = self::session($s);
                $slot = fn (string $prefix) => array_replace($base, [
                    'date' => substr(self::time($c->{$prefix.'_starts_at'}), 0, 10),
                    'start' => substr(self::time($c->{$prefix.'_starts_at'}), 11),
                    'end' => substr(self::time($c->{$prefix.'_ends_at'}), 11),
                    'mentor' => (string) $c->{$prefix.'_mentor_id'},
                ]);

                return [
                    'id' => (string) $c->id,
                    'course' => (string) $s->course_package_id,
                    'session' => (string) $s->id,
                    'old' => $slot('old'),
                    'next' => $slot('new'),
                    'reason' => $c->reason,
                    'admin' => $c->initiated_by_admin,
                    'note' => $c->admin_notes,
                    'status' => $c->status,
                    'time' => self::time($c->created_at),
                    'customer' => $c->getAttribute('customer_name'),
                    'name' => $c->getAttribute('item_name'),
                ];
            });

            return;
        }
        $today = now('Asia/Jakarta')->startOfDay()->utc();
        $this->data['stats'] = [
            'all' => CourseSession::count(),
            'today' => CourseSession::whereBetween('starts_at', [$today, $today->addDay()->subSecond()])->count(),
            'mentors' => CourseSession::distinct()->count('mentor_id'),
        ];
        $q = CourseSession::select('course_sessions.*', 'course_packages.name as package_name', 'users.name as mentor_name')->join('course_packages', 'course_packages.id', 'course_sessions.course_package_id')->join('users', 'users.id', 'course_sessions.mentor_id');
        if ($this->param('paket')) {
            $q->where('course_package_id', (int) $this->param('paket'));
        }
        if ($this->param('mentor')) {
            $q->where('mentor_id', (int) $this->param('mentor'));
        }
        if ($this->param('view') === 'Kalender') {
            $month = $this->param('month') ?: now('Asia/Jakarta')->format('Y-m');
            $from = CarbonImmutable::parse($month.'-01', 'Asia/Jakarta');
            $sessions = $q->where('starts_at', '>=', $from->utc())->where('starts_at', '<', $from->addMonth()->utc())->orderBy('starts_at')->get();
        } else {
            if ($date = $this->param('date')) {
                $start = CarbonImmutable::parse($date, 'Asia/Jakarta')->utc();
                $q->whereBetween('starts_at', [$start, $start->addDay()->subSecond()]);
            }
            $sessions = $this->listing($q, ['course_packages.name', 'users.name', 'title', 'notes'], [
                'Paket' => 'course_packages.name',
                'Pertemuan' => 'title',
                'Tanggal' => 'starts_at',
                'Waktu' => 'starts_at',
                'Mentor' => 'users.name',
            ], 'starts_at');
        }
        $this->data['courses'] = CoursePackage::orderBy('name')->get(['id', 'name'])->map(fn ($c) => ['id' => (string) $c->id, 'name' => $c->name]);
        $this->data['agenda'] = $sessions->map(fn ($s) => [
            'id' => (string) $s->id,
            'course' => (string) $s->course_package_id,
            'name' => $s->getAttribute('package_name'),
            'mentor' => $s->getAttribute('mentor_name'),
            'session' => self::session($s),
        ]);
    }

    /** @return array<string,mixed> */
    private static function order(Order $o): array
    {
        return [
            'id' => $o->order_number,
            'demo' => $o->is_demo,
            'item' => (string) ($o->course_package_id ?? $o->digital_product_id),
            'course' => $o->course_package_id !== null,
            'name' => $o->item_name,
            'price' => $o->base_price,
            'students' => $o->student_count ?? 0,
            'included' => $o->included_students ?? 0,
            'extra' => $o->extra_student_price ?? 0,
            'amount' => $o->total_price,
            'customer' => $o->customer_name,
            'email' => $o->customer_email,
            'phone' => $o->customer_whatsapp ?? '',
            'status' => $o->status,
            'time' => self::time($o->payment_submitted_at),
            'reviewed' => self::time($o->reviewed_at),
            'bank' => (string) $o->bank_account_id,
            'reason' => $o->rejection_reason,
            'invited' => $o->relationLoaded('invitation') ? self::time($o->invitation?->invited_at) : '',
        ];
    }

    private function orders(): void
    {
        $q = Order::with('invitation');
        if (str_ends_with($this->page, '-kelas')) {
            $q->whereNotNull('course_package_id');
        } elseif (str_ends_with($this->page, '-produk-digital')) {
            $q->whereNotNull('digital_product_id');
        }

        $drive = $this->page === 'akses-drive';
        if ($drive) {
            $q->whereNotNull('digital_product_id')->where('status', 'paid');
        } elseif ($this->id) {
            $o = $q->with([
                'bankAccount',
                'refund.refundProofFile',
                'coursePackage.sessions',
                'coursePackage.subject.imageFile',
                'digitalProduct.imageFile',
                'paymentProofFile',
            ])->where('order_number', $this->id)->firstOrFail();
            $r = $o->refund;
            $course = $o->coursePackage;
            $winner = $course?->paidOrder;
            $this->data['orders'] = [[
                ...self::order($o),
                'proof' => $o->paymentProofFile?->url(),
                'priceChanged' => ($course ? Order::total($course->base_price, (int) $o->student_count, $course->included_students, $course->extra_student_price) : $o->digitalProduct?->price) !== $o->total_price,
                'winner' => $winner?->order_number,
                'refund' => $r ? [
                    'time' => self::time($r->refunded_at),
                    'amount' => $r->amount,
                    'reason' => $r->reason,
                    'file' => $r->refundProofFile?->original_name,
                    'image' => $r->refundProofFile?->url(),
                ] : null,
            ]];
            $bank = $o->bankAccount;
            $this->data['banks'] = [[
                'id' => (string) $bank?->id,
                'active' => $bank?->is_active,
                'name' => $bank?->bank_name,
                'holder' => $bank?->account_holder,
                'number' => $bank?->account_number,
            ]];
            if ($course) {
                $this->mentors();
                $this->data['courses'] = [[
                    'id' => (string) $course->id,
                    'name' => $course->name,
                    'sessions' => $course->sessions->sortBy('session_number')->values()->map(self::session(...)),
                    'image' => $course->subject->imageFile?->url(),
                ]];
            } else {
                $this->data['products'] = [['id' => (string) $o->digital_product_id, 'image' => $o->digitalProduct?->imageFile?->url()]];
            }

            return;
        } elseif (str_starts_with($this->page, 'refund-')) {
            $q->whereIn('status', ['refunded', 'refund_pending']);
        } elseif (str_starts_with($this->page, 'verifikasi-')) {
            $q->where('status', 'pending');
        }
        $stats = ['all' => (clone $q)->count()];
        if ($drive) {
            $stats['invited'] = (clone $q)->has('invitation')->count();
            $stats['today'] = DriveInvitation::where('invited_at', '>=', now('Asia/Jakarta')->startOfDay()->utc())->count();
            if ($this->filter === 'Menunggu undangan') {
                $q->doesntHave('invitation');
            }
            if ($this->filter === 'Sudah diundang') {
                $q->has('invitation');
            }
            if ($this->id) {
                $item = Order::whereNotNull('digital_product_id')->where('status', 'paid')->where('order_number', $this->id)->with(['invitation', 'digitalProduct'])->firstOrFail();
                $this->data['invitation'] = self::order($item);
                $this->data['products'] = [['id' => (string) $item->digital_product_id, 'drive' => $item->digitalProduct?->drive_url]];
            }
        } else {
            if (str_starts_with($this->page, 'verifikasi-')) {
                $stats['buyers'] = (clone $q)->distinct()->count('customer_email');
                $stats['banks'] = (clone $q)->distinct()->count('bank_account_id');
            }
            foreach ((clone $q)->groupBy('status')->selectRaw('status,count(*) as n,sum(total_price) as amount')->get() as $row) {
                $stats[$row->status] = (int) $row->getAttribute('n');
                $stats['sum_'.$row->status] = (int) $row->getAttribute('amount');
            }
            foreach (OrderStatus::cases() as $status) {
                if ($status->label() === $this->filter) {
                    $q->where('status', $status->value);
                }
            }
        }
        $this->data['stats'] = $stats;
        $rows = $this->listing($q, ['order_number', 'customer_name', 'customer_email', 'item_name']);
        $this->data['orders'] = $rows->map(self::order(...));
        if (! $drive) {
            $this->data['banks'] = BankAccount::whereKey($rows->pluck('bank_account_id'))->get()->map(fn ($b) => ['id' => (string) $b->id, 'name' => $b->bank_name]);
        }
    }

    private function students(): void
    {
        $summary = DB::table('orders')->selectRaw("lower(trim(customer_email)) as email,min(created_at) as first_at,max(created_at) as last_at, count(*) as n,sum(case when status='paid' and course_package_id is not null then 1 else 0 end) as courses,sum(case when status='paid' and digital_product_id is not null then 1 else 0 end) as digital,sum(case when status='paid' then total_price else 0 end) as spent")->groupByRaw('lower(trim(customer_email))');
        $all = DB::query()->fromSub($summary, 'buyers');
        $this->data['stats'] = [
            'all' => (clone $all)->count(),
            'courses' => (clone $all)->where('courses', '>', 0)->count(),
            'new' => (clone $all)->where('first_at', '>=', now('Asia/Jakarta')->startOfMonth()->utc())->count(),
            'average' => (int) round((float) Order::where('status', 'paid')->avg('total_price')),
        ];
        if ($this->filter === 'Pembeli kursus') {
            $all->where('courses', '>', 0);
        }
        if ($this->filter === 'Pembeli digital') {
            $all->where('digital', '>', 0);
        }
        if ($this->filter === 'Belum lunas') {
            $all->where('courses', 0)->where('digital', 0);
        }
        $term = $this->param('q');
        if ($term !== '') {
            $all->whereIn('email', DB::table('orders')->selectRaw('lower(trim(customer_email))')->whereAny(['customer_name', 'customer_email', 'customer_whatsapp'], 'like', "%$term%"));
        }
        $p = $all->orderByDesc('last_at')->orderBy('email')->paginate(10, ['*'], 'p', max(1, (int) $this->param('p')));
        $this->data['total'] = $p->total();
        $this->data['p'] = $p->currentPage();
        $this->data['size'] = 10;
        $history = Order::whereIn(DB::raw('lower(trim(customer_email))'), $p->pluck('email'))->latest()->orderByDesc('id')->get()->groupBy(fn ($o) => mb_strtolower(trim($o->customer_email)));
        $this->data['students'] = $p->getCollection()->map(function ($row) use ($history): array {
            $list = $history->get($row->email);

            return [
                'id' => $row->email,
                'name' => $list->first()->customer_name,
                'email' => $row->email,
                'phone' => $list->firstWhere('customer_whatsapp', '!=', null)?->customer_whatsapp,
                'last' => self::time($row->last_at),
                'courses' => (int) $row->courses,
                'digital' => (int) $row->digital,
                'spent' => (int) $row->spent,
                'orders' => $list->map(self::order(...)),
            ];
        });
    }

    /** @return array<string,mixed> */
    private static function notice(Notification $n, bool $detail): array
    {
        return [
            'id' => (string) $n->id,
            'order' => $n->order?->order_number,
            'channel' => $n->channel === 'email' ? 'Email' : 'WhatsApp',
            'type' => Notification::LABELS[$n->type],
            'recipient' => $n->recipient,
            'time' => self::time($n->scheduled_at),
            'sent' => self::time($n->sent_at),
            'status' => $n->status,
            'attempts' => $n->attempts,
            'error' => $n->error_message,
            'message' => $detail ? preg_replace('/Kode akses jadwal:.*/i', 'Kode akses jadwal: [privat]', $n->message_encrypted) : '',
        ];
    }

    private function notices(): void
    {
        $q = Notification::with('order:id,order_number')->select('notifications.*')->join('orders', 'orders.id', 'notifications.order_id');
        $this->data['stats'] = Notification::groupBy('status')->selectRaw('status,count(*) as n')->pluck('n', 'status');
        if ($this->id) {
            $this->data['notice'] = self::notice(Notification::findOrFail((int) $this->id), true);
        }
        $state = [
            'Terkirim' => 'sent',
            'Terjadwal' => 'pending',
            'Diproses' => 'processing',
            'Gagal' => 'failed',
            'Dibatalkan' => 'cancelled',
        ][$this->filter] ?? null;
        if ($state) {
            $q->where('notifications.status', $state);
        }
        if ($channel = $this->param('channel')) {
            $q->where('channel', strtolower($channel));
        }
        $this->data['notices'] = $this->listing($q, ['recipient', 'order_number', 'type'], ['Jadwal' => 'scheduled_at'])->map(fn ($n) => self::notice($n, false));
    }

    private function overview(): void
    {
        $month = now('Asia/Jakarta')->startOfMonth();
        $since = $month->subMonths(11)->utc();
        $dates = DB::getDriverName() === 'mysql' ? "date_format(date_add(reviewed_at,interval 7 hour),'%Y-%m')" : "strftime('%Y-%m',reviewed_at,'+7 hours')";
        $revenue = Order::where('status', 'paid')->where('reviewed_at', '>=', $since)->selectRaw("$dates as period,sum(case when course_package_id is not null then total_price else 0 end) as course,sum(case when digital_product_id is not null then total_price else 0 end) as digital")->groupBy('period')->get()->keyBy('period');
        $monthly = [];
        for ($i = 11; $i >= 0; $i--) {
            $date = $month->subMonths($i);
            $row = $revenue->get($date->format('Y-m'));
            $monthly[] = [
                'month' => ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][$date->month - 1],
                'revenue' => (int) $row?->getAttribute('course'),
                'profit' => (int) $row?->getAttribute('digital'),
            ];
        }
        $stats = [];
        foreach ([$month, $month->subMonth()] as $index => $m) {
            $from = $m->utc();
            $to = $m->addMonth()->utc()->subSecond();
            $q = Order::whereBetween('created_at', [$from, $to]);
            $count = (clone $q)->count();
            $new = DB::query()->fromSub(DB::table('orders')->groupByRaw('lower(trim(customer_email))')->selectRaw('min(created_at) as first_at'), 'buyers')->whereBetween('first_at', [$from, $to])->count();
            $stats[] = [
                ($monthly[11 - $index]['revenue'] + $monthly[11 - $index]['profit']) / 1000,
                $new,
                $count,
                $count ? round(100 * $q->where('status', 'refunded')->count() / $count, 1) : 0,
            ];
        }
        $metrics = [];
        foreach (['Pendapatan (ribu Rp)', 'Pelajar baru', 'Total pesanan', 'Tingkat refund'] as $k => $label) {
            $v = $stats[0][$k];
            $prev = $stats[1][$k];
            $change = $prev ? round(100 * ($v - $prev) / $prev, 1) : ($v ? null : 0);
            $metrics[] = [$label, number_format($v, $k === 3 ? 1 : 0, ',', '.').($k === 3 ? '%' : ''), $change];
        }
        $counts = Order::groupBy('status')->selectRaw('status,count(*) as n')->pluck('n', 'status');
        $traffic = array_map(fn ($s) => ['name' => $s->label(), 'value' => (int) $counts->get($s->value, 0)], OrderStatus::cases());
        $products = Order::with(['coursePackage.subject.imageFile', 'digitalProduct.imageFile'])->where('status', 'paid')->where('reviewed_at', '>=', $month->startOfYear()->utc())->groupBy('course_package_id', 'digital_product_id')->selectRaw('course_package_id,digital_product_id,count(*) as n,sum(total_price) as gross,max(item_name) as title')->orderByDesc('gross')->orderBy('course_package_id')->orderBy('digital_product_id')->limit(5)->get()->map(fn ($o) => [
            $o->getAttribute('title'),
            $o->course_package_id ? 'Kursus' : 'Digital',
            (int) $o->getAttribute('n'),
            (int) $o->getAttribute('gross'),
            $o->coursePackage?->subject->imageFile?->url() ?? $o->digitalProduct?->imageFile?->url() ?? asset('admin/prd9.svg'),
        ]);
        $orders = Order::latest()->orderByDesc('id')->limit(6)->get()->map(self::order(...));
        $events = DB::table('orders')->selectRaw("created_at as stamp,customer_name as actor,'memesan' as action,item_name as target")
            ->unionAll(DB::table('orders')->whereNotNull('reviewed_at')->selectRaw("reviewed_at,'Admin', 'memeriksa pembayaran',order_number"))
            ->unionAll(DB::table('schedule_changes')->join('orders', 'orders.id', 'schedule_changes.order_id')->selectRaw("schedule_changes.created_at,case when initiated_by_admin then 'Admin' else customer_name end,'mengubah atau mengusulkan jadwal',item_name"))
            ->unionAll(DB::table('refunds')->join('orders', 'orders.id', 'refunds.order_id')->selectRaw("refunded_at,'Admin', 'mencatat refund',order_number"))
            ->unionAll(DB::table('drive_invitations')->join('orders', 'orders.id', 'drive_invitations.order_id')->selectRaw("invited_at,'Admin', 'mencatat undangan Drive',order_number"));
        $activity = DB::query()->fromSub($events, 'events')->orderByDesc('stamp')->limit(6)->get()->map(fn ($r, $i) => [
            $i + 12,
            $r->actor,
            $r->action,
            $r->target,
            CarbonImmutable::parse($r->stamp)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
        ]);
        $this->data['overview'] = compact('metrics', 'traffic', 'monthly', 'products', 'orders', 'activity');
    }
}
