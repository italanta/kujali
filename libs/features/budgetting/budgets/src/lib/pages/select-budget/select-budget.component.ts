import { Component, inject,signal , computed, toSignal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { Logger } from '@iote/bricks-angular';

import { Budget, BudgetRecord, BudgetStatus } from '@app/model/finance/planning/budgets';

import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';


@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', 
              '../../components/budget-view-styles.scss'],
})

export class SelectBudgetPageComponent{

  showFilter = signal(false);

  private _orgBudgets = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  // Convert observables to signals
  overview = toSignal(this._orgBudgets.get(), { initialValue: [] });
  sharedBudgets = toSignal(this._budgets$$.get(), { initialValue: [] });

  allBudgets = computed(() => {
    const overview = __flatMap(this.overview());
    const budgets = __flatMap(this.sharedBudgets()).map((budget: any) => {
      budget['endYear'] = budget.startYear + budget.duration - 1;
      return budget;
    });
    return {overview, budgets};
  });

  // constructor() { }

  openDialog(parent: Budget | false): void {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false
    });
  }

  canPromote(record: BudgetRecord) {
    // Get's set on Budget Read from user privileges and budget status.
    return (record.budget as any).canBeActivated;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  fieldsFilter(value: (x: any) => boolean) {
    // this.filter$$.next(value);
  }

  toogleFilter(value: boolean) {
    this.showFilter.set(value);
  }

  setActive(record: BudgetRecord) {
    const toSave = ___cloneDeep(record.budget);
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;
    toSave.status = BudgetStatus.InUse;
    (record as any).updating = true;
    this._budgets$$.update(toSave)
      .subscribe(() => {
        (record as any).updating = false;
        this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`);
      });
  }
}