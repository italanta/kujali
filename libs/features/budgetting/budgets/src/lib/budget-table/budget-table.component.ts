import { Component, Input, Signal } from '@angular/core';
import { Budget } from '../../models/budget.model';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
})
export class BudgetTableComponent {
  @Input() budgets!: Signal<Budget[]>;
}
