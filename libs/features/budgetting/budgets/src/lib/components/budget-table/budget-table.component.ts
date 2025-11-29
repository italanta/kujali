import { Component, OnInit, OnChanges, AfterViewInit, Input, Output, EventEmitter, ViewChild, inject, SimpleChanges } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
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
})
export class BudgetTableComponent implements OnInit, OnChanges, AfterViewInit {
  private _router = inject(Router);
  private _dialog = inject(MatDialog);

  // Observable-based inputs
  @Input() allBudgets: { overview: BudgetRecord[], budgets: BudgetRecord[] } | null = null;
  @Input() filteredBudgets: BudgetRecord[] | null = null;
  @Input() updatingBudgetId: string | null = null;
  @Input() canPromote = false;

  @Output() doPromote: EventEmitter<BudgetRecord> = new EventEmitter();

  dataSource = new MatTableDataSource<BudgetRecord>();
  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('sort', { static: true }) sort: MatSort;

  overviewBudgets: BudgetRecord[] = [];

  ngOnInit(): void {
    this.updateTableData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filteredBudgets'] || changes['allBudgets']) {
      this.updateTableData();
    }
  }

  private updateTableData(): void {
    if (this.filteredBudgets && this.filteredBudgets.length > 0) {
      this.dataSource.data = this.filteredBudgets;
    } else if (this.allBudgets) {
      this.dataSource.data = this.allBudgets.budgets;
      this.overviewBudgets = this.allBudgets.overview;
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
    if (this.canPromote && this.dataSource.data.length > 0) {
      this.doPromote.emit(this.dataSource.data[0]);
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
    if (!this.allBudgets) return;

    const children: BudgetRecord[] | undefined = this.allBudgets.overview.find(
      (item) => item.budget.id === parent.id
    )?.children as BudgetRecord[] | undefined;

    const transformedChildren = children?.map((child) => child.budget) || [];

    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent: parent, budgets: transformedChildren }
    });
  }

  goToDetail(budgetId: string, action: string): void {
    this._router.navigate(['budgets', budgetId, action]).then(() => this._dialog.closeAll());
  }

  deleteBudget(budget: Budget): void {
    // Implement delete logic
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
