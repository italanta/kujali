import { Component, EventEmitter, input, output, viewChild, inject, signal, computed, effect } from '@angular/core';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';

import { toSignal } from '@angular/core/rxjs-interop';
import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';

import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
})
export class BudgetTableComponent {
  // Use inject() instead of constructor DI
  private _router$$ = inject(Router);
  private _dialog = inject(MatDialog);

  // Use input() instead of @Input() - convert Observable to Signal
  budgets$ = input.required<Observable<{overview: BudgetRecord[], budgets: any[]}>>();
  canPromote = input<boolean>(false);

  // Use output() instead of @Output()
  doPromote = output<void>();

  // Convert the Observable to a Signal
  budgetsData = toSignal(this.budgets$(), { initialValue: { overview: [], budgets: [] } });

  // Create signals for the data
  overviewBudgets = computed(() => this.budgetsData().overview);
  tableBudgets = computed(() => this.budgetsData().budgets);

  // DataSource as signal - will need special handling for MatTableDataSource
  dataSource = signal(new MatTableDataSource<any>([]));

  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  // ViewChild as signals
  paginator = viewChild(MatPaginator);
  sort = viewChild(MatSort);

  // Effect to update dataSource when data changes
  private dataEffect = effect(() => {
    const budgets = this.tableBudgets();
    const overview = this.overviewBudgets();

    // Update the dataSource
    const currentDataSource = this.dataSource();
    currentDataSource.data = budgets;
    this.dataSource.set(currentDataSource);
  });

  // Effect to setup paginator and sort when available
  private viewEffect = effect(() => {
    const paginator = this.paginator();
    const sort = this.sort();
    const currentDataSource = this.dataSource();

    if (paginator) {
      currentDataSource.paginator = paginator;
    }
    if (sort) {
      currentDataSource.sort = sort;
    }
  });

  /**
   * Checks whether the user has access to a certain feature.
   */
  access(requested: any): boolean {
    switch (requested) {
      case 'view':
      case 'clone':
        return true;
      case 'edit':
        return true;
    }
    return false;
  }

  filterAccountRecords(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    const currentDataSource = this.dataSource();
    currentDataSource.filter = filterValue.trim().toLowerCase();

    if (currentDataSource.paginator) {
      currentDataSource.paginator.firstPage();
    }
  }

  promote() {
    if (this.canPromote()) {
      this.doPromote.emit();
    }
  }

  /** Open share screen to configure budget access. */
  openShareBudgetDialog(parent: Budget | false): void {
    this._dialog.open(ShareBudgetModalComponent, {
      panelClass: 'no-pad-dialog',
      width: '600px',
      data: parent != null ? parent : false
    });
  }

  /** Open clone screen to clone and reconfigure budget. */
  openCloneBudgetDialog(parent: Budget | false): void {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false
    });
  }

  openChildBudgetDialog(parent: Budget): void {
    const children = this.overviewBudgets().find((budget) => budget.budget.id === parent.id)?.children;
    const childBudgets = children?.map((child) => child.budget);

    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent: parent, budgets: childBudgets }
    });
  }

  goToDetail(budgetId: string, action: string) {
    this._router$$.navigate(['budgets', budgetId, action]).then(() => this._dialog.closeAll());
  }

  deleteBudget(budget: Budget) {
    // Implementation for delete
  }

  translateStatus(status: number): string {
    switch (status) {
      case 1:
        return 'BUDGET.STATUS.ACTIVE';
      case 0:
        return 'BUDGET.STATUS.DESIGN';
      case 9:
        return 'BUDGET.STATUS.NO-USE';
      case -1:
        return 'BUDGET.STATUS.DELETED';
      default:
        return '';
    }
  }
}
