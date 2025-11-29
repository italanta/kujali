import { Component, EventEmitter, Input, Output, ViewChild, OnChanges, SimpleChanges, AfterViewInit, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FlexLayoutModule } from '@iote/bricks-angular';
import { MultiLangModule } from '@ngfi/multi-lang';

import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';
import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

/**
 * Child component displaying a table of budgets.
 * Now accepts reactive Signal input from parent.
 */
@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatButtonModule,
    MatTooltipModule,
    FlexLayoutModule,
    MultiLangModule
  ],
  standalone: true
})
export class BudgetTableComponent implements OnChanges, AfterViewInit {
  // Input from parent as Signal
  @Input() budgets!: Signal<{ overview: BudgetRecord[], budgets: any[] }>;
  @Input() canPromote = false;

  @Output() doPromote: EventEmitter<void> = new EventEmitter();

  dataSource = new MatTableDataSource();
  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];
  overviewBudgets: BudgetRecord[] = [];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('sort', { static: true }) sort!: MatSort;

  constructor(private _router$$: Router, private _dialog: MatDialog) {}

  // Whenever parent signal changes, update table data
  ngOnChanges(changes: SimpleChanges) {
    if (changes['budgets'] && this.budgets) {
      const current = this.budgets();
      this.overviewBudgets = current.overview;
      this.dataSource.data = current.budgets;
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  // Filter table based on search input
  filterAccountRecords(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) this.dataSource.paginator.firstPage();
  }

  // Emit promote event if allowed
  // Check access for actions
  access(action: 'clone' | 'view' | 'edit'): boolean {
    // Add your access control logic here
    // For now, return true to allow all actions
    return true;
  }

  promote() {
    if (this.canPromote) this.doPromote.emit();
  }

  openShareBudgetDialog(parent: Budget | false) {
    this._dialog.open(ShareBudgetModalComponent, {
      panelClass: 'no-pad-dialog',
      width: '600px',
      data: parent ?? false
    });
  }

  openCloneBudgetDialog(parent: Budget | false) {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false
    });
  }

  openChildBudgetDialog(parent: Budget) {
    const children = this.overviewBudgets.find(b => b.budget.id === parent.id)
      ?.children?.map(c => c.budget) ?? [];

    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent, budgets: children }
    });
  }

  goToDetail(budgetId: string, action: string) {
    this._router$$.navigate(['budgets', budgetId, action]).then(() => this._dialog.closeAll());
  }

  // Map numeric status to translation keys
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
