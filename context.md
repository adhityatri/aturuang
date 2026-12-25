# context.md — Yotro (aturuang)

> Dokumen konteks ringkas untuk AI agent / developer yang bekerja pada repositori ini.
> Baca bersama `AGENTS.md`, `design.md`, `docs/components.md`, dan `.agents/skills/`.

## 1. Ringkasan Aplikasi

**Yotro** (`aturuang`, package `yotro-app`) adalah aplikasi manajemen keuangan pribadi & keluarga berbasis **PWA**, mobile-first, berbahasa Indonesia. Pengguna dapat mencatat transaksi pemasukan/pengeluaran, mengelola beberapa dompet ("Kantong") termasuk dompet bersama (shared wallet), mengatur budget bulanan, memantau utang-piutang, aset, wishlist ("Impian"), catatan/todo, dan mendapatkan insight keuangan berbasis AI (Google Gemini).

- **Target platform:** Mobile (Android/iOS browser & PWA standalone). Desktop hanya menampilkan halaman info "mobile only".
- **Bahasa UI & konten:** Bahasa Indonesia.
- **Mata uang:** IDR (`Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" })`).

## 2. Tech Stack

| Area | Teknologi |
|---|---|
| Framework | Nuxt 4 (`nuxt ^4.6.3`), Vue 3 (`^3.5.44`), TypeScript (`^5.9.3`) |
| State | Pinia (`@pinia/nuxt`, setup stores / composition API) |
| UI | `@nuxt/ui` v4 (Tailwind CSS v4 + Reka UI), `@nuxt/fonts` (Mona Sans), `@nuxt/image` |
| Styling | Tailwind CSS v4 via `app/assets/css/main.css` (`@theme`, `@utility`), Nuxt UI theme override di `app.config.ts` |
| Backend / Auth / DB | Supabase (`@nuxtjs/supabase`, Postgres, RLS, RPC, Storage, Realtime) |
| AI | Google Gemini via `@google/genai` (`gemini-2.5-flash`) |
| Charts | ApexCharts / `vue3-apexcharts` |
| Validasi | Valibot (`^1.5.0`) |
| Icons | Iconify (`@iconify-json/lucide`, `solar`, `material-symbols-light`) via `<UIcon>` |
| PWA | `@vite-pwa/nuxt` (autoUpdate, workbox runtime caching) |
| Utilitas | `@vueuse/core`, `@vueuse/nuxt` (`refDebounced`, dll), `@nuxtjs/device`, `@nuxtjs/mdc` |

## 3. Perintah & Environment

```bash
npm install       # install dependencies (postinstall: nuxt prepare)
npm run dev       # dev server: http://127.0.0.1:3002
npm run build     # nuxt build
npm run generate  # nuxt generate
npm run preview   # preview production
npm run test      # node --test (unit test utilitas di test/)
```

**Runtime config & ENV** (lihat `nuxt.config.ts` → `runtimeConfig.public`, `.env`):

- `SUPABASE_URL` → `public.supabaseUrl`
- `SUPABASE_KEY` (anon key, dipakai `@nuxtjs/supabase`)
- `GEMINI_API_KEY` → `public.geminiKey` (dipakai server route AI)
- Lainnya di `.env` (tidak dipakai di kode saat ini): `SUPABASE_SECRET_KEY`, `SUPABASE_ACCESS_TOKEN`, `NUXT_PUBLIC_APPWRITE_*`.

**Nuxt config penting:**

- `nitro.preset = "cloudflare-pages"` (deploy target Cloudflare Pages).
- `ssr` default (true); banyak halaman fetch data dengan `server: false` / `.client.vue`.
- `supabase.redirect = false` (redirect auth diurus middleware sendiri), callback `/confirm`.
- `devServer`: port 3002, host `127.0.0.1`.
- `vite.build`: terser `drop_console` (console.* dihapus di production), manualChunks `vendor` & `supabase`.
- PWA manifest: nama "Yotro - Money Management App", `theme_color #cce831`, display standalone; workbox `globIgnores: ["**/images/**"]`, runtimeCaching untuk gambar, Google Fonts, Supabase REST, `_payload.json`, dan `/api/*`.

