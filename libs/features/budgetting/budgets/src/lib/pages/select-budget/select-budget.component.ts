import { Component, OnInit, signal, computed, effect } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { toSignal } from '@angular/core/rxjs-interop';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';

import { Logger } from '@iote/bricks-angular';

import {
  Budget,
  BudgetRecord,
  BudgetStatus,
  OrgBudgetsOverview,
} from '@app/model/finance/planning/budgets';

import {
  BudgetsStore,
  OrgBudgetsStore,
} from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: [
    './select-budget.component.scss',
    '../../components/budget-view-styles.scss',
  ],
})
export class SelectBudgetPageComponent implements OnInit {
  overview = signal<OrgBudgetsOverview | null>(null);
  sharedBudgets = signal<any[]>([]);

  showFilter = signal(false);

  allBudgets = computed(() => {
    const o = this.overview();
    const b = this.sharedBudgets();

    if (!o) return { overview: [], budgets: [] };

    const flatOverview = __flatMap(o);
    const flatBudgets = __flatMap(b);

    const transformed = flatBudgets.map((budget) => ({
      ...budget,
      endYear: budget.startYear + budget.duration - 1,
    }));

    return {
      overview: flatOverview,
      budgets: transformed,
    };
  });

  constructor(
    private orgBudgetsStore: OrgBudgetsStore,
    private budgetsStore: BudgetsStore,
    private dialog: MatDialog,
    private logger: Logger
  ) {}

  ngOnInit() {
    const org$ = toSignal(this.orgBudgetsStore.get(), {
      initialValue: null,
    });

    const shared$ = toSignal(this.budgetsStore.get(), {
      initialValue: [],
    });

    effect(() => {
      this.overview.set(org$());
      this.sharedBudgets.set(shared$());
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value; // this.dataSource.filter = filterValue.trim().toLowerCase(); }
  }

  fieldsFilter(value: (Invoice) => boolean) {
    // this.filter$$.next(value);
  }

  toogleFilter(value: boolean) {
    this.showFilter.set(value);
  }

  openDialog(parent: Budget | false): void {
    this.dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false,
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

    (record as any).updating = true;

    this.budgetsStore.update(toSave).subscribe(() => {
      (record as any).updating = false;
      this.logger.log(
        () => `Updated Budget ${toSave.id}. Set as active for this org.`
      );
    });
  }
}
