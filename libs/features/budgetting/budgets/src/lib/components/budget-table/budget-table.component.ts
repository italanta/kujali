import { Component, computed, effect, inject, signal } from '@angular/core';
import { BudgetRecord } from '@app/model/finance/planning/budgets';

@Component({
  selector: 'app-budget-table',
  standalone: true,
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
})
export class BudgetTableComponent {

  /** Signal holding all budgets */
  budgets = signal<BudgetRecord[]>([]);

  /** Signal for showing filter section */
  showFilter = signal(false);

  /** Selected budget for actions */
  selectedBudget = signal<BudgetRecord | null>(null);

  /** Signal to hold sorting key and direction */
  sortKey = signal<'name' | 'status' | 'startYear' | 'duration'>('name');
  sortDirection = signal<'asc' | 'desc'>('asc');

  /** Signal for pagination */
  pageIndex = signal(0);
  pageSize = signal(10);

  /** Computed budgets for current page + sorted */
  displayedBudgets = computed(() => {
    const data = [...this.budgets()];

    // Sorting
    data.sort((a, b) => {
      const key = this.sortKey();
      let valA: any = a[key];
      let valB: any = b[key];

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return this.sortDirection() === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDirection() === 'asc' ? 1 : -1;
      return 0;
    });

    // Pagination
    const start = this.pageIndex() * this.pageSize();
    const end = start + this.pageSize();
    return data.slice(start, end);
  });

  constructor() {
    // Example effect to log changes
    effect(() => {
      console.log('Budgets updated:', this.budgets());
    });
  }

  /** Toggle filter section */
  toggleFilter(value: boolean) {
    this.showFilter.set(value);
  }

  /** Sorting handler */
  sortBy(key: 'name' | 'status' | 'startYear' | 'duration') {
    if (this.sortKey() === key) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortKey.set(key);
      this.sortDirection.set('asc');
    }
  }

  /** Pagination handlers */
  changePage(index: number) {
    this.pageIndex.set(index);
  }

  changePageSize(size: number) {
    this.pageSize.set(size);
    this.pageIndex.set(0); // Reset page when size changes
  }

  /** Actions */
  openCloneBudgetDialog(budget: BudgetRecord) {
    console.log('Clone budget:', budget);
  }

  goToDetail(budgetId: string, action: string) {
    console.log('Go to detail:', budgetId, action);
  }

  openShareBudgetDialog(budget: BudgetRecord) {
    console.log('Share/Delete budget:', budget);
  }

  openChildBudgetDialog(budget: BudgetRecord) {
    console.log('Open child budgets:', budget);
  }

  access(requested: 'view' | 'clone' | 'edit') {
    return true; // Simplified for demo
  }

  /** Translate status number to string */
  translateStatus(status: number) {
    switch (status) {
      case 1: return 'ACTIVE';
      case 0: return 'DESIGN';
      case 9: return 'NO-USE';
      case -1: return 'DELETED';
      default: return '';
    }
  }
}
