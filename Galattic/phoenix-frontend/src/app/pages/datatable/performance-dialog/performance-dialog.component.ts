import { CommonModule, DatePipe } from '@angular/common';
import { Component, Inject, OnInit, Optional, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MaterialModule } from 'src/app/material.module';
import { FormsModule } from '@angular/forms';
import { PerformancesService } from 'src/app/services/datatable/performances/performances.service';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatSelectChange } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { concatMap, forkJoin, of } from 'rxjs';
import { columnsToDisplay1, columnsToDisplay2, columnsToDisplay3 } from 'src/app/models/datatable/performance-dialog/performance-dialog.model';


@Component({
  selector: 'app-performance-dialog',
  templateUrl: './performance-dialog.component.html',
  styleUrls: ['./performance-dialog.component.scss'],
  standalone: true,
  imports: [
    MatDialogModule, 
    FormsModule, 
    CommonModule,
    MaterialModule,
  ],
  providers: [DatePipe],
})

export class PerformanceDialogComponent implements OnInit {
  @ViewChild('paginator1', { static: true }) paginator1: MatPaginator;
  @ViewChild('paginator2', { static: true }) paginator2: MatPaginator;
  @ViewChild('paginator3', { static: true }) paginator3: MatPaginator;

  dailyDataTable: any[] = [];
  overallPerformance: any = {};
  hourlyDataTable: any[] =[]; 
  optimizationDataTable: any[] =[];
  dataSource1: MatTableDataSource<any>;
  dataSource2: MatTableDataSource<any>;
  dataSource3: MatTableDataSource<any>;
  action: string;
  daily_performance_pervious_days: any;
  optimizationHistoryData: string = "";
  performancePreviousDailyData: string[] = [];
  filterValue2: number = 12;
  filteredbiddingStrategies: any[] = []; 
  biddingStrategies: any[] = [];
  dealerWisebiddingStrategies: any[] = [];
  status: boolean = false;
  dealerId : any;
  dealerIdOfRow: any;

  statusDirtyMainEntityIds: any[] = [];
  bidDirtyMainEntityIds: any[] = [];
  budgetDirtyMainEntityIds: any[] = [];
  searchbiddingStrategies: string = '';
  tableBiddingStrategies: any[] = [];
  pendingOptimizations: any[] = [];
  isBidHandled: boolean = false;
  filteredBiddingStrategy: any[] = [];
  isBudgetHighlighted: boolean = false;
  isBidHighlighted: boolean = false;
  
  columnsToDisplay1: string[] = columnsToDisplay1;
  columnsToDisplay2: string[] = columnsToDisplay2;
  columnsToDisplay3: string[] = columnsToDisplay3;
 

  constructor(
    private datePipe: DatePipe,
    public dialogRef: MatDialogRef<PerformanceDialogComponent>,
    private _snackBar: MatSnackBar,
    @Optional()
    @Inject(MAT_DIALOG_DATA)
    public data: any,
    private performancesService : PerformancesService,
  ) {
    console.log("data", data);
    this.dealerIdOfRow = data.route_hash.main_entities[0].bidding_strategy.dealer.id;
    this.daily_performance_pervious_days = { ...data };
    this.action = this.daily_performance_pervious_days.action;
  }

  ngOnInit(): void {
    this.fetchApiDailyModalData();
    this.fetchApiHourlyModalData();
    this.fetchApiOptimizationModalData();   
    this.applyHourlyFilter();
    this.fetchBiddingStrategy(this.dealerIdOfRow);
  }

  showError(message: string): void {
    this._snackBar.open(message, '✖', {
      duration: 5000,
      panelClass: ['error-snackbar'],
    });
  }

  applyHourlyFilter(): void {
    if (!this.filterValue2 || this.filterValue2 < 1) {
      console.error("Invalid input: Enter a valid number of hours.");
      return;
    }
    const currentDate = new Date();
    currentDate.setHours(currentDate.getHours() - this.filterValue2);
    const formattedDate = currentDate.toISOString().replace('T', ' ').split('.')[0];
    this.fetchApiHourlyModalData(formattedDate);
  }

  doAction(): void {
    this.dialogRef.close({ event: this.action, data: this.daily_performance_pervious_days });
  }
  
  closeDialog(): void {
    this.dialogRef.close({ event: 'Cancel' });
  }

