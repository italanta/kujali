import { Component, Input, Output, ViewChild, inject, AfterViewInit, EventEmitter, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';

import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';

import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

export interface BudgetsData {
  overview: BudgetRecord[];
  budgets: Record<string, unknown>[];
}

interface BudgetsSignal {
  (): BudgetsData;
}

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
})
export class BudgetTableComponent implements OnInit, AfterViewInit {
  private readonly _router = inject(Router);
  private readonly _dialog = inject(MatDialog);

  @Input() budgets!: BudgetsSignal;
  @Input() canPromote = false;

  @Output() doPromote = new EventEmitter<void>();

  dataSource = new MatTableDataSource<Record<string, unknown>>();

  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('sort', { static: true }) sort!: MatSort;

  overviewBudgets: BudgetRecord[] = [];

  ngOnInit(): void {
    // Initialize data from signal
    this.updateDataSource();
  }

  private updateDataSource(): void {
    if (this.budgets) {
      const data = this.budgets();
      this.overviewBudgets = data.overview;
      this.dataSource.data = data.budgets;
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  /**
   * Checks whether the user has access to a certain feature.
   *
   * @TODO @IanOdhiambo9 - Please put proper access control architecture in place.
   */
  access(requested: string): boolean {
    switch (requested) {
      case 'view':
      case 'clone':
        return true; //budget.access.owner || budget.access.view || budget.access.edit;
      case 'edit':
        return true; // (budget.access.owner || budget.access.edit) && budget.status !== BudgetStatus.InUse && budget.status !== BudgetStatus.InUse;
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
    if (this.canPromote) {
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
    const children = this.overviewBudgets.find((budget) => budget.budget.id === parent.id)?.children;
    const mappedChildren = children?.map((child) => child.budget);
    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent: parent, budgets: mappedChildren }
    });
  }

  goToDetail(budgetId: string, action: string): void {
    this._router.navigate(['budgets', budgetId, action]).then(() => this._dialog.closeAll());
  }

  deleteBudget(_budget: Budget): void {
    // TODO: Implement delete budget logic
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
