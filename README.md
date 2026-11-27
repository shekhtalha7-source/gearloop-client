# GearLoop Client

GearLoop is an equipment rental marketplace. Owners list their gear, customers book it for a day, a week or a month, and admins approve every listing. This repository is the **Next.js frontend**.

## Features

- Browse, search and filter equipment by category, rental type and price
- Featured equipment, customer reviews and category shortcuts on the home page
- Equipment details with date-based booking
- 3 free rentals per month, then secure payment with Stripe
- Favorites list and "My Rentals" page for customers
- Owner dashboard: add, edit and delete equipment, view bookings and earnings
- Admin dashboard: approve or reject listings, manage users and roles, view analytics
- Role-based access: customer, owner and admin
- Responsive design with scroll animations

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router) and React
- [Tailwind CSS](https://tailwindcss.com/) and [shadcn/ui](https://ui.shadcn.com/)
- [Lucide React](https://lucide.dev/) icons
- [Better Auth](https://www.better-auth.com/) for authentication
- [Stripe](https://stripe.com/) Checkout for payments

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL of the GearLoop server (e.g. `http://localhost:5000`) |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth |
| `BETTER_AUTH_URL` | URL of this client (e.g. `http://localhost:3000`) |
| `MONGODB_URI` | MongoDB connection string used by Better Auth |

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> The client needs the [GearLoop server](https://github.com/shekhtalha7-source/gearloop-server) running to load data.


## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build |
| `npm run lint` | Check the code for problems |

## Project Structure

```
src/
├── app/                 # Pages and layouts (App Router)
│   ├── page.tsx         # Home page
│   ├── equipment/       # Equipment list and details
│   ├── dashboard/       # Customer, owner and admin dashboards
│   └── payment-success/ # Stripe success page
├── components/
│   ├── home/            # Hero, Reveal, SectionTitle
│   ├── ui/              # shadcn/ui components
│   └── GearCard.tsx     # Equipment card
└── lib/
    └── api/             # Functions that call the server
```

## Roles

| Role | Can do |
|---|---|
| Customer | Browse, book, save favorites, write reviews |
| Owner | Everything a customer can, plus list and manage own equipment |
| Admin | Approve listings, manage users, see all bookings and analytics |

## Related

- Server repository: [gearloop-server](https://github.com/shekhtalha7-source/gearloop-server)