# Shared Module

This folder contains reusable components, directives, pipes, models, and enums that are shared across multiple features.

## Purpose

- Reusable UI components
- Custom directives and pipes
- Shared data models and interfaces
- Common enums and constants

## Structure

```
shared/
├── components/      # Reusable UI components (buttons, cards, modals, etc.)
├── directives/      # Custom directives (highlight, tooltip, etc.)
├── pipes/          # Custom pipes (date format, currency, etc.)
├── models/         # Shared interfaces, types, and classes
└── enums/          # Shared enums and constants
```

## Guidelines

- **Components**: Should be highly configurable via inputs and outputs
- **No Business Logic**: Shared components should be presentation-only
- **Standalone**: All components, directives, and pipes must be standalone
- **Reusability**: Design for maximum reusability across features
- **PrimeNG**: Reference components in `/pages` folder for UI consistency

## Examples

### Component Example
```typescript
import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-custom-button',
  template: `
    <button 
      [class]="buttonClass()" 
      [disabled]="disabled()"
      (click)="handleClick()">
      {{ label() }}
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class CustomButtonComponent {
  label = input.required<string>();
  disabled = input<boolean>(false);
  variant = input<'primary' | 'secondary'>('primary');
  
  clicked = output<void>();
  
  buttonClass = computed(() => `btn btn-${this.variant()}`);
  
  handleClick() {
    if (!this.disabled()) {
      this.clicked.emit();
    }
  }
}
```

### Directive Example
```typescript
import { Directive, ElementRef, input, inject } from '@angular/core';

@Directive({
  selector: '[appHighlight]'
})
export class HighlightDirective {
  private readonly el = inject(ElementRef);
  
  color = input<string>('yellow');
  
  constructor() {
    effect(() => {
      this.el.nativeElement.style.backgroundColor = this.color();
    });
  }
}
```

### Pipe Example
```typescript
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate'
})
export class TruncatePipe implements PipeTransform {
  transform(value: string, limit: number = 50, trail: string = '...'): string {
    if (!value || value.length <= limit) return value;
    return value.substring(0, limit) + trail;
  }
}
```

### Model Example
```typescript
// shared/models/user.model.ts
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: Date;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}
```

### Enum Example
```typescript
// shared/enums/user-role.enum.ts
export enum UserRole {
  Admin = 'ADMIN',
  User = 'USER',
  Guest = 'GUEST'
}

export enum LoadingState {
  Idle = 'idle',
  Loading = 'loading',
  Success = 'success',
  Error = 'error'
}
```

