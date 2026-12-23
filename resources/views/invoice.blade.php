@php
    /** @var \App\Models\Order $order */
    if ($order->status !== 'paid' || ! $order->reviewed_at) {
        throw new LogicException('Pesanan tidak dapat diterbitkan sebagai bukti pembayaran.');
    }
    $course = $order->course_package_id !== null;
    $extra = $course ? max(0, $order->student_count - $order->included_students) : 0;
    $bank = $order->bankAccount;
    $rupiah = static fn (int $amount): string => 'Rp'.number_format($amount, 0, ',', '.');
    $date = $order->reviewed_at->setTimezone('Asia/Jakarta')->locale('id');
@endphp
<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Bukti Pembayaran · {{ $order->order_number }} · NAVA Study</title>
    <style>
        @if ($pdf ?? false)
        @page { size: A4; margin: 32pt }
        body { margin: 0; border-top: 5pt solid #4b146c; font: 10pt/1.5 "DejaVu Sans"; color: #281b30; overflow-wrap: break-word }
        h1, h2, dl, dd, p { margin: 0 }
        h1, h2, dt, th, caption, .total { text-transform: capitalize }
        header, .meta, .parties, .settlement, footer { padding: 16pt 0 }
        header img { width: 130pt; height: auto; margin-top: 10pt }
        header div, .meta div, .parties section, .settlement > *, footer > * { display: inline-block; vertical-align: top }
        header div { width: 390pt; text-align: right }
        h1 { font-size: 21pt; color: #4b146c }
        .status { color: #176341; font-weight: bold }
        .status svg { display: none }
        .meta div { width: 32%; font-size: 9pt }
        dt, h2, caption, thead th { font-size: 9pt; color: #4b146c; font-weight: bold }
        .parties { padding: 16pt; background: #f4e8fc }
        .parties section { width: 49% }
        .right { text-align: right }
        .details { margin: 22pt 0 5pt }
        table { width: 100%; border-collapse: collapse; table-layout: fixed }
        caption { text-align: left; padding-bottom: 8pt }
        th, td { border-bottom: 1pt solid #e4dce9; padding: 10pt 3pt; text-align: right; vertical-align: top; font-size: 9pt }
        thead th { border-color: #4b146c }
        tr > :first-child { width: 39%; text-align: left }
        tr > :nth-child(2) { width: 12%; text-align: center }
        th span { display: block; font-weight: normal; color: #62566b; font-size: 8pt }
        .bank { width: 50% }
        .total { width: 42%; padding: 12pt; background: #4b146c; color: white; border-left: 4pt solid #e5b135 }
        .total strong { display: block; font-size: 16pt }
        .note, footer { border-top: 1pt solid #e4dce9; padding: 16pt 0; font-size: 9pt; color: #62566b }
        footer strong { width: 73% }
        footer a, footer strong { color: #4b146c; text-decoration: none }
        @else
        @font-face {
            font-family: Geist;
            src: url("data:font/woff2;base64,{{ base64_encode(file_get_contents(resource_path('fonts/geist.woff2'))) }}") format("woff2");
            font-weight: 100 900;
        }
        @font-face {
            font-family: "Big Shoulders";
            src: url("data:font/woff2;base64,{{ base64_encode(file_get_contents(resource_path('fonts/big-shoulders-900.woff2'))) }}") format("woff2");
            font-weight: 900;
        }
        * { box-sizing: border-box }
        :root { --purple: #4b146c; --gold: #e5b135; --muted: #62566b; --line: #e4dce9 }
        body { margin: 0; color: #281b30; background: #f2eff5; font: 14px/1.5 Geist, Arial, sans-serif; font-variant-numeric: tabular-nums; text-transform: capitalize }
        bdi { text-transform: none }
        article { --pad: 48px; margin: 32px auto; width: min(100%, 210mm); min-height: 297mm; display: flex; flex-direction: column; background: white; box-shadow: 0 12px 50px #281b3012; overflow-wrap: anywhere }
        article::before { content: ""; height: 7px; background: linear-gradient(110deg, var(--purple) 78%, var(--gold) 78%) }
        header, .meta, .parties, .settlement, footer { display: flex; justify-content: space-between; gap: 24px; padding-inline: var(--pad) }
        header { padding-block: 48px 36px; align-items: center }
        header img { width: 190px; max-width: 38%; height: auto }
        header div, .right { text-align: right }
        h1, h2, p, dl, dd { margin: 0 }
        h1 { font: 900 44px/1 "Big Shoulders", Impact, sans-serif; color: var(--purple) }
        .status { display: inline-flex; align-items: center; gap: 7px; border: 1px solid; margin-top: 12px; border-radius: 20px; padding: 4px 12px; font-size: 12px; font-weight: 650; color: #176341; background: #edf8ef }
        .status svg { width: 15px; height: 15px }
        dt, h2, caption { text-align: left; font-size: 11px; font-weight: 700; letter-spacing: .09em; color: var(--purple) }
        .meta { padding-block: 0 26px }
        .meta dt { color: var(--muted); letter-spacing: .05em }
        .meta dd { margin-top: 3px; font-weight: 600 }
        .meta div:last-child dt { text-align: right }
        .parties { background: #f4e8fc; padding-block: 26px }
        .parties section { max-width: 48% }
        .right h2 { text-align: right }
        .parties strong { display: block; margin: 8px 0 3px; font-size: 18px; line-height: 1.25 }
        .parties p, .bank, .note p, footer { color: var(--muted); font-size: 13px }
        .details { padding: 38px var(--pad) 0 }
        table { border-collapse: collapse; width: 100%; text-align: left; table-layout: fixed }
        caption { padding-bottom: 14px }
        th, td { padding: 16px 6px; text-align: right; vertical-align: top; border-bottom: 1px solid var(--line) }
        thead th { padding-block: 11px; border-bottom: 2px solid var(--purple); font-size: 12px; color: var(--purple) }
        tr > :first-child { width: 43%; padding-left: 0; text-align: left }
        tr > :nth-child(2) { width: 12%; text-align: center }
        tr > :last-child { padding-right: 0; font-weight: 650 }
        tbody th { font-weight: 650 }
        td, .total strong { white-space: nowrap }
        th span { display: block; margin-top: 4px; font-size: 12px; font-weight: 400; color: var(--muted) }
        .settlement { padding-block: 28px 44px; align-items: flex-start }
        .bank { flex: 1; min-width: 0 }
        .bank h2 { margin-bottom: 9px }
        .bank strong { color: #281b30 }
        .total { min-width: 46%; color: white; background: var(--purple); padding: 17px 22px; border-left: 5px solid var(--gold) }
        .total strong { display: block; font-size: 28px; line-height: 1.25; margin-top: 4px; letter-spacing: -.035em }
        .note { margin: 0 var(--pad) 36px; border-top: 1px solid var(--line); padding-top: 20px }
        .note p { margin-top: 7px; max-width: 64ch }
        footer { margin-top: auto; align-items: center; padding-block: 24px 32px; border-top: 1px solid var(--line); font-size: 12px }
        footer strong { color: var(--purple) }
        footer a { color: inherit; text-underline-offset: 3px }
        @media screen and (max-width: 720px) {
            article { --pad: 20px; margin: 0; min-height: 100svh }
            header, .parties, .settlement, footer { flex-direction: column; align-items: start }
            header { padding-block: 28px 20px }
            header img { max-width: 155px }
            header div, .right, .right h2 { text-align: left }
            h1 { font-size: 36px }
            .meta { flex-wrap: wrap; gap: 16px }
            .meta div:last-child dt { text-align: left }
            .parties section { max-width: 100% }
            .details { padding-top: 26px }
            table, caption, tbody { display: block; width: 100% }
            thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
            tbody tr { display: grid; grid-template-columns: auto 1fr auto; column-gap: 4px; padding: 14px 0; border-bottom: 1px solid var(--line) }
            tbody tr:first-child { border-top: 2px solid var(--purple) }
            tbody tr > * { border: 0; padding: 0 }
            tbody tr th:first-child { grid-column: 1/-1; width: 100%; margin-bottom: 10px }
            tbody tr td:not(:last-child) { width: auto; text-align: left; font-size: 12px; color: var(--muted); align-self: center }
            tbody tr td:nth-child(2)::after { content: " ×" }
            .total { width: 100% }
            footer { gap: 8px }
        }
        @page { size: A4; margin: 0 }
        @media print {
            * { print-color-adjust: exact; -webkit-print-color-adjust: exact }
            body, article { background: white }
            article { margin: 0; box-shadow: none; min-height: 296mm }
            tr, .settlement, .note, footer { break-inside: avoid }
            .total { border: 1px solid var(--purple); border-left: 5px solid var(--gold) }
        }
        @endif
    </style>
</head>
<body>
<article>
    <header>
        <img src="data:image/webp;base64,{{ base64_encode(file_get_contents(public_path('logo/logo-horizontal.webp'))) }}" width="600" height="174" alt="NAVA Study">
        <div>
            <h1>Bukti pembayaran</h1>
            <span class="status">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <circle cx="10" cy="10" r="8.5"/>
                    <path d="M5.5 10l3 3 6-6"/>
                </svg>
                Lunas
            </span>
        </div>
    </header>
    <dl class="meta">
        <div><dt>Nomor pesanan</dt><dd>{{ $order->order_number }}</dd></div>
        <div><dt>Jenis pesanan</dt><dd>{{ $course ? 'Paket belajar' : 'Produk digital' }}</dd></div>
        <div><dt>Diverifikasi</dt><dd>{{ $date->translatedFormat('j F Y') }} · {{ $date->format('H.i') }} WIB</dd></div>
    </dl>
    <div class="parties">
        <section>
            <h2>Penerbit</h2>
            <strong>NAVA Study</strong>
            <p>Pendampingan akademik mahasiswa</p>
            <p>Surabaya, Indonesia</p>
        </section>
        <section class="right">
            <h2>Pemesan</h2>
            <strong><bdi>{{ $order->customer_name }}</bdi></strong>
            <p><bdi>{{ $order->customer_email }}</bdi></p>
            @if ($order->customer_whatsapp)
                <p>{{ $order->customer_whatsapp }}</p>
            @endif
        </section>
    </div>
    <section class="details">
        <table>
            <caption>Rincian pesanan</caption>
            <thead>
                <tr>
                    <th scope="col">Item</th>
                    <th scope="col">Jumlah</th>
                    <th scope="col">Harga satuan</th>
                    <th scope="col">Subtotal</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <th scope="row">
                        {{ $order->item_name }}
                        @if ($course)
                            <span>{{ $order->student_count }} peserta · Harga dasar mencakup hingga {{ $order->included_students }} peserta</span>
                        @else
                            <span>Akses melalui undangan Google Drive</span>
                        @endif
                    </th>
                    <td>1</td>
                    <td>{{ $rupiah($order->base_price) }}</td>
                    <td>{{ $rupiah($order->base_price) }}</td>
                </tr>
                @if ($extra > 0)
                    <tr>
                        <th scope="row">Peserta tambahan</th>
                        <td>{{ $extra }}</td>
                        <td>{{ $rupiah($order->extra_student_price) }}</td>
                        <td>{{ $rupiah($extra * $order->extra_student_price) }}</td>
                    </tr>
                @endif
            </tbody>
        </table>
    </section>
    <div class="settlement">
        <section class="bank">
            <h2>Metode pembayaran</h2>
            <strong>Transfer bank · {{ $bank->bank_name }}</strong>
            <p>Rekening tujuan •••• {{ substr($bank->account_number, -4) }}</p>
            <p>Atas nama {{ $bank->account_holder }}</p>
        </section>
        <div class="total">
            Total dibayar
            <strong>{{ $rupiah($order->total_price) }}</strong>
        </div>
    </div>
    <section class="note">
        <h2>Catatan</h2>
        @if ($course)
            <p>Pembayaran kelas sudah diverifikasi. Buka Cek Pesanan di situs NAVA Study dengan nomor pesanan dan WhatsApp yang dipakai saat memesan untuk melihat jadwal belajar.</p>
        @else
            <p>Pembayaran produk digital sudah diverifikasi. Admin memberikan akses Google Drive melalui email pemesan. Jika undangan belum diterima, hubungi admin dengan menyertakan nomor pesanan.</p>
        @endif
    </section>
    <footer>
        <strong lang="en">Understand More, Achieve Better.</strong>
        <a href="https://www.instagram.com/navastudy.id/">&#64;NAVASTUDY.ID</a>
    </footer>
</article>
</body>
</html>
