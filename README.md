# BuddyScript

This is a **React SPA on a Laravel API** (MySQL), converted from the provided design (Login, Register, Feed).

- **Live Project URL:** https://jahid-hasan.space/buddyscript
- **Screen Recording:** https://screenrec.com/share/rsNMDTCw26

- **Backend:** Laravel 13, MySQL, session-based auth (same-origin SPA + CSRF cookie)
- **Frontend:** React 19 + React Router + **Zustand**, bundled with Vite (`resources/js/`)

## Features

- **Auth** – register (first name, last name, email, password), login, logout.
  Sessions are cookie-based; the feed is a protected route.
- **Feed** – posts from all users, newest first (cursor pagination).
- **Posts** – text and/or image, with **public / private** visibility
  (private posts are visible only to their author).
- **Likes** – like/unlike posts, comments and replies; see who liked each one.
- **Comments & replies** – one level of threaded replies, each independently likeable.

## Setup

```bash
composer install
cp .env.example .env && php artisan key:generate
php artisan migrate
php artisan storage:link                           
npm install
npm run build       
php artisan serve
```

Please open the app, register an account, and you will be able to land on the feed.