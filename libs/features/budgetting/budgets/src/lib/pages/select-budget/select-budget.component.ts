import { Component, inject, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { toSignal } from '@angular/core/rxjs-interop';
import { cloneDeep as ___cloneDeep } from 'lodash';

import { Logger } from '@iote/bricks-angular';

import { Budget, BudgetRecord, BudgetStatus } from '@app/model/finance/planning/budgets';
import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: [
    './select-budget.component.scss',
    '../../components/budget-view-styles.scss'
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SelectBudgetPageComponent {
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  showFilter = signal(false);

  //  Use toSignal to convert observables to signals (auto-cleanup)
  overview = toSignal(this._orgBudgets$$.get(), { initialValue: null });
  sharedBudgets = toSignal(this._budgets$$.get(), { initialValue: [] });

  //  Computed automatically tracks dependencies
  allBudgets = computed(() => {
    const overviewVal = this.overview();
    const budgetsVal = this.sharedBudgets();
    
    if (!overviewVal || !budgetsVal) {
      return { overview: [], budgets: [] };
    }

    const trBudgets = budgetsVal.map((b: any) => ({
      ...b,
      endYear: b.startYear + b.duration - 1
    }));

    return { 
      overview: Array.isArray(overviewVal) ? overviewVal : [], 
      budgets: trBudgets 
    };
  });

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // TODO: connect filter to table signal
  }

  toogleFilter(value: boolean) {
    this.showFilter.set(value);
  }

  openDialog(parent: Budget | false): void {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false
    });

    dialog.afterClosed().subscribe(() => {
      // After dialog action
    });
  }

  canPromote(record: BudgetRecord) {
    return (record.budget as any).canBeActivated;
  }

  setActive(record: BudgetRecord) {
    const toSave = ___cloneDeep(record.budget);
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    toSave.status = BudgetStatus.InUse;

    (<any> record).updating = true;
    this._budgets$$.update(toSave).subscribe(() => {
      (<any> record).updating = false;
      this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as active.`);
    });
  }
}