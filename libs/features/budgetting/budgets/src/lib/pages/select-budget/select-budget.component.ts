import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { toSignal } from '@angular/core/rxjs-interop';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { combineLatest, map } from 'rxjs';

import { Logger } from '@iote/bricks-angular';

import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';

import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

interface AllBudgets {
  overview: BudgetRecord[];
  budgets: any[];
}

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', '../../components/budget-view-styles.scss'],
})

export class SelectBudgetPageComponent implements OnInit
{
  // Inject dependencies using inject()
  private readonly _orgBudgets$$ = inject(OrgBudgetsStore);
  private readonly _budgets$$ = inject(BudgetsStore);
  private readonly _dialog = inject(MatDialog);
  private readonly _logger = inject(Logger);

  // Convert observables to signals
  readonly overview = toSignal(this._orgBudgets$$.get(), { 
    initialValue: {} as OrgBudgetsOverview 
  });
  
  readonly sharedBudgets = toSignal(this._budgets$$.get(), { 
    initialValue: [] as any[] 
  });

  // Computed signal for allBudgets
  readonly allBudgets = computed<AllBudgets>(() => {
    const overview = this.overview();
    const budgets = this.sharedBudgets();

    const flattenedOverview = __flatMap(overview);
    const flattenedBudgets = __flatMap(budgets);

    // Transform budgets to add endYear
    const transformedBudgets = flattenedBudgets.map((budget: any) => {
      budget['endYear'] = budget.startYear + budget.duration - 1;
      return budget;
    });

    return {
      overview: flattenedOverview,
      budgets: transformedBudgets
    };
  });

  // Writable signal for UI state
  readonly showFilter = signal(false);

  // Signal for tracking update state
  private readonly updatingBudgetId = signal<string | null>(null);

  constructor() {
    // Effect for logging when budgets are loaded
    effect(() => {
      const budgets = this.allBudgets();
      if (budgets.budgets.length > 0) {
        this._logger.log(() => `Loaded ${budgets.budgets.length} budgets`);
      }
    });
  }

  ngOnInit() {
    // Initialization logic if needed
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // Implement filter logic with signals
  }

  fieldsFilter(value: (invoice: any) => boolean) {    
    // Implement fields filter with signals
  }

  toggleFilter(value: boolean) {
    this.showFilter.set(value);
  }

  openDialog(parent: Budget | false): void 
  {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent !== false ? parent : false
    });

    dialog.afterClosed().subscribe(() => {
      // Dialog after action
    });
  }

  /** 
   * @TODO - Review and fix
   * Returns true if the budget can be activated */
  canPromote(record: BudgetRecord): boolean {
    // Get's set on Budget Read from user privileges and budget status.
    return (record.budget as any).canBeActivated;
  }

  /** Check if a budget is currently being updated */
  isUpdating(budgetId: string): boolean {
    return this.updatingBudgetId() === budgetId;
  }

  /** Activate budget -> Promote to be used in production */
  setActive(record: BudgetRecord) 
  {
    const toSave = ___cloneDeep(record.budget);

    // Clean up budget record values.
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    // Set Active
    toSave.status = BudgetStatus.InUse;

    // Set updating state
    this.updatingBudgetId.set(toSave.id);

    // Fire update using declarative approach
    this._budgets$$.update(toSave)
      .subscribe({
        next: () => {
          this.updatingBudgetId.set(null);
          this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`);
        },
        error: (err) => {
          this.updatingBudgetId.set(null);
          this._logger.error(() => `Failed to update budget ${toSave.id}`, err);
        }
      });
  }
}