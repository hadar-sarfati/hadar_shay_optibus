import React, { useState, useEffect } from 'react';
import { Vehicle, VehicleStatus, CreateVehicleRequest, UpdateVehicleRequest } from '../types/vehicle';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { Alert } from './ui/Alert';
import { validateLicensePlate, canChangeStatusTo, getStatusTransitionMessage } from '../utils/vehicleUtils';

interface VehicleFormProps {
  vehicle?: Vehicle;
  onSubmit: (data: CreateVehicleRequest | UpdateVehicleRequest) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export const VehicleForm: React.FC<VehicleFormProps> = ({
  vehicle,
  onSubmit,
  onCancel,
  loading = false
}) => {
  const [formData, setFormData] = useState({
    licensePlate: vehicle?.licensePlate || '',
    status: vehicle?.status || VehicleStatus.AVAILABLE
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string>('');

  const isEditing = !!vehicle;

  useEffect(() => {
    if (vehicle) {
      setFormData({
        licensePlate: vehicle.licensePlate,
        status: vehicle.status
      });
    }
  }, [vehicle]);

  const statusOptions = Object.values(VehicleStatus).map(status => ({
    value: status,
    label: status
  }));

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate license plate
    const licensePlateError = validateLicensePlate(formData.licensePlate);
    if (licensePlateError) {
      newErrors.licensePlate = licensePlateError;
    }

    // Validate status transition for existing vehicles
    if (isEditing && vehicle && formData.status !== vehicle.status) {
      const transitionMessage = getStatusTransitionMessage(vehicle.status, formData.status);
      if (transitionMessage) {
        newErrors.status = transitionMessage;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous server error
    setServerError('');
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing) {
        // Only send changed fields for updates
        const updateData: UpdateVehicleRequest = {};
        if (formData.licensePlate !== vehicle!.licensePlate) {
          updateData.licensePlate = formData.licensePlate;
        }
        if (formData.status !== vehicle!.status) {
          updateData.status = formData.status;
        }
        
        if (Object.keys(updateData).length > 0) {
          await onSubmit(updateData);
        }
      } else {
        await onSubmit(formData);
      }
    } catch (error) {
      // Capture server error and display it in the form
      if (error instanceof Error) {
        setServerError(error.message);
      } else {
        setServerError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear errors when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    // Clear server error when user makes changes
    if (serverError) {
      setServerError('');
    }
  };

  const getAvailableStatusOptions = () => {
    if (!isEditing || !vehicle) {
      return statusOptions;
    }

    return statusOptions.filter(option => 
      option.value === vehicle.status || canChangeStatusTo(vehicle.status, option.value as VehicleStatus)
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Server Error Alert */}
      {serverError && (
        <div className="animate-slide-up">
          <Alert
            type="error"
            title={serverError.includes('maintenance') ? '🔧 Maintenance Limit Exceeded' : 'Operation Failed'}
            message={serverError}
            onClose={() => setServerError('')}
          />
        </div>
      )}

      <Input
        label="License Plate"
        value={formData.licensePlate}
        onChange={(e) => handleInputChange('licensePlate', e.target.value)}
        error={errors.licensePlate}
        placeholder="Enter license plate (e.g., ABC-123)"
        required
        disabled={loading || isSubmitting}
      />

      <Select
        label="Status"
        value={formData.status}
        onChange={(e) => handleInputChange('status', e.target.value)}
        options={getAvailableStatusOptions()}
        error={errors.status}
        disabled={loading || isSubmitting}
        helperText={
          isEditing && vehicle?.status === VehicleStatus.MAINTENANCE
            ? "Vehicles in maintenance can only be changed to Available"
            : formData.status === VehicleStatus.MAINTENANCE && (!isEditing || vehicle?.status !== VehicleStatus.MAINTENANCE)
            ? "⚠️ Note: Only 5% of your fleet can be in maintenance at the same time"
            : undefined
        }
      />

      {/* Maintenance Warning */}
      {formData.status === VehicleStatus.MAINTENANCE && (!isEditing || vehicle?.status !== VehicleStatus.MAINTENANCE) && (
        <div className="animate-slide-up">
          <Alert
            type="warning"
            title="Maintenance Limit Policy"
            message="This vehicle will be moved to maintenance status. Please note that only up to 5% of your total fleet can be in maintenance simultaneously. If this limit is exceeded, the operation will fail."
          />
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading || isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          loading={loading || isSubmitting}
          disabled={loading || isSubmitting}
        >
          {isEditing ? 'Update Vehicle' : 'Create Vehicle'}
        </Button>
      </div>
    </form>
  );
};