## 4. Struktur Direktori

```
app/
├── app.vue                # <UApp><NuxtLayout><NuxtPwaManifest/><NuxtLoadingIndicator/><NuxtPage/>
├── app.config.ts          # override theme Nuxt UI (button, input, container, dll)
├── error.vue
├── assets/css/main.css    # token warna Tailwind v4 + utility custom (main-bg, main-shadow, corner-based, corner-squircle)
├── components/            # komponen Vue modular per domain (app/, assets/, category/, debt/, money-tracker/, notes/, profile/, todo/, transactions/, wallet/, wishlist/)
├── composables/           # helper & composable (format harga, tanggal, signature, dll)
├── layouts/
│   ├── default.vue        # layout utama + FAB create transaksi + <app-footer> (kecuali desktop)
│   └── auth.vue           # layout login
├── middleware/
│   ├── auth.global.ts           # guard login global
│   ├── device-detect.global.ts  # redirect mobile/desktop
│   └── budget-detect.ts         # onboarding: arahkan ke /budget jika belum punya budget
├── pages/                 # routing berbasis file
├── plugins/               # error-handler, supabase-auth-handler, supabase-session-cleanup.server
├── stores/                # Pinia stores (satu file per domain)
├── types/                 # interface & label domain (TypeScript)
└── utils/                 # fungsi murni yang mudah diuji (assets.ts, homePicture.ts)
data/transactions.json     # data contoh
server/api/
├── insight.post.ts        # endpoint POST /api/insight (Gemini analisis transaksi)
└── transaction.post.ts    # endpoint POST /api/transaction (Gemini OCR struk -> JSON)
supabase/
├── assets.sql             # DDL tabel public.assets + RLS + index
└── home_picture.sql       # kolom users.home_picture, RLS, bucket storage 'home-pictures'
test/                      # unit test node:test untuk app/utils/*
docs/components.md         # dokumentasi props komponen (di-generate oleh generate-docs.cjs)
design.md                  # panduan desain Neo-Bauhaus
```

> **Catatan:** `README.md` masih menyebut folder `app/pages/transactions/`, padahal di kode route transaksi berada di `app/pages/activity/` (nama route `transactions-page`) dan `app/pages/activity/[id].vue` (`transaction-detail`).

## 5. Routing & Halaman

