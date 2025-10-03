import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { LauncherService } from '../../../services/launcher/launcher.services';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CountryNamePipe } from './country-name.pipe';
import { Owner, Country, FBACreationSettings, Partner, BiddingStrategy, PublisherPlatform, PlatformPosition, BusinessManager, NetworkResponse, CountrySettingValue, FacebookNetworkSettings, GoogleDisplayNetworkSettings, AD_TYPES, URL_ROTATION_TYPES, CREATIVE_TYPES, AD_STATUS_OPTIONS, OBJECTIVES, CALL_TO_ACTIONS, BILLING_EVENTS, DELIVERY_METHODS, OPTIMIZATION_GOALS, CONVERSION_EVENTS, DEVICE_PLATFORMS, ACCOUNT_CURRENCY_CODE, STATUS_OPTIONS } from 'src/app/models/launcher/launcher.model';

@Component({
  selector: 'app-fba-settings',
  standalone: true,
  imports: [ CommonModule, MaterialModule, ReactiveFormsModule, CountryNamePipe],
  templateUrl: '././fba-settings.component.html',
  styleUrls: ['././fba-settings.component.scss'],
})

export class FBASettingsComponent implements OnInit {
  fbaForm: FormGroup;
  networks: NetworkResponse[] = [];
  owners: Owner[] = [];
  partners: Partner[] = [];
  countries: Country[] = [];
  biddingStrategies: BiddingStrategy[] = [];
  strategy:any;
  isBidHandled: boolean;
  selectedCountries: string[] = [];
  countrySettingsMap: { [key: string]: FormGroup } = {};
  filteredOwners: any[] = [];
  filteredPartners: any[] = [];
  filteredCountries: any[] = [];
  adTypes: string[] = AD_TYPES;
  isactive: boolean = true;
  urlRotationTypes: string[] = URL_ROTATION_TYPES;
  statusOptions: string[] = STATUS_OPTIONS;
  objectives = OBJECTIVES;
  callToActions = CALL_TO_ACTIONS;
  billingEvents = BILLING_EVENTS;
  deliveryMethods = DELIVERY_METHODS;
  optimizationGoals = OPTIMIZATION_GOALS;
  conversionEvents = CONVERSION_EVENTS;
  devicePlatforms = DEVICE_PLATFORMS;
  publisherPlatforms: PublisherPlatform[] = [];
  platformPositions: PlatformPosition[] = [];
  creativeTypes = CREATIVE_TYPES;
  adStatusOptions = AD_STATUS_OPTIONS;
  adMultiplierRange = [1, 2, 3, 4, 5];
  country: string;
  biddingStrategy: string;
  accountCurrencyCode = ACCOUNT_CURRENCY_CODE;
  bidAmount: string;
  budgetAmount: string;
  languages: string;
  businessManagers: BusinessManager[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private launcherService: LauncherService
  ) {
    this.initForm();
  }

  ngOnInit() {
    this.loadDropdownData();
  }

  initForm() {
    this.fbaForm = this.fb.group({
      network: ['', Validators.required],
      country: ['', Validators.required],
      bidding_strategy: [],
      owner_id: ['', Validators.required],
      partner: ['', Validators.required],
      urlrotation_type: ['STATIC', Validators.required],
      isactive: [true],
      network_settings: this.fb.group({}),
      country_settings: this.fb.array([]),
      business_managers: [[], [Validators.required, Validators.minLength(1)]]
    });

    // Listen to network changes
    this.fbaForm.get('network')?.valueChanges.subscribe(network => {
      if (network) {
        this.updateNetworkSettingsForm(network);
        const dealerId = network.dealer?.id;
        if (dealerId) {
          this.loadBiddingStrategies(dealerId);
          this.loadBusinessManagers(dealerId);
        }
      }
    });

    // Reset dependent fields when partner changes
    this.fbaForm.get('partner')?.valueChanges.subscribe(partnerId => {
      if (partnerId) {
        this.loadCountries(partnerId);
      } else {
        this.loadCountries(); // Load all countries when no partner selected
        this.fbaForm.get('country_settings.country')?.setValue([]);
        this.selectedCountries = [];
        this.countrySettingsMap = {};
      }
    });

    // Reset partner when owner changes
    this.fbaForm.get('owner_id')?.valueChanges.subscribe(ownerId => {
      if (!ownerId) {
        this.fbaForm.get('partner')?.setValue('');
        this.loadPartners(); // Load all partners when no owner selected
      } else {
        this.loadPartners(ownerId); // Load partners filtered by owner
      }
    });

    // Subscribe to country selection changes
    this.fbaForm.get('country_settings.country')?.valueChanges.subscribe(
      (countries) => {
        this.updateCountrySettings(countries);
      }
    );
  }

