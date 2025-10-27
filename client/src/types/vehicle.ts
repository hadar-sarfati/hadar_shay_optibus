export enum VehicleStatus {
  AVAILABLE = 'Available',
  IN_USE = 'InUse',
  MAINTENANCE = 'Maintenance'
}

export interface Vehicle {
  id: string;
  licensePlate: string;
  status: VehicleStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehicleRequest {
  licensePlate: string;
  status?: VehicleStatus;
}

export interface UpdateVehicleRequest {
  licensePlate?: string;
  status?: VehicleStatus;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface VehicleStats {
  total: number;
  available: number;
  inUse: number;
  maintenance: number;
  maxMaintenanceAllowed: number;
  maintenancePercentage: number;
}

export interface SortConfig {
  key: keyof Vehicle;
  direction: 'asc' | 'desc';
}

export interface FilterConfig {
  status?: VehicleStatus | 'all';
  search?: string;
}

