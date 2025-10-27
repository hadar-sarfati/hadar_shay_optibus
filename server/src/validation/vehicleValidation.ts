import Joi from 'joi';
import { VehicleStatus } from '../types/vehicle';

export const createVehicleSchema = Joi.object({
  licensePlate: Joi.string()
    .trim()
    .min(2)
    .max(20)
    .pattern(/^[A-Z0-9\-\s]+$/i)
    .required()
    .messages({
      'string.empty': 'License plate is required',
      'string.min': 'License plate must be at least 2 characters long',
      'string.max': 'License plate must not exceed 20 characters',
      'string.pattern.base': 'License plate can only contain letters, numbers, hyphens, and spaces'
    }),
  status: Joi.string()
    .valid(...Object.values(VehicleStatus))
    .default(VehicleStatus.AVAILABLE)
    .messages({
      'any.only': `Status must be one of: ${Object.values(VehicleStatus).join(', ')}`
    })
});

export const updateVehicleSchema = Joi.object({
  licensePlate: Joi.string()
    .trim()
    .min(2)
    .max(20)
    .pattern(/^[A-Z0-9\-\s]+$/i)
    .messages({
      'string.min': 'License plate must be at least 2 characters long',
      'string.max': 'License plate must not exceed 20 characters',
      'string.pattern.base': 'License plate can only contain letters, numbers, hyphens, and spaces'
    }),
  status: Joi.string()
    .valid(...Object.values(VehicleStatus))
    .messages({
      'any.only': `Status must be one of: ${Object.values(VehicleStatus).join(', ')}`
    })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

export const vehicleIdSchema = Joi.object({
  id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.empty': 'Vehicle ID is required',
      'string.guid': 'Vehicle ID must be a valid UUID'
    })
});