| Path | Route name | File | Fungsi |
|---|---|---|---|
| `/` | `homepage` | `pages/index.vue` | Dashboard: sapaan, toggle sembunyikan saldo, `SummaryCard`, menu widget, list transaksi hari ini/recent. Middleware `budget-detect`. Realtime transaksi + `walletStore.initialize()`. |
| `/activity` | `transactions-page` | `pages/activity/index.vue` | Riwayat transaksi dengan tab All/Expense/Income, budget mini, infinite scroll (`page_limit`). |
| `/activity/new` | `new-transaction-page` | `pages/activity/new.vue` | Review hasil OCR struk (AI) sebelum simpan transaksi. |
| `/activity/:id` | `transaction-detail` | `pages/activity/[id].vue` | Rincian transaksi (nominal, kategori, wallet, catatan, ubah dompet, dll). |
| `/wallet` | `wallets` | `pages/wallet/index.vue` | Daftar "Kantong" (dompet). |
| `/wallet/detail` | `wallet-detail` | `pages/wallet/detail.vue` | Detail dompet + anggota (shared wallet), query `?id=`. |
| `/budget` | `budget-page` | `pages/budget/index.vue` | Onboarding atur budget bulanan pertama (layout `false`). |
| `/insight` | `insight-page` | `pages/insight/index.client.vue` | AI Financial Insight (Gemini), di-cache di localStorage + signature hash. |
| `/categories` | `category-page` | `pages/categories/index.vue` | Kelola kategori (tab Semua/Pengeluaran/Pemasukan). |
| `/debt` | `debt-page` | `pages/debt/index.vue` | Utang-piutang: ringkasan total, filter, pencarian, tambah, bayar/cicil, hapus. |
| `/assets` | `assets-page` | `pages/assets/index.vue` | Manajemen aset (rumah, kendaraan, tanah, perhiasan; cash/kredit). |
| `/wishlist` | `wishlist-page` | `pages/wishlist/index.vue` | Daftar "Impian" (wishlist) milik sendiri & yang dibagikan. |
| `/wishlist/:id` | `wishlist-detail` | `pages/wishlist/[id].vue` | Detail wishlist, progress, kontribusi tabungan, anggota, edit. |
| `/notes` | `note-page` | `pages/notes/index.vue` | Catatan / todo (all vs progress, monthly todo). |
| `/profile` | (default) | `pages/profile/index.vue` | Profil user, avatar, form profil, link feedback, logout. |
| `/improve` | `improve-page` | `pages/improve/index.vue` | Form feedback/saran (Valibot, `useFeedbackStore.addFeedback`). |
| `/journalTrade` | `journal-trade-page` | `pages/journalTrade/index.vue` | Placeholder (belum ada fitur). |
| `/login` | `login-page` | `pages/login/index.vue` | Login Supabase (layout `auth`). |
| `/register` | `register` | `pages/register/index.vue` | Placeholder ("register"). |
| `/confirm` | `confirm` | `pages/confirm/index.vue` | Callback OAuth/PKCE Supabase (layout `false`). |
| `/authorize` | `authorize` | `pages/authorize/index.vue` | Placeholder. |
| `/desktop` | `desktop-home` | `pages/desktop.client.vue` | Halaman "mobile only" untuk desktop (layout `false`). |

**Navigasi utama:**

- **Bottom nav** (`app/components/app/footer.vue`): Beranda (`/`), Aktivitas (`/activity`), Profil (`/profile`), dengan pill active indicator bergerak.
- **Menu widget** (`app/components/app/menu/Widget.vue`, grid 4 kolom): Utang Piutang, Riwayat, Feedback, Catatan, Kantong, Kategori, Impian, Aset.
- **FAB create transaksi** di `layouts/default.vue` (hanya tampil di `/` dan `/activity`), membuka `money-tracker-create` (`transaction.isCreateOpen`).

## 6. Auth, Middleware & Plugins

- **`middleware/auth.global.ts`**: Route name yang boleh diakses tanpa login: `login-page`, `desktop-home`, `register`, `confirm`. Jika belum login → redirect `login`. Jika sudah login dan membuka `login-page` → redirect `homepage`.
- **`middleware/device-detect.global.ts`**: Deteksi user-agent (mobile regex). Non-mobile diarahkan ke route `desktop-home` (`/desktop`); mobile yang membuka `/desktop` diarahkan ke `homepage`. Berjalan di server (pakai header UA) & client (`navigator.userAgent`).
- **`middleware/budget-detect.ts`** (dipakai di homepage): jika user belum punya baris di `budgets`, redirect ke `budget-page` (`/budget`).
- **`plugins/supabase-auth-handler.ts`**: mendengarkan `onAuthStateChange` (`SIGNED_OUT` / `USER_DELETED` → `/login`); membungkus `window.fetch` untuk mendeteksi response 401/400 dengan `refresh_token_not_found` lalu sign out + redirect `/login`.
- **`plugins/error-handler.ts`**: `vueApp.config.errorHandler` + listener `unhandledrejection`; error "Refresh Token Not Found" → sign out → `/login`.
- **`plugins/supabase-session-cleanup.server.ts`**: di server, jika cookie sesi Supabase basi (user tidak terbaca) dan bukan route callback `/confirm`, hapus cookie ber-prefix Supabase agar request berikutnya bersih.

## 7. State Management (Pinia Stores)