  private updateNetworkSettingsForm(network: NetworkResponse) {
    const networkSettingsGroup = this.fbaForm.get('network_settings') as FormGroup;
    
    Object.keys(networkSettingsGroup.controls).forEach(key => {
      networkSettingsGroup.removeControl(key);
    });

    if (network.name.toLowerCase().includes('facebook')) {
      this.initializeFacebookSettings(networkSettingsGroup);
      this.loadFacebookPublisherPlatforms();
    }
  }

  private initializeFacebookSettings(group: FormGroup) {
    group.addControl('ad_multiplier', this.fb.control('', [
      Validators.required,
      Validators.min(1),
      Validators.max(5)
    ]));
    group.addControl('creative_type', this.fb.control('', [
      Validators.required,
      Validators.pattern(`^(${CREATIVE_TYPES.map(t => t.value).join('|')})$`)
    ]));
    group.addControl('campaign_status', this.fb.control('ACTIVE', [
      Validators.required,
      Validators.pattern(`^(${AD_STATUS_OPTIONS.map(s => s.value).join('|')})$`)
    ]));
    group.addControl('adset_status', this.fb.control('ACTIVE', [
      Validators.required,
      Validators.pattern(`^(${AD_STATUS_OPTIONS.map(s => s.value).join('|')})$`)
    ]));
    group.addControl('ad_status', this.fb.control('ACTIVE', [
      Validators.required,
      Validators.pattern(`^(${AD_STATUS_OPTIONS.map(s => s.value).join('|')})$`)
    ]));
    group.addControl('min_age', this.fb.control('', [
      Validators.required,
      Validators.min(13),
      Validators.max(65)
    ]));
    group.addControl('max_age', this.fb.control('', [
      Validators.required,
      Validators.min(13),
      Validators.max(65)
    ]));
    group.addControl('objective', this.fb.control('', [
      Validators.required,
      Validators.pattern(`^(${OBJECTIVES.map(o => o.value).join('|')})$`)
    ]));
    group.addControl('call_to_action', this.fb.control('', [
      Validators.required,
      Validators.pattern(`^(${CALL_TO_ACTIONS.map(c => c.value).join('|')})$`)
    ]));
    group.addControl('billing_event', this.fb.control('', [
      Validators.required,
      Validators.pattern(`^(${BILLING_EVENTS.map(b => b.value).join('|')})$`)
    ]));
    group.addControl('delivery_method', this.fb.control('', [
      Validators.required,
      Validators.pattern(`^(${DELIVERY_METHODS.map(m => m.value).join('|')})$`)
    ]));
    group.addControl('optimization_goal', this.fb.control('', [
      Validators.required,
      Validators.pattern(`^(${OPTIMIZATION_GOALS.map(g => g.value).join('|')})$`)
    ]));
    group.addControl('conversion_event', this.fb.control('', [
      Validators.required,
      Validators.pattern(`^(${CONVERSION_EVENTS.map(e => e.value).join('|')})$`)
    ]));
    group.addControl('device_platforms', this.fb.control([], [
      Validators.required,
      Validators.minLength(1)
    ]));
    group.addControl('publisher_platforms', this.fb.control([], []));
    group.addControl('publisher_platform_positions', this.fb.control([], []));
    group.valueChanges.subscribe(() => {
      const minAge = group.get('min_age')?.value;
      const maxAge = group.get('max_age')?.value;
      
      if (minAge && maxAge && minAge > maxAge) {
        group.get('max_age')?.setErrors({ maxAgeTooLow: true });
      }
    });
  }

  loadDropdownData() {
    this.launcherService.getNetworks().subscribe({
      next: (data) => {
        this.networks = data;
        this.fbaForm.get('network')?.setValue('');
      },
      error: (error) => console.error('Error loading networks:', error)
    });

    this.launcherService.getOwners().subscribe({
      next: (data) => {
        this.owners = data;
        this.filteredOwners = data;
      },
      error: (error) => {
        console.error('Error loading owners:', error);
      }
    });
    // this.loadPartners();
    this.loadCountries();
    this.loadBiddingStrategies();
    this.loadBusinessManagers(); 
  }