  fetchApiDailyModalData(): void {
    const sevenDaysAgo = new Date();
    const Today = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const date_from = sevenDaysAgo.toISOString().split('T')[0];
    const date_to = Today.toISOString().split('T')[0];
    const params = `route_hash=${this.daily_performance_pervious_days.route_hash.id}&date_from=${date_from}&date_to=${date_to}`;
      
    this.performancesService.fetchPreviousDailyDataById(params).subscribe((response) => {
      if(response) {
        this.overallPerformance = response.overall_performance;
        response.results.forEach((results: any) => {         
          if (results) {        
            this.dailyDataTable.push(results);
          }
        });

        this.dataSource1 = new MatTableDataSource(this.dailyDataTable);
        this.dataSource1.paginator = this.paginator1;
      }else {
        console.error("Expected data structure not found in response", response);
      }
    });
  }

  fetchBiddingStrategy(dealerIdArray: any): void {
    const dealerIds = [];
    dealerIds.push(dealerIdArray);
    const paramsDealer = new URLSearchParams({
      dealer__in: dealerIds.join(",").toString()
    });

    this.performancesService.fetchApiBiddingstrategies(paramsDealer).subscribe((response) => {
      if (response) {
        this.biddingStrategies = response.results.map((bidding: any) => ({
          id: bidding.id,
          code: bidding.code,
          is_bid_handled: bidding.is_bid_handled
        }));

        this.filteredBiddingStrategy = [...this.biddingStrategies];

        response.results.forEach((bidding: any) => {
          const dealerId = bidding.dealer.id;
          if (!this.dealerWisebiddingStrategies[dealerId]) {
            this.dealerWisebiddingStrategies[dealerId] = [];
          }
          this.dealerWisebiddingStrategies[dealerId].push({
            id: bidding.id,
            code: bidding.code,
          });

          this.filteredbiddingStrategies[dealerId] = [...this.dealerWisebiddingStrategies[dealerId]];
        });
      }
    });
  }

  fetchApiHourlyModalData(datetime_utc_from?: string): void {
    const datetimeParam = datetime_utc_from || new Date().toISOString().replace('T', ' ').split('.')[0];
    const params = `route_hash=${this.data.route_hash.id}&datetime_utc_from=${encodeURIComponent(datetimeParam)}`;
    this.performancesService.fetchPreviousHourlyDataById(params).subscribe((response) => {
      if (response) {
        this.hourlyDataTable = response.results || [];
        this.dataSource2 = new MatTableDataSource(this.hourlyDataTable);     
        this.dataSource2.paginator = this.paginator2;       
      } else {
        console.error("Expected data structure not found in response", response);
      }
    });
  }
  
  fetchApiOptimizationModalData(): void {
    const params = `main_entity=${this.daily_performance_pervious_days.route_hash.main_entities[0].id}&page_size=25`;
    this.performancesService.fetchOptimizationDataById(params).subscribe((response)=> {
      if (response ) {
        response.results.map((results: any) => {
          if(results){
            this.optimizationDataTable.push(results);
          }
        });
        this.dataSource3 = new MatTableDataSource(this.optimizationDataTable);
        this.dataSource3.paginator = this.paginator3;
      } else {
        console.error("Expected data structure not found in response", response);
      }
    })
  }

  deleteMainEntity(mainEntityId: any) {
    this.performancesService.deleteMainEntity(mainEntityId).subscribe((response)=> {
      if(response){
        console.log("deleteMainEntity -response", response);
      }
    })
  }

  toggleOptimization(event: MatSlideToggleChange, element: any): void {
    const newValue = event.checked ? 'ACTIVE' : 'PAUSED';
    const oldValue = event.checked ? 'PAUSED' : 'ACTIVE';
    const mainEntityId = element.route_hash.main_entities[0].id;
    const postBidChanges = {
      main_entity: mainEntityId,
      optimization_type: 'STATUS',
      old_value: oldValue,
      new_value: newValue,
      message: 'MANUAL_OPTIMIZATION'
    };
  
    this.performancesService.postOptimizationRequests(postBidChanges, { observe: 'response' }).subscribe((response) => {
      if (response.status !== 201) {
        this.showError("STATUS optimization failed. Please try again.");
      }else {
        element.route_hash.main_entities[0].state_is_status_dirty = true;
        const mainEntitiesIds = element.route_hash.main_entities[0].id;
        this.statusDirtyMainEntityIds.push(mainEntitiesIds);
        this.checkDirtyStatus(element);
      }
    });
  }
  
