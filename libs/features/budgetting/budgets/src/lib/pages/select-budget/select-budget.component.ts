import { Component, OnInit, inject, signal, computed, effect, Signal, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';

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
export class SelectBudgetPageComponent implements OnInit {
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  /** Signals */
  overview = signal<OrgBudgetsOverview | null>(null);
  sharedBudgets = signal<any[]>([]);

  showFilter = signal(false);

  allBudgets: Signal<{ overview: BudgetRecord[]; budgets: any[] } | null> = computed(() => {
    const ov = this.overview();
    const sb = this.sharedBudgets();
    if (!ov) return null;

    const flatOverview = __flatMap(ov) as any;
    const flatBudgets = __flatMap(sb) as any;

    const trBudgets = (flatBudgets?.budgets ?? [])
      .map((budget: any) => {
        budget['endYear'] = budget.startYear + budget.duration - 1;
        return budget;
      });

    return { overview: flatOverview.overview ?? flatOverview, budgets: trBudgets };
  });

  constructor() { }

  ngOnInit() {
    const overview$ = this._orgBudgets$$.get();
    const budgets$ = this._budgets$$.get();

    effect(() => {
      const sub = overview$.subscribe((v) => this.overview.set(v));
      return () => sub.unsubscribe();
    });

    effect(() => {
      const sub = budgets$.subscribe((v) => this.sharedBudgets.set(v));
      return () => sub.unsubscribe();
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
    this.showFilter.set(!!value);
  }

  openDialog(parent: Budget | false): void {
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
  setActive(record: BudgetRecord) {
    const toSave = ___cloneDeep(record.budget);

    // Clean up budget record values.
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    // Set Active
    toSave.status = BudgetStatus.InUse;

    (<any>record).updating = true;
    // Fire update
    this._budgets$$.update(toSave)
      .subscribe(() => {
        (<any>record).updating = false;
        this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`)
      });
  }
}