  loadCountries(partnerId?: string) {
    this.launcherService.getCountries(partnerId).subscribe({
      next: (data) => {
        this.countries = data;
        this.filteredCountries = data;
      },
      error: (error) => {
        console.error('Error loading countries:', error);
      }
    });
  }

  loadBiddingStrategies(dealerId?: string) {
    this.launcherService.getBiddingStrategies(dealerId).subscribe({
      next: (data) => {
        this.biddingStrategies = data;
      },
      error: (error) => console.error('Error loading bidding strategies:', error)
    });
  }

  get countrySettingsArray(): FormArray {
    return this.fbaForm.get('country_settings') as FormArray;
  }
  
  onCountrySelection(event: any) {
    const selectedCountries = event.value;
    this.updateCountrySettings(selectedCountries);
  }
  
  onBiddingStrategiesChange(event: any, index: number) {
    const selectedBiddingStrategy = event.value;
    const countryGroup = this.countrySettingsArray.at(index) as FormGroup; // Get the correct FormGroup
    const bidControl = countryGroup.get('bid_amount'); // Access bid_amount control
  
    this.launcherService.getBiddingStrategy(selectedBiddingStrategy).subscribe({
      next: (data) => {
        this.strategy = data;
        if (this.strategy !== undefined) {
          this.isBidHandled = this.strategy.is_bid_handled;
          if (this.isBidHandled == true) {
            bidControl?.setValidators([Validators.required]);
          } else {
            bidControl?.clearValidators();
          }
  
          bidControl?.updateValueAndValidity(); // Refresh validation state
        }
      },
      error: (error) => console.error('Error loading bidding strategies:', error)
    });
  }
  
  onPlatformChange(event: any) {
    const selectedPlatforms = event.value;
    const platformsValues = selectedPlatforms.join(",");
    const positionsControl = this.fbaForm.get('network_settings.publisher_platform_positions');
  
    this.launcherService.getFacebookPlatformPositions(platformsValues).subscribe({
      next: (data) => {
        this.platformPositions = data;
  
        if (selectedPlatforms.length >= 1) {
          positionsControl?.setValidators([Validators.required]);
        } else {
          positionsControl?.clearValidators();
        }
        positionsControl?.updateValueAndValidity();
      },
      error: (error) => console.error('Error loading publisher platform positions:', error)
    });
  }
  
  updateCountrySettings(selectedCountries: string[]) {
    const countrySettingsArray = this.countrySettingsArray;
    
    while (countrySettingsArray.length) {
      countrySettingsArray.removeAt(0);
    }
  
    selectedCountries.forEach((countryCode) => {
      countrySettingsArray.push(this.createCountrySettingsGroup(countryCode));
    });
  }

  private createCountrySettingsGroup(countryCode: string): FormGroup {
    const group = this.fb.group({
      country: [{ value: countryCode, disabled: false }, Validators.required],
      bid_amount: [],
      budget_amount: ['', [Validators.required, Validators.min(0)]],
      account_currency_code: ['', Validators.required],
      bidding_strategy: ['', Validators.required]
    });
    return group;
  }

  addCountrySetting(countryCode: string) {
    const countrySettingsArray = this.fbaForm.get('country_settings') as FormArray;
    const existingCountry = countrySettingsArray.controls.find(
      (ctrl) => ctrl.get('country')?.value === countryCode
    );
  
    if (!existingCountry) {
      const countryGroup = this.fb.group({
        country: [countryCode, Validators.required],
        bid_amount: [],
        budget_amount: ['', [Validators.required, Validators.min(0)]],
        account_currency_code: ['', Validators.required],
        bidding_strategy: ['', Validators.required],
      });
      countrySettingsArray.push(countryGroup);
    }
  }

