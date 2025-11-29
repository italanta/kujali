import { Component, EventEmitter, Input, Output, ViewChild, computed, effect, inject, ChangeDetectionStrategy, signal, ChangeDetectorRef } from '@angular/core';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';
import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})

export class BudgetTableComponent {

  private _router$$ = inject(Router);
  private _dialog = inject(MatDialog);
  private _cdr = inject(ChangeDetectorRef);

  private _budgets = signal<{overview: BudgetRecord[], budgets: any[]}>({ overview: [], budgets: [] });
  
  @Input() 
  set budgets(value: {overview: BudgetRecord[], budgets: any[]}) {
    this._budgets.set(value);
    this._cdr.markForCheck();
  }
  get budgets() {
    return this._budgets();
  }

  private _canPromote = signal(false);
  @Input() 
  set canPromote(value: boolean) {
    this._canPromote.set(value);
  }
  get canPromote() {
    return this._canPromote();
  }

  @Output() doPromote: EventEmitter<void> = new EventEmitter();

  dataSource = signal(new MatTableDataSource());

  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('sort', { static: true }) sort: MatSort;

  overviewBudgets = computed(() => this._budgets().overview);
  budgetsArray = computed(() => this._budgets().budgets);

  trackByBudgetId = (_index: number, budget: Budget): string => budget.id || `budget-${_index}`;
  trackByOverviewId = (_index: number, record: BudgetRecord): string => record.budget?.id || `record-${_index}`;

  constructor() {
    effect(() => {
      const budgetsData = this._budgets();
      const currentDataSource = this.dataSource();
      currentDataSource.data = budgetsData.budgets;
      this.dataSource.set(currentDataSource);
      this._cdr.markForCheck();
    });
  }

  access(requested:any) 
  {  
    switch (requested) {
      case 'view':
      case 'clone':
        return true;
      case 'edit':
        return true;
    }
    return false;
  }

  ngAfterViewInit(): void {
    const currentDataSource = this.dataSource();
    currentDataSource.paginator = this.paginator;
    currentDataSource.sort = this.sort;
    this.dataSource.set(currentDataSource);
  }

  filterAccountRecords(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    const currentDataSource = this.dataSource();
    currentDataSource.filter = filterValue.trim().toLowerCase();

    if (currentDataSource.paginator) {
      currentDataSource.paginator.firstPage();
    }
    this.dataSource.set(currentDataSource);
  }

  promote() {
    if (this._canPromote())
      this.doPromote.emit();
  }

  openShareBudgetDialog(parent: Budget | false): void 
  {
    this._dialog.open(ShareBudgetModalComponent, {
      panelClass: 'no-pad-dialog',
      width: '600px',
      data: parent != null ? parent : false
    });
  }

  openCloneBudgetDialog(parent: Budget | false): void {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false
    });
  }

  openChildBudgetDialog(parent : Budget): void 
  { 
    const overview = this.overviewBudgets();
    let children: any = overview.find((budget) => budget.budget.id === parent.id)!?.children;
    children = children?.map((child) => child.budget);
    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: {parent: parent, budgets: children}
    });
  }

  goToDetail(budgetId: string, action: string) {
    this._router$$.navigate(['budgets', budgetId, action]).then(() => this._dialog.closeAll());
  }

  deleteBudget(budget: Budget) {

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
        return 'BUDGET.STATUS.UNKNOWN';
    }
  }

  getActionAriaLabel(budget: Budget, action: string): string {
    const budgetName = budget.name || 'Unnamed budget';
    const actionLabels: Record<string, string> = {
      'view': `View details for ${budgetName}`,
      'edit': `Edit ${budgetName}`,
      'clone': `Clone ${budgetName}`,
      'delete': `Delete ${budgetName}`,
      'share': `Share ${budgetName}`
    };
    return actionLabels[action] || `${action} ${budgetName}`;
  }
}
