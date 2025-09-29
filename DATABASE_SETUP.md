# Database Setup Guide

## Prerequisites
- Node.js installed
- Neon PostgreSQL database (already created)

## Setup Instructions

### 1. Install Dependencies
```bash
npm install prisma @prisma/client tsx
```

### 2. Environment Variables
Add your Neon database connection string to your `.env` file:
```
DATABASE_URL="postgresql://neondb_owner:npg_ZD7wpQTcvEH9@ep-holy-math-a1m25szb-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
```

### 3. Generate Prisma Client
```bash
npm run db:generate
```

### 4. Push Schema to Database
```bash
npm run db:push
```

### 5. Seed the Database (Optional)
```bash
npm run db:seed
```

## Database Schema

### Tables Created:
- **users**: Customer information
- **routes**: Available travel routes (Suvarnabhumi-Pattaya, etc.)
- **vehicles**: Vehicle types (Sedan, SUV, Van)
- **cars**: Specific car models for each vehicle type
- **bookings**: Customer bookings with all details

### Key Features:
- Multi-language support (Thai, English, Korean, Chinese, Hindi)
- Payment status tracking
- Booking status management
- Vehicle and route relationships
- Customer information storage

## API Endpoints

### Routes
- `GET /api/routes` - Get all available routes
- `GET /api/vehicles` - Get all vehicles with cars
- `GET /api/bookings` - Get all bookings
- `POST /api/bookings` - Create a new booking

## Database Management

### View Database
```bash
npm run db:studio
```
This opens Prisma Studio in your browser to view and edit data.

### Migration Commands
```bash
npm run db:migrate    # Create and run migrations
npm run db:push       # Push schema changes directly
npm run db:generate   # Generate Prisma client
```

## Usage in Components

```typescript
import { prisma } from '@/lib/prisma'

// Example: Get all routes
const routes = await prisma.route.findMany({
  where: { active: true }
})

// Example: Create a booking
const booking = await prisma.booking.create({
  data: {
    bookingNumber: 'BK123456',
    customerName: 'John Doe',
    customerEmail: 'john@example.com',
    routeId: 'suvarnabhumi-pattaya',
    vehicleId: 'sedan',
    // ... other fields
  }
})
```

## Troubleshooting

1. **Connection Issues**: Verify your DATABASE_URL is correct
2. **Schema Sync Issues**: Run `npm run db:push` to sync schema
3. **Type Issues**: Run `npm run db:generate` to regenerate client

## Next Steps

1. Install dependencies: `npm install`
2. Set up your `.env` file with the database URL
3. Run `npm run db:generate` to generate the Prisma client
4. Run `npm run db:push` to create the database tables
5. Run `npm run db:seed` to populate with sample data
6. Start your development server: `npm run dev`
