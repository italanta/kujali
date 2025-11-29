import { Component, ViewChild, inject, signal, computed, effect, Injector } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { Observable, combineLatest, map, tap, Subject } from 'rxjs';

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
  /** Overview which contains all budgets of an organisation */
  overview = signal<OrgBudgetsOverview | undefined>(undefined);
  sharedBudgets = signal<any[]>([]);

  // budgetsLoaded: boolean = false;

  allBudgets = signal<{overview: BudgetRecord[], budgets: any[]}>({overview: [], budgets: []});

    private _orgBudgets$$: OrgBudgetsStore = inject(OrgBudgetsStore);
    private _budgets$$: BudgetsStore = inject(BudgetsStore);
    private _dialog: MatDialog = inject(MatDialog);
    private _logger: Logger = inject(Logger);
  ngOnInit() {
    this._orgBudgets$$.get().subscribe(overview => this.overview.set(overview));
    this._budgets$$.get().subscribe(budgets => this.sharedBudgets.set(budgets));

    this.allBudgets = computed(() => {
      const overviewData = this.overview();
      const sharedBudgetsData = this.sharedBudgets();

      if (!overviewData || !sharedBudgetsData) {
        return { overview: [], budgets: [] };
      }

      const trBudgets = sharedBudgetsData.map((budget: any) => {
        budget['endYear'] = budget.startYear + budget.duration - 1;
        return budget;
      });
      
      return { overview: __flatMap(overviewData), budgets: __flatMap(trBudgets) };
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
  }}