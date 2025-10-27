import { v4 as uuidv4 } from 'uuid';
import { Vehicle, VehicleStatus, CreateVehicleRequest, UpdateVehicleRequest, BusinessRuleError } from '../types/vehicle';

class VehicleService {
  private vehicles: Map<string, Vehicle> = new Map();

  constructor() {
    this.loadSeedData();
  }

  private loadSeedData(): void {
    const seedVehicles: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>[] = [
      { licensePlate: 'ABC-123', status: VehicleStatus.AVAILABLE },
      { licensePlate: 'XYZ-789', status: VehicleStatus.IN_USE },
      { licensePlate: 'DEF-456', status: VehicleStatus.MAINTENANCE },
      { licensePlate: 'GHI-101', status: VehicleStatus.AVAILABLE },
      { licensePlate: 'JKL-202', status: VehicleStatus.AVAILABLE }
    ];

    seedVehicles.forEach(vehicleData => {
      const now = new Date();
      const vehicle: Vehicle = {
        id: uuidv4(),
        ...vehicleData,
        createdAt: now,
        updatedAt: now
      };
      this.vehicles.set(vehicle.id, vehicle);
    });
  }

  getAllVehicles(): Vehicle[] {
    return Array.from(this.vehicles.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getVehicleById(id: string): Vehicle | null {
    return this.vehicles.get(id) || null;
  }

  createVehicle(vehicleData: CreateVehicleRequest): Vehicle {
    // Check for duplicate license plate
    const existingVehicle = Array.from(this.vehicles.values())
      .find(v => v.licensePlate.toLowerCase() === vehicleData.licensePlate.toLowerCase());
    
    if (existingVehicle) {
      throw new Error('A vehicle with this license plate already exists');
    }

    const now = new Date();
    const vehicle: Vehicle = {
      id: uuidv4(),
      licensePlate: vehicleData.licensePlate.toUpperCase(),
      status: vehicleData.status || VehicleStatus.AVAILABLE,
      createdAt: now,
      updatedAt: now
    };

    this.vehicles.set(vehicle.id, vehicle);
    return vehicle;
  }

  updateVehicle(id: string, updateData: UpdateVehicleRequest): Vehicle {
    const vehicle = this.vehicles.get(id);
    if (!vehicle) {
      throw new Error('Vehicle not found');
    }

    // Check for duplicate license plate if updating license plate
    if (updateData.licensePlate) {
      const existingVehicle = Array.from(this.vehicles.values())
        .find(v => v.id !== id && v.licensePlate.toLowerCase() === updateData.licensePlate!.toLowerCase());
      
      if (existingVehicle) {
        throw new Error('A vehicle with this license plate already exists');
      }
    }

    // Validate status transition rules
    if (updateData.status && updateData.status !== vehicle.status) {
      this.validateStatusTransition(vehicle.status, updateData.status);
    }

    // Validate maintenance limit if changing to maintenance
    if (updateData.status === VehicleStatus.MAINTENANCE && vehicle.status !== VehicleStatus.MAINTENANCE) {
      this.validateMaintenanceLimit();
    }

    const updatedVehicle: Vehicle = {
      ...vehicle,
      ...(updateData.licensePlate && { licensePlate: updateData.licensePlate.toUpperCase() }),
      ...(updateData.status && { status: updateData.status }),
      updatedAt: new Date()
    };

    this.vehicles.set(id, updatedVehicle);
    return updatedVehicle;
  }

  deleteVehicle(id: string): boolean {
    const vehicle = this.vehicles.get(id);
    if (!vehicle) {
      throw new Error('Vehicle not found');
    }

    // Business rule: Cannot delete vehicles that are InUse or in Maintenance
    if (vehicle.status === VehicleStatus.IN_USE || vehicle.status === VehicleStatus.MAINTENANCE) {
      const error: BusinessRuleError = {
        rule: 'delete_restriction',
        message: `Cannot delete vehicle with status: ${vehicle.status}. Only Available vehicles can be deleted.`,
        details: { currentStatus: vehicle.status, allowedStatuses: [VehicleStatus.AVAILABLE] }
      };
      throw error;
    }

    return this.vehicles.delete(id);
  }

  private validateStatusTransition(currentStatus: VehicleStatus, newStatus: VehicleStatus): void {
    // Business rule: A vehicle in maintenance can only move to Available
    if (currentStatus === VehicleStatus.MAINTENANCE && newStatus !== VehicleStatus.AVAILABLE) {
      const error: BusinessRuleError = {
        rule: 'maintenance_transition',
        message: 'A vehicle in maintenance status can only move to Available status',
        details: { 
          currentStatus, 
          requestedStatus: newStatus, 
          allowedStatuses: [VehicleStatus.AVAILABLE] 
        }
      };
      throw error;
    }
  }

  private validateMaintenanceLimit(): void {
    const totalVehicles = this.vehicles.size;
    const maintenanceVehicles = Array.from(this.vehicles.values())
      .filter(v => v.status === VehicleStatus.MAINTENANCE).length;
    
    const maxMaintenanceAllowed = Math.ceil(totalVehicles * 0.05); // 5% of total vehicles
    
    if (maintenanceVehicles >= maxMaintenanceAllowed) {
      const error: BusinessRuleError = {
        rule: 'maintenance_limit',
        message: `Cannot exceed 5% of vehicles in maintenance. Current: ${maintenanceVehicles}, Maximum allowed: ${maxMaintenanceAllowed}`,
        details: { 
          currentMaintenanceCount: maintenanceVehicles,
          maxAllowed: maxMaintenanceAllowed,
          totalVehicles,
          percentage: Math.round((maintenanceVehicles / totalVehicles) * 100)
        }
      };
      throw error;
    }
  }

  getVehicleStats() {
    const vehicles = Array.from(this.vehicles.values());
    const total = vehicles.length;
    const available = vehicles.filter(v => v.status === VehicleStatus.AVAILABLE).length;
    const inUse = vehicles.filter(v => v.status === VehicleStatus.IN_USE).length;
    const maintenance = vehicles.filter(v => v.status === VehicleStatus.MAINTENANCE).length;
    const maxMaintenanceAllowed = Math.ceil(total * 0.05);

    return {
      total,
      available,
      inUse,
      maintenance,
      maxMaintenanceAllowed,
      maintenancePercentage: total > 0 ? Math.round((maintenance / total) * 100) : 0
    };
  }
}

export const vehicleService = new VehicleService();

