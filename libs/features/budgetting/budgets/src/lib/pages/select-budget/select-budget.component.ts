import { Component, inject, signal, computed, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { Subscription } from 'rxjs';
import { Logger } from '@iote/bricks-angular';
import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';
import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', '../../components/budget-view-styles.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class SelectBudgetPageComponent implements OnDestroy
{
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);
  private _cdr = inject(ChangeDetectorRef);
  private _subscriptions = new Subscription();

  private overviewSignal = signal<OrgBudgetsOverview | null>(null);
  private sharedBudgetsSignal = signal<any[]>([]);
  showFilter = signal(false);

  allBudgets = computed(() => {
    const overview = this.overviewSignal();
    const budgets = this.sharedBudgetsSignal();
    
    if (!overview) {
      return { overview: [] as BudgetRecord[], budgets: [] };
    }

    const flatOverview = __flatMap(overview);
    const flatBudgets = __flatMap(budgets);
    
    const trBudgets = flatBudgets.map((budget: any) => ({
      ...budget,
      endYear: budget.startYear + budget.duration - 1
    }));

    return { overview: flatOverview, budgets: trBudgets };
  });

  totalBudgetsCount = computed(() => this.allBudgets().budgets.length);
  overviewCount = computed(() => this.allBudgets().overview.length);
  isLoading = computed(() => this.overviewSignal() === null);

  constructor() {
    this._subscriptions.add(
      this._orgBudgets$$.get().subscribe(overview => {
        this.overviewSignal.set(overview);
        this._cdr.markForCheck();
      })
    );

    this._subscriptions.add(
      this._budgets$$.get().subscribe(budgets => {
        this.sharedBudgetsSignal.set(budgets);
        this._cdr.markForCheck();
      })
    );
  }

  ngOnDestroy() {
    this._subscriptions.unsubscribe();
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
  }

  fieldsFilter(value: (Invoice) => boolean) {    
  }

  toogleFilter(value: boolean) {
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
    });
  }

  canPromote(record: BudgetRecord): boolean {
    return (record.budget as any)?.canBeActivated === true;
  }

  setActive(record: BudgetRecord) 
  {
    const toSave = ___cloneDeep(record.budget);

    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    toSave.status = BudgetStatus.InUse;

    (<any> record).updating = true;
    this._budgets$$.update(toSave)
      .subscribe({
        next: () => {
          (<any> record).updating = false;
          this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`);
        },
        error: (error) => {
          (<any> record).updating = false;
          this._logger.error(() => `Failed to update budget: ${error}`);
        }
      });
  }
}
