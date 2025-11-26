import { Component, EventEmitter, Input, Output, ViewChild, signal, computed, effect } from '@angular/core';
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
})
export class BudgetTableComponent {

  @Input() budgets = signal<{overview: BudgetRecord[], budgets: any[]}>({overview: [], budgets: []});
  @Input() canPromote = false;
  @Output() doPromote: EventEmitter<void> = new EventEmitter();

  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('sort', { static: true }) sort!: MatSort;

  overviewBudgets = signal<BudgetRecord[]>([]);

  constructor(private router: Router, private dialog: MatDialog) { }

  ngOnInit(): void {
    // Effect to reactively update table when budgets signal changes
    effect(() => {
      const b = this.budgets();
      this.overviewBudgets.set(b.overview);
      this.dataSource.data = b.budgets;
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  filterAccountRecords(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  promote() {
    if (this.canPromote) this.doPromote.emit();
  }

  openShareBudgetDialog(parent: Budget | false): void {
    this.dialog.open(ShareBudgetModalComponent, {
      panelClass: 'no-pad-dialog',
      width: '600px',
      data: parent || false
    });
  }

  openCloneBudgetDialog(parent: Budget | false): void {
    this.dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent || false
    });
  }

  openChildBudgetDialog(parent: Budget): void {
 let children: Budget[] | undefined;
children = this.overviewBudgets().find(b => b.budget.id === parent.id)?.children?.map(c => c.budget);

    this.dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent, budgets: children }
    });
  }

  goToDetail(budgetId: string, action: string) {
    this.router.navigate(['budgets', budgetId, action]).then(() => this.dialog.closeAll());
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
