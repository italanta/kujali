import { Component, inject, signal, computed, effect } from '@angular/core';
import { BudgetService } from '../../services/budget.service';
import { Budget } from '../../models/budget.model';

@Component({
  selector: 'app-select-budget-page',
  templateUrl: './select-budget-page.component.html',
})
export class SelectBudgetPageComponent {
  private budgetService = inject(BudgetService);

  allBudgets = signal<Budget[]>([]);
  selectedBudgetId = signal<string | null>(null);

  overview = computed(() =>
    this.allBudgets().find(b => b.id === this.selectedBudgetId())
  );

  constructor() {
    this.loadBudgets();
  }

  loadBudgets() {
    this.budgetService.getBudgets().subscribe(budgets => this.allBudgets.set(budgets));
  }

  selectBudget(budgetId: string) {
    this.selectedBudgetId.set(budgetId);
  }
}

