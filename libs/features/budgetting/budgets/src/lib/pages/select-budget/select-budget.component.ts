import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { computed, effect, toSignal } from '@angular/core/signals';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';

import { Logger } from '@iote/bricks-angular';
import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';
import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';
import { BudgetTableComponent } from "../../components/budget-table/budget-table.component";
import { SearchHeaderCardComponent } from "@app/elements/layout/page-headers";

interface BudgetsViewModel {
  overview: BudgetRecord[];
  budgets: any[];
}

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', '../../components/budget-view-styles.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [BudgetTableComponent, SearchHeaderCardComponent]  template

})
export class SelectBudgetPageComponent {
toogleFilter($event: Event) {
throw new Error('Method not implemented.');
}
applyFilter($event: Event) {
throw new Error('Method not implemented.');
}
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  // Convert Observables → Signals
  private overview$ = this._orgBudgets$$.get();
  private sharedBudgets$ = this._budgets$$.get();

  private overviewSignal = toSignal(this.overview$, { initialValue: {} as OrgBudgetsOverview });
  private sharedBudgetsSignal = toSignal(this.sharedBudgets$, { initialValue: [] });

  // Final view model as a signal (exactly what the child expects)
  budgetsViewModel = computed<BudgetsViewModel>(() => {
    const overview = __flatMap(this.overviewSignal());
    const budgets = __flatMap(this.sharedBudgetsSignal());

    const transformedBudgets = budgets.map((budget: any) => ({
      ...budget,
      endYear: budget.startYear + budget.duration - 1
    }));

    return {
      overview,
      budgets: transformedBudgets
    };
  });
showFilter: any;

 
  constructor() {
    effect(() => {
      this._logger.log(() => `Budgets view model updated – ${this.budgetsViewModel().budgets.length} budgets loaded`);
    });
  }

  openDialog(parent: Budget | false): void {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent || null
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

    (record as any).updating = true;
    this._budgets$$.update(toSave).subscribe(() => {
      (record as any).updating = false;
      this._logger.log(() => `Budget ${toSave.id} promoted to active`);
    });
  }
}