# stock-ledger

Aplikasi buku besar stok (_stock ledger_) berbasis **Next.js** dan **TypeScript** untuk mencatat data barang, pergerakan mutasi stok, serta penyesuaian stok secara terstruktur dan terukur.

## Tujuan Proyek

Menyediakan pencatatan stok yang rapi dengan pemisahan tanggung jawab domain yang jelas, sehingga alur pencatatan barang, mutasi masuk/keluar, dan penyesuaian saldo mudah dipelihara, diaudit, dan diuji.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Bahasa:** TypeScript
- **Editor & Workflow:** Neovim (LazyVim) + LSP (`vtsls` / `typescript-language-server`) + `blink.cmp`

## Rencana Struktur Folder

```text
stock-ledger/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── items/
│   │   │   └── page.tsx
│   │   ├── movements/
│   │   │   └── page.tsx
│   │   └── api/
│   │       ├── items/
│   │       │   └── route.ts
│   │       └── movements/
│   │           └── route.ts
│   ├── modules/
│   │   ├── items/
│   │   │   ├── types.ts
│   │   │   ├── schema.ts
│   │   │   └── service.ts
│   │   ├── movements/
│   │   │   ├── types.ts
│   │   │   ├── schema.ts
│   │   │   └── service.ts
│   │   └── adjustments/
│   │       ├── types.ts
│   │       ├── schema.ts
│   │       └── service.ts
│   ├── components/
│   │   └── ui/
│   └── lib/
│       ├── db.ts
│       └── format.ts
├── tests/
├── package.json
├── tsconfig.json
└── README.md
```
