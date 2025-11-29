import { Component, OnDestroy, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { takeUntil, map } from 'rxjs/operators';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';

import { Logger } from '@iote/bricks-angular';

import { BudgetStatus, OrgBudgetsOverview, BudgetRecord, BudgetRecordWithEndYear } from '@app/model/finance/planning/budgets';

import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';


@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', 
              '../../components/budget-view-styles.scss'],
})
/** List of all active budgets on the system. */
export class SelectBudgetPageComponent implements OnDestroy {
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);
  private _destroy$ = new Subject<void>();

  // State subjects/observables
  private overview$ = new BehaviorSubject<OrgBudgetsOverview | null>(null);
  private sharedBudgets$ = new BehaviorSubject<BudgetRecord[]>([]);
  private showFilter$ = new BehaviorSubject<boolean>(false);
  private updatingBudgetIdSource$ = new BehaviorSubject<string | null>(null);
  private searchTerm$ = new BehaviorSubject<string>('');

  // Public observables
  overview = this.overview$.asObservable();
  sharedBudgets = this.sharedBudgets$.asObservable();
  showFilter = this.showFilter$.asObservable();
  updatingBudgetId = this.updatingBudgetIdSource$.asObservable();
  searchTerm = this.searchTerm$.asObservable();

  // Computed observables
  allBudgets$: Observable<{ overview: BudgetRecord[], budgets: BudgetRecordWithEndYear[] }> = this.overview$.pipe(
    map(overview => {
      const sharedBudgets = this.sharedBudgets$.value;
      if (!overview || !sharedBudgets) {
        return { overview: [], budgets: [] };
      }

      const flatOverview = __flatMap(overview);
      const transformedBudgets = sharedBudgets.map((budget) => ({
        ...budget,
        endYear: budget.startYear + budget.duration - 1,
      } as BudgetRecordWithEndYear));

      return { overview: flatOverview, budgets: transformedBudgets };
    })
  );

  // Filtered budgets based on search term
  filteredBudgets$: Observable<BudgetRecordWithEndYear[]> = this.allBudgets$.pipe(
    map(allBudgets => {
      const searchTerm = this.searchTerm$.value.toLowerCase();

      if (!searchTerm) {
        return allBudgets.budgets;
      }

      return allBudgets.budgets.filter((budget) =>
        budget.name?.toLowerCase().includes(searchTerm) ||
        budget.id.toLowerCase().includes(searchTerm)
      );
    })
  );

  // Public observable for updating budget ID
  updatingBudgetId$: Observable<string | null> = this.updatingBudgetIdSource$.asObservable();

  constructor() {
    // Load organization budgets
    this._orgBudgets$$
      .get()
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (data: OrgBudgetsOverview) => {
          this.overview$.next(data);
        },
        error: (err: unknown) => {
          const errorMsg = err instanceof Error ? err.message : 'Unknown error';
          this._logger.error(() => `Failed to load organization budgets: ${errorMsg}`);
        }
      });

    // Load shared budgets
    this._budgets$$
      .get()
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (data: BudgetRecord[]) => {
          this.sharedBudgets$.next(data || []);
        },
        error: (err: unknown) => {
          const errorMsg = err instanceof Error ? err.message : 'Unknown error';
          this._logger.error(() => `Failed to load shared budgets: ${errorMsg}`);
        }
      });
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  setActive(record: BudgetRecordWithEndYear): void {
    const toSave = ___cloneDeep(record.budget);
    delete (toSave as Record<string, unknown>)['canBeActivated'];
    delete (toSave as Record<string, unknown>)['access'];
    toSave.status = BudgetStatus.InUse;
    
    this.updatingBudgetIdSource$.next(toSave.id);
    this._budgets$$
      .update(toSave)
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: () => {
          this.updatingBudgetIdSource$.next(null);
          this._logger.log(() => `Updated Budget with id ${toSave.id}...`);
        },
        error: (err: unknown) => {
          this.updatingBudgetIdSource$.next(null);
          const errorMsg = err instanceof Error ? err.message : 'Unknown error';
          this._logger.error(() => `Failed to update budget: ${errorMsg}`);
        }
      });
  }

  applyFilter(searchTerm: string): void {
    this.searchTerm$.next(searchTerm);
  }

  toggleFilter(show: boolean): void {
    this.showFilter$.next(show);
  }

  openDialog(isNew: boolean): void {
    this._dialog.open(CreateBudgetModalComponent, {
      data: { isNew }
    });
  }
}