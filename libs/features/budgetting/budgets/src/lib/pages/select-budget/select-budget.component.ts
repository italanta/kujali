import { Component, inject, computed, signal, OnInit, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { combineLatest, map, tap, Subscription } from 'rxjs';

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
export class SelectBudgetPageComponent implements OnInit, OnDestroy
{
  private readonly _orgBudgets$$ = inject(OrgBudgetsStore);
  private readonly _budgets$$ = inject(BudgetsStore);
  private readonly _dialog = inject(MatDialog);
  private readonly _logger = inject(Logger);

  /** Observable streams for data */
  private readonly overview$ = this._orgBudgets$$.get();
  private readonly sharedBudgets$ = this._budgets$$.get();

  // Signal-based state management
  private readonly overviewData = signal<unknown | null>(null);
  private readonly sharedBudgetsData = signal<unknown[]>([]);
  readonly showFilter = signal(false);

  // Combined observable for all budgets data
  allBudgets$ = combineLatest([this.overview$, this.sharedBudgets$])
    .pipe(
      map(([overview, budgets]) => ({
        overview: __flatMap(overview),
        budgets: __flatMap(budgets)
      })),
      map((overview) => {
        const transformedBudgets = (overview.budgets as unknown[]).map((budget: unknown) => {
          const budgetObj = budget as Record<string, unknown> & {
            startYear: number;
            duration: number;
          };
          return {
            ...budgetObj,
            endYear: budgetObj.startYear + budgetObj.duration - 1
          };
        });
        return { overview: overview.overview, budgets: transformedBudgets };
      }),
      tap((data) => {
        this.overviewData.set(data.overview);
        this.sharedBudgetsData.set(data.budgets);
      })
    );

  // Computed signals derived from the data
  readonly overviewSignal = computed(() => this.overviewData());
  readonly sharedBudgetsSignal = computed(() => this.sharedBudgetsData());
  readonly allBudgetsComputed = computed(() => ({
    overview: this.overviewSignal() || [],
    budgets: this.sharedBudgetsSignal() || []
  }));

  private subscription: Subscription | null = null;

  ngOnInit(): void {
    // Subscribe to the observable to populate the signals
    this.subscription = this.allBudgets$.subscribe();
  }

  ngOnDestroy(): void {
    // Clean up subscription
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // TODO: Implement filter logic if needed
  }

  fieldsFilter(_value: (Invoice) => boolean) {
    // TODO: Implement filter logic if needed
  }

  toogleFilter(_value: unknown) {
    // TODO: Implement toggle filter logic if needed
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
    });
  }

  /**
   * @TODO - Review and fix
   * Returns true if the budget can be activated */
  canPromote(record: BudgetRecord) {
    // Get's set on Budget Read from user privileges and budget status.
    return (record.budget as unknown as Record<string, unknown>)['canBeActivated'];
  }

  /** Activate budget -> Promote to be used in  */
  setActive(record: BudgetRecord)
  {
    const toSave = ___cloneDeep(record.budget);

    // Clean up budget record values.
    delete (toSave as unknown as Record<string, unknown>)['canBeActivated'];
    delete (toSave as unknown as Record<string, unknown>)['access'];

    // Set Active
    toSave.status = BudgetStatus.InUse;

    (record as unknown as Record<string, unknown>)['updating'] = true;
    // Fire update
    this._budgets$$.update(toSave)
      .subscribe(() => {
        (record as unknown as Record<string, unknown>)['updating'] = false;
        this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`)
      });
  }
}
