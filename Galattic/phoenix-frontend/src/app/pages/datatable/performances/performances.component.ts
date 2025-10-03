import { Component, ElementRef, QueryList, ViewChildren } from '@angular/core';
import { ViewChild, AfterViewInit } from '@angular/core';
import {MatTableDataSource, MatTable } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import {MatDialog } from '@angular/material/dialog';
import {animate,state,style,transition,trigger,} from '@angular/animations';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatNativeDateModule } from '@angular/material/core';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { MaterialModule } from 'src/app/material.module';
import { PerformancesService } from 'src/app/services/datatable/performances/performances.service';
import { PerformanceDialogComponent } from '../performance-dialog/performance-dialog.component';
import { PageEvent } from '@angular/material/paginator';
import { 
  columnsToDisplay, 
  fieldRulesForStringOperators, 
  FilterKeys, 
  ITableData, 
  NumericFilterKeys, 
  NumericOperators,
  StringOperators 
} from 'src/app/models/datatable/performances/performance.model';
import { MatSelectChange } from '@angular/material/select';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { concatMap, forkJoin, of } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DatePickerComponent } from '../date-picker/date-picker.component';

@Component({
  templateUrl: './performances.component.html',
  styleUrls: ['./performances.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition(
        'expanded <=> collapsed',
        animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')
      ),
    ]),
  ],
  standalone: true,
  imports: [
    MaterialModule,
    TablerIconsModule,
    MatNativeDateModule,
    NgScrollbarModule,
    CommonModule,
    FormsModule,
    MatPaginatorModule,
    DatePickerComponent
  ],
  providers: [DatePipe],
})

export class PerformancesComponent implements AfterViewInit {
  @ViewChild(MatTable, { static: true }) table: MatTable<any> = Object.create(null);
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator = Object.create(null);
  @ViewChildren('bidInput') bidInputs!: QueryList<ElementRef>;
  @ViewChild('paginator1', { static: true }) paginator1: MatPaginator;

  dateRange: string;
  today = new Date(); 
  formattedToday = this.today.toISOString().split('T')[0]; 
  selectedDate: string = this.formattedToday;

  queryParams: string = "";
  dataLoaded: boolean = false;
  hideDataTable: boolean = false;
  isFilterLoaded: boolean = false;
  tableData: any[] = [];
  overallPerformance: any = {};
  tableBiddingStrategies: any[] = [];
  expandedElement: ITableData | null = null;
  isVisible: boolean = false;
  params: any = "";
  networks: any[] = [];
  selectedNetworks: any[] = [];
  searchNetwork: string = '';
  filteredNetworks: any[] = [];
  networkDealer: any[] = [];
  agencyFeeds: any[] = [];
  searchAgencyFeeds: string = '';
  selectedAgencyFeeds: any[] = [];
  filteredAgencyFeeds: any[] = [];
  agency_feed_key: any;
  products: any[] = [];
  selectedProducts: any[] = [];
  searchProducts: string = '';
  filteredProducts: any[] = [];
  countries: any[] = [];
  selectedCountries: any[] = [];
  searchCountries: string = '';
  filteredCountries: any[] = [];
  accounts: any[] = [];
  selectedAccounts: any[] = [];
  searchAccounts: string = '';
  filteredAccounts: any[] = [];
  
  biddingStrategies: any[] = [];
  selectedBiddingStrategies: any[] = [];
  searchBiddingStrategy: string = '';
  filteredBiddingStrategy: any[] = [];

  dealerWisebiddingStrategies: any[] = [];
  searchbiddingStrategies: string = '';
  filteredbiddingStrategies: any[] = [];

  currencies: any[] = [];
  selectedCurrency: any[] = [];
  searchCurrency: string = '';
  filteredCurrency: any[] = [];
  users: any[] = [];
  selectedUsers: any[] = [];
  searchUser: string = '';
  filteredUsers: any[] = [];
  dataSource: MatTableDataSource<any>;