Semua store memakai pola setup store (`defineStore("id", () => { ... })`).

| Store | File | Isi utama |
|---|---|---|
| `useTransactionsStore` | `stores/useTransactions.ts` | Sumber utama transaksi. State: `transactions`, `currentMonthData`, `previousMonthData`, `summaryTransactions`, `transactionDetail`, `aiResponse`, `aiLoading`, `isCreateOpen`. Computed: `income`, `expenses`, `balance`, `monthlySummary`, `totalIncomes`, `totalExpenses`, `todayTransactions`, `recentTransactions`, `groupedTransactions`, `lastMonthTransactions`, `lastMonthExpenses`, `currentPeriod`, `previousPeriod`. Aksi: `getTransactionsWithCategory` (RPC `get_all_transactions_for_user`), `addTransactions` (RPC `insert_transaction_and_update_wallet`), `deleteTransaction`, `updateTransactionWallet`, `getTransactionsCurrentMonth`, `getPreviousMonthTransactions`, `getTransactionsWithCategoryById` (RPC `get_transactions_by_id`), `getTransactionsByWalletId`, `getSumTransactionCategory` (RPC `get_category_summary`), `get_transactions_by_month` (RPC `monthly_transaction_sums_all`), `filterTransactionsByType`. |
| `useWallets` | `stores/useWallets.ts` | `wallets`, `detailWallet`, `members`, cache TTL 45 detik (`lastFetched`, `isCacheFresh`), `getWallets(force)`, `getWalletById`, `updateWallet`, `insert`, `getMembers` (RPC `get_wallet_members`), `addMember` (RPC `find_user_by_email` + insert `wallet_member`), `updateMemberRole`, `removeMember`, `initialize()`, realtime channel `wallet-changes` (`setupRealtime`/`teardownRealtime`). |
| `useBudgets` | `stores/useBudgets.ts` | `budgets`, `getBudgetsByUserId`, `insertBudget`, `update` (payload `reset_date`→`monthly_start`), `isBudgetOpen`, computed `firstBudget`, `budgetAmount`, `budgetResetDate`. |
| `useCategory` | `stores/useCategory.ts` | `categories`, `isLoading`, `getCategoryByType(type)` (mengecualikan id 23 & 24), `itemList`, `selectedCategory`, `insert`. |
| `useTodos` | `stores/useTodos.ts` | `todos`, `getTodosByUserId`, `addTodo(text, isMonthly)`, `toggleTodo`, `removeTodo`. |
| `useDebts` | `stores/useDebts.ts` | `debts`, `payments`, `getDebts`, `insertDebt`, `updateDebt`, `getPayments`, `addPayment` (trigger DB memperbarui `paid_amount`/`status`, lalu `refreshDebt`), `removeDebt`, computed `activeDebts`, `totalDebt`, `totalReceivable`, `debtCount`, `receivableCount`. |
| `useAssets` | `stores/useAssets.ts` | `assets`, `loading`, `getAssets`, `insertAsset`, `updateAsset`, `removeAsset` (semua scoped `user_id`). |
| `useWishlist` | `stores/useWishlist.ts` | `wishlists`, `detailWishlist`, `contributions`, `wishlistMembers`; `getWishlists`, `addWishlist`, `getWishlistById`, `updateWishlist`, `getContributions` (RPC `get_wishlist_contributions_with_user`), `addContribution`, `deleteContribution`, `updateContribution`, `getWishlistMembers` (RPC `get_wishlist_members`), `addWishlistMember`, `removeWishlistMember`. |
| `useFeedbackStore` | `stores/useFeedback.ts` | `addFeedback({ feedback, type })` → insert `feedback` status `requested`; `getFeedback`, `list`. |
| `useProfile` | `stores/useProfile.ts` | `getProfile` dari tabel `users`; `updateProfile` via `supabase.auth.updateUser({ data: { full_name, avatar } })`. |
| `useHomePicture` | `stores/useHomePicture.ts` | `url`, `getHomePicture` (kolom `users.home_picture`), `uploadHomePicture(file)` upload ke bucket `home-pictures` + update kolom. |
| `usePrivacy` | `stores/usePrivacy.ts` | `isPrivacyAccepted`, `setPrivacyAccepted` (toggle). |
| `useTrades` | `stores/useTrades.ts` | Placeholder kosong. |

