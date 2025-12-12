import { Component, OnInit, inject, signal, effect, computed } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { Logger } from '@iote/bricks-angular';

import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';
import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', '../../components/budget-view-styles.scss'],
})
export class SelectBudgetPageComponent implements OnInit {

  // Inject services
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  // Signals
  overview$ = signal<OrgBudgetsOverview | null>(null);
  sharedBudgets$ = signal<any[]>([]);
  allBudgets$ = signal<{ overview: any[], budgets: any[] } | null>(null);

  showFilter = signal(false);

  ngOnInit() {
    // Load overview
    effect(() => {
      this._orgBudgets$$.get().subscribe(data => this.overview$.set(data));
      this._budgets$$.get().subscribe(data => this.sharedBudgets$.set(data));

      combineLatest([this._orgBudgets$$.get(), this._budgets$$.get()])
        .pipe(
          map(([overview, budgets]) => ({ overview: __flatMap(overview), budgets: __flatMap(budgets) })),
          map(overview => {
            const trBudgets = overview.budgets.map((budget: any) => {
              budget['endYear'] = budget.startYear + budget.duration - 1;
              return budget;
            });
            return { overview: overview.overview, budgets: trBudgets };
          })
        )
        .subscribe(result => this.allBudgets$.set(result));
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    
  }

  fieldsFilter(value: (Invoice) => boolean) {

  }

  toogleFilter(value: boolean) {
    this.showFilter.set(value);
  }

  openDialog(parent: Budget | false): void {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false
    });

    dialog.afterClosed().subscribe(() => { });
  }

  canPromote(record: BudgetRecord) {
    return (record.budget as any).canBeActivated;
  }

  setActive(record: BudgetRecord) {
    const toSave = ___cloneDeep(record.budget);
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    toSave.status = BudgetStatus.InUse;
    (<any>record).updating = true;

    this._budgets$$.update(toSave)
      .subscribe(() => {
        (<any>record).updating = false;
        this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`);
      });
  }
}
