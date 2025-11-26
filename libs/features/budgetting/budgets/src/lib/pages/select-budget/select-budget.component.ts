import { Component, inject, OnInit, effect, signal, toSignal, computed, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { Observable } from 'rxjs';

import { Logger } from '@iote/bricks-angular';

import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';

import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';


@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', 
              '../../components/budget-view-styles.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** List of all active budgets on the system. */
export class SelectBudgetPageComponent implements OnInit
{
  /** Overview which contains all budgets of an organisation */
  // convert store observables to signals using toSignal()
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  // signals from stores
  private orgOverviewSignal = toSignal(this._orgBudgets$$.get(), { initialValue: null as unknown as OrgBudgetsOverview | null });
  private budgetsSignal = toSignal(this._budgets$$.get(), { initialValue: [] as any[] });

  // public signals (used in template / child)
  overview = signal<OrgBudgetsOverview | null>(this.orgOverviewSignal());
  sharedBudgets = signal<any[]>(this.budgetsSignal());

  // computed combined signal: transforms and maps like original combineLatest+map pipeline
  allBudgets = computed(() => {
    const orgOverview = this.orgOverviewSignal();
    const budgets = this.budgetsSignal();

    // if either is null/empty return defaults to match previous behavior
    if (!orgOverview || !Array.isArray(budgets)) {
      return { overview: [], budgets: [] } as { overview: BudgetRecord[]; budgets: any[] };
    }

    const flatOverview = __flatMap(orgOverview);
    const flatBudgets = __flatMap(budgets);

    const trBudgets = flatBudgets.map((budget: any) => {
      budget['endYear'] = budget.startYear + budget.duration - 1;
      return budget;
    });

    // note: original code returned { overview: overview.overview, budgets: trBudgets }
    // here flatOverview may contain the shape; attempt to preserve original structure:
    return { overview: (flatOverview as any).overview ?? flatOverview, budgets: trBudgets };
  });

  showFilter = signal(false);

  // keep constructor-less inject usage; ngOnInit no longer subscribes manually
  ngOnInit() {
    // keep public-facing overview & sharedBudgets signals in sync with underlying toSignal
    // we use an effect to update the exported signals when the underlying store signals change
    effect(() => {
      this.overview.set(this.orgOverviewSignal());
      this.sharedBudgets.set(this.budgetsSignal());
      // allBudgets is a computed signal so it auto-updates; nothing to set here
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
    this.showFilter.set(value);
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