  checkDirtyStatus(element: any) {
    setInterval(() => {
      if (this.statusDirtyMainEntityIds.length === 0) return;
      const queryParams = new URLSearchParams();
      queryParams.append('id__in', this.statusDirtyMainEntityIds.join(','));
      queryParams.append('state_is_status_dirty', 'false');
  
      this.performancesService.fetchMainEntitiesRequests(queryParams)
      .subscribe(response => {
        if (response.results.length > 0) {
          response.results.map((entities: any) => {
            this.statusDirtyMainEntityIds = this.statusDirtyMainEntityIds.filter(id => id !== entities.id);
          });
          element.route_hash.main_entities[0].state_is_status_dirty = false;
        }else {
          console.log("Pending: state_is_status_dirty");
        }
      });
    }, 15000);
  }

  searchTableBiddingStrategies(dealerId: any) {
    if (this.searchbiddingStrategies) {
      this.filteredbiddingStrategies[dealerId] = this.dealerWisebiddingStrategies[dealerId].filter((bidding: any) =>
        bidding.code.toLowerCase().includes(this.searchbiddingStrategies.toLowerCase())
      );
    } else {
      this.filteredbiddingStrategies[dealerId] = [...this.dealerWisebiddingStrategies[dealerId]];
    }
  }

  onBiddingSelectOpened(opened: boolean, element: any): void {
    if (opened) {
      element.oldBiddingStrategy = element.route_hash.main_entities[0].bidding_strategy.id;
    }
  }

  onBiddingStrategyChange(event: MatSelectChange, element: any): void {
    const newStrategyId = event.value;
    const oldStrategyId = element.oldBiddingStrategy;
  
    if (newStrategyId === oldStrategyId) {
      console.log("No change detected in Bidding Strategy. Optimization not added.");
      return;
    }
  
    element.biddingHighlight = true;
    const oldStrategy = this.filteredBiddingStrategy.find(strategy => strategy.id === oldStrategyId);
    const newStrategy = this.filteredBiddingStrategy.find(strategy => strategy.id === newStrategyId);
    if (!newStrategy) return;

    if(!newStrategy.is_bid_handled) {
      element.disableBidInput = true;
      this.isBidHandled = false;
    } else {
      element.disableBidInput = false;
      this.isBidHandled = true;
    }
  
    const mainEntityId = element.route_hash.main_entities[0].id;
    const biddingStrategyOptimization: any = {
      main_entity: mainEntityId,
      optimization_type: "BIDDING_STRATEGY",
      old_value: oldStrategy ? oldStrategy.code : oldStrategyId,
      new_value: newStrategy ? newStrategy.code : newStrategyId,
      message: "MANUAL_OPTIMIZATION"
    };
  
    this.pendingOptimizations.push(biddingStrategyOptimization);
  
    element.oldBiddingStrategy = newStrategyId;
  
    if (newStrategy.is_bid_handled) {
      setTimeout(() => this.moveFocusToBid(element), 100);
    }
  }
  
  moveFocusToBid(element: any) {
    const selectElement = document.getElementById(`${element.route_hash.id}_bid_${element.id}`);
    if (selectElement) {
      selectElement.focus();
    }
  }

  storeOldBidValue(element: any): void {
    element.oldBidValue = element.route_hash.main_entities[0].bid_amount;
  }

  onBidChange(element: any, newValue: any): void {
    const oldValue = element.oldBidValue;
    if (newValue === oldValue) {
      console.log("No change detected in Bid");
      return;
    }
  
    if(this.isBidHighlighted){
      element.bidHighlight = false;
    }else {
      if(element.bidHighlight === undefined){
        element.bidHighlight = true;
      }else if(element.bidHighlight === false){
        element.bidHighlight = false;
      }
    }
    
    const mainEntityId = element.route_hash.main_entities[0].id;
    const bidOptimization = {
      main_entity: mainEntityId,
      optimization_type: "BID_AMOUNT",
      old_value: oldValue,
      new_value: newValue,
      message: "MANUAL_OPTIMIZATION"
    };
  
    if(this.isBidHighlighted){
      return;
    }else{
      this.pendingOptimizations.push(bidOptimization);
      element.oldBidValue = newValue;
    }
  }
  
  
  storeOldBudgetValue(element: any): void {
    element.oldBudgetValue = element.route_hash.main_entities[0].budget_amount;
  }

