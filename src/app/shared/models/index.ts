/**
 * Barrel export file for shared models
 * Import models from this file for cleaner imports
 * 
 * Example:
 * import { ApiResponse, PaginatedResponse, User } from '@app/shared/models';
 */

// API Response Models
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  timestamp?: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// Common Entity Models
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User extends BaseEntity {
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  isActive: boolean;
}

// Form Models
export interface SelectOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
  icon?: string;
}

// Add your shared models here
// export * from './your-model.model';

