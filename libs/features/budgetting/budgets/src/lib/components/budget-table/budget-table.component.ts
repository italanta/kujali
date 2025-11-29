import { Component, input, computed, viewChild, effect, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';

import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

// Signal-based inputs
interface BudgetsInput {
  overview: BudgetRecord[];
  budgets: any[];
}

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  standalone: true,
  imports: [], 
  changeDetection: ChangeDetectionStrategy.OnPush   
})
export class BudgetTableComponent {

  budgetsInput = input.required<BudgetsInput>();
  canPromote = input(false);


 
  private paginator = viewChild.required<MatPaginator>('paginator');
  private sort = viewChild.required<MatSort>('sort');


  overviewBudgets = computed(() => this.budgetsInput().overview);
  tableData = computed(() => this.budgetsInput().budgets);

  dataSource = new MatTableDataSource<any>();
  
  
  constructor() {
    effect(() => {
      this.dataSource.data = this.tableData();
      this.overviewBudgets(); 
    });

  
    effect(() => {
      const paginator = this.paginator();
      const sort = this.sort();
      if (paginator && sort) {
        this.dataSource.paginator = paginator;
        this.dataSource.sort = sort;
      }
    });
  }


  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  private _router = inject(Router);
  private _dialog = inject(MatDialog);


  access(requested: string) {
    switch (requested) {
      case 'view':
      case 'clone':
      case 'edit':
        return true;
      default:
        return false;
    }
  }

  promote() {
    if (this.canPromote()) {
      const budgetToPromote = this.overviewBudgets().find(b => b.budget.canBeActivated);
    }
  }

  filterAccountRecords(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  openShareBudgetDialog(parent: Budget | false): void {
    this._dialog.open(ShareBudgetModalComponent, {
      panelClass: 'no-pad-dialog',
      width: '600px',
      data: parent !== false ? parent : false
    });
  }

  openCloneBudgetDialog(parent: Budget | false): void {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent !== false ? parent : false
    });
  }

  openChildBudgetDialog(parent: Budget): void {
    const children = this.overviewBudgets()
      .find(b => b.budget.id === parent.id)?.children
      ?.map((c: any) => c.budget);

    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent, budgets: children }
    });
  }

  goToDetail(budgetId: string, action: string) {
    this._router.navigate(['budgets', budgetId, action])
      .then(() => this._dialog.closeAll());
  }

  deleteBudget(budget: Budget) {
    // unchanged
  }

  translateStatus(status: number) {
    switch (status) {
      case 1: return 'BUDGET.STATUS.ACTIVE';
      case 0: return 'BUDGET.STATUS.DESIGN';
      case 9: return 'BUDGET.STATUS.NO-USE';
      case -1: return 'BUDGET.STATUS.DELETED';
      default: return '';
    }
  }
}