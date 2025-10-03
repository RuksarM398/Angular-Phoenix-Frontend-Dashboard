export interface Owner {
    id: string;
    name: string;
    type?: string;
}

export interface Country {
    id: string;
    code: string;
    name: string;
}

export interface CountrySettingValue {
    bid_amount: string;
    budget_amount: string;
    account_currency_code: string;
    bidding_strategy: string;
    country?: string;
    languages?: string[];
}

export interface Network {
    id: string;
    name: string;
    code: string;
}

// launcher service interface

export interface CreationSettings {
    id: number;
    network: {
        id: string;
        code: string;
    };
    owner: {
        id: string;
        name: string;
    };
    partner: {
        id: string;
        code: string;
    };
    status?: string;
}

export interface NetworkResponse {
    id: string;
    name: string;
    dealer: {
        id: string;
        code: string;
    };
}

export interface Partner {
    id: string;
    code: string;
    organization: {
        name: string;
        currency_code: string;
    };
    agency_feed: {
        name: string;
        timezone_code: string;
    };
}

export interface PartnersResponse {
    results: Partner[];
    count: number;
    page_size: number;
    pages: number;
    page_number: number;
    links: {
        next: string | null;
        previous: string | null;
    };
}

export interface ApiListResponse<T> {
    links: any;
    page_size: number;
    count: number;
    pages: number;
    page_number: number;
    page_count: number;
    results: T[];
}

export interface BaseNetworkSettings {
    ad_multiplier: number;
    creative_type: string;
    campaign_status: string;
    adset_status: string;
    ad_status: string;
}

export interface FacebookNetworkSettings extends BaseNetworkSettings {
    min_age: number;
    max_age: number;
    objective: string;
    call_to_action: string;
    billing_event: string;
    delivery_method: string;
    optimization_goal: string;
    conversion_event: string;
    device_platforms: string[];
    publisher_platforms: string[];
    publisher_platform_positions: string[];
}

export interface GoogleDisplayNetworkSettings extends BaseNetworkSettings {
    targeting_type?: string;
    placement_type?: string;
}

export interface FBACreationSettings {
    owner_id: string;
    network: string;
    partner: string;
    urlrotation_type: 'STATIC';
    network_settings: FacebookNetworkSettings | GoogleDisplayNetworkSettings;
    country_settings: {
        [key: string]: {
            country: string;
            languages: string[];
            bid_amount: string;
            budget_amount: string;
            bidding_strategy: string;
            account_currency_code: string;
        };
    };
    business_managers: string[];
}

export interface OrganizationUsersResponse {
    results: Organization[];
    count: number;
    page_size: number;
    pages: number;
    page_number: number;
    links: {
        next: string | null;
        previous: string | null;
    };
}

export interface Organization {
    id: string;
    name: string;
}

export interface CountriesResponse {
    results: Country[];
    count: number;
    page_size: number;
    pages: number;
    page_number: number;
    links: {
        next: string | null;
        previous: string | null;
    };
}

export interface BiddingStrategy {
    id: string;
    name: string;
    code: string;
    dealer: string;
}

export interface BiddingStrategiesResponse {
    results: BiddingStrategy[];
    count: number;
    page_size: number;
    page_number: number;
}

export interface PublisherPlatform {
    id: string;
    code: string;
    name: string;
    dealer: string;
}

export interface PublisherPlatformsResponse {
    results: PublisherPlatform[];
    count: number;
    page_size: number;
    page_number: number;
}

export interface PlatformPosition {
    id: string;
    code: string;
    name: string;
    dealer: string;
}

export interface PlatformPositionsResponse {
    results: PlatformPosition[];
    count: number;
    page_size: number;
    page_number: number;
}

export interface User {
    id: string;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
}

export interface UsersResponse {
    results: User[];
    count: number;
    page_size: number;
    page_number: number;
}

export interface BusinessManager {
    id: string;
    name: string;
    dealer: {
        id: string;
        code: string;
    };
}

export interface BusinessManagersResponse {
    results: BusinessManager[];
    count: number;
    page_size: number;
    page_number: number;
}
export const AD_TYPES = ['TEXT', 'IMAGE', 'VIDEO'];
export const URL_ROTATION_TYPES = ['STATIC', 'DYNAMIC'];
export const STATUS_OPTIONS = ['ACTIVE', 'PAUSED', 'ARCHIVED'];
export const CREATIVE_TYPES = [
    { display: 'Image Ad', value: 'IMAGE_AD' },
    { display: 'Carousel', value: 'CAROUSEL' },
    { display: 'Dynamic', value: 'DYNAMIC' },
    { display: 'Video Ad', value: 'VIDEO_AD' }
];
export const AD_STATUS_OPTIONS = [
    { display: 'Active', value: 'ACTIVE' },
    { display: 'Paused', value: 'PAUSED' }
];
export const OBJECTIVES = [
    { display: 'Outcome Leads', value: 'OUTCOME_LEADS' },
    { display: 'Outcome Sales', value: 'OUTCOME_SALES' },
    { display: 'Outcome Engagement', value: 'OUTCOME_ENGAGEMENT' },
    { display: 'Outcome Awareness', value: 'OUTCOME_AWARENESS' },
    { display: 'Outcome Traffic', value: 'OUTCOME_TRAFFIC' },
    { display: 'Outcome App Promotion', value: 'OUTCOME_APP_PROMOTION' }
];
export const CALL_TO_ACTIONS = [
    { display: 'Buy', value: 'BUY' },
    { display: 'Learn More', value: 'LEARN_MORE' },
    { display: 'Shop Now', value: 'SHOP_NOW' },
    { display: 'Get Offer', value: 'GET_OFFER' },
    { display: 'Get Quote', value: 'GET_QUOTE' },
    { display: 'Apply Now', value: 'APPLY_NOW' },
    { display: 'Book Travel', value: 'BOOK_TRAVEL' },
    { display: 'Get Offer View', value: 'GET_OFFER_VIEW' },
    { display: 'Buy Tickets', value: 'BUY_TICKETS' },
    { display: 'Bet Now', value: 'BET_NOW' },
    { display: 'Order Now', value: 'ORDER_NOW' },
    { display: 'Get Event Tickets', value: 'GET_EVENT_TICKETS' },
    { display: 'Search More', value: 'SEARCH_MORE' },
    { display: 'Search', value: 'SEARCH' }
];
export const BILLING_EVENTS = [
    { display: 'Link Clicks', value: 'LINK_CLICKS' },
    { display: 'Impressions', value: 'IMPRESSIONS' }
];
export const DELIVERY_METHODS = [
    { display: 'Accelerated', value: 'no_pacing' },
    { display: 'Standard', value: 'standard' }
];
export const OPTIMIZATION_GOALS = [
    { display: 'Offsite Conversions', value: 'OFFSITE_CONVERSIONS' },
    { display: 'Link Clicks', value: 'LINK_CLICKS' },
    { display: 'Landing Page Views', value: 'LANDING_PAGE_VIEWS' },
    { display: 'Value', value: 'VALUE' }
];
export const CONVERSION_EVENTS = [
    { display: 'Lead', value: 'LEAD' },
    { display: 'Purchase', value: 'PURCHASE' },
    { display: 'Search', value: 'SEARCH' }
];
export const DEVICE_PLATFORMS = [
    { display: 'Mobile', value: 'mobile' },
    { display: 'Desktop', value: 'desktop' },
    { display: 'Tablet', value: 'tablet' }
];
export const ACCOUNT_CURRENCY_CODE = ['USD', 'EUR', 'AED', 'HKD', 'GBP'];  