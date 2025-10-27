import axios from 'axios';
import { Vehicle, CreateVehicleRequest, UpdateVehicleRequest, ApiResponse, VehicleStats } from '../types/vehicle';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error(error.message || 'An unexpected error occurred');
  }
);

export const vehicleApi = {
  // Get all vehicles
  getAllVehicles: async (): Promise<Vehicle[]> => {
    const response = await api.get<ApiResponse<Vehicle[]>>('/vehicles');
    return response.data.data || [];
  },

  // Get vehicle by ID
  getVehicleById: async (id: string): Promise<Vehicle> => {
    const response = await api.get<ApiResponse<Vehicle>>(`/vehicles/${id}`);
    if (!response.data.data) {
      throw new Error('Vehicle not found');
    }
    return response.data.data;
  },

  // Create new vehicle
  createVehicle: async (vehicleData: CreateVehicleRequest): Promise<Vehicle> => {
    const response = await api.post<ApiResponse<Vehicle>>('/vehicles', vehicleData);
    if (!response.data.data) {
      throw new Error('Failed to create vehicle');
    }
    return response.data.data;
  },

  // Update vehicle
  updateVehicle: async (id: string, vehicleData: UpdateVehicleRequest): Promise<Vehicle> => {
    const response = await api.put<ApiResponse<Vehicle>>(`/vehicles/${id}`, vehicleData);
    if (!response.data.data) {
      throw new Error('Failed to update vehicle');
    }
    return response.data.data;
  },

  // Delete vehicle
  deleteVehicle: async (id: string): Promise<void> => {
    await api.delete<ApiResponse<null>>(`/vehicles/${id}`);
  },

  // Get vehicle statistics
  getVehicleStats: async (): Promise<VehicleStats> => {
    const response = await api.get<ApiResponse<VehicleStats>>('/vehicles/stats');
    if (!response.data.data) {
      throw new Error('Failed to fetch vehicle statistics');
    }
    return response.data.data;
  },
};

