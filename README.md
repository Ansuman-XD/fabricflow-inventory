# FabricFlow Inventory

IMPORTANT CONSTRAINT: This is a front-end-only demo. Do NOT use any database, backend, Supabase, Firebase, API calls or server code.

- Store all data in browser localStorage (or an in-memory store persisted to localStorage). Seed it with the demo data on first load.
- Login is a fake local login with two hardcoded accounts: owner / owner123 and staff / staff123. No real authentication.

- Excel export must run entirely in the browser (e.g. using the SheetJS/xlsx library).
- Barcode generation and label printing must also run fully in the browser.
- Keep ALL data access behind one separate data layer (e.g. a /services or /store folder with functions like getFabrics(), addPurchase(), createLot()). UI components must never touch localStorage directly. This lets us swap in a real database later by replacing only that layer.
- The "Reset demo data" button in owner settings should clear localStorage and reload the seed data.
- The PWA should still be installable and work offline, since everything is local.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f1cad57f-875e-4349-9ee8-37896667eead).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
