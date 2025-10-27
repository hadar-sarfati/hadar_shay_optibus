# API Documentation

Simple REST API for managing vehicles.

## Base URL
```
http://localhost:5000/api
```

## Routes

### Get all vehicles
```
GET /vehicles
```
Returns list of all vehicles with their status and info.

### Get specific vehicle
```
GET /vehicles/:id
```
Get details for one vehicle by ID.

### Create vehicle
```
POST /vehicles
{
  "licensePlate": "ABC-123",
  "status": "Available"  // optional, defaults to Available
}
```

### Update vehicle
```
PUT /vehicles/:id
{
  "licensePlate": "XYZ-789",  // optional
  "status": "InUse"           // optional
}
```

### Delete vehicle
```
DELETE /vehicles/:id
```
Only works if vehicle status is Available.

### Get statistics
```
GET /vehicles/stats
```
Returns fleet statistics like total vehicles, how many in each status, etc.

### Health check
```
GET /health
```
Just to check if server is running.

## Response format

All responses look like this:
```json
{
  "success": true,
  "data": { ... },
  "message": "optional message"
}
```

## Status codes

- `200` - OK
- `201` - Created
- `400` - Bad request (validation error)
- `404` - Not found
- `422` - Business rule violation (like trying to exceed maintenance limit)
- `500` - Server error

## Vehicle statuses

- `Available` - Ready to use
- `InUse` - Currently being used
- `Maintenance` - Being repaired/serviced

## Business rules enforced by API

- Only 5% of vehicles can be in maintenance at once
- Vehicles in maintenance can only change to Available
- Can't delete vehicles that are InUse or Maintenance
- License plates must be unique

## Example usage

```bash
# Get all vehicles
curl http://localhost:5000/api/vehicles

# Create new vehicle
curl -X POST http://localhost:5000/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{"licensePlate": "ABC-123"}'

# Update vehicle status
curl -X PUT http://localhost:5000/api/vehicles/some-id \
  -H "Content-Type: application/json" \
  -d '{"status": "InUse"}'
```