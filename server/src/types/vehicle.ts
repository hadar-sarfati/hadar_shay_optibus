export enum VehicleStatus {
  AVAILABLE = 'Available',
  IN_USE = 'InUse',
  MAINTENANCE = 'Maintenance'
}

export interface Vehicle {
  id: string;
  licensePlate: string;
  status: VehicleStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateVehicleRequest {
  licensePlate: string;
  status?: VehicleStatus;
}

export interface UpdateVehicleRequest {
  licensePlate?: string;
  status?: VehicleStatus;
}

export interface VehicleResponse {
  id: string;
  licensePlate: string;
  status: VehicleStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface BusinessRuleError {
  rule: string;
  message: string;
  details?: Record<string, any>;
}

