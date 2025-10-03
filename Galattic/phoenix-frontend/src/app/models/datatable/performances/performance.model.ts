export interface ITableData {
  id: string;
  Country: string;
  Info: string;
  Product: string;
  Keyword:string;
  Revenue:string;
  Cost:string;
  Profit:string;  
  Roi:string;
  Bidding:string;
  Bid:string;
  Budget:string;
  ClicksIn_R: string;
  ClicksIn_C: string;
  ClicksOut_R: string;
  ClicksOut_C: string;
  CiR:  string;
  CoR:  string;
  CR_R:  string;
  CR_C:  string;
  CPC_R:  string;
  CPC_C:  string;
  CPA_R:  string;
  CPA_C:  string;
  RPC:  string;
  RPC_C: string;
  RPS:  string;
}

export const FilterKeys: any[] = [
  { name: "Route Hash", value: "route_hash" },
  { name: "Keyword", value: "keyword_name" },
  { name: "Url", value: "final_url_value" },
  { name: "Cost", value: "cost_amount" },
  { name: "Cost(AccountCurrency)", value: "cost_amount_account_currency" },
  { name: "Impression(Costs)", value: "impressions_c" },
  { name: "Clicksin(Costs)", value: "clicks_in_c" },
  { name: "Clicksin(Revenue)", value: "clicks_in_r" },
  { name: "ClicksOut(Costs)", value: "clicks_out_c" },
  { name: "ClicksOut (Revenue)", value: "clicks_out_r" },
  { name: "Revenue (Net)", value: "revenue_amount_net" },
  { name: "Budget", value: "prop_budget_amount" },
  { name: "Budget(AccountCurrency)", value: "prop_budget_amount_account_currency" },
  { name: "Bid Amount", value: "prop_bid_amount" },
  { name: "BidAmount (AccountCurrency)", value: "prop_bid_amount_account_currency" },
  { name: "Status", value: "prop_status" },
  { name: "Delivery Status", value: "prop_delivery_status" },
  { name: "Profit", value: "profit" },
  { name: "ROI", value: "roi" },
  { name: "CR(R)", value: "cr_r" },
  { name: "CR(C)", value: "cr_c" },
  { name: "CPA(R)", value: "cpa_r" },
  { name: "CPA(C)", value: "cpa_c" },
  { name: "RPC", value: "rpc" },
  { name: "RPC(C)", value: "rpc_c" },
  { name: "RPS", value: "rps" },
  { name: "ClicksOut(RevCostRatio)", value: "clicks_out_ratio" },
  { name: "ClicksIn(RevCostRatio)", value: "clicks_in_ratio" },
  { name: "Created From", value: "created_from" },
  { name: "Created To", value: "created_to" } 
];

export const NumericFilterKeys = [
  { name: "Cost", value: "cost_amount" },
  { name: "Cost(AccountCurrency)", value: "cost_amount_account_currency" },
  { name: "Impression(Costs)", value: "impressions_c" },
  { name: "Clicksin(Costs)", value: "clicks_in_c" },
  { name: "Clicksin(Revenue)", value: "clicks_in_r" },
  { name: "ClicksOut(Costs)", value: "clicks_out_c" },
  { name: "ClicksOut (Revenue)", value: "clicks_out_r" },
  { name: "Revenue (Net)", value: "revenue_amount_net" },
  { name: "Budget", value: "prop_budget_amount" },
  { name: "Budget(AccountCurrency)", value: "prop_budget_amount_account_currency" },
  { name: "Bid Amount", value: "prop_bid_amount" },
  { name: "BidAmount (AccountCurrency)", value: "prop_bid_amount_account_currency" },
  { name: "Profit", value: "profit" },
  { name: "ROI", value: "roi" },
  { name: "CR(R)", value: "cr_r" },
  { name: "CR(C)", value: "cr_c" },
  { name: "CPA(R)", value: "cpa_r" },
  { name: "CPA(C)", value: "cpa_c" },
  { name: "RPC", value: "rpc" },
  { name: "RPC(C)", value: "rpc_c" },
  { name: "RPS", value: "rps" },
  { name: "ClicksOut(RevCostRatio)", value: "clicks_out_ratio" },
  { name: "ClicksIn(RevCostRatio)", value: "clicks_in_ratio" },
];

export const NumericOperators = [
  { value: 'exact', label: '=' },
  { value: 'gt', label: '>' },
  { value: 'lt', label: '<' },
  { value: 'gte', label: '>=' },
  { value: 'lte', label: '<=' },
  { value: 'exact', label: '=(Field)' },
  { value: 'gt', label: '>(Field)' },
  { value: 'lt', label: '<(Field)' },
  { value: 'gte', label: '>=(Field)' },
  { value: 'lte', label: '<=(Field)' },
];

export const StringOperators = [
  { value: 'exact', label: '=' },
  { value: 'in', label: ',' },
  { value: 'icontains', label: '~' },
  { value: 'isnull', label: '∅' },
];

export const columnsToDisplay: string[] = [
  'action',
  'country',
  'info',
  'product',
  'status',
  'keyword',
  'revenue',
  'cost',
  'profit',
  'roi',
  'bidding',
  'bid',
  'budget',
  'clicksin_r',
  'clicksin_c',
  'clicksout_r',
  'clicksout_c',
  'cir',
  'cor',
  'cr_r',
  'cr_c',
  'cpc_r',
  'cpc_c',
  'cpa_r',
  'cpa_c',
  'rpc',
  'rpc_c',
  'rps',
];

export const fieldRulesForStringOperators: any = {
  final_url_value: ['icontains'],
  keyword_name: ['icontains', 'in', 'exact'],
  route_hash: ['in', 'exact'],
  prop_status: ['in', 'exact', 'isnull'],
  prop_delivery_status: ['in', 'exact', 'isnull'],
};