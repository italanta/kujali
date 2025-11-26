import { Component, computed, effect, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { toSignal } from '@angular/core/rxjs-interop';

import { Logger } from '@iote/bricks-angular';

import {
  Budget,
  BudgetRecord,
  BudgetStatus,
  OrgBudgetsOverview,
} from '@app/model/finance/planning/budgets';

import {
  BudgetsStore,
  OrgBudgetsStore,
} from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', 
              '../../components/budget-view-styles.scss'],
})
/** List of all active budgets on the system. */
export class SelectBudgetPageComponent {
  private readonly _orgBudgets$$ = inject(OrgBudgetsStore);
  private readonly _budgets$$ = inject(BudgetsStore);
  private readonly _dialog = inject(MatDialog);
  private readonly _logger = inject(Logger);

  showFilter = false;

  // RAW Streams converted to signals
  readonly overviewSignal = toSignal<OrgBudgetsOverview | null>(
    this._orgBudgets$$.get(),
    { initialValue: null }
  );

  readonly sharedBudgetsSignal = toSignal<any[]>(
    this._budgets$$.get(),
    { initialValue: [] }
  );

  readonly allBudgetsSignal = computed<{
    overview: BudgetRecord[];
    budgets: any[];
  }>(() => {
    const overviewRaw = this.overviewSignal();
    const budgetsRaw = this.sharedBudgetsSignal();

    const overviewFlat = overviewRaw
      ? (__flatMap(overviewRaw) as BudgetRecord[])
      : ([] as BudgetRecord[]);

    const budgetsFlat = budgetsRaw
      ? (__flatMap(budgetsRaw) as any[])
      : ([] as any[]);

    const trBudgets = budgetsFlat.map((budget: any) => {
      return {
        ...budget,
        endYear: budget.startYear + budget.duration - 1,
      };
    });

    return {
      overview: overviewFlat,
      budgets: trBudgets,
    };
  });

  readonly logBudgetsEffect = effect(() => {
    const { budgets } = this.allBudgetsSignal();
    this._logger.log(
      () => 'SelectBudgetPage: loaded ${budgets.length} budgets.'
    );
  });

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
  }

  fieldsFilter(value: (invoice: any) => boolean) {
    //no
  }

  toogleFilter(value: boolean) {
    this.showFilter = value;
  }

  openDialog(parent: Budget | false): void {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false,
    });

    dialog.afterClosed().subscribe(() => {
      //
    });
  }

  canPromote(record: BudgetRecord) {
    return (record.budget as any).canBeActivated;
  }


  setActive(record: BudgetRecord) {
    const toSave = ___cloneDeep(record.budget);


    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    // Set Active
    toSave.status = BudgetStatus.InUse;

    (record as any).updating = true;

    // Command/Write 
    this._budgets$$.update(toSave).subscribe(() => {
      (record as any).updating = false;
      this._logger.log(
        () =>
          `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`
      );
    });
  }
}