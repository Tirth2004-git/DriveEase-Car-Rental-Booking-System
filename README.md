# DriveEase-Car-Rental-Booking-System

Production-style MERN project for a local car rental workflow with JWT auth, admin car management, and booking management.

## Tech Stack

- Frontend: React + Tailwind CSS + React Router + Axios
- Backend: Node.js + Express.js
- Database: Local MongoDB (`mongodb://127.0.0.1:27017/car_rental_management`)
- Auth: JWT + bcrypt password hashing
- Session persistence: `localStorage` token on frontend
- Images: Local dummy assets from `client/public/dummy-cars`

No Cloudinary, Stripe, Firebase, or other external managed services are used.

## Project Structure

```text
CarRental/
  client/
    src/
      components/
      pages/
      context/
      services/
      assets/
    public/
      dummy-cars/
  server/
    src/
      config/
      controllers/
      models/
      routes/
      middleware/
      validators/
      utils/
      constants/
```

## Core Features

### User

- Register and login
- Browse and search cars by location
- Filter cars by category/fuel/transmission/seats/price
- View car details
- Create bookings (pickup + return dates)
- View personal bookings
- Cancel own booking

### Admin

- Admin login
- Add/edit/delete cars
- Toggle car availability
- View all bookings
- Update booking status

## Database Collections

### Users

- `name`
- `email`
- `password` (hashed)
- `role` (`USER` or `ADMIN`)

### Cars

- `brand`
- `model`
- `category`
- `pricePerDay`
- `seats`
- `fuelType`
- `transmission`
- `location`
- `image` (local path like `/dummy-cars/Maruti_Swift.avif`)
- `isAvailable`

### Bookings

- `userId`
- `carId`
- `pickupDate`
- `returnDate`
- `totalPrice`
- `status`

## API Routes

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Cars

- `GET /api/cars`
- `GET /api/cars/:id`
- `POST /api/cars` (ADMIN)
- `PUT /api/cars/:id` (ADMIN)
- `DELETE /api/cars/:id` (ADMIN)
- `PATCH /api/cars/:id/availability` (ADMIN)

### Bookings

- `POST /api/bookings`
- `GET /api/bookings/user`
- `GET /api/bookings/admin` (ADMIN)
- `PATCH /api/bookings/:id/status` (ADMIN)
- `DELETE /api/bookings/:id`

## Local Setup (Start to Finish)

### 1. Prerequisites

- Node.js 18+
- MongoDB Community Server running locally
- Optional: MongoDB Compass for GUI access

### 2. Backend Setup

```bash
cd server
cp .env.example .env
npm install
```

Default backend `.env` values use local MongoDB:

```env
MONGO_URI=mongodb://127.0.0.1:27017/car_rental_management
PORT=5000
CLIENT_URL=http://localhost:5173
```

### 3. Seed Admin + Sample Cars (recommended)

```bash
cd server
npm run seed
```

Default seed admin credentials:

- Email: `admin@carrental.local`
- Password: `Admin123`

### 4. Frontend Setup

```bash
cd client
cp .env.example .env
npm install
```

`client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_CURRENCY=Rs 
```

### 5. Run Application

From workspace root:

```bash
npm run dev         # backend
npm run dev:client  # frontend
```

App URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

## Notes

- Booking logic prevents double-booking with date overlap checks.
- Total price is calculated on backend using rental duration.
- Auth token is stored in browser `localStorage`.
- Dummy car images are served locally from `client/public/dummy-cars`.
