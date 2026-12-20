# Hidden Food Spots — Customer & Owner Website

Next.js website with the same features as the mobile app.

## Features

- Home page with search, cuisines, featured restaurants, swipe deck and events
- Explore restaurants: search, cuisine, price, sort, load more
- Restaurant detail: photo gallery, menu, tasting menus, events, reviews, guest photo upload, report
- Table reservation with calendar, time slots, party size and special request
- Events list and detail with ticket booking
- Customer account: sign in, sign up (customer or owner), bookings, favorites, profile
- Taste preferences, edit profile, change password, delete account
- Languages from the server catalogue (`/translations/ui/:locale`)
- Owner portal: restaurants, profile completion, reservations, events, tickets,
  ticket bookings, menu, tasting menus, photo gallery, opening hours and
  reservation settings, auto-translate

## Setup

```bash
cd web
npm install
```

The default API URL is `http://localhost:5000/api/v1`. To change it, create
`.env.local`:

```
NEXT_PUBLIC_API_BASE_URL=https://api.hiddenfoodspots.com/api/v1
```

## Run

```bash
npm run dev    # http://localhost:3001
npm run build
npm run start
```

The backend must run first (`cd backend && node src/server.js`). If the web
site runs on a new origin, add that origin to `CORS_ORIGINS` in `backend/.env`.

## Demo accounts

- Customer: `customer@hiddenfoodspots.com` / `Customer@12345`
- Owner: `owner@hiddenfoodspots.com` / `Owner@12345`
