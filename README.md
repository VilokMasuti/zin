# People Lookup

I'm applying for the Frontend Developer Intern role at Zintlr. I couldn't sign up for the app with my personal email, so I read the People Search API in the public docs and built a small version of the search screen around it.

You can filter people, search by name, go through pages, and use credits to unlock someone's email or phone. All the data is fake (200 people, 40 companies).

## Things to try

- Pick some filters and refresh. They stay, because they're saved in the URL.
- Unlock an email. Credits go from 10 to 9.
- Some people don't have a phone or email. Unlocking those shows "Not available" and doesn't use a credit.
- Use all 10 credits and the unlock buttons turn off.
- Search `__fail` to see the error screen.

## Stack

Next.js (App Router), TypeScript, Tailwind, a few shadcn/ui components, and Motion for small animations. The API routes in `src/app/api` act as the backend, so there's no database.

## How it works

- `page.tsx` is a server component. The search screen (`components/lookup/lookup.tsx`) is a client component because it uses state and reads the URL.
- When filters change, the URL changes, and the page calls `POST /api/people/search`.
- The search route filters the people and hides the email and phone (`p••••@company.example`) before sending them. I did this on the server so the real contact never shows up in the network tab.
- `POST /api/people/unlock` takes 1 credit and sends back the real email or phone. Credits are saved in an httpOnly cookie, so they can't be changed from the browser console.

## API

Search request:

```json
{
  "company_filters": {
    "industry": ["SaaS"],
    "workforce_size": { "min": 51, "max": 200 },
    "company_hq_location": { "country": ["India"] }
  },
  "people_filters": { "department": ["Sales"], "seniority": ["VP"] },
  "q": "",
  "page": 1,
  "count": 10
}
```

Unlock request:

```json
{ "id": "p_001", "email_unlock": true, "phone_unlock": false }
```

Errors:

| Code | When                                      |
| ---- | ----------------------------------------- |
| 400  | bad JSON, or `count` not between 1 and 20 |
| 403  | no credits left                           |
| 404  | unknown person id                         |
| 422  | no email/phone on file (no credit used)   |
| 500  | search for `__fail`                       |

## Some things I handled

- Search waits 300ms after you stop typing, so it doesn't send a request for every letter.
- If you change filters while a search is still loading, the old request gets cancelled (`AbortController`), so old results can't show up late.
- Filters use `router.replace` so the back button doesn't go through every click. Pages use `router.push` so back goes to the previous page.
- The unlock button is disabled while it's loading, and the server doesn't charge twice for the same field, so double clicking is safe.
- Loading, empty, and error states are different screens.

## Run locally

```bash
npm install
npm run dev
```

`npm run seed` makes the fake data again (same people every time).
