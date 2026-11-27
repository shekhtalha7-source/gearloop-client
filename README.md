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