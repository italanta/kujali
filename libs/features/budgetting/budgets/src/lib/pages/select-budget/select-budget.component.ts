import { Component, ViewChild, inject, signal, computed, effect, Signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep } from 'lodash';

import { Logger } from '@iote/bricks-angular';

import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';

import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', 
              '../../components/budget-view-styles.scss'],
})
/** List of all active budgets on the system. */
export class SelectBudgetPageComponent {
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  showFilter = false;

  // Convert observables to signals
  overview = toSignal(this._orgBudgets$$.get(), { initialValue: null }) as Signal<OrgBudgetsOverview | null>;
  budgetsSignal = toSignal(this._budgets$$.get(), { initialValue: [] }) as Signal<any[]>;
  sharedBudgets = toSignal(this._budgets$$.get(), { initialValue: [] });

  // Computed signal to combine and transform overview + budgets
  allBudgets = computed(() => {
    const ov = this.overview();
    const b = this.budgetsSignal() || [];

    const overviewArr = (ov && (ov as any).overview) ? (ov as any).overview : [];

    const trBudgets = (b || []).map((budget: any) => ({ ...budget, endYear: (budget.startYear || 0) + (budget.duration || 0) - 1 }));

    return { overview: overviewArr, budgets: trBudgets };
  });

  constructor() {
    effect(() => {
      const v = this.allBudgets();
      if (v && v.budgets && v.budgets.length > 0) {
        this._logger.log(() => `Budgets loaded: ${v.budgets.length}`);
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  fieldsFilter(value: (Invoice) => boolean) {    
    // this.filter$$.next(value);
  }

  toogleFilter(value) {
    // this.showFilter = value
  }

  openDialog(parent : Budget | false): void 
  {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false
    });

    dialog.afterClosed().subscribe(() => {
      // Dialog after action
    })
  }

  /** 
   * Returns true if the budget can be activated */
  canPromote(record: BudgetRecord) {
    return (record.budget as any).canBeActivated;
  }

  /** Activate budget -> Promote to be used in  */
  setActive(record: BudgetRecord) 
  {
    const toSave = ___cloneDeep(record.budget);

    // Clean up budget record values.
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    // Set Active
    toSave.status = BudgetStatus.InUse;

    (<any> record).updating = true;
    // Fire update
    this._budgets$$.update(toSave)
      .subscribe(() => {
        (<any> record).updating = false;
        this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`) 
      });
  }
}