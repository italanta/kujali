import { Component, computed, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, map } from 'rxjs';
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
/** List of all active budgets on the system. */
export class SelectBudgetPageComponent
{
  // Use inject() instead of constructor DI
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  showFilter = false;

  // Convert observables to signals
  overview$ = this._orgBudgets$$.get();
  sharedBudgets$ = this._budgets$$.get();

  overview = toSignal(this.overview$, {initialValue: undefined});
  sharedBudgets = toSignal(this.sharedBudgets$, {initialValue: []});

  allBudgets$ = combineLatest([this.overview$, this._budgets$$.get()])
    .pipe(
      map(([overview, budgets]) => ({ overview: __flatMap(overview), budgets: __flatMap(budgets) })),
      map((overview) => {
        const trBudgets = overview.budgets.map((budget: Budget & { endYear?: number }) => {
          budget['endYear'] = budget.startYear + budget.duration - 1;
          return budget;
        });
        return { overview: overview.overview, budgets: trBudgets };
      })
    );

  allBudgets = toSignal(this.allBudgets$, {initialValue: { overview: [], budgets: [] }});

  
  filteredBudgets = computed(() => {
    
    return this.allBudgets();
  });

  applyFilter() {
    // Implement signal-based filtering if needed
  }

  fieldsFilter() {    
    // Implement signal-based filtering if needed
  }

  toogleFilter() {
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

  canPromote(record: BudgetRecord) {
    return (record.budget as { canBeActivated?: boolean }).canBeActivated;
  }

  setActive(record: BudgetRecord) 
  {
    const toSave = ___cloneDeep(record.budget);
    delete (toSave as { canBeActivated?: boolean }).canBeActivated;
    if ('access' in toSave) {
      delete (toSave as { access?: unknown }).access;
    }
    toSave.status = BudgetStatus.InUse;
    (record as { updating?: boolean }).updating = true;
    this._budgets$$.update(toSave)
      .subscribe(() => {
        (record as { updating?: boolean }).updating = false;
        this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`) 
      });
  }
}