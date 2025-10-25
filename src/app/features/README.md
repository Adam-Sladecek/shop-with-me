# Features Module

This folder contains all application features. Each feature is self-contained with its own pages, components, models, and services.

## Purpose

- Organize code by business domain/feature
- Enable lazy loading for better performance
- Maintain feature isolation and independence
- Facilitate team collaboration

## Structure

```
features/
└── [feature-name]/
    ├── pages/        # Routable page components
    ├── components/   # Feature-specific components
    ├── models/       # Feature-specific models and interfaces
    ├── services/     # Feature-specific services
    └── [feature-name].routes.ts  # Feature routing configuration
```

## Guidelines

- **Isolation**: Each feature should be independent and self-contained
- **Lazy Loading**: All features must be lazy-loaded
- **Clear Boundaries**: Avoid tight coupling between features
- **Shared Resources**: Use `/shared` for cross-feature components
- **Routing**: Each feature has its own routing configuration

## Creating a New Feature

### 1. Create Feature Folder Structure
```
features/
└── products/
    ├── pages/
    │   ├── product-list.ts
    │   └── product-detail.ts
    ├── components/
    │   ├── product-card.ts
    │   └── product-form.ts
    ├── models/
    │   └── product.model.ts
    ├── services/
    │   └── product.service.ts
    └── products.routes.ts
```

### 2. Feature Routes Example
```typescript
// features/products/products.routes.ts
import { Routes } from '@angular/router';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/product-list').then(m => m.ProductListComponent)
      },
      {
        path: ':id',
        loadComponent: () => import('./pages/product-detail').then(m => m.ProductDetailComponent)
      }
    ]
  }
];
```

### 3. Register in Main Routes
```typescript
// app.routes.ts
export const routes: Routes = [
  // ... other routes
  {
    path: 'products',
    loadChildren: () => import('./features/products/products.routes').then(m => m.PRODUCTS_ROUTES)
  }
];
```

## Examples

### Page Component Example
```typescript
// features/products/pages/product-list.ts
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ProductService } from '../services/product.service';
import { ProductCardComponent } from '../components/product-card';

@Component({
  selector: 'app-product-list',
  template: `
    <div class="product-list">
      <h1>Products</h1>
      
      @if (loading()) {
        <p-progressSpinner />
      }
      
      @if (error()) {
        <p-message severity="error" [text]="error()!" />
      }
      
      @if (products(); as products) {
        <div class="grid">
          @for (product of products; track product.id) {
            <app-product-card [product]="product" />
          }
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProductCardComponent]
})
export class ProductListComponent {
  private readonly productService = inject(ProductService);
  
  readonly products = this.productService.products;
  readonly loading = this.productService.loading;
  readonly error = this.productService.error;
}
```

### Feature Service Example (with httpResource)
```typescript
// features/products/services/product.service.ts
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly http = inject(HttpClient);
  
  // Use signals for state management
  private readonly productsSignal = signal<Product[]>([]);
  readonly products = this.productsSignal.asReadonly();
  
  private readonly loadingSignal = signal<boolean>(false);
  readonly loading = this.loadingSignal.asReadonly();
  
  private readonly errorSignal = signal<string | null>(null);
  readonly error = this.errorSignal.asReadonly();
  
  async loadProducts(): Promise<void> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    
    try {
      const products = await this.http.get<Product[]>('/api/products').toPromise();
      this.productsSignal.set(products || []);
    } catch (error) {
      this.errorSignal.set('Failed to load products');
      console.error('Error loading products:', error);
    } finally {
      this.loadingSignal.set(false);
    }
  }
  
  async createProduct(product: Partial<Product>): Promise<Product> {
    const newProduct = await this.http.post<Product>('/api/products', product).toPromise();
    this.productsSignal.update(products => [...products, newProduct!]);
    return newProduct!;
  }
}
```

### Feature Model Example
```typescript
// features/products/models/product.model.ts
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  imageUrl: string;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductFilters {
  category?: ProductCategory;
  minPrice?: number;
  maxPrice?: number;
  searchTerm?: string;
}

export enum ProductCategory {
  Electronics = 'ELECTRONICS',
  Clothing = 'CLOTHING',
  Books = 'BOOKS',
  Home = 'HOME'
}
```

## Feature Examples to Implement

Common features you might want to create:

- **Authentication** (`features/auth/`): Login, register, password reset
- **User Profile** (`features/profile/`): User settings, preferences
- **Products** (`features/products/`): Product listing, details, management
- **Shopping Cart** (`features/cart/`): Cart management, checkout
- **Orders** (`features/orders/`): Order history, tracking
- **Admin** (`features/admin/`): Admin dashboard, management tools

