import { Component, OnInit, ViewChild, signal, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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
export class SelectBudgetPageComponent implements OnInit
{
  // REFACTORED: Use inject() instead of constructor injection
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  // REFACTORED: Convert Observables to Signals using toSignal()
  /** Overview which contains all budgets of an organisation */
  overview = toSignal(this._orgBudgets$$.get(), {
    initialValue: null as OrgBudgetsOverview | null
  });

  sharedBudgets = toSignal(this._budgets$$.get(), {
    initialValue: [] as any[]
  });

  // REFACTORED: Convert combined observable to signal
  allBudgets = toSignal(
    combineLatest([this._orgBudgets$$.get(), this._budgets$$.get()])
      .pipe(
        map(([overview, budgets]) => {
          return {
            overview: __flatMap(overview), 
            budgets: __flatMap(budgets)
          }
        }),
        map((overview) => {
          const trBudgets = overview.budgets.map((budget: any) => {
            budget['endYear'] = budget.startYear + budget.duration - 1; 
            return budget;
          });
          return {
            overview: overview.overview, 
            budgets: trBudgets
          }
        })
      ),
    {
      initialValue: { overview: [], budgets: [] }
    }
  );

  // REFACTORED: Convert to signal
  showFilter = signal(false);

  // REFACTORED: Use effects instead of subscriptions
  constructor() {
    // Effect for logging when overview loads
    effect(() => {
      const overview = this.overview();
      if (overview) {
        this._logger.log(() => `Overview loaded with data`);
      }
    });

    // Effect for logging when budgets change
    effect(() => {
      const budgets = this.allBudgets();
      this._logger.log(() => `All budgets updated. Count: ${budgets.budgets.length}`);
    });
  }

  ngOnInit() {
    // REFACTORED: No longer need to manually subscribe - signals handle this automatically
    // The toSignal() calls in the property declarations handle the subscriptions
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  fieldsFilter(value: (Invoice) => boolean) {    
    // this.filter$$.next(value);
  }

  toogleFilter(value: boolean) {
    // REFACTORED: Use signal.set() instead of direct assignment
    this.showFilter.set(value);
  }

  openDialog(parent: Budget | false): void 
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
   * @TODO - Review and fix
   * Returns true if the budget can be activated */
  canPromote(record: BudgetRecord) {
    // Get's set on Budget Read from user privileges and budget status.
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