## 8. Supabase Backend (tabel, RPC, storage, realtime)

Karena tidak ada folder `migrations` lengkap di repo (hanya 2 file SQL), skema berikut disimpulkan dari kode:

**Tabel & relasi yang dipakai:**

- `transactions` (id, created_at, amount, notes, category_id → `categories`, wallet_id → `wallets`, user_id/creator). Relasi `categories(name, type, icon)`.
- `categories` (id, name, type `income`/`expenses`, icon, created_by). **ID 23 & 24 = kategori transfer/pindah dana antar dompet** (lihat `TRANSFER_CATEGORY_IDS` di `useTransactions.ts` & `wallet/Move.vue`) — dikecualikan dari daftar kategori & perhitungan income/expense.
- `wallets` (id, name, amount, created_by, created_at). **Dompet bersama** via `wallet_member` (wallet_id, user_id, role). Akses dompet: milik sendiri (`created_by = user.id`) atau tempat user menjadi member.
- `wallet_member` (id, wallet_id, user_id, role).
- `budgets` (id, user_id, amount, monthly_start, created_at). Satu budget per user (diambil `budgets?.[0]`); `monthly_start` bisa tanggal (1–31) atau ISO datetime.
- `assets` (lihat `supabase/assets.sql`): id uuid, user_id, name, type (`rumah`|`kendaraan`|`tanah`|`perhiasan`), payment_type (`cash`|`kredit`), stnk_renewal_date date null, credit_installment_date smallint 1–31 null, created_at; RLS owner-only + index `assets_user_id_idx`.
- `debts` (id, user_id, type `debt`/`receivable`, counterparty, amount, paid_amount, remaining_amount, status `unpaid`/`partial`/`paid`, due_date, note, wallet_id, transaction_id, created_at, updated_at).
- `debt_payments` (id, debt_id, user_id, amount, paid_at, note, created_at) — trigger DB memperbarui debt.
- `wishlist` (id, user_id, wallet_id, name, target_amount, current_amount, notes, created_at, updated_at), `wishlist_contributions` (id, wishlist_id, user_id, amount, note, created_at), `wishlist_member` (id, wishlist_id, user_id).
- `todos` (id, user_id, text, is_monthly, done, created_at).
- `feedback` (id, user_id, description, type, status).
- `users` (id, full_name, email, home_picture, avatar, dll) — profil user.
- **Storage bucket** `home-pictures` (public, limit 5 MB, mime `image/png|jpg|jpeg|jxl`), path `{user_id}/home.{ext}` (lihat `supabase/home_picture.sql` & `app/utils/homePicture.ts`).

**RPC Supabase yang dipanggil:**

- `get_all_transactions_for_user(p_user_id, p_category_type_filter, p_page_limit?)` — transaksi lintas dompet personal & shared + info pembuat; hasil di-sort `created_at` desc.
- `get_transactions_by_id(p_transactions_id)`.
- `insert_transaction_and_update_wallet(p_user_id, p_wallet_id, p_category_id, p_amount, p_notes)`.
- `get_category_summary`.
- `monthly_transaction_sums_all`.
- `get_wallet_members(p_wallet_id)`.
- `find_user_by_email(p_email)`.
- `get_wishlist_members(p_wishlist_id)`.
- `get_wishlist_contributions_with_user(p_wishlist_id)`.

> Perubahan data transaksi mengupdate `wallets.amount` secara manual di store (delete & pindah wallet), sedangkan insert memakai RPC.

