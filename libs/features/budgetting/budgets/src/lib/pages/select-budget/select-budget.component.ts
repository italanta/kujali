import { Component, effect, inject, signal, computed } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';

import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';

import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';
import { Logger } from '@iote/bricks-angular';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', 
              '../../components/budget-view-styles.scss'],
})
export class SelectBudgetPageComponent {
  
  // Injecting dependencies
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

 
  // Signals
  showFilter = signal(false);

  overview$ = signal<OrgBudgetsOverview | null>(null);
  sharedBudgets$ = signal<any[]>([]);
  allBudgets$ = signal<{overview: BudgetRecord[], budgets: any[]}>({overview: [], budgets: []});


  // Computed value
  allBudgetsComputed = computed(() => {
    const overview = this.overview$();
    const budgets = this.sharedBudgets$();

    if (!overview || !budgets) return { overview: [], budgets: [] };

    const transformedBudgets = budgets.map((budget: any) => {
      budget['endYear'] = budget.startYear + budget.duration - 1;
      return budget;
    });

    return { overview: __flatMap(overview), budgets: transformedBudgets };
  });

  constructor() {
    // Load Observables into Signals
    effect(() => {
      this._orgBudgets$$.get().subscribe(val => this.overview$.set(val));
    });

    effect(() => {
      this._budgets$$.get().subscribe(val => this.sharedBudgets$.set(val));
    });

    // Optionally, you can link computed -> signal
    effect(() => {
      this.allBudgets$.set(this.allBudgetsComputed());
    });
  }

  // UI Handlers
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
  }

  toggleFilter(value: boolean) {
    this.showFilter.set(value);
  }

  openDialog(parent: Budget | false): void {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false
    });

    dialog.afterClosed().subscribe(() => {
    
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
    (<any> record).updating = true;

    this._budgets$$.update(toSave).subscribe(() => {
      (<any> record).updating = false;
      this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`)
    });
  }
}
