// select-budget-page.component.ts
import { Component, ChangeDetectionStrategy, inject, Signal, signal, computed, effect } from '@angular/core';
import type { Observable } from 'rxjs';
import { toSignal } from '@angular/core/rxjs'; // optional; remove if not present in your Angular version
import { BudgetService } from '../services/budget.service'; // adjust import path to your service
import { Budget } from '../models/budget.model'; // adjust path

@Component({
  selector: 'app-select-budget-page',
  templateUrl: './select-budget-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Standalone + explicit imports would look like:
  // standalone: true,
  // imports: [BudgetTableComponent, ...NgIf, ...NgFor if needed]
})
export class SelectBudgetPageComponent {
  // prefer inject() over constructor injection per task
  private readonly budgetService = inject(BudgetService);

  // Option A: if toSignal() exists in your Angular version (recommended)
  readonly overviewSignal = toSignal(this.budgetService.overview$ as Observable<any>, { initialValue: null });
  readonly sharedBudgetsSignal = toSignal(this.budgetService.sharedBudgets$ as Observable<Budget[]>, { initialValue: [] });
  readonly allBudgetsSignal = toSignal<Budget[]>(this.budgetService.allBudgets$ as unknown as Observable<Budget[]>, { initialValue: [] });

  // derived signal examples
  readonly totalBudgetsCount = computed(() => this.allBudgetsSignal().length);
  readonly sharedCount = computed(() => this.sharedBudgetsSignal().length);

  // Example: compute a filtered view (show only active budgets)
  readonly activeBudgets = computed(() => this.allBudgetsSignal().filter(b => !!b.active));

  // If you must perform side-effects when signals change, use effect()
  constructor() {
    // small example: log when counts change (side effect); harmless
    effect(() => {
      const cnt = this.totalBudgetsCount();
      // You can perform other effects like analytics, prefetching, etc.
      // console.debug('budget count is', cnt);
    });
  }
}
