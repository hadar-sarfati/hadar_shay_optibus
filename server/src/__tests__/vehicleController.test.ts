import request from 'supertest';
import app from '../index';
import { VehicleStatus } from '../types/vehicle';

describe('Vehicle API Endpoints', () => {
  describe('GET /api/vehicles', () => {
    it('should return all vehicles', async () => {
      const response = await request(app)
        .get('/api/vehicles')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/vehicles/stats', () => {
    it('should return vehicle statistics', async () => {
      const response = await request(app)
        .get('/api/vehicles/stats')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('total');
      expect(response.body.data).toHaveProperty('available');
      expect(response.body.data).toHaveProperty('inUse');
      expect(response.body.data).toHaveProperty('maintenance');
      expect(response.body.data).toHaveProperty('maxMaintenanceAllowed');
    });
  });

  describe('POST /api/vehicles', () => {
    it('should create a new vehicle', async () => {
      const vehicleData = {
        licensePlate: 'TEST-NEW-123',
        status: VehicleStatus.AVAILABLE
      };

      const response = await request(app)
        .post('/api/vehicles')
        .send(vehicleData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.licensePlate).toBe('TEST-NEW-123');
      expect(response.body.data.status).toBe(VehicleStatus.AVAILABLE);
    });

    it('should return validation error for invalid license plate', async () => {
      const vehicleData = {
        licensePlate: 'A', // Too short
      };

      const response = await request(app)
        .post('/api/vehicles')
        .send(vehicleData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('at least 2 characters');
    });

    it('should return error for duplicate license plate', async () => {
      const vehicleData = {
        licensePlate: 'ABC-123', // Already exists in seed data
      };

      const response = await request(app)
        .post('/api/vehicles')
        .send(vehicleData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('already exists');
    });
  });

  describe('PUT /api/vehicles/:id', () => {
    let vehicleId: string;

    beforeAll(async () => {
      // Create a test vehicle first
      const createResponse = await request(app)
        .post('/api/vehicles')
        .send({ licensePlate: 'TEST-UPDATE-123' });
      
      vehicleId = createResponse.body.data.id;
    });

    it('should update vehicle license plate', async () => {
      const updateData = {
        licensePlate: 'UPDATED-LICENSE-123'
      };

      const response = await request(app)
        .put(`/api/vehicles/${vehicleId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.licensePlate).toBe('UPDATED-LICENSE-123');
    });

    it('should return error for invalid vehicle ID', async () => {
      const response = await request(app)
        .put('/api/vehicles/invalid-id')
        .send({ licensePlate: 'TEST' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('valid UUID');
    });
  });

  describe('DELETE /api/vehicles/:id', () => {
    let vehicleId: string;

    beforeAll(async () => {
      // Create a test vehicle first
      const createResponse = await request(app)
        .post('/api/vehicles')
        .send({ licensePlate: 'TEST-DELETE-123' });
      
      vehicleId = createResponse.body.data.id;
    });

    it('should delete available vehicle', async () => {
      const response = await request(app)
        .delete(`/api/vehicles/${vehicleId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted successfully');
    });

    it('should return error for non-existent vehicle', async () => {
      const response = await request(app)
        .delete('/api/vehicles/550e8400-e29b-41d4-a716-446655440999')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('running');
    });
  });
});