  onBudgetChange(element: any, newValue: any): void {
    const oldValue = element.oldBudgetValue;
    if (newValue === oldValue) {
      console.log("No change detected in Budget");
      return;
    }
  
    if(this.isBudgetHighlighted){
      element.budgetHighlight = false;
    }else {
      if(element.budgetHighlight === undefined){
        element.budgetHighlight = true;
      }else if(element.budgetHighlight === false){
        element.budgetHighlight = false;
      }
    }
    
    const mainEntityId = element.route_hash.main_entities[0].id;
    const budgetOptimization = {
      main_entity: mainEntityId,
      optimization_type: "BUDGET_AMOUNT",
      old_value: oldValue,
      new_value: newValue,
      message: "MANUAL_OPTIMIZATION"
    };

    if(this.isBudgetHighlighted){
      return;
    }else{
      this.pendingOptimizations.push(budgetOptimization);
      element.oldBudgetValue = newValue;
    }
  }
  
  onEnterKeyPress(event: any, element: any, newValue: any): void {
    const oldBudgetValue = element.oldBudgetValue;
    const oldBidValue = element.oldBidValue;

    if(oldBidValue && element.bidHighlight === undefined){
      if (newValue === oldBidValue) {
        console.log("No change detected in BID_AMOUNT");
        return;
      }
      this.isBidHighlighted = true;
      element.bidHighlight = this.isBidHighlighted;
      this.pushChangeToOptimizations(element, "BID_AMOUNT", oldBidValue, newValue);
    }

    if(oldBudgetValue && element.budgetHighlight === undefined){
      if (newValue === oldBudgetValue) {
        console.log("No change detected in BUDGET_AMOUNT");
        return;
      }
      this.isBudgetHighlighted = true;
      element.budgetHighlight = this.isBudgetHighlighted;
      this.pushChangeToOptimizations(element, "BUDGET_AMOUNT", oldBudgetValue, newValue);
    }

    if (this.pendingOptimizations.length === 0) {
      console.warn("No pending optimizations found.");
      return;
    }

    if (this.isBidHandled) {
      this.updateBidsWithBiddingStrategies();
    }
  
    const biddingStrategyOptimizations = this.pendingOptimizations.filter(
      (opt) => opt.optimization_type === "BIDDING_STRATEGY"
    );
    const bidAmountOptimizations = this.pendingOptimizations.filter(
      (opt) => opt.optimization_type === "BID_AMOUNT"
    );
    const budgetAmountOptimizations = this.pendingOptimizations.filter(
      (opt) => opt.optimization_type === "BUDGET_AMOUNT"
    );
  
    if (
      biddingStrategyOptimizations.length === 0 &&
      bidAmountOptimizations.length === 0 &&
      budgetAmountOptimizations.length === 0
    ) {
      console.warn("No valid optimizations to send.");
      return;
    }
  
    let biddingStrategyRequest = biddingStrategyOptimizations.length
      ? of(...biddingStrategyOptimizations).pipe(
          concatMap((optimization) =>
            this.performancesService.postOptimizationRequests(optimization)
          )
        )
      : of(null);
  
    let bidAmountRequest = bidAmountOptimizations.length
      ? of(...bidAmountOptimizations).pipe(
          concatMap((optimization) =>
            this.performancesService.postOptimizationRequests(optimization, { observe: "response" })
          )
        )
      : of(null);
  
    let budgetAmountRequest = budgetAmountOptimizations.length
      ? of(...budgetAmountOptimizations).pipe(
          concatMap((optimization) =>
            this.performancesService.postOptimizationRequests(optimization, { observe: "response" })
          )
        )
      : of(null);
  
    forkJoin([biddingStrategyRequest, bidAmountRequest, budgetAmountRequest]).subscribe({
      next: ([biddingStrategyResponse, bidAmountResponse, budgetAmountResponse]: any) => {

        this.daily_performance_pervious_days.biddingHighlight = false;
        this.daily_performance_pervious_days.bidHighlight = false;
        this.daily_performance_pervious_days.budgetHighlight = false;

        if (biddingStrategyResponse) {
          console.log("Updating Bidding Strategy state for", biddingStrategyOptimizations.length, "entities");
        }
  
        if (bidAmountResponse && bidAmountResponse.status === 201) {
          console.log("Updating bid state for", bidAmountOptimizations.length, "entities");
          this.daily_performance_pervious_days.bidHighlight = false;
          bidAmountOptimizations.forEach((opt) => {
            if(opt){
              this.daily_performance_pervious_days.route_hash.main_entities[0].state_is_bidding_dirty = true;
              this.bidDirtyMainEntityIds.push(opt.main_entity);
            }
          });
  
          this.checkDirtyBidding();
        }else if(bidAmountOptimizations.length > 0) {
          this.showError("BID_AMOUNT optimization failed. Please try again.");
        }
  
        if (budgetAmountResponse && budgetAmountResponse.status === 201) {
          console.log("Updating Budget state for", budgetAmountOptimizations.length, "entities");
          this.daily_performance_pervious_days.budgetHighlight = false;
          budgetAmountOptimizations.forEach((opt) => {
            if(opt){
              this.daily_performance_pervious_days.route_hash.main_entities[0].state_is_budget_dirty = true;
              this.budgetDirtyMainEntityIds.push(opt.main_entity);
            }
          });
  
          this.checkDirtyBudget();
        }else if(budgetAmountOptimizations.length > 0) {
          this.showError("BUDGET_AMOUNT optimization failed. Please try again.");
        }
      },
      error: (error) => {
        console.error("Error submitting optimizations", error);
      },
      complete: () => {
        this.pendingOptimizations = [];
      },
    });
  }

