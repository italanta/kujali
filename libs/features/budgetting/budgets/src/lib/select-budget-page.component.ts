import { Component, inject, signal, computed, effect } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

export class SelectBudgetPageComponent {
  // Inject dependencies using inject() instead of constructor
  private budgetService = inject(BudgetService);
  private authService = inject(AuthService);
  
  // Convert observables to signals
  overview = toSignal(this.budgetService.getOverview$(), { initialValue: null });
  sharedBudgets = toSignal(this.budgetService.getSharedBudgets$(), { initialValue: [] });
  allBudgets = toSignal(this.budgetService.getAllBudgets$(), { initialValue: [] });
  
  // Computed signal for derived state
  filteredBudgets = computed(() => {
    const all = this.allBudgets();
    const shared = this.sharedBudgets();
    // Your filtering logic here
    return all.filter(budget => /* your condition */);
  });
  
  // Use effect for side effects
  constructor() {
    effect(() => {
      const budgets = this.allBudgets();
      if (budgets.length > 0) {
        // Perform side effect
        console.log('Budgets loaded:', budgets);
      }
    });
  }
}