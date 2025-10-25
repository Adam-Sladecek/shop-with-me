# Core Module

This folder contains the core functionality of the application that is used across all features.

## Purpose

- Singleton services used throughout the application
- HTTP interceptors for request/response handling
- Route guards for navigation protection
- Core configuration and utilities

## Structure

```
core/
├── interceptors/     # HTTP interceptors (auth, error handling, logging)
├── guards/          # Route guards (auth, permissions, unsaved changes)
└── services/        # Core services (auth, api, config, storage)
```

## Guidelines

- **Services**: Use `providedIn: 'root'` for all core services
- **Interceptors**: Use functional interceptors with `HttpInterceptorFn`
- **Guards**: Use functional guards (`CanActivateFn`, `CanDeactivateFn`)
- **Imports**: Core services should be imported only once in the app config

## Examples

### Service Example
```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  
  // Use signals for state
  private readonly userSignal = signal<User | null>(null);
  readonly user = this.userSignal.asReadonly();
  
  login(credentials: LoginCredentials) {
    // Implementation
  }
}
```

### Interceptor Example
```typescript
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();
  
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
  
  return next(req);
};
```

### Guard Example
```typescript
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (authService.isAuthenticated()) {
    return true;
  }
  
  return router.createUrlTree(['/auth/login']);
};
```

