# Product Admin Dashboard (Next.js • React • Tailwind CSS • TypeScript • Axios)

## Setup & Run
1. `npm install`
2. `npm run dev`
3. Open `http://localhost:3000` and log in with `emilys` / `emilyspass`.

## Architectural Decisions & Edge Cases

1. **Shared Axios Instance (`src/lib/axios.ts`)**:
   - Attaches `Authorization: Bearer <token>` automatically via request interceptors.
   - Normalizes API error messages and handles `401 Unauthorized` redirects in a single response interceptor.

2. **Preventing Search Race Conditions (`AbortController`)**:
   - Search inputs are debounced (400ms) and trigger an `AbortController` signal inside `useEffect`. Whenever the query changes or the user types quickly (tested with `&delay=2000`), in-flight requests are aborted so older responses never overwrite newer results.

3. **Search vs. Category Filter Conflict**:
   - DummyJSON exposes `/products/search` and `/products/category/:slug` as mutually exclusive endpoints. Selecting a category clears the search query (and vice versa) so server-side pagination totals (`Showing X–Y of Z`) remain accurate.

4. **Simulated Persistence for Add, Edit & Delete (`src/context/AuthContext.tsx`)**:
   - Since DummyJSON mocks mutations without persisting them, the app maintains a client-side overlay (`addedProducts`, `updatedProducts`, `deletedIds`) merged on top of fetched API data so changes persist across pagination, search, and detail views.

5. **URL State Sanitization & Double-Submit Protection**:
   - `page`, `limit`, `q`, `category`, `sortBy`, and `order` are synced with URL query parameters and sanitized against invalid inputs (`?page=abc`, `?page=999`).
   - All submit buttons (`Login`, `Save`, `Delete`) use an `isSubmitting` lock to prevent duplicate network calls on rapid clicks.
