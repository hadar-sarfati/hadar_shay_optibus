import { Request, Response } from 'express';
import { vehicleService } from '../services/vehicleService';
import { ApiResponse, VehicleResponse, BusinessRuleError } from '../types/vehicle';
import { createVehicleSchema, updateVehicleSchema, vehicleIdSchema } from '../validation/vehicleValidation';

const formatVehicleResponse = (vehicle: any): VehicleResponse => ({
  id: vehicle.id,
  licensePlate: vehicle.licensePlate,
  status: vehicle.status,
  createdAt: vehicle.createdAt.toISOString(),
  updatedAt: vehicle.updatedAt.toISOString()
});

export const getAllVehicles = async (req: Request, res: Response): Promise<void> => {
  try {
    const vehicles = vehicleService.getAllVehicles();
    const vehicleResponses = vehicles.map(formatVehicleResponse);
    
    const response: ApiResponse<VehicleResponse[]> = {
      success: true,
      data: vehicleResponses,
      message: `Retrieved ${vehicles.length} vehicles`
    };
    
    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Failed to retrieve vehicles'
    };
    res.status(500).json(response);
  }
};

export const getVehicleById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error: validationError } = vehicleIdSchema.validate(req.params);
    if (validationError) {
      const response: ApiResponse<null> = {
        success: false,
        error: validationError.details[0].message
      };
      res.status(400).json(response);
      return;
    }

    const vehicle = vehicleService.getVehicleById(req.params.id);
    if (!vehicle) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Vehicle not found'
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<VehicleResponse> = {
      success: true,
      data: formatVehicleResponse(vehicle)
    };
    
    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Failed to retrieve vehicle'
    };
    res.status(500).json(response);
  }
};

export const createVehicle = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error: validationError, value } = createVehicleSchema.validate(req.body);
    if (validationError) {
      const response: ApiResponse<null> = {
        success: false,
        error: validationError.details[0].message
      };
      res.status(400).json(response);
      return;
    }

    const vehicle = vehicleService.createVehicle(value);
    const response: ApiResponse<VehicleResponse> = {
      success: true,
      data: formatVehicleResponse(vehicle),
      message: 'Vehicle created successfully'
    };
    
    res.status(201).json(response);
  } catch (error) {
    if (error instanceof Error) {
      const response: ApiResponse<null> = {
        success: false,
        error: error.message
      };
      res.status(400).json(response);
    } else {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to create vehicle'
      };
      res.status(500).json(response);
    }
  }
};

export const updateVehicle = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error: idValidationError } = vehicleIdSchema.validate(req.params);
    if (idValidationError) {
      const response: ApiResponse<null> = {
        success: false,
        error: idValidationError.details[0].message
      };
      res.status(400).json(response);
      return;
    }

    const { error: bodyValidationError, value } = updateVehicleSchema.validate(req.body);
    if (bodyValidationError) {
      const response: ApiResponse<null> = {
        success: false,
        error: bodyValidationError.details[0].message
      };
      res.status(400).json(response);
      return;
    }

    const vehicle = vehicleService.updateVehicle(req.params.id, value);
    const response: ApiResponse<VehicleResponse> = {
      success: true,
      data: formatVehicleResponse(vehicle),
      message: 'Vehicle updated successfully'
    };
    
    res.json(response);
  } catch (error) {
    if (error instanceof Error) {
      const response: ApiResponse<null> = {
        success: false,
        error: error.message
      };
      res.status(400).json(response);
    } else if ((error as BusinessRuleError).rule) {
      const businessError = error as BusinessRuleError;
      const response: ApiResponse<null> = {
        success: false,
        error: businessError.message
      };
      res.status(422).json(response);
    } else {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to update vehicle'
      };
      res.status(500).json(response);
    }
  }
};

export const deleteVehicle = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error: validationError } = vehicleIdSchema.validate(req.params);
    if (validationError) {
      const response: ApiResponse<null> = {
        success: false,
        error: validationError.details[0].message
      };
      res.status(400).json(response);
      return;
    }

    const deleted = vehicleService.deleteVehicle(req.params.id);
    if (!deleted) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Vehicle not found'
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<null> = {
      success: true,
      message: 'Vehicle deleted successfully'
    };
    
    res.json(response);
  } catch (error) {
    if (error instanceof Error) {
      const response: ApiResponse<null> = {
        success: false,
        error: error.message
      };
      res.status(400).json(response);
    } else if ((error as BusinessRuleError).rule) {
      const businessError = error as BusinessRuleError;
      const response: ApiResponse<null> = {
        success: false,
        error: businessError.message
      };
      res.status(422).json(response);
    } else {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Failed to delete vehicle'
      };
      res.status(500).json(response);
    }
  }
};

export const getVehicleStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const stats = vehicleService.getVehicleStats();
    const response: ApiResponse<typeof stats> = {
      success: true,
      data: stats
    };
    
    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Failed to retrieve vehicle statistics'
    };
    res.status(500).json(response);
  }
};

