import { useAdmin } from './store';
import {
    ArrowLeft,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Ellipsis,
    ImagePlus,
    Search,
    SlidersHorizontal,
    X,
    type LucideIcon,
} from 'lucide-react';
import {
    useRef,
    useEffect,
    useState,
    type ReactNode,
    type InputHTMLAttributes,
} from 'react';
import { toast } from 'sonner';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function Header({
    title,
    description,
    children,
    back,
    badge,
}: {
    title: string;
    description: string;
    children?: ReactNode;
    back?: () => void;
    badge?: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
                {back && (
                    <Button
                        aria-label="Kembali"
                        size="icon"
                        variant="ghost"
                        onClick={back}
                    >
                        <ArrowLeft />
                    </Button>
                )}
                <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            {title}
                        </h1>
                        {badge}
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">{children}</div>
        </div>
    );
}

type Metric = [string, string | number, LucideIcon?, string?];
export function Stats({ items }: { items: Metric[] }) {
    const colors = [
        'bg-blue-500/10 text-blue-500',
        'bg-emerald-500/10 text-emerald-500',
        'bg-amber-500/10 text-amber-500',
        'bg-rose-500/10 text-rose-500',
    ];
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map(([label, value, Icon, hint], i) => (
                <div
                    key={label}
                    className="flex min-w-0 items-center gap-3 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10"
                >
                    {Icon && !hint && (
                        <span
                            className={cn(
                                'grid size-11 shrink-0 place-items-center rounded-xl',
                                colors[i],
                            )}
                        >
                            <Icon className="size-5" />
                        </span>
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                            {label}
                            {hint && Icon && <Icon className="size-4" />}
                        </p>
                        <p
                            title={String(value)}
                            className={cn(
                                'truncate font-semibold tracking-tight tabular-nums',
                                Icon ? 'mt-0.5 text-2xl' : 'mt-2 text-3xl',
                                String(value).length > 9 &&
                                    'text-xl xl:text-2xl',
                            )}
                        >
                            {value}
                        </p>
                        {hint && (
                            <p className="mt-1 truncate text-xs text-muted-foreground">
                                {hint}
                            </p>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
export function Card({
    title,
    summary,
    children,
}: {
    title: string;
    summary?: string;
    children: ReactNode;
}) {
    return (
        <section className="min-w-0 space-y-4 rounded-xl bg-card p-4 text-sm text-card-foreground ring-1 ring-foreground/10">
            <div className="space-y-1">
                <h2 className="text-base leading-snug font-medium">{title}</h2>
                {summary && <p className="text-muted-foreground">{summary}</p>}
            </div>
            {children}
        </section>
    );
}
export function Badge({
    children,
    tone = 'gray',
}: {
    children: ReactNode;
    tone?: 'green' | 'amber' | 'red' | 'blue' | 'gray';
}) {
    const colors = {
        green: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
        amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
        red: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
        blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
        gray: 'bg-muted text-muted-foreground',
    };
    return (
        <span
            className={cn(
                'inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
                colors[tone],
            )}
        >
            {children}
        </span>
    );
}
export function Identity({
    name,
    sub,
    image,
    round = false,
}: {
    name: string;
    sub?: string;
    image?: string;
    round?: boolean;
}) {
    return (
        <div className="flex min-w-0 items-center gap-2.5">
            <span
                aria-hidden="true"
                className={cn(
                    'grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary/5 text-xs font-semibold text-primary ring-1 ring-foreground/10',
                    round && 'rounded-full',
                )}
            >
                {image ? (
                    <img
                        className="size-full object-cover"
                        src={image}
                        alt=""
                    />
                ) : (
                    name
                        .split(' ')
                        .slice(0, 2)
                        .map((s) => s[0])
                        .join('')
                        .toUpperCase()
                )}
            </span>
            <span className="grid min-w-0">
                <span className="truncate font-medium">{name}</span>
                {sub && (
                    <span className="truncate text-xs text-muted-foreground">
                        <bdi>{sub}</bdi>
                    </span>
                )}
            </span>
        </div>
    );
}
export function Actions({
    name,
    items,
}: {
    name: string;
    items: [string, () => void][];
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost" aria-label={'Aksi ' + name}>
                    <Ellipsis className="rotate-90" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {items.map(([label, onSelect]) => (
                    <DropdownMenuItem key={label} onSelect={() => onSelect()}>
                        {label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
export function Tabs({
    value,
    items,
    onChange,
}: {
    value: string;
    items: string[];
    onChange: (s: string) => void;
}) {
    return (
        <div className="flex max-w-full gap-0.5 overflow-x-auto rounded-lg bg-muted p-1">
            {items.map((item) => (
                <button
                    type="button"
                    className="shrink-0 rounded-md px-2.5 py-1 text-sm font-medium text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
                    aria-pressed={item === value}
                    key={item}
                    onClick={() => onChange(item)}
                >
                    {item}
                </button>
            ))}
        </div>
    );
}
export function Filter({
    value,
    label,
    items,
    onChange,
}: {
    value: string;
    label: string;
    items: string[];
    onChange: (s: string) => void;
}) {
    return (
        <Choice
            label={label}
            inline
            empty={label}
            value={value}
            onValueChange={onChange}
        >
            {items.map((item) => (
                <SelectItem key={item} value={item}>
                    {item}
                </SelectItem>
            ))}
        </Choice>
    );
}
type Column<T> = {
    label: string;
    cell: (row: T) => ReactNode;
    sort?: (row: T) => number | string;
    right?: boolean;
};
export function List<T extends { id: string }>({
    rows,
    columns,
    style = 'orders',
    placeholder = 'Cari…',
    filter,
    actions,
    count = 'data',
    selection,
}: {
    rows: T[];
    columns: Column<T>[];
    style?: 'master' | 'products' | 'orders' | 'customers';
    placeholder?: string;
    filter?: ReactNode;
    actions?: (row: T) => ReactNode;
    count?: string;
    selection?: { ids: string[]; set: (ids: string[]) => void };
}) {
    const products = style === 'products',
        master = style === 'master',
        orders = style === 'orders';
    const { data, query: params, update } = useAdmin();
    const [query, setQuery] = useState(params.get('q') ?? '');
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const [hidden, setHidden] = useState<string[]>([]);
    const sort = {
        key: params.get('sort'),
        dir: params.get('dir') === 'desc' ? -1 : 1,
    };
    const current = data.p,
        size = data.size,
        pages = Math.max(1, Math.ceil(data.total / size));
    const start = (current - 1) * size,
        shown = rows;
    const setPage = (p: number) => update({ p });
    const visible = columns.filter((c) => !hidden.includes(c.label));
    const all =
        shown.length > 0 && shown.every((r) => selection?.ids.includes(r.id));
    const input = (
        <label
            className={cn(
                'flex h-9 w-full items-center gap-2 rounded-lg border border-input px-3 focus-within:ring-2 focus-within:ring-ring/50 sm:w-80',
                products && 'sm:w-60',
            )}
        >
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
                type="search"
                aria-label={placeholder}
                placeholder={placeholder}
                className="w-full min-w-0 text-sm outline-none"
                value={query}
                onChange={(e) => {
                    const q = e.target.value;
                    setQuery(q);
                    clearTimeout(timer.current);
                    timer.current = setTimeout(() => update({ q }), 280);
                }}
            />
        </label>
    );
    return (
        <section
            className={cn(
                'min-w-0 space-y-4 text-sm',
                !products &&
                    'overflow-hidden rounded-xl bg-card py-4 ring-1 ring-foreground/10',
            )}
        >
            <div
                className={cn(
                    'flex flex-wrap items-center gap-3',
                    !products && 'px-6',
                    orders && 'justify-between',
                )}
            >
                {!orders && input}
                {filter}
                {orders && input}
                {products ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="ml-auto">
                                <SlidersHorizontal />
                                Kolom
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {columns.slice(1).map((c) => (
                                <DropdownMenuCheckboxItem
                                    key={c.label}
                                    checked={!hidden.includes(c.label)}
                                    onSelect={(e) => e.preventDefault()}
                                    onCheckedChange={(show) =>
                                        setHidden(
                                            show
                                                ? hidden.filter(
                                                      (v) => v !== c.label,
                                                  )
                                                : [...hidden, c.label],
                                        )
                                    }
                                >
                                    {c.label}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : (
                    !orders && (
                        <span className="ml-auto text-muted-foreground">
                            {data.total} {count}
                        </span>
                    )
                )}
            </div>
            <div
                className={cn(
                    'overflow-x-auto',
                    products && 'rounded-lg border',
                )}
            >
                <table className="w-full text-left text-sm whitespace-nowrap [&_tbody_tr:last-child]:border-0 [&_td]:p-2 [&_th]:h-10 [&_th]:px-2 [&_th]:font-medium [&_tr]:border-b [&_tr]:transition-colors [&_tr:hover]:bg-muted/50 [&_tr>:first-child]:pl-4 [&_tr>:last-child]:pr-4">
                    <thead className={products ? 'bg-muted/50' : ''}>
                        <tr>
                            {selection && (
                                <th>
                                    <input
                                        type="checkbox"
                                        aria-label="Pilih halaman ini"
                                        checked={all}
                                        disabled={!shown.length}
                                        onChange={() =>
                                            selection.set(
                                                all
                                                    ? selection.ids.filter(
                                                          (id) =>
                                                              !shown.some(
                                                                  (r) =>
                                                                      r.id ===
                                                                      id,
                                                              ),
                                                      )
                                                    : [
                                                          ...new Set([
                                                              ...selection.ids,
                                                              ...shown.map(
                                                                  (r) => r.id,
                                                              ),
                                                          ]),
                                                      ],
                                            )
                                        }
                                    />
                                </th>
                            )}
                            {visible.map((c) => (
                                <th
                                    key={c.label}
                                    className={c.right ? 'text-right' : ''}
                                    aria-sort={
                                        c.label === sort.key
                                            ? sort.dir === 1
                                                ? 'ascending'
                                                : 'descending'
                                            : undefined
                                    }
                                >
                                    {c.sort ? (
                                        <button
                                            className="inline-flex items-center gap-1"
                                            onClick={() => {
                                                update({
                                                    sort: c.label,
                                                    dir:
                                                        c.label === sort.key &&
                                                        sort.dir === 1
                                                            ? 'desc'
                                                            : 'asc',
                                                });
                                            }}
                                        >
                                            {c.label}
                                            {sort.key === c.label ? (
                                                sort.dir === 1 ? (
                                                    <ArrowUp size={13} />
                                                ) : (
                                                    <ArrowDown size={13} />
                                                )
                                            ) : (
                                                <ArrowUpDown
                                                    className="text-muted-foreground"
                                                    size={13}
                                                />
                                            )}
                                        </button>
                                    ) : (
                                        c.label
                                    )}
                                </th>
                            ))}
                            {actions && (
                                <th className="text-right">
                                    {master ? (
                                        'Aksi'
                                    ) : (
                                        <span className="sr-only">Aksi</span>
                                    )}
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((row) => (
                            <tr key={row.id}>
                                {selection && (
                                    <td>
                                        <input
                                            type="checkbox"
                                            aria-label={'Pilih ' + row.id}
                                            checked={selection.ids.includes(
                                                row.id,
                                            )}
                                            onChange={(e) =>
                                                selection.set(
                                                    e.target.checked
                                                        ? [
                                                              ...selection.ids,
                                                              row.id,
                                                          ]
                                                        : selection.ids.filter(
                                                              (v) =>
                                                                  v !== row.id,
                                                          ),
                                                )
                                            }
                                        />
                                    </td>
                                )}
                                {visible.map((c) => (
                                    <td
                                        key={c.label}
                                        className={
                                            c.right
                                                ? 'text-right tabular-nums'
                                                : ''
                                        }
                                    >
                                        {c.cell(row)}
                                    </td>
                                ))}
                                {actions && (
                                    <td className="text-right">
                                        {actions(row)}
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {!shown.length && (
                <p
                    className="p-8 text-center text-muted-foreground"
                    role="status"
                >
                    Tidak ada data yang sesuai.
                </p>
            )}
            {(products || !master || pages > 1) && (
                <div
                    className={cn(
                        'flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground',
                        !products && 'px-6',
                    )}
                >
                    <span>
                        {data.total
                            ? `Menampilkan ${start + 1}–${start + shown.length} dari ${data.total}`
                            : '0 data'}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                        {products && (
                            <>
                                <span>Baris per halaman</span>
                                <Choice
                                    inline
                                    label="Baris per halaman"
                                    size="sm"
                                    value={String(size)}
                                    onValueChange={(size) => update({ size })}
                                >
                                    {[8, 16, 24].map((n) => (
                                        <SelectItem key={n} value={String(n)}>
                                            {n}
                                        </SelectItem>
                                    ))}
                                </Choice>
                                <Button
                                    size="icon"
                                    className="size-8"
                                    variant="outline"
                                    aria-label="Halaman pertama"
                                    disabled={current === 1}
                                    onClick={() => setPage(1)}
                                >
                                    <ChevronsLeft />
                                </Button>
                            </>
                        )}
                        <Button
                            variant="outline"
                            className="size-8"
                            size="icon"
                            aria-label="Sebelumnya"
                            disabled={current === 1}
                            onClick={() => setPage(current - 1)}
                        >
                            <ChevronLeft />
                        </Button>
                        <span>
                            {current} / {pages}
                        </span>
                        <Button
                            variant="outline"
                            className="size-8"
                            size="icon"
                            aria-label="Berikutnya"
                            disabled={current === pages}
                            onClick={() => setPage(current + 1)}
                        >
                            <ChevronRight />
                        </Button>
                        {products && (
                            <Button
                                size="icon"
                                variant="outline"
                                className="size-8"
                                aria-label="Halaman terakhir"
                                disabled={current === pages}
                                onClick={() => setPage(pages)}
                            >
                                <ChevronsRight />
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}
export function Modal({
    title,
    description,
    close,
    children,
    submit,
    label = 'Simpan',
}: {
    title: string;
    description: ReactNode;
    close: () => void;
    children: ReactNode;
    submit?: (form: FormData) => void;
    label?: string;
}) {
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) close();
            }}
        >
            <DialogContent className="max-h-[90dvh] overflow-y-auto p-5">
                <DialogHeader className="pr-6 text-left">
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                {submit ? (
                    <form
                        className="space-y-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            submit(new FormData(e.currentTarget));
                        }}
                    >
                        {children}
                        <DialogFooter className="border-t pt-4">
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    Batal
                                </Button>
                            </DialogClose>
                            <Button type="submit">{label}</Button>
                        </DialogFooter>
                    </form>
                ) : (
                    children
                )}
            </DialogContent>
        </Dialog>
    );
}
export function Field({
    label,
    ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
    return (
        <label className="grid min-w-0 gap-2 text-sm font-medium">
            {label}
            <Input
                required
                maxLength={255}
                pattern={
                    !props.type || props.type === 'text'
                        ? String.raw`.*\S.*`
                        : undefined
                }
                {...props}
            />
        </label>
    );
}
export function Choice({
    label,
    children,
    inline,
    empty,
    placeholder,
    size,
    value,
    onValueChange,
    ...props
}: React.ComponentProps<typeof Select> & {
    label: string;
    inline?: boolean;
    empty?: string;
    placeholder?: string;
    size?: 'sm';
}) {
    const select = (
        <Select
            required={!empty && !inline}
            {...props}
            value={empty && !value ? '__empty__' : value}
            onValueChange={(next) =>
                onValueChange?.(next === '__empty__' ? '' : next)
            }
        >
            <SelectTrigger
                aria-label={label}
                size={size}
                className={inline ? 'max-w-full' : 'w-full min-w-0 font-normal'}
            >
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent avoidCollisions className="max-w-[calc(100vw-2rem)]">
                {empty && <SelectItem value="__empty__">{empty}</SelectItem>}
                {children}
            </SelectContent>
        </Select>
    );
    if (inline) return select;
    return (
        <div className="grid min-w-0 gap-2 text-sm font-medium">
            {label}
            {select}
        </div>
    );
}
export function Note({
    label,
    name,
    value,
    optional = false,
}: {
    label: string;
    name: string;
    value?: string;
    optional?: boolean;
}) {
    return (
        <label className="grid gap-2 text-sm font-medium">
            {label}
            <textarea
                name={name}
                rows={3}
                required={!optional}
                defaultValue={value}
                className="rounded-lg border border-input bg-transparent p-3 text-sm font-normal"
            />
        </label>
    );
}
export function Active({ initial = true }: { initial?: boolean }) {
    return (
        <label className="flex items-center justify-between gap-3 text-sm font-medium">
            Status aktif
            <input
                type="checkbox"
                className="h-5 w-9 cursor-pointer appearance-none rounded-full bg-input p-0.5 transition-colors before:block before:size-4 before:rounded-full before:bg-background before:shadow-sm before:transition-transform checked:bg-primary checked:before:translate-x-4 focus-visible:ring-2 focus-visible:ring-ring forced-colors:appearance-auto"
                name="active"
                defaultChecked={initial}
            />
        </label>
    );
}
export const read = (form: FormData, key: string) => {
    const value = form.get(key);
    return typeof value === 'string' ? value.trim() : '';
};
export function Upload({
    label = 'Gambar',
    initial,
    required = false,
}: {
    label?: string;
    initial?: string;
    required?: boolean;
}) {
    const input = useRef<HTMLInputElement>(null);
    const [image, setImage] = useState(initial);
    useEffect(
        () => () => {
            if (image?.startsWith('blob:')) URL.revokeObjectURL(image);
        },
        [image],
    );
    const [name, setName] = useState('');
    function choose(file?: File) {
        if (!file) return;
        if (
            !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
            file.size > 5242880
        ) {
            if (input.current) input.current.value = '';
            setImage(initial);
            setName('');
            toast.error('Pilih PNG, JPG atau WebP hingga 5 MB.');
            return;
        }
        const transfer = new DataTransfer();
        transfer.items.add(file);
        if (input.current) input.current.files = transfer.files;
        setImage(URL.createObjectURL(file));
        setName(file.name);
    }
    return (
        <div className="space-y-2 text-sm">
            <span className="font-medium">{label}</span>
            <input
                type="hidden"
                name="remove"
                value={initial && !image ? '1' : '0'}
            />
            <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                    e.preventDefault();
                    choose(e.dataTransfer.files[0]);
                }}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed bg-muted/30 p-4 text-center focus-within:ring-2 hover:bg-muted"
            >
                <input
                    type="file"
                    ref={input}
                    name="image"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    aria-label={label}
                    required={required && !image}
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        choose(file);
                    }}
                />
                {image ? (
                    <img
                        src={image}
                        alt="Pratinjau"
                        className="max-h-36 max-w-full rounded-md object-contain"
                    />
                ) : (
                    <ImagePlus className="size-6 text-muted-foreground" />
                )}
                <span className="max-w-full truncate">
                    {name || 'Tarik gambar atau klik untuk memilih'}
                </span>
                <span className="text-xs text-muted-foreground">
                    PNG, JPG, WebP hingga 5 MB
                </span>
            </label>
            {image && (
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                        if (input.current) input.current.value = '';
                        setImage(undefined);
                        setName('');
                    }}
                >
                    <X />
                    Hapus gambar
                </Button>
            )}
        </div>
    );
}
