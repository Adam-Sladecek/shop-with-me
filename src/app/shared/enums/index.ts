/**
 * Barrel export file for shared enums
 * Import enums from this file for cleaner imports
 * 
 * Example:
 * import { LoadingState, SortDirection } from '@app/shared/enums';
 */

export enum LoadingState {
  Idle = 'idle',
  Loading = 'loading',
  Success = 'success',
  Error = 'error'
}

export enum SortDirection {
  Ascending = 'asc',
  Descending = 'desc'
}

export enum HttpMethod {
  Get = 'GET',
  Post = 'POST',
  Put = 'PUT',
  Patch = 'PATCH',
  Delete = 'DELETE'
}

export enum UserRole {
  Admin = 'ADMIN',
  User = 'USER',
  Guest = 'GUEST'
}

export enum ThemeMode {
  Light = 'light',
  Dark = 'dark',
  Auto = 'auto'
}

// Add your shared enums here
// export * from './your-enum.enum';

