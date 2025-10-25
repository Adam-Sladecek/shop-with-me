# Application Architecture

## Overview

This application follows a **feature-based architecture** with clear separation of concerns, leveraging Angular's latest features including standalone components, signals, SSR, and modern HTTP APIs.

## Architecture Principles

### 1. Feature-Based Organization
- Code is organized by business domain/feature
- Each feature is self-contained and lazy-loaded
- Features have minimal dependencies on each other

### 2. Clear Separation of Concerns
- **Core**: Application-wide singleton services
- **Shared**: Reusable UI components and utilities
- **Features**: Business logic organized by domain
- **Layout**: Application shell and navigation

### 3. Modern Angular Practices
- Standalone components (no NgModules)
- Signals for reactive state management
- Server-Side Rendering (SSR) for performance
- Incremental hydration for faster load times
- httpResource for efficient data fetching

## Folder Structure

```
src/app/
├── core/                   # Core services (singleton, app-wide)
│   ├── interceptors/       # HTTP interceptors
│   ├── guards/            # Route guards
│   └── services/          # Core services (auth, api, config)
│
├── shared/                # Shared resources (reusable across features)
│   ├── components/        # Reusable UI components
│   ├── directives/        # Custom directives
│   ├── pipes/            # Custom pipes
│   ├── models/           # Shared interfaces and types
│   └── enums/            # Shared enums
│
├── features/             # Feature modules (lazy-loaded)
│   └── [feature]/
│       ├── pages/        # Routable page components
│       ├── components/   # Feature-specific components
│       ├── models/       # Feature-specific models
│       ├── services/     # Feature-specific services
│       └── [feature].routes.ts
│
├── layout/               # Application layout
│   ├── component/        # Layout components
│   └── service/          # Layout services
│
└── pages/                # PrimeNG demo components (for reference)
```

## Data Flow

```
User Interaction
       ↓
  Component (Signal-based state)
       ↓
  Service (httpResource / HttpClient)
       ↓
  HTTP Interceptor (auth, error handling)
       ↓
  Backend API
       ↓
  Response → Interceptor → Service → Signal → Component → View
```

## State Management Strategy

### Local Component State
Use signals for component-level state:

```typescript
export class MyComponent {
  // Simple state
  count = signal(0);
  
  // Computed values
  doubleCount = computed(() => this.count() * 2);
  
  // Effects
  constructor() {
    effect(() => {
      console.log('Count changed:', this.count());
    });
  }
  
  increment() {
    this.count.update(c => c + 1);
  }
}
```

### Feature-Level State
Use services with signals for feature state:

```typescript
@Injectable({ providedIn: 'root' })
export class ProductService {
  private productsSignal = signal<Product[]>([]);
  readonly products = this.productsSignal.asReadonly();
  
  private loadingSignal = signal(false);
  readonly loading = this.loadingSignal.asReadonly();
  
  // Computed derived state
  readonly productCount = computed(() => this.products().length);
}
```

### Global Application State
Use core services with signals for app-wide state:

```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSignal = signal<User | null>(null);
  readonly user = this.userSignal.asReadonly();
  
  readonly isAuthenticated = computed(() => this.user() !== null);
}
```

## Routing Strategy

### Main Routes
```typescript
// app.routes.ts
export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.routes') },
      { path: 'products', loadChildren: () => import('./features/products/products.routes') }
    ]
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes')
  }
];
```

### Feature Routes
```typescript
// features/products/products.routes.ts
export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    children: [
      { path: '', component: ProductListComponent },
      { path: ':id', component: ProductDetailComponent }
    ]
  }
];
```

## HTTP Communication

### Using httpResource (Preferred)
```typescript
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  
  // Use modern async/await
  async getProducts(): Promise<Product[]> {
    return await this.http.get<Product[]>('/api/products').toPromise();
  }
  
  // Or use observables with toSignal
  products$ = this.http.get<Product[]>('/api/products');
  products = toSignal(this.products$, { initialValue: [] });
}
```

### Interceptors
```typescript
// core/interceptors/auth.interceptor.ts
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

// Register in app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([authInterceptor, errorInterceptor])
    )
  ]
};
```

## Performance Optimization

### 1. Lazy Loading
All features are lazy-loaded to reduce initial bundle size:
```typescript
{
  path: 'products',
  loadChildren: () => import('./features/products/products.routes')
}
```

### 2. Deferrable Views
Use `@defer` for below-the-fold content:
```typescript
@defer (on viewport) {
  <app-heavy-component />
} @placeholder {
  <p-skeleton />
} @loading {
  <p-progressSpinner />
} @error {
  <p-message severity="error" text="Failed to load" />
}
```

### 3. OnPush Change Detection
All components use OnPush:
```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
```

### 4. Image Optimization
Use NgOptimizedImage for static images:
```typescript
import { NgOptimizedImage } from '@angular/common';

@Component({
  imports: [NgOptimizedImage],
  template: `<img ngSrc="/assets/logo.png" width="200" height="100" priority />`
})
```

## Server-Side Rendering (SSR)

### Benefits
- Improved initial page load time
- Better SEO
- Enhanced user experience on slow networks

### Implementation
Already configured in the application. Key files:
- `server.ts` - Express server setup
- `main.server.ts` - Server bootstrap
- `app.config.server.ts` - Server-specific config

### SSR Considerations
```typescript
import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';

export class MyComponent {
  private platformId = inject(PLATFORM_ID);
  
  ngOnInit() {
    // Only run on browser
    if (isPlatformBrowser(this.platformId)) {
      // Browser-only code (e.g., localStorage, window)
    }
  }
}
```

## Testing Strategy

### Unit Tests
```typescript
describe('ProductService', () => {
  it('should fetch products', async () => {
    const service = TestBed.inject(ProductService);
    const products = await service.getProducts();
    expect(products.length).toBeGreaterThan(0);
  });
});
```

### Component Tests
```typescript
describe('ProductListComponent', () => {
  it('should display products', () => {
    const fixture = TestBed.createComponent(ProductListComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.product-list')).toBeTruthy();
  });
});
```

## Best Practices Summary

1. **Use Signals**: Prefer signals over RxJS for simple state management
2. **Lazy Load**: All features must be lazy-loaded
3. **OnPush**: Use OnPush change detection everywhere
4. **Standalone**: All components, directives, pipes are standalone
5. **TypeScript**: Use strict typing, avoid `any`
6. **Modern Syntax**: Use `input()`, `output()`, `viewChild()` functions
7. **Native Control Flow**: Use `@if`, `@for`, `@switch` in templates
8. **httpResource**: Prefer modern HTTP APIs
9. **SSR-Ready**: Write code that works on both server and client
10. **Test**: Write tests for all services and components

## Migration Guide

### Moving Existing Services
1. Move core services to `core/services/`
2. Move feature-specific services to `features/[feature]/services/`
3. Update imports across the application

### Converting to Signals
```typescript
// Before (RxJS)
private products$ = new BehaviorSubject<Product[]>([]);

// After (Signals)
private products = signal<Product[]>([]);
```

### Updating Components
1. Add `changeDetection: ChangeDetectionStrategy.OnPush`
2. Replace `@Input()` with `input()`
3. Replace `@Output()` with `output()`
4. Convert state to signals
5. Use native control flow in templates

## Resources

- [Angular Documentation](https://angular.dev)
- [Angular Signals](https://angular.dev/guide/signals)
- [Angular SSR](https://angular.dev/guide/ssr)
- [PrimeNG Components](https://primeng.org/)