  pushChangeToOptimizations(element: any, fieldType: string, oldValue: any, newValue: any): void {
    const mainEntityId = element.route_hash.main_entities[0].id;
    const optimization = {
      main_entity: mainEntityId,
      optimization_type: fieldType,
      old_value: oldValue,
      new_value: newValue,
      message: "MANUAL_OPTIMIZATION",
    };
  
    this.pendingOptimizations.push(optimization);
    element.oldValue = newValue;
  }

  updateBidsWithBiddingStrategies() {
    let updatedOptimizations = [...this.pendingOptimizations];
    let bidAmountMap = new Map();
    updatedOptimizations.forEach(opt => {
      if (opt.optimization_type === 'BID_AMOUNT') {
        bidAmountMap.set(opt.main_entity, opt.new_value);
      }
    });
  
    updatedOptimizations = updatedOptimizations.map(opt => {
      if (opt.optimization_type === 'BIDDING_STRATEGY' && bidAmountMap.has(opt.main_entity)) {
        return {
          ...opt,
          additional_value: { bid_amount: bidAmountMap.get(opt.main_entity) }
        };
      }
      return opt;
    });
  
    updatedOptimizations = updatedOptimizations.filter(opt => opt.optimization_type !== 'BID_AMOUNT');
    this.pendingOptimizations = updatedOptimizations;
  }

  checkDirtyBidding() {
    setInterval(() => {
      if (this.bidDirtyMainEntityIds.length === 0) return;
      const queryParams = new URLSearchParams();
      queryParams.append('id__in', this.bidDirtyMainEntityIds.join(','));
      queryParams.append('state_is_bidding_dirty', 'false');
  
      this.performancesService.fetchMainEntitiesRequests(queryParams)
      .subscribe(response => {
        if (response.results.length > 0) {
          response.results.map((entities: any) => {
            this.bidDirtyMainEntityIds = this.bidDirtyMainEntityIds.filter(id => id !== entities.id);
          });
        }else {
          console.log("Pending: state_is_bidding_dirty");
        }
      });
    }, 15000);
  }

  checkDirtyBudget() {
    setInterval(() => {
      if (this.budgetDirtyMainEntityIds.length === 0) return;
      const queryParams = new URLSearchParams();
      queryParams.append('id__in', this.budgetDirtyMainEntityIds.join(','));
      queryParams.append('state_is_budget_dirty', 'false');
  
      this.performancesService.fetchMainEntitiesRequests(queryParams)
      .subscribe(response => {
        if (response.results.length > 0) {
          response.results.map((entities: any) => {
            this.budgetDirtyMainEntityIds = this.budgetDirtyMainEntityIds.filter(id => id !== entities.id);
          });
        }else {
          console.log("Pending: state_is_budget_dirty");
        }
      });
    }, 15000);
  }
}
