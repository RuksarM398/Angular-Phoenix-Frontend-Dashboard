import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LauncherService } from '../../../services/launcher/launcher.services';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { CountryNamePipe } from '../fba-settings/country-name.pipe';
import { BehaviorSubject } from 'rxjs';
import { forkJoin } from 'rxjs';
import { Owner, Country, CountrySettingValue, NetworkResponse, Partner, BiddingStrategy, PublisherPlatform, PlatformPosition, BusinessManager, FacebookNetworkSettings, GoogleDisplayNetworkSettings, FBACreationSettings, AD_TYPES, URL_ROTATION_TYPES, CREATIVE_TYPES, AD_STATUS_OPTIONS, OBJECTIVES, CALL_TO_ACTIONS, BILLING_EVENTS, DELIVERY_METHODS, OPTIMIZATION_GOALS, CONVERSION_EVENTS, DEVICE_PLATFORMS, ACCOUNT_CURRENCY_CODE } from 'src/app/models/launcher/launcher.model';

@Component({
  selector: 'app-fba-edit-settings',
  standalone: true,
  imports: [ CommonModule, MaterialModule, ReactiveFormsModule, CountryNamePipe ],
  templateUrl: './fba-edit-settings.component.html',
  styles: [`
    .edit-settings-container {
      padding: 20px;
    }
    .form-row {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }
    mat-form-field {
      flex: 1;
    }
    h3 {
      margin: 24px 0 16px;
      color: #eaeff4;
      font-weight: 500;
    }
  `]
})
export class FbaEditSettingsComponent implements OnInit {
  fbaForm: FormGroup;
  settingId: string;
  loading = true;
  networks: NetworkResponse[] = [];
  owners: Owner[] = [];
  partners: Partner[] = [];
  adTypes: string[] = AD_TYPES;
  isactive: boolean = true;
  urlRotationTypes: string[] = URL_ROTATION_TYPES;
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
  countries: Country[] = [];
  biddingStrategies: BiddingStrategy[] = [];
  selectedCountries: string[] = [];
  countrySettingsMap: { [key: string]: FormGroup } = {};
  filteredOwners: any[] = [];
  filteredPartners: any[] = [];
  filteredCountries: any[] = [];
  businessManagers: BusinessManager[] = [];
  accountCurrencyCode = ACCOUNT_CURRENCY_CODE;
  
