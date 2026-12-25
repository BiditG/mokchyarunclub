# Mokchya Run Club

Next.js App Router foundation for an inclusive Kathmandu running community.

## Run locally

Install Node.js 20+, then run `npm install` and `npm run dev`.

## Notes

All runner records and events are fictional sample data. Images use Unsplash source URLs as temporary placeholders; replace with licensed club photography. The join form is a visual prototype and stores no submissions. `/admin` is a development preview with no authentication or write operations.

## Future Supabase integration

UI reads from typed domain data in `src/data/mock.ts`. Replace that data access with a repository/service backed by Supabase, add server-side authorization, and keep all admin mutations behind authenticated server actions or API routes.
