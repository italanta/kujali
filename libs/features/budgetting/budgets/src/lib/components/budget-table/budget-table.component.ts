import { Component, EventEmitter, Input, Output, inject, signal, effect, ChangeDetectionStrategy } from '@angular/core';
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

  /** Signals from parent */
  @Input() budgets = signal<{ overview: BudgetRecord[], budgets: any[] }>({ overview: [], budgets: [] });
  @Input() canPromote = false;

  /** Output event for promoting a budget */
  @Output() doPromote: EventEmitter<void> = new EventEmitter();

  /** Local state for overview budgets */
  overviewBudgets: BudgetRecord[] = [];

  private _router$$ = inject(Router);
  private _dialog = inject(MatDialog);

  ngOnInit(): void {
    // reactively update overviewBudgets whenever the input signal changes
    effect(() => {
      const value = this.budgets();
      this.overviewBudgets = value.overview;
    });
  }

  /** Access control placeholder */
  access(requested: string) {
    return ['view', 'clone', 'edit'].includes(requested);
  }

  /** Actions */
  promote() {
    if (this.canPromote) this.doPromote.emit();
  }

  openShareBudgetDialog(parent: Budget | false): void {
    this._dialog.open(ShareBudgetModalComponent, {
      panelClass: 'no-pad-dialog',
      width: '600px',
      data: parent ?? false
    });
  }

  openCloneBudgetDialog(parent: Budget | false): void {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false
    });
  }

  openChildBudgetDialog(parent: Budget): void {
    let children: any = this.overviewBudgets.find(b => b.budget.id === parent.id)?.children;
    children = children?.map(child => child.budget);
    this._dialog.open(ChildBudgetsModalComponent, {
      height: 'fit-content',
      minWidth: '600px',
      data: { parent, budgets: children }
    });
  }

  goToDetail(budgetId: string, action: string) {
    this._router$$.navigate(['budgets', budgetId, action]).then(() => this._dialog.closeAll());
  }

  /** Translate budget status to readable label */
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