**Realtime:** channel `public:transactions` di homepage (`postgres_changes` event `*` → refetch transaksi bulan berjalan & sebelumnya) dan channel `wallet-changes` di `useWallets` (filter `created_by=eq.{userId}` → refetch wallets). Cleanup channel di `onUnmounted` / `teardownRealtime`.

## 9. Server API (Nitro)

- **`POST /api/insight`** (`server/api/insight.post.ts`)
  - Body: `{ userName, transactions: [...] }`. Validasi `transactions` array.
  - Ambil 50 transaksi pertama, kirim ke Gemini `gemini-2.5-flash` dengan prompt analisis kebiasaan belanja, kategori pengeluaran terbesar, saran menabung; output Markdown Bahasa Indonesia ringkas (bullet points).
  - Return: string teks Markdown (fallback pesan error dalam Bahasa Indonesia).
- **`POST /api/transaction`** (`server/api/transaction.post.ts`)
  - Body: `{ image (base64), categoryList }`. Validasi `image`.
  - Gemini `gemini-2.5-flash` vision + `responseMimeType: application/json` + `responseSchema`: `{ merchantName, date, type (INCOME|EXPENSE), global_category, items: [{ description, amount, category }] }`.
  - Aturan prompt: abaikan diskon/promo/subtotal/pajak/kembalian; kategori dipilih dari `categoryList` bertipe `expenses`; jika ≥50% item makanan/minuman → `global_category = "makanan"`, selain itu kategori paling sering atau default `belanja`; `thinkingConfig.thinkingBudget = 0`.
  - Return: JSON ter-parse. Error → 500.

## 10. Logika Domain Penting

### Transaksi & periode bulanan
- `monthlySummary` memfilter `currentMonthData` dalam `currentPeriod` dan **mengecualikan transaksi transfer** (`category_id` 23/24). `totalIncomes`/`totalExpenses` dihitung dari sini.
- Periode mengikuti `monthly_start` budget (`useMonthlyStart(monthlyStartDay)`); mendukung tanggal 1–31 dengan clamp hari di bulan lebih pendek (`shiftMonthClamped`). `previousPeriod` = tepat satu periode sebelum `currentPeriod` (untuk perbandingan "Bulan lalu").
- `lastMonthExpenses` dihitung dari `previousMonthData` dalam `previousPeriod` (tanpa transfer).
- Grouping tanggal: `"today"`, `"yesterday"`, atau `toLocaleDateString()`, diurutkan terbaru dulu.
- Fallback jika tanggal invalid → abaikan; jika periode gagal → fallback bulan kalender berjalan.
- `todayTransactions` & `recentTransactions` dibatasi `transaction_limit` (default 5). `transactions` di homepage diambil via `useLazyAsyncData("transactions:all")` + `useLazyAsyncData("transactions:current-month")`; sumber list = today jika ada, else recent.
- Saldo dashboard = jumlah `wallet.amount` seluruh wallet.

### Budget
- Budget adalah batas bulanan global per user. `budget-detect` mengarahkan user baru ke `/budget` untuk membuat budget pertama (insert `budgets` dengan `monthly_start` = tanggal 1 bulan berjalan). Update budget memakai `update` yang memetakan `reset_date` → `monthly_start`.

### Utang-piutang
- Filter: `all`, `debt`, `receivable`, `paid`; pencarian pada `counterparty`/`note`; sorting: belum lunas dulu, lalu `due_date` terdekat, lalu `created_at` desc.
- `remaining_amount`/`status` dihitung di database (trigger) saat `debt_payments` ditambah; store melakukan `refreshDebt`.

### Aset
- Validasi murni di `app/utils/assets.ts`: `isValidAssetInput` (nama ≥2 char; jika `kredit` wajib `installmentDate` 1–31), `buildAssetPayload` (STNK hanya untuk `kendaraan`; installment hanya untuk `kredit`), `filterAssets(assets, { type, search })`.
- Form menggunakan `assets-create` (mode create/edit) + konfirmasi hapus modal; FAB tambah; banner `public/images/home-assets.(avif|jxl)`.

