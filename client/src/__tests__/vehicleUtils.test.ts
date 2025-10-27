import { describe, it, expect } from 'vitest';
import { 
  getStatusColor, 
  getStatusIcon, 
  formatDate, 
  sortVehicles, 
  filterVehicles,
  validateLicensePlate,
  canDeleteVehicle,
  canChangeStatusTo,
  getStatusTransitionMessage
} from '../utils/vehicleUtils';
import { Vehicle, VehicleStatus, SortConfig, FilterConfig } from '../types/vehicle';

const mockVehicles: Vehicle[] = [
  {
    id: '1',
    licensePlate: 'ABC-123',
    status: VehicleStatus.AVAILABLE,
    createdAt: '2024-01-15T10:30:00.000Z',
    updatedAt: '2024-01-15T10:30:00.000Z'
  },
  {
    id: '2',
    licensePlate: 'XYZ-789',
    status: VehicleStatus.IN_USE,
    createdAt: '2024-01-14T14:22:00.000Z',
    updatedAt: '2024-01-16T09:15:00.000Z'
  },
  {
    id: '3',
    licensePlate: 'DEF-456',
    status: VehicleStatus.MAINTENANCE,
    createdAt: '2024-01-13T08:45:00.000Z',
    updatedAt: '2024-01-17T11:30:00.000Z'
  }
];

