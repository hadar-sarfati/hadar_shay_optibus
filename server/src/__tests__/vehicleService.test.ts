import { vehicleService } from '../services/vehicleService';
import { VehicleStatus } from '../types/vehicle';

describe('VehicleService', () => {
  beforeEach(() => {
    // Reset the service state before each test
    const service = vehicleService as any;
    service.vehicles.clear();
    service.loadSeedData();
  });

  describe('getAllVehicles', () => {
    it('should return all vehicles sorted by creation date', () => {
      const vehicles = vehicleService.getAllVehicles();
      expect(vehicles).toHaveLength(5);
      
      // Check if sorted by createdAt (newest first)
      for (let i = 0; i < vehicles.length - 1; i++) {
        const current = new Date(vehicles[i].createdAt);
        const next = new Date(vehicles[i + 1].createdAt);
        expect(current.getTime()).toBeGreaterThanOrEqual(next.getTime());
      }
    });
  });

  describe('createVehicle', () => {
    it('should create a new vehicle with default status Available', () => {
      const vehicleData = { licensePlate: 'TEST-123' };
      const vehicle = vehicleService.createVehicle(vehicleData);
      
      expect(vehicle).toMatchObject({
        licensePlate: 'TEST-123',
        status: VehicleStatus.AVAILABLE
      });
      expect(vehicle.id).toBeDefined();
      expect(vehicle.createdAt).toBeDefined();
      expect(vehicle.updatedAt).toBeDefined();
    });

    it('should create a vehicle with specified status', () => {
      const vehicleData = { 
        licensePlate: 'TEST-456', 
        status: VehicleStatus.IN_USE 
      };
      const vehicle = vehicleService.createVehicle(vehicleData);
      
      expect(vehicle.status).toBe(VehicleStatus.IN_USE);
    });

    it('should convert license plate to uppercase', () => {
      const vehicleData = { licensePlate: 'test-789' };
      const vehicle = vehicleService.createVehicle(vehicleData);
      
      expect(vehicle.licensePlate).toBe('TEST-789');
    });

    it('should throw error for duplicate license plate', () => {
      const vehicleData = { licensePlate: 'ABC-123' }; // Already exists in seed data
      
      expect(() => vehicleService.createVehicle(vehicleData))
        .toThrow('A vehicle with this license plate already exists');
    });
  });

  describe('updateVehicle', () => {
    it('should update vehicle license plate', () => {
      const vehicles = vehicleService.getAllVehicles();
      const vehicleId = vehicles[0].id;
      
      const updatedVehicle = vehicleService.updateVehicle(vehicleId, {
        licensePlate: 'UPDATED-123'
      });
      
      expect(updatedVehicle.licensePlate).toBe('UPDATED-123');
      expect(updatedVehicle.updatedAt).not.toBe(vehicles[0].updatedAt);
    });

    it('should update vehicle status', () => {
      const vehicles = vehicleService.getAllVehicles();
      const availableVehicle = vehicles.find(v => v.status === VehicleStatus.AVAILABLE);
      
      if (availableVehicle) {
        const updatedVehicle = vehicleService.updateVehicle(availableVehicle.id, {
          status: VehicleStatus.IN_USE
        });
        
        expect(updatedVehicle.status).toBe(VehicleStatus.IN_USE);
      }
    });

    it('should throw error for non-existent vehicle', () => {
      expect(() => vehicleService.updateVehicle('non-existent-id', { licensePlate: 'TEST' }))
        .toThrow('Vehicle not found');
    });

    it('should enforce maintenance transition rule', () => {
      const vehicles = vehicleService.getAllVehicles();
      const maintenanceVehicle = vehicles.find(v => v.status === VehicleStatus.MAINTENANCE);
      
      if (maintenanceVehicle) {
        expect(() => vehicleService.updateVehicle(maintenanceVehicle.id, {
          status: VehicleStatus.IN_USE
        })).toThrow(/maintenance status can only move to Available/);
      }
    });
  });

  describe('deleteVehicle', () => {
    it('should delete available vehicle', () => {
      const vehicles = vehicleService.getAllVehicles();
      const availableVehicle = vehicles.find(v => v.status === VehicleStatus.AVAILABLE);
      
      if (availableVehicle) {
        const result = vehicleService.deleteVehicle(availableVehicle.id);
        expect(result).toBe(true);
        
        const updatedVehicles = vehicleService.getAllVehicles();
        expect(updatedVehicles).toHaveLength(vehicles.length - 1);
      }
    });

    it('should not delete vehicle in use', () => {
      const vehicles = vehicleService.getAllVehicles();
      const inUseVehicle = vehicles.find(v => v.status === VehicleStatus.IN_USE);
      
      if (inUseVehicle) {
        expect(() => vehicleService.deleteVehicle(inUseVehicle.id))
          .toThrow(/Cannot delete vehicle with status: InUse/);
      }
    });

    it('should not delete vehicle in maintenance', () => {
      const vehicles = vehicleService.getAllVehicles();
      const maintenanceVehicle = vehicles.find(v => v.status === VehicleStatus.MAINTENANCE);
      
      if (maintenanceVehicle) {
        expect(() => vehicleService.deleteVehicle(maintenanceVehicle.id))
          .toThrow(/Cannot delete vehicle with status: Maintenance/);
      }
    });
  });

  describe('getVehicleStats', () => {
    it('should return correct vehicle statistics', () => {
      const stats = vehicleService.getVehicleStats();
      
      expect(stats.total).toBe(5);
      expect(stats.available).toBe(3);
      expect(stats.inUse).toBe(1);
      expect(stats.maintenance).toBe(1);
      expect(stats.maxMaintenanceAllowed).toBe(1); // 5% of 5 vehicles = 0.25, rounded up to 1
      expect(stats.maintenancePercentage).toBe(20); // 1/5 * 100 = 20%
    });
  });
});

