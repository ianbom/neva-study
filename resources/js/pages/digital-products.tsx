import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    ChevronDown,
    FileText,
    FolderOpen,
    Play,
    Search,
    Video,
} from 'lucide-react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { showProduct } from '@/actions/App/Http/Controllers/CheckoutController';
import '../../css/digital-products.css';

export type Product = {
    id: number;
    name: string;
    subject: string | null;
    description: string | null;
    type: 'pdf' | 'video';
    price: number;
    imageUrl: string | null;
};

const categories = ['Modul PDF', 'Video Pembelajaran', 'Kumpulan Soal'];
const pageSize = 6;
const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

function categoryOf(product: Product) {
    if (product.type === 'video') return 'Video Pembelajaran';
    // ponytail: Ganti pengenalan judul dengan kategori saat katalog menyimpannya.
    return /\b(kumpulan|bank|latihan)\s+soal\b/i.test(product.name)
        ? 'Kumpulan Soal'
        : 'Modul PDF';
}

function ProductCard({ product }: { product: Product }) {
    const [failed, setFailed] = useState<string>();
    const video = product.type === 'video';
    const Icon = video ? Video : FileText;
    const price = rupiah.format(product.price).replace(/\s/g, '');
    return (
        <article className="product-ticket">
            <div className="product-cover">
                {product.imageUrl && product.imageUrl !== failed ? (
                    <img
                        loading="lazy"
                        src={product.imageUrl}
                        alt=""
                        onError={() => setFailed(product.imageUrl ?? undefined)}
                    />
                ) : (
                    <Icon className="size-16" aria-hidden="true" />
                )}
                {video && (
                    <Play
                        aria-hidden="true"
                        className="play-mark"
                        fill="currentColor"
                    />
                )}
            </div>
            <div className="product-copy">
                <p>{product.subject ?? 'Umum'}</p>
                <h3>{product.name}</h3>
                <div className="product-meta">
                    <span>
                        <Icon aria-hidden="true" />
                        {video ? 'Video' : categoryOf(product)}
                    </span>
                    <span>
                        <FolderOpen aria-hidden="true" />
                        Google Drive
                    </span>
                </div>
            </div>
            <div className="product-price">
                <div>
                    Harga<strong>{price}</strong>
                </div>
                <Dialog>
                    <DialogTrigger
                        className="product-detail"
                        aria-label={'Lihat Detail ' + product.name}
                    >
                        Lihat Detail <ArrowUpRight aria-hidden="true" />
                    </DialogTrigger>
                    <DialogContent
                        className="student-contact wrap-anywhere"
                        lang="id"
                    >
                        <DialogTitle className="pr-6">
                            {product.name}
                        </DialogTitle>
                        <DialogDescription>
                            {product.subject ?? 'Umum'} · {categoryOf(product)}
                        </DialogDescription>
                        {product.description && (
                            <p className="whitespace-pre-line">
                                {product.description}
                            </p>
                        )}
                        <strong className="text-xl">{price}</strong>
                        <p>
                            Setelah pembayaran dikonfirmasi, admin akan mengirim
                            undangan Google Drive ke alamat email pembeli.
                        </p>
                        <Link
                            className="action justify-self-end"
                            href={showProduct(product.id)}
                        >
                            <span>Beli Sekarang</span>
                            <ArrowUpRight aria-hidden="true" />
                        </Link>
                    </DialogContent>
                </Dialog>
            </div>
        </article>
    );
}

export default function DigitalProducts({ products }: { products: Product[] }) {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);
    const query = search.trim().toLowerCase();
    const results = products.filter((product) => {
        const name = product.subject ?? 'Umum';
        return (
            (!category || category === categoryOf(product)) &&
            (product.name + ' ' + name).toLowerCase().includes(query)
        );
    });
    const pages = Math.ceil(results.length / pageSize);
    const current = Math.min(page, pages || 1);
    const start = (current - 1) * pageSize;
    function navigate(next: number) {
        setPage(next);
        document.getElementById('product-list')?.scrollIntoView();
    }
    return (
        <div className="digital-page">
            <Head title="Produk Digital | NAVA Study" />
            <section className="digital-hero grain">
                <div className="wrap">
                    <h1>
                        Belajar kapan pun.
                        <br />
                        Di mana pun.
                    </h1>
                    <p>
                        Temukan modul PDF, kumpulan soal, dan video pembelajaran
                        untuk mendukung proses belajarmu.
                    </p>
                    <img
                        src="/coursiva/digital-student.webp"
                        width="536"
                        height="286"
                        alt=""
                        fetchPriority="high"
                    />
                </div>
            </section>
            <div className="wrap digital-catalog">
                <div
                    className="product-tools"
                    role="search"
                    aria-label="Cari dan saring produk"
                >
                    <label>
                        <Search aria-hidden="true" />
                        <input
                            type="search"
                            aria-label="Cari produk digital"
                            placeholder="Cari produk digital..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </label>
                    <label>
                        <select
                            aria-label="Jenis Produk"
                            value={category}
                            onChange={(e) => {
                                setCategory(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">Jenis Produk</option>
                            {categories.map((option) => (
                                <option key={option}>{option}</option>
                            ))}
                        </select>
                        <ChevronDown aria-hidden="true" />
                    </label>
                </div>
                <div id="product-list">
                    <h2>Produk Digital</h2>
                    <span role="status">
                        [{results.length} produk tersedia]
                    </span>
                </div>
                <div className="product-grid">
                    {results.slice(start, start + pageSize).map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
                {!results.length && (
                    <div className="py-10 text-center">
                        {products.length ? (
                            <>
                                <p>Tidak ada produk yang cocok.</p>
                                <button
                                    type="button"
                                    className="min-h-11 underline"
                                    onClick={() => {
                                        setSearch('');
                                        setCategory('');
                                        setPage(1);
                                    }}
                                >
                                    Hapus filter
                                </button>
                            </>
                        ) : (
                            <p>Belum ada produk digital yang tersedia.</p>
                        )}
                    </div>
                )}
                {pages > 1 && (
                    <nav
                        aria-label="Halaman produk"
                        className="product-pagination"
                    >
                        <button
                            type="button"
                            aria-label="Halaman sebelumnya"
                            disabled={current === 1}
                            onClick={() => navigate(current - 1)}
                        >
                            <ArrowLeft />
                        </button>
                        {Array.from({ length: pages }, (_, i) => (
                            <button
                                key={i}
                                type="button"
                                aria-current={
                                    current === i + 1 ? 'page' : undefined
                                }
                                onClick={() => navigate(i + 1)}
                            >
                                {i + 1}
                            </button>
                        ))}
                        <button
                            type="button"
                            aria-label="Halaman berikutnya"
                            disabled={current === pages}
                            onClick={() => navigate(current + 1)}
                        >
                            <ArrowRight />
                        </button>
                    </nav>
                )}
            </div>
        </div>
    );
}
