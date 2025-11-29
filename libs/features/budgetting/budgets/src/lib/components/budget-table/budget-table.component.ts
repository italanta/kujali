import { Component, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';

import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';

import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

interface AllBudgets {
  overview: BudgetRecord[];
  budgets: any[];
}

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
})
export class BudgetTableComponent {
 
  private readonly _router$$ = inject(Router);
  private readonly _dialog = inject(MatDialog);


  readonly budgets = input.required<AllBudgets>();
  readonly canPromote = input<boolean>(false);

  readonly doPromote = output<void>();

  readonly paginator = viewChild<MatPaginator>(MatPaginator);
  readonly sort = viewChild.required<MatSort>('sort');

  readonly dataSource = new MatTableDataSource<any>();

  readonly displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  
  readonly overviewBudgets = computed(() => this.budgets().overview);

 
  readonly tableData = computed(() => this.budgets().budgets);

  constructor() {
   
    effect(() => {
      const data = this.tableData();
      this.dataSource.data = data;
    });

 
    effect(() => {
      const paginatorRef = this.paginator();
      const sortRef = this.sort();
      
      if (paginatorRef && sortRef) {
        this.dataSource.paginator = paginatorRef;
        this.dataSource.sort = sortRef;
      }
    });
  }

  /** 
   * 
   * 
   * @TODO @IanOdhiambo9 - Please put proper access control architecture in place. 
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

  filterAccountRecords(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  promote(): void {
    if (this.canPromote()) {
      this.doPromote.emit();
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
    const overview = this.overviewBudgets();
    let children: any = overview.find((budget) => budget.budget.id === parent.id)?.children;
    children = children?.map((child: any) => child.budget);
    
    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent: parent, budgets: children }
    });
  }

  goToDetail(budgetId: string, action: string): void {
    this._router$$.navigate(['budgets', budgetId, action])
      .then(() => this._dialog.closeAll());
  }

  deleteBudget(budget: Budget): void {
    // Implementation needed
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