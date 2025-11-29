// budget-table.component.ts
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
/**
 * Local Signal type for environments where @angular/core doesn't export Signal.
 * Represents a zero-argument function returning T, which is sufficient for this component's usage.
 */
type Signal<T> = () => T;
import type { Budget } from '../../models/budget.model';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // For a standalone, zoneless approach you can make this component `standalone: true`
  // and import NgForOf and NgIf from '@angular/common' in the component decorator.
})
export class BudgetTableComponent {
  // accept Signals directly
  @Input() budgets!: Signal<Budget[]>;
  @Input() sharedBudgets?: Signal<Budget[]>;
  @Input() overview?: Signal<any>;

  // Derived getters using inline signal deref in template or here as computed functions if needed.
  // Example helper used in template:
  rowCount(): number {
    return this.budgets ? this.budgets().length : 0;
  }
}