  private partners$ = new BehaviorSubject<Partner[]>([]);
  private businessManagers$ = new BehaviorSubject<BusinessManager[]>([]);

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private launcherService: LauncherService
  ) {
    this.initForm();
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.settingId = params['id'];
      this.loadCreationSetting();
    });
  }

  private loadCreationSetting() {
    this.loading = true;
    this.launcherService.getFbaCreationSetting(this.settingId).subscribe({
      next: (setting) => {
        forkJoin({
          networks: this.launcherService.getNetworks(),
          owners: this.launcherService.getOwners(),
          publisherPlatforms: this.launcherService.getFacebookPublisherPlatforms(),
          platformPositions: this.launcherService.getFacebookPlatformPositions(),
          businessManagers: this.launcherService.getBusinessManagers(setting.network?.dealer?.id),
          partners: setting.owner?.id ? this.launcherService.getPartners(setting.owner.id) : this.launcherService.getPartners(),
          countries: this.launcherService.getCountries(setting.partner?.id),
          biddingStrategies: this.launcherService.getBiddingStrategies(setting.network?.dealer?.id)
        }).subscribe({
          next: (data) => {
            this.networks = data.networks;
            this.owners = data.owners;
            this.filteredOwners = data.owners;
            this.publisherPlatforms = data.publisherPlatforms;
            this.platformPositions = data.platformPositions;
            this.businessManagers = data.businessManagers;
            this.partners = data.partners;
            this.filteredPartners = data.partners;
            this.countries = data.countries;
            this.filteredCountries = data.countries;
            this.biddingStrategies = data.biddingStrategies;

            this.initForm();
            this.businessManagers = setting.business_managers || [];
            this.fbaForm.patchValue({
              network: setting.network,
              networkId: setting.network.id,
              owner_id: setting.owner?.id,
              partner: setting.partner?.id,
              // ad_type: setting.ad_type,
              urlrotation_type: setting.urlrotation_type,
              isactive: setting.is_active,
              business_managers: this.businessManagers.map(manager => manager.id),
              network_settings: {
                ad_multiplier: setting.network_settings.ad_multiplier,
                creative_type: setting.network_settings.creative_type,
                campaign_status: setting.network_settings.campaign_status,
                adset_status: setting.network_settings.adset_status,
                ad_status: setting.network_settings.ad_status,
                min_age: setting.network_settings.min_age,
                max_age: setting.network_settings.max_age,
                objective: setting.network_settings.objective,
                call_to_action: setting.network_settings.call_to_action,
                billing_event: setting.network_settings.billing_event,
                delivery_method: setting.network_settings.delivery_method,
                optimization_goal: setting.network_settings.optimization_goal,
                conversion_event: setting.network_settings.conversion_event,
                device_platforms: setting.network_settings.device_platforms,
                publisher_platforms: setting.network_settings.publisher_platforms,
                publisher_platform_positions: setting.network_settings.publisher_platform_positions
              },
              country_settings: {
                country: Object.keys(setting.country_settings || {})
              }
            });

            // Initialize country settings
            if (setting.country_settings) {
              this.selectedCountries = Object.keys(setting.country_settings);
              Object.entries(setting.country_settings as { [key: string]: CountrySettingValue }).forEach(([countryCode, settings]) => {
                this.countrySettingsMap[countryCode] = this.fb.group({
                  bid_amount: [settings.bid_amount, [Validators.required, Validators.min(0)]],
                  budget_amount: [settings.budget_amount, [Validators.required, Validators.min(0)]],
                  account_currency_code: [settings.account_currency_code, Validators.required],
                  bidding_strategy: [settings.bidding_strategy, Validators.required]
                });
              });
            }

            this.loading = false;
          }
        });
      },
      error: (error) => {
        console.error('Error loading creation setting:', error);
        this.loading = false;
      }
    });
  }

  private initForm() {
    this.fbaForm = this.fb.group({
      network: ['', Validators.required],
      networkId: ['', Validators.required],
      owner_id: ['', Validators.required],
      partner: ['', Validators.required],
      urlrotation_type: ['STATIC', Validators.required],
      isactive: [true],
      network_settings: this.fb.group({}),
      country_settings: this.fb.group({
        country: [[], Validators.required]
      }),
      business_managers: [[], Validators.required]
    });

    this.setupFormSubscriptions();
  }

  private setupFormSubscriptions() {
    // Network changes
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

    // Partner changes
    this.fbaForm.get('partner')?.valueChanges.subscribe(partnerId => {
      if (partnerId) {
        this.loadCountries(partnerId);
      }
    });

    // Owner changes
    this.fbaForm.get('owner_id')?.valueChanges.subscribe(ownerId => {
      if (!ownerId) {
        this.fbaForm.get('partner')?.setValue('');
        this.loadPartners();
      } else {
        this.loadPartners(ownerId);
      }
    });
  }

  loadDropdownData() {
    this.loadNetworks();
    this.loadOwners();
    this.loadPartners();
    this.loadFacebookPublisherPlatforms();
    this.loadFacebookPlatformPositions();
  }

  loadNetworks() {
    this.launcherService.getNetworks().subscribe({
      next: (data) => {
        this.networks = data;
      },
      error: (error) => console.error('Error loading networks:', error)
    });
  }

  loadOwners() {
    this.launcherService.getOwners().subscribe({
      next: (data) => {
        this.owners = data;
        this.filteredOwners = data;
      },
      error: (error) => console.error('Error loading owners:', error)
    });
  }

  loadPartners(ownerId?: string) {
    this.launcherService.getPartners(ownerId).subscribe({
      next: (data) => {
        this.partners = data;
        this.filteredPartners = data;
        this.partners$.next(data);
      },
      error: (error) => console.error('Error loading partners:', error)
    });
  }

  loadFacebookPublisherPlatforms() {
    this.launcherService.getFacebookPublisherPlatforms().subscribe({
      next: (data) => {
        this.publisherPlatforms = data;
      },
      error: (error) => console.error('Error loading publisher platforms:', error)
    });
  }

  loadFacebookPlatformPositions() {
    this.launcherService.getFacebookPlatformPositions().subscribe({
      next: (data) => {
        this.platformPositions = data;
      },
      error: (error) => console.error('Error loading platform positions:', error)
    });
  }

  loadCountries(partnerId?: string) {
    this.launcherService.getCountries(partnerId).subscribe({
      next: (data) => {
        this.countries = data;
        this.filteredCountries = data;
      },
      error: (error) => console.error('Error loading countries:', error)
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

  loadBusinessManagers(dealerId?: string) {
    this.launcherService.getBusinessManagers(dealerId).subscribe({
      next: (data) => {
        this.businessManagers = data;
        this.businessManagers$.next(data);
      },
      error: (error) => console.error('Error loading business managers:', error)
    });
  }

  updateNetworkSettingsForm(network: any) {
    const networkSettingsGroup = this.fbaForm.get('network_settings') as FormGroup;
    
    if (network.name.toLowerCase().includes('facebook')) {
      Object.keys(networkSettingsGroup.controls).forEach(key => {
        networkSettingsGroup.removeControl(key);
      });

      networkSettingsGroup.addControl('ad_multiplier', this.fb.control(1, Validators.required));
      networkSettingsGroup.addControl('creative_type', this.fb.control('', Validators.required));
      networkSettingsGroup.addControl('campaign_status', this.fb.control('ACTIVE', Validators.required));
      networkSettingsGroup.addControl('adset_status', this.fb.control('ACTIVE', Validators.required));
      networkSettingsGroup.addControl('ad_status', this.fb.control('ACTIVE', Validators.required));
      networkSettingsGroup.addControl('min_age', this.fb.control(18, [Validators.required, Validators.min(13), Validators.max(65)]));
      networkSettingsGroup.addControl('max_age', this.fb.control(65, [Validators.required, Validators.min(13), Validators.max(65)]));
      networkSettingsGroup.addControl('objective', this.fb.control('', Validators.required));
      networkSettingsGroup.addControl('call_to_action', this.fb.control('', Validators.required));
      networkSettingsGroup.addControl('billing_event', this.fb.control('', Validators.required));
      networkSettingsGroup.addControl('delivery_method', this.fb.control('', Validators.required));
      networkSettingsGroup.addControl('optimization_goal', this.fb.control('', Validators.required));
      networkSettingsGroup.addControl('conversion_event', this.fb.control('', Validators.required));
      networkSettingsGroup.addControl('device_platforms', this.fb.control([], Validators.required));
      networkSettingsGroup.addControl('publisher_platforms', this.fb.control([], Validators.required));
      networkSettingsGroup.addControl('publisher_platform_positions', this.fb.control([], Validators.required));
    }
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

  getOwnerTypeDisplay(type: string): string {
    return type === 'organization' ? 'Organization User' : 'User';
  }

  onSubmit() {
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
          publisher_platforms: networkSettings.publisher_platforms,
          publisher_platform_positions: networkSettings.publisher_platform_positions
        };
      }

      // Format country settings
      const formattedCountrySettings: { [key: string]: any } = {};
      const selectedCountries = formValue.country_settings.country;
      if (selectedCountries) {
        selectedCountries.forEach((countryCode: string) => {
          const countryGroup = this.countrySettingsMap[countryCode];
          if (countryGroup) {
            const countryValue = countryGroup.value;
            formattedCountrySettings[countryCode] = {
              country: this.countries.find(c => c.code === countryCode)?.id || countryCode,
              languages: ["e58cfaea-f5b6-44af-9de5-7a6cd0ea1ee9"], // Default language ID
              bid_amount: countryValue.bid_amount.toString(),
              budget_amount: countryValue.budget_amount.toString(),
              bidding_strategy: countryValue.bidding_strategy,
              account_currency_code: countryValue.account_currency_code
            };
          }
        });
      }

      // Create the final request body
      const requestBody: FBACreationSettings = {
        owner_id: formValue.owner_id,
        network: formValue.network.id,
        partner: formValue.partner,
        // ad_type: formValue.ad_type,
        urlrotation_type: formValue.urlrotation_type,
        network_settings: formattedNetworkSettings,
        country_settings: formattedCountrySettings,
        business_managers: formValue.business_managers
      };

      this.launcherService.createFBASettings(requestBody).subscribe({
        next: (response) => {
          this.router.navigate(['/launcher']);
          console.log('creation settings data updated');
        },
        error: (error) => {
          console.error('API Error:', error);
        }
      });
      
    } 
  }

  goBack() {
    this.router.navigate(['/launcher']);
  }
} 