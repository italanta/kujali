import { Component, Input, Signal } from '@angular/core';

@Component({
  selector: 'app-budget-table',
  standalone: true,
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  changeDetection: 0, // OnPush
})
export class BudgetTableComponent {
  @Input() budgetsSignal!: Signal<any[]>; // accepts signal-based input
}