  totalItems: number = 0;
  pageIndex: number = 0;
  pageSize: number = 10;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100, 500];

  allFieldFilters: any[] = [];
  filtersWithField2: any[] = [];
  filtersWithoutField2: any[] = [];

  isFilterClose: boolean = false;
  FilterKeys: any[] = FilterKeys;
  numericFilterKeys: any[] = NumericFilterKeys;
  selectedFilterKey: any;
  numericOperators: any[] = NumericOperators;
  selectedNumericOperator: any;
  isFieldOperatorCheck: boolean = false;
  selectedSecondFilterKey: any;
  factorFilter: any;
  addendumFilter: any

  isFilterCheck: boolean = false;
  secondFilterKeys: any[] = FilterKeys;
  secondSelectedFilterKey: any;
  secondSelectedNumericOperator: any;
  secondFactorFilter: any;
  secondAddendumFilter: any;
  selectedThirdFilterKey: any;
  isSecondFieldOperatorCheck: boolean = false;

  isOperatorVisible: boolean = false;
  isSecondFilterClose: boolean = false;
  selectedSecondOperator: any;
  secondOperators: any[] = [];
  isSecondOperatorVisible: boolean = false;
  secondFilterInput: any;
  isThirdFilterClose: boolean = false;

  stringOperators: any [] = [];
  selectedStringOperator: any = "";
  stringOperatorVisible: boolean = false;
  numericOperatorVisible: boolean = false;

  stringSecondOperators: any [] = [];
  selectedSecondStringOperator: any = "";
  stringSecondOperatorVisible: boolean = false;
  numericSecondOperatorVisible: boolean = false;
  operatorsResult: any;
  secondOperatorsResult: any

  isDateVisible: boolean = false;
  isInputVisible: boolean = true;
  selectedCreatedDate: string = '';

  isSecondDateVisible: boolean = false;
  isSecondInputVisible: boolean = true;
  secondSelectedCreatedDate: string = '';

  showingActive: boolean = true;
  showingPaused: boolean = true;
  showingRemoved: boolean = true;

  columnsToDisplay: string[] = columnsToDisplay;
  columnsToDisplayWithExpand = ['expand' , ...this.columnsToDisplay];


  statusDirtyMainEntityIds: any[] = [];
  bidDirtyMainEntityIds: any[] = [];
  budgetDirtyMainEntityIds: any[] = [];
  pendingOptimizations: any[] = [];
  additionalValue: any;
  isBidHandled: boolean = false;
  isBudgetHighlighted: boolean = false;
  isBidHighlighted: boolean = false;

  constructor(
    public dialog: MatDialog, 
    private datePipe: DatePipe,
    private performancesService : PerformancesService,
    private _snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const params = new URLSearchParams({
      date: this.selectedDate,
      page: "1",
      page_size: "10",
    });

    this.updateParamsForStatus(params);
    const defaultParams = decodeURIComponent(params.toString());
    this.dailyPerformancesResults(defaultParams);
    this.fetchNetworksSettings();
    this.fetchAgencyFeedsSettings();
    this.fetchProductsSettings();
    this.fetchCountriesSettings();
    this.fetchAccountsSettings();
    this.fetchCurrencyRatesSettings();
    this.fetchApiUsersSettings();
  }

  ngAfterViewInit(): void {}

  onDateSelected(dateRange: string) {
    this.selectedDate = dateRange;
  }

  onSelectedCreatedDate(dateRange: string) {
    this.selectedCreatedDate = dateRange;
  }

  onSecondSelectedCreatedDate(dateRange: string) {
    this.secondSelectedCreatedDate = dateRange;
  }

  showError(message: string): void {
    this._snackBar.open(message, '✖', {
      duration: 5000,
      panelClass: ['error-snackbar'],
    });
  }

  filterItems(searchTerm: string, data: any[], selectedItems: any[], nameProperty: string, idProperty: string) {
    let filteredResults = [];
    if (searchTerm) {
      filteredResults = data.filter(item =>
        item[nameProperty].toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else {
      filteredResults = [...data];
    }
  
    let selectedObjects = selectedItems.map(selectedId =>
      data.find(item => item[idProperty] === selectedId) || selectedId
    );
  
    return [...selectedObjects, ...filteredResults]
    .filter((item, index, self) =>
      index === self.findIndex(i => typeof i === "object" && i[idProperty] === item[idProperty])
    );
  }
  
  searchNetworkFilters() {
    this.filteredNetworks = this.filterItems(this.searchNetwork, this.networks, this.selectedNetworks, 'name', 'id');
  }

  searchProductsFilters() {
    this.filteredProducts = this.filterItems(this.searchProducts, this.products, this.selectedProducts, 'name', 'id');
  }
  
  searchCountriesFilters() {
    this.filteredCountries = this.filterItems(this.searchCountries, this.countries, this.selectedCountries, 'name', 'id');
  }
  
  searchAgencyFeedFilters() {
    this.filteredAgencyFeeds = this.filterItems(this.searchAgencyFeeds, this.agencyFeeds, this.selectedAgencyFeeds, 'name', 'id');
  }
  
  searchAccountsFilters() {
    this.filteredAccounts = this.filterItems(this.searchAccounts, this.accounts, this.selectedAccounts, 'name', 'id');
  }

  searchBiddingStrategiesFilters() {
    this.filteredBiddingStrategy = this.filterItems(this.searchBiddingStrategy, this.biddingStrategies, this.selectedBiddingStrategies, 'code', 'id');
  }

  searchCurrencyFilters() {
    this.filteredCurrency = this.filterItems(this.searchCurrency, this.currencies, this.selectedCurrency, 'to_currency_code', 'id');
  }

  searchUserFilters() {
    this.filteredUsers = this.filterItems(this.searchUser, this.users, this.selectedUsers, 'username', 'id');
  }

  onFiltersChange(key: string, selectedItems: any[]){
    if(key === "network__in"){
      this.OnNetworkSelectionChanges(key, selectedItems);
    }

    if(key === "agency_feed__in"){
      this.OnAgencyFeedsSelectionChanges(key, selectedItems);
    }

    if(key === "account__in"){
      this.OnAccountSelectionChanges(key, selectedItems)
    }
  }

  OnNetworkSelectionChanges(key: string, selectedItems: any[]) {
    if(key === "network__in"){
      this.selectedNetworks = selectedItems;
      if (!this.selectedNetworks.length) {
        this.fetchAccountsSettings();
        this.performancesService.fetchApiBiddingstrategies(this.params).subscribe(response => {
          if (response) {
            this.biddingStrategies = response.results.map((bidding: { id: any; code: any; }) => ({
              id: bidding.id,
              code: bidding.code,
            }));
            this.filteredBiddingStrategy = [...this.biddingStrategies];
          }
        });
      }else{
        const networkIds = this.selectedNetworks.map((item: any) => item.id);
        const networkDealerIds = this.selectedNetworks.map((item: any) => item.dealer);
        const queryParams = new URLSearchParams({ network__in: networkIds.join(",") });
        const paramsDealer = new URLSearchParams({ dealer__in: networkDealerIds.join(",") });
      
        this.performancesService.fetchApiAccounts(queryParams.toString()).subscribe(response => {
          if (response) {
            this.accounts = response.results.map((account: { id: any; name: any; }) => ({
              id: account.id,
              name: account.name,
            }));
            this.filteredAccounts = [...this.accounts];
          }
        });
      
        this.performancesService.fetchApiBiddingstrategies(paramsDealer.toString()).subscribe(response => {
          if (response) {
            this.biddingStrategies = response.results.map((bidding: { id: any; code: any; }) => ({
              id: bidding.id,
              code: bidding.code,
            }));
            this.filteredBiddingStrategy = [...this.biddingStrategies];
          }
        });
      }
    }
  }

  OnAgencyFeedsSelectionChanges(key: string, selectedItems: any[]){
    if(key === "agency_feed__in"){
      this.selectedAgencyFeeds = selectedItems;
      if (!this.selectedAgencyFeeds.length) {
        this.fetchAccountsSettings();
        this.fetchProductsSettings();
      }else {
        const params = new URLSearchParams({
          agency_feed__in: this.selectedAgencyFeeds.join(",")
        });
        const queryParams = decodeURIComponent(params.toString());
  
        this.performancesService.fetchApiAccounts(queryParams).subscribe((response)=> {
          if(response){
            this.accounts = response.results.map((account: any) => ({
              id: account.id,
              name: account.name,
            }));
            this.filteredAccounts = [...this.accounts];
          }
        });
  
        this.performancesService.fetchApiProducts(queryParams).subscribe((response)=> {
          if(response){
            this.products = response.results.map((product: any) => ({
              id: product.id,
              name: product.name
            }));
            this.filteredProducts = [...this.products];
          }
        });
      }
    }
  }

  OnAccountSelectionChanges(key: string, selectedItems: any[]) {
    if(key === "account__in"){
      this.selectedAccounts = selectedItems;
      if (!this.selectedAccounts.length) {
        this.fetchAgencyFeedsSettings();
      }else {
        const queryParams = new URLSearchParams({ account__in: this.selectedAccounts.join(",") });
        this.performancesService.fetchApiAgencyFeeds(queryParams.toString()).subscribe((response)=> {
          if(response){
            this.agencyFeeds = response.results.map((agencyFeed: any) => ({
              id: agencyFeed.id,
              name: agencyFeed.name
            }));
            this.filteredAgencyFeeds = [...this.agencyFeeds];
          }
        })
      }
    }
  }

  onFiltersButton() {
    this.allFieldFilters = [];
    const params = new URLSearchParams();

    if(this.selectedDate) {
      params.append("date", this.selectedDate);
    }

    if (this.selectedNetworks.length) {
      const networkIds = this.selectedNetworks.map((networkIds: any) => networkIds.id);
      params.append("network__in", networkIds.join(","));
    }

    if (this.selectedAgencyFeeds.length) {
      params.append("agency_feed__in", this.selectedAgencyFeeds.join(","));
    }

    if (this.selectedProducts.length) {
      params.append("product__in", this.selectedProducts.join(","));
    }

    if (this.selectedCountries.length) {
      params.append("country__in", this.selectedCountries.join(","));
    }

    if (this.selectedAccounts.length) {
      params.append("account__in", this.selectedAccounts.join(","));
    }

    if (this.selectedBiddingStrategies.length) {
      params.append("bidding_strategy__in", this.selectedBiddingStrategies.join(","));
    }

    if (this.selectedCurrency.length) {
      params.append("account__currency_code__in", this.selectedCurrency.join(","));
    }

    if (this.selectedUsers.length) {
      params.append("assigned_user__in", this.selectedUsers.join(","));
    }

    if(this.selectedCreatedDate) {
      params.append(this.selectedFilterKey, this.selectedCreatedDate);
    }

    if(this.secondSelectedCreatedDate) {
      params.append(this.secondSelectedFilterKey, this.secondSelectedCreatedDate);
    }

    this.updateParamsForStatus(params);

    if (this.selectedFilterKey && (this.selectedNumericOperator || this.selectedStringOperator)) {
      this.operatorsResult = this.selectedNumericOperator?.value ?? this.selectedStringOperator?.value;
      if(this.operatorsResult){
        const fieldFiltersString = this.fieldFiltersResults(
          this.selectedFilterKey, 
          this.operatorsResult,
          this.selectedSecondFilterKey, 
          this.factorFilter, 
          this.addendumFilter
        );
  
        if(fieldFiltersString && fieldFiltersString !== undefined){
          this.allFieldFilters.push(...JSON.parse(fieldFiltersString));
        }
      }
    }
    
    if (this.secondSelectedFilterKey && (this.secondSelectedNumericOperator || this.selectedSecondStringOperator)) {
      this.secondOperatorsResult = this.secondSelectedNumericOperator?.value ?? this.selectedSecondStringOperator?.value;
      if(this.secondOperatorsResult) {
        const secondFieldFiltersString = this.fieldFiltersResults(
          this.secondSelectedFilterKey, 
          this.secondOperatorsResult, 
          this.selectedThirdFilterKey, 
          this.secondFactorFilter, 
          this.secondAddendumFilter
        );
  
        if(secondFieldFiltersString && secondFieldFiltersString !== undefined){
          this.allFieldFilters.push(...JSON.parse(secondFieldFiltersString));
        }
      }
    }
    
    if (this.allFieldFilters.length > 0) {
      this.filtersWithField2 = [];
      this.filtersWithoutField2 = [];
      
      this.allFieldFilters.forEach(filter => {
        if (filter.hasOwnProperty('field2') && filter.field2) {
          this.filtersWithField2.push(filter);
        } else {
          this.filtersWithoutField2.push(filter);
        }
      });
      
      if (this.filtersWithField2.length > 0) {
        const fieldFiltersString = JSON.stringify(this.filtersWithField2);
        params.append('field_filters', fieldFiltersString);
      }
      
      if (this.filtersWithoutField2.length > 0) {
        this.filtersWithoutField2.forEach((filter: any) => {
          if (fieldRulesForStringOperators[filter.field1]) {
            if (fieldRulesForStringOperators[filter.field1].includes(filter.operator)) {
              if (filter.operator === "exact") {
                params.append(filter.field1, filter.factor);
              } else {
                params.append(`${filter.field1}__${filter.operator}`, filter.factor);
              }
            }
          } else {
            if (filter.operator === "exact") {
              params.append(filter.field1, filter.factor);
            } else {
              params.append(`${filter.field1}__${filter.operator}`, filter.factor);
            }
          }
        });
      }
    }

    params.append("page", "1",);
    params.append("page_size", "10",);
    this.queryParams = decodeURIComponent(params.toString());
    
    if (this.queryParams) {
      this.dailyPerformancesResults(this.queryParams);
    }
  }

  updateParamsForStatus(params: URLSearchParams) {
    let statusValues: string[] = [];
  
    if (this.showingActive) {
      statusValues.push("ACTIVE");
    }
    if (this.showingPaused) {
      statusValues.push("PAUSED");
    }
    if (this.showingRemoved) {
      statusValues.push("REMOVED");
    }
  
    if (statusValues.length > 0) {
      params.append("prop_status__in", statusValues.join(","));
    }
  }

  fieldFiltersResults(
    field1: any, 
    operator: any, 
    field2: any, 
    factor: any, 
    addendum: any
  ): string {
    const filterObj: any = {
      operator,
      factor: factor || "1",
      addendum: addendum || "0",
    };
  
    if (field1) {
      filterObj.field1 = field1;
    }
    
    if (field2) {
      filterObj.field2 = field2;
    }

    return JSON.stringify([filterObj]);
  }
  
  fetchNetworksSettings(): void {
    this.performancesService.fetchNetworks(this.params).subscribe((response)=> {
      if(response){
        this.networks = response.results.map((network: any) => ({
          id: network.id,
          name: network.name,
          dealer: network.dealer.id
        }));
        this.filteredNetworks = [...this.networks];

        const networkDealerId = response.results.map((values: any) => {
          return values.dealer.id;
        });

        const paramsDealer = new URLSearchParams({
          dealer__in: networkDealerId.join(",")
        });

        this.performancesService.fetchApiBiddingstrategies(paramsDealer).subscribe((response)=> {
          if(response){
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
        })
      }
    })
  }

  fetchAgencyFeedsSettings(): void {
    this.performancesService.fetchApiAgencyFeeds(this.params).subscribe((response)=> {
      if(response){
        this.agencyFeeds = response.results.map((agencyFeed: any) => ({
          id: agencyFeed.id,
          name: agencyFeed.name
        }));
        this.filteredAgencyFeeds = [...this.agencyFeeds]
      }
    })
  }

  fetchProductsSettings(): void {
    this.performancesService.fetchApiProducts(this.params).subscribe((response)=> {
      if(response){
        this.products = response.results.map((product: any) => ({
          id: product.id,
          name: product.name
        }));
        this.filteredProducts = [...this.products];
      }
    })
  }

  fetchCountriesSettings(): void {
    this.performancesService.fetchCountries(this.params).subscribe((response)=> {
      if(response){
        this.countries = response.results.map((country: any) => ({
          id: country.id,
          name: country.name,
        }));
        this.filteredCountries = [...this.countries]
      }
    })
  }

  fetchAccountsSettings(): void {
    this.performancesService.fetchApiAccounts(this.params).subscribe((response)=> {
      if(response){
        this.accounts = response.results.map((account: any) => ({
          id: account.id,
          name: account.name,
        }));
        this.filteredAccounts = [...this.accounts];
      }
    })
  }

  fetchCurrencyRatesSettings(): void {
    this.performancesService.fetchCurrencyRates(this.params).subscribe((response)=> {
      if(response){
        this.currencies = response.results.map((currency: any) => ({
          id: currency.id,
          to_currency_code: currency.to_currency_code,
        }));
        this.filteredCurrency = [...this.currencies];
      }
    })
  }
  
  fetchApiUsersSettings(): void {
    this.performancesService.fetchApiUsers(this.params).subscribe((response)=> {
      if(response){
        this.users = response.results.map((user: any) => ({
          id: user.id,
          username: user.username,
        }));
        this.filteredUsers = [...this.users];
      }
    })
  }

  openDialog(action: string, obj: any): void {
    obj.action = action;
    const dialogRef = this.dialog.open(PerformanceDialogComponent, {
      data: obj,
      width: '95%', 
      maxWidth: '1600px',
    });
  }

  onKeySelection(filter: string, keyValue: string): void {
    if(filter === "FilterKeys"){
      if(keyValue === "created_from" || keyValue === "created_to"){
        this.isDateVisible = true;
        this.numericOperatorVisible = false;
        this.stringOperatorVisible = false;
        this.isInputVisible = false;
      }else {
        this.isDateVisible = false;
        this.isInputVisible = true;
        const isNumerkey = NumericFilterKeys.some(key => key.value === keyValue);
        if(isNumerkey){
          this.numericOperatorVisible = true;
          this.stringOperatorVisible = false;
        }else {
          this.numericOperatorVisible = false;
          this.stringOperatorVisible = true;
          this.stringOperators = StringOperators;
        }
      }
    }
  }

  onSecondKeySelection(filter: string, keyValue: string): void {
    if(filter === "SecondFilterKeys"){
      if(keyValue === "created_from" || keyValue === "created_to"){
        this.isSecondDateVisible = true;
        this.numericSecondOperatorVisible = false;
        this.stringSecondOperatorVisible = false;
        this.isSecondInputVisible = false;
      }else {
        this.isSecondDateVisible = false;
        this.isSecondInputVisible = true;
        const isNumerkey = NumericFilterKeys.some(key => key.value === keyValue);
        if(isNumerkey){
          this.numericSecondOperatorVisible = true;
          this.stringSecondOperatorVisible = false;
        }else {
          this.numericSecondOperatorVisible = false;
          this.stringSecondOperatorVisible = true;
          this.stringSecondOperators = StringOperators;
        }
      }
    }
  }

  onclearFilterAction(action: string) {
    if (action === "close") {
      this.FilterKeys = [];
      this.numericOperators = [];
      this.numericFilterKeys = [];
      this.selectedFilterKey = "";
      this.selectedNumericOperator = "";
      this.factorFilter = "";
      this.addendumFilter = "";
      this.selectedSecondFilterKey = "";
      this.isFieldOperatorCheck = false;
      this.selectedStringOperator = [];
      this.stringOperatorVisible = false;
      this.numericOperatorVisible = false;
      this.operatorsResult = "";
      this.isDateVisible = false;
      this.isInputVisible = true;
      this.selectedCreatedDate = "";
      this.FilterKeys = [...FilterKeys];  
      this.numericOperators = [...NumericOperators];
      this.numericFilterKeys = [...NumericFilterKeys];
      this.allFieldFilters = [...this.allFieldFilters];
    }
  }

  onCheckFilterAction(action: string): void {
    if(action === "check"){
      this.isFilterCheck = true;
      this.isThirdFilterClose = false;
    }
  }

  onSelectedNumericOperator(numericOperator: string, value: any){
    if(numericOperator === "numeric_Operators"){
      if(value.label.includes("Field")){
        this.isFieldOperatorCheck = true;
      }else{
        this.isFieldOperatorCheck = false;
      }
    }
  }

  onSecondNumericOperator(numericOperator: string, value: any){
    if(numericOperator === "second_Numeric_Operators"){
      if(value.label.includes("Field")){
        this.isSecondFieldOperatorCheck = true;
      }
    }
  }

  onCloseFilterAction(onCloseAction: string): void {
    if(onCloseAction === "close"){
      this.isThirdFilterClose = true;
      this.secondFilterKeys = [];
      this.numericSecondOperatorVisible = false;
      this.secondSelectedNumericOperator = "";
      this.selectedThirdFilterKey = "";
      this.secondFactorFilter = "";
      this.secondAddendumFilter = "";
      this.isSecondFieldOperatorCheck = false;
      this.selectedSecondStringOperator = "";
      this.secondOperatorsResult = "";
      this.stringSecondOperatorVisible = false;
      this.isSecondDateVisible = false;
      this.isSecondInputVisible = true;
      this.secondSelectedCreatedDate = "";
      this.stringSecondOperators = [];
      this.secondSelectedFilterKey = "";
      this.secondFilterKeys = [...FilterKeys];
    }
  }

  dailyPerformancesResults(filters: any): void {
    if (filters) {
      this.performancesService.fetchDailyPerformances(filters).subscribe((response: any) => {
        this.overallPerformance = response.overall_performance;
        if (response) {
          this.totalItems = response.count;
          this.pageIndex = response.page_number - 1;
          this.tableData = [];
          this.tableBiddingStrategies = [];
          response.results.forEach((result: any) => {
            if (result.route_hash.main_entities) {
              this.networkDealer.push(result.route_hash.network.dealer.id);
            }
            this.tableData.push(result);
          });
          this.dataLoaded = true;
          this.dataSource = new MatTableDataSource(this.tableData);
          this.dataSource.paginator = this.paginator1;
        }
      });
    }
  }

  onPageChange(event: PageEvent) {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
    const pageParams = new URLSearchParams(this.queryParams);
    pageParams.set("page", (event.pageIndex + 1).toString());
    pageParams.set("page_size", this.pageSize.toString());
    pageParams.set("prop_status__in",[this.showingActive, this.showingPaused, this.showingRemoved].join(","));
    this.queryParams = decodeURIComponent(pageParams.toString());
    this.dailyPerformancesResults(this.queryParams);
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
      console.log("No change detected in Bidding Strategy");
      return;
    }

    element.biddingHighlight = true;

    const oldStrategy = this.filteredBiddingStrategy.find(strategy => strategy.id === oldStrategyId);
    const newStrategy = this.filteredBiddingStrategy.find(strategy => strategy.id === newStrategyId);

    if (!newStrategy) return;

    if (!element.hasOwnProperty('originalBid')) {
      element.originalBid = element.route_hash.main_entities[0].bid_amount;
    }

    if (!newStrategy.is_bid_handled) {
      element.route_hash.main_entities[0].bid_amount = null;
      element.disableBidInput = true;
      this.isBidHandled = false;
    } else {
      element.disableBidInput = false;
      element.route_hash.main_entities[0].bid_amount = element.originalBid;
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
    const selectElement = document.getElementById(`${element.route_hash.main_entities[0].bidding_strategy.id}_${element.id}`);
    if (selectElement) {
      const nextElement: HTMLElement | null = selectElement.closest('td')?.nextElementSibling as HTMLElement;
      if (nextElement) {
        const inputElement = nextElement.querySelector('input');
        if (inputElement) {
          inputElement.focus();
        }
      }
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

        this.tableData.forEach((el) => {
          el.biddingHighlight = false;
          el.bidHighlight = false;
          el.budgetHighlight = false;
        });

        if (biddingStrategyResponse) {
          console.log("Updating Bidding Strategy state for", biddingStrategyOptimizations.length, "entities");
        }
  
        if (bidAmountResponse && bidAmountResponse.status === 201) {
          console.log("Updating bid state for", bidAmountOptimizations.length, "entities");

          this.tableData = this.tableData.map(el => ({
            ...el,
            bidHighlight: false
          }));
  
          bidAmountOptimizations.forEach((opt) => {
            const updatedEntity = this.tableData.find(
              (el) => el.route_hash.main_entities[0].id === opt.main_entity
            );

            if (updatedEntity) {
              updatedEntity.route_hash.main_entities[0].state_is_bidding_dirty = false;
              this.bidDirtyMainEntityIds.push(opt.main_entity);
            }
          });
  
          this.checkDirtyBidding();
        }else if(bidAmountOptimizations.length > 0) {
          this.showError("BID_AMOUNT optimization failed. Please try again.");
        }
  
        if (budgetAmountResponse && budgetAmountResponse.status === 201) {
          console.log("Updating Budget state for", budgetAmountOptimizations.length, "entities");

          this.tableData = this.tableData.map(el => ({
            ...el,
            budgetHighlight: false
          }));
  
          budgetAmountOptimizations.forEach((opt) => {
            const updatedEntity = this.tableData.find(
              (el) => el.route_hash.main_entities[0].id === opt.main_entity
            );

            if (updatedEntity) {
              element.route_hash.main_entities[0].state_is_budget_dirty = true;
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

  deleteMainEntity(mainEntityId: any) {
    this.performancesService.deleteMainEntity(mainEntityId).subscribe((response)=> {
      if(response){
        console.log("response", response);
      }
    })
  }

}