### Wishlist ("Impian")
- Milik sendiri (`user_id === current user`) vs "Dibagikan ke Saya" (shared via `wishlist_member`).
- Progress = `current_amount / target_amount`; kontribusi via `wishlist_contributions`; owner dapat edit dan mengelola anggota.

### Insight AI
- Halaman `/insight` client-only. Cache localStorage key `yotro_analysis` + hash signature `yotro_hash` (`useSignature` = JSON stringify 50 transaksi: `id:amount:created_at:category_name`). Request ulang hanya jika belum ada cache atau signature berubah. Data = `monthlySummary.filteredData` (periode berjalan, tanpa transfer).
- Render Markdown via `<MDC :value="resultData" />`.

### Home picture & profil
- Upload foto rumah ke bucket `home-pictures`, simpan URL publik (dengan `?t=timestamp` cache-bust) di `users.home_picture`.
- Logout: `supabase.auth.signOut()` → `navigateTo({ name: "login-page", replace: true })`.

## 11. Konvensi Komponen & UI

- **Nuxt UI v4** (+ Reka UI). Override global di `app/app.config.ts` (input rounded-4xl `corner-squircle`, textarea, tabs `main-shadow`, slideover overlay, container max width `1366px`).
- **Desain:** panduan lengkap di `design.md` — **Neo-Bauhaus Finance Mobile UI**: warna primer biru, aksen merah/kuning, background off-white, border tegas, tipografi bold uppercase, radius kecil–sedang, shadow minimal/offset, ikon sederhana (Solar/Lucide).
- **Token warna aktual** di `app/assets/css/main.css` (`@theme`): `primary-50..950`, `accent-blue`, `accent-red`, `accent-yellow`, `accent-green` (warna utama brand/UI, `#cce831`-ish), `text-dark`, `text-secondary`, `border-dark`, `bg-light`, `dark`, `white-smooth`. Catatan: `main.css` memakai palet hijau/aksen (`accent-green`) sebagai warna utama, sedangkan `design.md` mendeskripsikan biru — ikuti implementasi CSS/token aktual saat menyesuaikan UI.
- **Utility custom:** `.main-bg` (bg-light), `.main-shadow`, `.bg-gradient`, `.corner-based` (radius 60px + squircle), `.corner-squircle`, `.animate-progress-pulse`, `.custom-bg` (grid background).
- **Font:** "Mona Sans" via `@nuxt/fonts` (`--font-sans`).
- **Komponen bersama:** `app-nav-title` (header dengan tombol back), `app-title-page`, `app-avatar`, `app-loader`, `app-greeting`, `app-hide-show-currency`, `app-footer`, `app-menu-widget`, `app-privacy`, `app-upload`.
- **Komponen domain:** `summary-card`, `money-tracker/*` (create, form, Budget, BudgetChangeModal, FormImage), `transactions/*` (List, Item, ItemList, tab, all/income/outcome, filter, amount, Title), `wallet/*` (List, Item, Form, Edit, Action, Move, Member), `category/*` (Create, Form, List, display), `debt/*` (Create, List, Payment, SummaryCard), `todo/*` (List, SummaryCard, Tabs, widget), `notes/create`, `wishlist/*` (Add, List, ProgressCard), `assets/*` (Create, List), `profile/*` (Form, HomePicture).
- **Docs props komponen:** di-generate dengan `node generate-docs.cjs` → `docs/components.md` (mungkin sudah usang; jadikan referensi awal saja).
- **Pola modal/slideover:** `<UModal v-model:open="...">`, `<USlideover side="bottom">`, konfirmasi hapus dengan kartu `bg-accent-green`/`bg-accent-red`.
- **Toast:** `useToast().add({ title, description, color })`.
- **Harga:** `useFormatPriceIntl(value, notation?, compactDisplay?)` → format IDR tanpa desimal.
- **Composables tersedia:** `getFirstWord`, `getIdentities`, `getMessageBudget`, `useBase64`, `useCapitalize`, `useCategory`, `useFilterByCategory`, `useFormatPrice` (ekspor `useFormatPriceIntl`), `useIsThisMonth`, `useIsToday`, `useIsYesterday`, `useMonthlyStart`, `useSignature`, `useTransactionNavigation`.
- **Validasi form:** Valibot (mis. `pages/improve/index.vue` memakai `valibot.required`).

