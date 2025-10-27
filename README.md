# Vehicle Management System

My vehicle fleet management app built with React and Node.js. Helps manage vehicles with different statuses and enforces business rules.

## What it does

- Add, edit, delete vehicles
- Track vehicle status (Available, InUse, Maintenance)  
- View fleet statistics
- Search and filter vehicles
- Business rules: max 5% in maintenance, can't delete busy vehicles

## How to run

1. **Install everything**
   ```bash
   npm run install:all
   ```

2. **Start the app**
   ```bash
   npm run dev
   ```

That's it! Opens at http://localhost:3000

The backend runs on port 5000, frontend on port 3000.

## Other commands

- `npm test` - Run tests
- `npm run client:build` - Build for production
- `npm run server:build` - Build backend

## API Routes

Base URL: `http://localhost:5000/api`

- `GET /vehicles` - Get all vehicles
- `GET /vehicles/:id` - Get specific vehicle  
- `POST /vehicles` - Create new vehicle
- `PUT /vehicles/:id` - Update vehicle
- `DELETE /vehicles/:id` - Delete vehicle
- `GET /vehicles/stats` - Get fleet statistics
- `GET /health` - Health check

### Example requests

**Create vehicle:**
```bash
POST /api/vehicles
{
  "licensePlate": "ABC-123",
  "status": "Available"
}
```

**Update vehicle:**
```bash
PUT /api/vehicles/:id
{
  "status": "InUse"
}
```

## Business Rules

- Max 5% of vehicles can be in maintenance
- Vehicles in maintenance can only go back to Available  
- Can't delete vehicles that are InUse or in Maintenance
- License plates must be unique

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript  
- **Testing**: Jest, Vitest

## Notes

Data is stored in memory, so it resets when you restart the server. There's sample data in `vehicles.json` that loads on startup.