describe('vehicleUtils', () => {
  describe('getStatusColor', () => {
    it('should return correct colors for each status', () => {
      expect(getStatusColor(VehicleStatus.AVAILABLE)).toContain('success');
      expect(getStatusColor(VehicleStatus.IN_USE)).toContain('primary');
      expect(getStatusColor(VehicleStatus.MAINTENANCE)).toContain('warning');
    });
  });

  describe('getStatusIcon', () => {
    it('should return correct icons for each status', () => {
      expect(getStatusIcon(VehicleStatus.AVAILABLE)).toBe('✅');
      expect(getStatusIcon(VehicleStatus.IN_USE)).toBe('🚗');
      expect(getStatusIcon(VehicleStatus.MAINTENANCE)).toBe('🔧');
    });
  });

  describe('formatDate', () => {
    it('should format date string correctly', () => {
      const dateString = '2024-01-15T10:30:00.000Z';
      const formatted = formatDate(dateString);
      
      expect(formatted).toContain('Jan');
      expect(formatted).toContain('15');
      expect(formatted).toContain('2024');
    });
  });

  describe('sortVehicles', () => {
    it('should sort vehicles by license plate ascending', () => {
      const sortConfig: SortConfig = { key: 'licensePlate', direction: 'asc' };
      const sorted = sortVehicles(mockVehicles, sortConfig);
      
      expect(sorted[0].licensePlate).toBe('ABC-123');
      expect(sorted[1].licensePlate).toBe('DEF-456');
      expect(sorted[2].licensePlate).toBe('XYZ-789');
    });

    it('should sort vehicles by license plate descending', () => {
      const sortConfig: SortConfig = { key: 'licensePlate', direction: 'desc' };
      const sorted = sortVehicles(mockVehicles, sortConfig);
      
      expect(sorted[0].licensePlate).toBe('XYZ-789');
      expect(sorted[1].licensePlate).toBe('DEF-456');
      expect(sorted[2].licensePlate).toBe('ABC-123');
    });
  });

  describe('filterVehicles', () => {
    it('should filter by status', () => {
      const filterConfig: FilterConfig = { status: VehicleStatus.AVAILABLE };
      const filtered = filterVehicles(mockVehicles, filterConfig);
      
      expect(filtered).toHaveLength(1);
      expect(filtered[0].status).toBe(VehicleStatus.AVAILABLE);
    });

    it('should filter by search term', () => {
      const filterConfig: FilterConfig = { search: 'ABC' };
      const filtered = filterVehicles(mockVehicles, filterConfig);
      
      expect(filtered).toHaveLength(1);
      expect(filtered[0].licensePlate).toBe('ABC-123');
    });

    it('should filter by both status and search', () => {
      const filterConfig: FilterConfig = { 
        status: VehicleStatus.IN_USE, 
        search: 'XYZ' 
      };
      const filtered = filterVehicles(mockVehicles, filterConfig);
      
      expect(filtered).toHaveLength(1);
      expect(filtered[0].licensePlate).toBe('XYZ-789');
    });

    it('should return all vehicles when status is "all"', () => {
      const filterConfig: FilterConfig = { status: 'all' };
      const filtered = filterVehicles(mockVehicles, filterConfig);
      
      expect(filtered).toHaveLength(3);
    });
  });

  describe('validateLicensePlate', () => {
    it('should return null for valid license plates', () => {
      expect(validateLicensePlate('ABC-123')).toBeNull();
      expect(validateLicensePlate('XY123')).toBeNull();
      expect(validateLicensePlate('A1-B2-C3')).toBeNull();
    });

    it('should return error for empty license plate', () => {
      expect(validateLicensePlate('')).toContain('required');
      expect(validateLicensePlate('   ')).toContain('required');
    });

    it('should return error for too short license plate', () => {
      expect(validateLicensePlate('A')).toContain('at least 2 characters');
    });

    it('should return error for too long license plate', () => {
      const longPlate = 'A'.repeat(21);
      expect(validateLicensePlate(longPlate)).toContain('not exceed 20 characters');
    });

    it('should return error for invalid characters', () => {
      expect(validateLicensePlate('ABC@123')).toContain('letters, numbers, hyphens, and spaces');
      expect(validateLicensePlate('ABC#123')).toContain('letters, numbers, hyphens, and spaces');
    });
  });

  describe('canDeleteVehicle', () => {
    it('should allow deletion of available vehicles', () => {
      const availableVehicle = mockVehicles.find(v => v.status === VehicleStatus.AVAILABLE)!;
      expect(canDeleteVehicle(availableVehicle)).toBe(true);
    });

    it('should not allow deletion of vehicles in use', () => {
      const inUseVehicle = mockVehicles.find(v => v.status === VehicleStatus.IN_USE)!;
      expect(canDeleteVehicle(inUseVehicle)).toBe(false);
    });

    it('should not allow deletion of vehicles in maintenance', () => {
      const maintenanceVehicle = mockVehicles.find(v => v.status === VehicleStatus.MAINTENANCE)!;
      expect(canDeleteVehicle(maintenanceVehicle)).toBe(false);
    });
  });

  describe('canChangeStatusTo', () => {
    it('should allow any status change from Available', () => {
      expect(canChangeStatusTo(VehicleStatus.AVAILABLE, VehicleStatus.IN_USE)).toBe(true);
      expect(canChangeStatusTo(VehicleStatus.AVAILABLE, VehicleStatus.MAINTENANCE)).toBe(true);
    });

    it('should allow any status change from InUse', () => {
      expect(canChangeStatusTo(VehicleStatus.IN_USE, VehicleStatus.AVAILABLE)).toBe(true);
      expect(canChangeStatusTo(VehicleStatus.IN_USE, VehicleStatus.MAINTENANCE)).toBe(true);
    });

    it('should only allow change to Available from Maintenance', () => {
      expect(canChangeStatusTo(VehicleStatus.MAINTENANCE, VehicleStatus.AVAILABLE)).toBe(true);
      expect(canChangeStatusTo(VehicleStatus.MAINTENANCE, VehicleStatus.IN_USE)).toBe(false);
    });
  });

  describe('getStatusTransitionMessage', () => {
    it('should return null for valid transitions', () => {
      expect(getStatusTransitionMessage(VehicleStatus.AVAILABLE, VehicleStatus.IN_USE)).toBeNull();
      expect(getStatusTransitionMessage(VehicleStatus.MAINTENANCE, VehicleStatus.AVAILABLE)).toBeNull();
    });

    it('should return error message for invalid transitions', () => {
      const message = getStatusTransitionMessage(VehicleStatus.MAINTENANCE, VehicleStatus.IN_USE);
      expect(message).toContain('maintenance status can only move to Available');
    });
  });
});