## 12. Pengujian

- `npm test` menjalankan `node --test` (Node test runner) pada `test/*.test.ts`.
- Test yang ada:
  - `test/assets.test.ts` — `isValidAssetInput`, `buildAssetPayload`, `filterAssets`, `assetTypeLabel` dari `app/utils/assets.ts`.
  - `test/homePicture.test.ts` — konstanta bucket, validasi file, ekstensi, path, cache-bust dari `app/utils/homePicture.ts`.
- Fungsi bisnis murni sebaiknya diletakkan di `app/utils/*` agar mudah diuji.

## 13. Batasan & Area Stabil (dari AGENTS.md)

**Jangan modifikasi fitur stabil berikut kecuali diminta eksplisit:**

- Auth: `app/pages/login/`, `app/pages/register/`, `app/pages/confirm/`
- Transaksi: `app/pages/transactions/` (di repo ini: `app/pages/activity/`), `server/api/transaction.post.ts`
- Dompet: `app/pages/wallet/`
- Budget: `app/pages/budget/`
- AI Insight: `app/pages/insight/`, `server/api/insight.post.ts`
- Core config & PWA: `nuxt.config.ts`, aset ikon.

**Aturan kerja:**

- Jika request ambigu atau akan mengubah file stabil, **tanya dulu** sebelum mengubah.
- Jaga perubahan konsisten dengan struktur, penamaan, dan pola di sekitar kode.
- Selalu muat semua skill di `.agents/skills/` di awal sesi (nuxt, nuxt-ui, document-writer, crafting-effective-readmes, color-palette, context7).
- Perbarui `README.md` / dokumen relevan bila mengubah perilaku signifikan; regenerasi `docs/components.md` jika menambah/mengubah props komponen (`node generate-docs.cjs`).

## 14. Catatan / Gotcha

- **Mobile-first/desktop guard:** semua akses desktop dialihkan ke `/desktop` ("mobile only"); `layouts/default.vue` & homepage memeriksa `useDevice().isDesktop` sebelum mengaktifkan realtime/footer.
- **Transfer antar dompet** memakai kategori ID 23/24 yang tidak boleh dihitung sebagai income/expense; kategori ini juga dieksklusi di `useCategory.getCategoryByType`.
- **Cache wallets** 45 detik; gunakan `getWallets(true)` / reset `lastFetched` setelah mutasi.
- **Realtime** hanya aktif di homepage dan store wallets; pastikan unsubscribe (`removeChannel` / `teardownRealtime`) di `onUnmounted`.
- **Halaman client-only:** `insight/index.client.vue`, `desktop.client.vue`; banyak `useAsyncData` memakai `server: false` (data diambil setelah hidrasi).
- **`/budget` first-run:** user tanpa budget akan dipaksa menyelesaikan onboarding sebelum melihat dashboard.
- **Hindari `console.log`** untuk kode baru karena build production menghapus console via terser (`drop_console`), tetapi ini juga menyulitkan debug produksi.
- **Skema DB tidak lengkap di repo:** hanya `supabase/assets.sql` & `supabase/home_picture.sql`. RPC/prosedur lain (`get_all_transactions_for_user`, `insert_transaction_and_update_wallet`, trigger `debt_payments`, dll) dikelola langsung di Supabase — jangan mengubah nama/param RPC tanpa memastikan sinkron dengan database.
- **Tidak ada berkas migration untuk `transactions`, `wallets`, `categories`, `budgets`, `debts`, `wishlist`, `todos`, `feedback`, `users`** — perubahan skema harus dilakukan hati-hati di Supabase.
