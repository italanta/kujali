import {
  Component,
  Input,
  input,
  EventEmitter,
  Output,
  ViewChild,
  effect,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';
import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BudgetTableComponent {
  //  Use input() for signal-based input
  budgets = input.required<{ overview: BudgetRecord[]; budgets: any[] }>();
  canPromote = input(false);
  doPromote = output<void>();

  dataSource = new MatTableDataSource();
  displayedColumns: string[] = [
    'name',
    'status',
    'startYear',
    'duration',
    'actions',
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('sort', { static: true }) sort!: MatSort;

  constructor(private _router$$: Router, private _dialog: MatDialog) {
    //  Effect automatically updates data source
    effect(() => {
      const budgetsVal = this.budgets();
      if (budgetsVal) {
        this.dataSource.data = budgetsVal.budgets;
      }
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  access(requested: any) {
    switch (requested) {
      case 'view':
      case 'clone':
      case 'edit':
        return true;
    }
    return false;
  }

  promote() {
    if (this.canPromote) this.doPromote.emit();
  }

  openShareBudgetDialog(parent: Budget | false): void {
    this._dialog.open(ShareBudgetModalComponent, {
      panelClass: 'no-pad-dialog',
      width: '600px',
      data: parent ?? false,
    });
  }

  openCloneBudgetDialog(parent: Budget | false): void {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false,
    });
  }

  openChildBudgetDialog(parent: Budget): void {
    const overview = this.budgets().overview;
    let children: any = overview.find(
      (b) => b.budget.id === parent.id
    )?.children;
    children = children?.map((c: any) => c.budget);
    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent, budgets: children },
    });
  }

  goToDetail(budgetId: string, action: string) {
    this._router$$
      .navigate(['budgets', budgetId, action])
      .then(() => this._dialog.closeAll());
  }

  translateStatus(status: number) {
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
