import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { Observable, combineLatest, map, tap } from 'rxjs';

import { Logger } from '@iote/bricks-angular';

import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';

import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';


@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', 
              '../../components/budget-view-styles.scss'],
})
/** List of all active budgets on the system. */
export class SelectBudgetPageComponent 
{
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  /** Overview which contains all budgets of an organisation */
  overview = toSignal(this._orgBudgets$$.get(), { initialValue: [] });
  sharedBudgets = signal(__flatMap(this._budgets$$.getValue()));

  showFilter = signal(false)

  // budgetsLoaded: boolean = false;

// Computed combined budgets
  allBudgets = computed(() => {
    const overviewData = this.overview();
    const budgetsData = this.sharedBudgets().map((b: any) => ({
      ...b,
      endYear: b.startYear + b.duration - 1
    }));
    return { overview: overviewData, budgets: budgetsData };
  });

  showFilter = signal(false);

  /** Open modal to create or edit budget */
  openDialog(parent: Budget | false): void {
    const dialogRef = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false
    });

    dialogRef.afterClosed().subscribe(() => {
      // Optional: update signals if needed after dialog closes
    });
  }

  
  canPromote(record: BudgetRecord) {
    return (record.budget as any).canBeActivated;
  }

  /** Promote budget -> set active */
  setActive(record: BudgetRecord) {
    const toSave = ___cloneDeep(record.budget);
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    toSave.status = BudgetStatus.InUse;
    (record as any).updating = true;

    this._budgets$$.update(toSave).subscribe(() => {
      (record as any).updating = false;
      this._logger.log(() => `Updated Budget with id ${toSave.id} to active status.`);
    });
  }

  /** Toggle filter UI */
  toggleFilter(value: boolean) {
    this.showFilter.set(value);
  }

  /** Filter handler (optional, can be signal-based) */
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // Implement signal-based filter logic if required
  }
}