  onSubmit(event: Event) {
    event.preventDefault();
    if (this.fbaForm.valid) {
      const formValue = this.fbaForm.value;
      let formattedNetworkSettings: FacebookNetworkSettings | GoogleDisplayNetworkSettings = {
        ad_multiplier: 1,
        creative_type: '',
        campaign_status: 'ACTIVE',
        adset_status: 'ACTIVE',
        ad_status: 'ACTIVE',
        min_age: 18,
        max_age: 65,
        objective: 'OUTCOME_TRAFFIC',
        call_to_action: 'SHOP_NOW',
        billing_event: 'LINK_CLICKS',
        delivery_method: 'standard',
        optimization_goal: 'LANDING_PAGE_VIEWS',
        conversion_event: 'LEAD',
        device_platforms: [],
        publisher_platforms: [],
        publisher_platform_positions: []
      };

      // Format Facebook network settings if selected
      if (formValue.network.name.toLowerCase().includes('facebook')) {
        const networkSettings = formValue.network_settings;
        formattedNetworkSettings = {
          max_age: parseInt(networkSettings.max_age),
          min_age: parseInt(networkSettings.min_age),
          ad_status: networkSettings.ad_status,
          objective: networkSettings.objective,
          adset_status: networkSettings.adset_status,
          ad_multiplier: parseInt(networkSettings.ad_multiplier),
          billing_event: networkSettings.billing_event,
          creative_type: networkSettings.creative_type.toUpperCase(),
          call_to_action: networkSettings.call_to_action,
          campaign_status: networkSettings.campaign_status,
          delivery_method: networkSettings.delivery_method,
          conversion_event: networkSettings.conversion_event,
          device_platforms: networkSettings.device_platforms,
          optimization_goal: networkSettings.optimization_goal,
          ...(networkSettings.publisher_platforms && networkSettings.publisher_platforms.length > 0 && {
            publisher_platforms: networkSettings.publisher_platforms
          }),
          ...(networkSettings.publisher_platform_positions && networkSettings.publisher_platform_positions.length > 0 && {
            publisher_platform_positions: networkSettings.publisher_platform_positions
          })
        };
      }

      // Format country settings
      const formattedCountrySettings: { [key: string]: any } = {};
      formValue.country_settings.forEach((countrySetting: any) => {
        const countryCode = countrySetting.country;
        formattedCountrySettings[countryCode] = {
          country: countryCode,
          languages: ["e58cfaea-f5b6-44af-9de5-7a6cd0ea1ee9"], // Default language ID
          bid_amount: countrySetting.bid_amount ? countrySetting.bid_amount.toString() : null,
          budget_amount: countrySetting.budget_amount.toString(),
          bidding_strategy: countrySetting.bidding_strategy,
          account_currency_code: countrySetting.account_currency_code,
        };
      });
  
      // Create the final request body
      const requestBody: FBACreationSettings = {
        owner_id: formValue.owner_id,
        network: formValue.network.id,
        partner: formValue.partner,
        urlrotation_type: formValue.urlrotation_type,
        network_settings: formattedNetworkSettings,
        country_settings: formattedCountrySettings,
        business_managers: formValue.business_managers
      };

      this.launcherService.createFBASettings(requestBody).subscribe({
        next: () => {
          this.router.navigate(['/launcher']);
          console.log("Creation settings created");
        }
      });
    }
  }
  
  goBack(){
    this.router.navigate(['/launcher']);
  }

  loadPartners(ownerId?: string) {
    this.launcherService.getPartners(ownerId).subscribe({
      next: (data) => {
        this.partners = data;
        this.filteredPartners = data;
      },
      error: (error) => console.error('Error loading partners:', error)
    });
  }

  filterOwners(event: Event) {
    const searchText = (event.target as HTMLInputElement).value;
    if (!searchText) {
      this.filteredOwners = this.owners;
      return;
    }
    this.filteredOwners = this.owners.filter(owner => 
      owner.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }

  filterPartners(event: Event) {
    const searchText = (event.target as HTMLInputElement).value;
    if (!searchText) {
      this.filteredPartners = this.partners;
      return;
    }
    this.filteredPartners = this.partners.filter(partner => 
      partner.code.toLowerCase().includes(searchText.toLowerCase())
    );
  }

  filterCountries(event: Event) {
    const searchText = (event.target as HTMLInputElement).value;
    if (!searchText) {
      this.filteredCountries = this.countries;
      return;
    }
    this.filteredCountries = this.countries.filter(country => 
      country.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }

  loadFacebookPublisherPlatforms() {
    this.launcherService.getFacebookPublisherPlatforms().subscribe({
      next: (data) => {
        this.publisherPlatforms = data;
      },
      error: (error) => console.error('Error loading publisher platforms:', error)
    });
  }

  getOwnerTypeDisplay(type: string): string {
    return 'Organization'; 
  }

  loadBusinessManagers(dealerId?: string) {
    this.launcherService.getBusinessManagers(dealerId).subscribe({
      next: (data) => {
        this.businessManagers = data;
      },
      error: (error) => console.error('Error loading business managers:', error)
    });
  }
} 