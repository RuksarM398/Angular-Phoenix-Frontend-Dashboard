import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../material.module';
import { FormsModule, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { TablerIconsModule } from 'angular-tabler-icons';
import { LauncherService } from '../../services/launcher/launcher.services';
import { Router, RouterModule } from '@angular/router';
import { Validators } from '@angular/forms';
import { FormBuilder } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { Owner, Network, CreationSettings, Partner, NetworkResponse } from 'src/app/models/launcher/launcher.model';

declare var $: any;

@Component({
  selector: 'app-launcher',
  templateUrl: './launcher.component.html',
  styleUrls: ['./launcher.component.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    MaterialModule, 
    FormsModule, 
    ReactiveFormsModule,
    TablerIconsModule,
    RouterModule
  ]
})

export class LauncherComponent implements OnInit {
  @ViewChild('dataTable') dataTable!: ElementRef;
  dataTableInstance: any;

  fbaSettingsForm: FormGroup;
  
  networks: NetworkResponse[] = [];
  owners: Owner[] = [];
  partners: Partner[] = [];
  
  networkCtrl = new FormControl<Network | string>('');
  ownerCtrl = new FormControl<Owner | string>('');
  partnerCtrl = new FormControl('');
  
  networkFilterCtrl = new FormControl('');
  ownerFilterCtrl = new FormControl('');
  partnerFilterCtrl = new FormControl('');
  
  filteredNetworks: Observable<NetworkResponse[]>;
  filteredOwners: Owner[] = [];
  filteredPartners: Partner[] = [];
  
  creationSettings = new MatTableDataSource<any>([]);
  displayedColumns = ['network', 'owner', 'partner', 'urlrotation_type', 'updated_on_datetime', 'actions'];

  loading = false;

  constructor(
    private http: HttpClient, 
    private launcherService: LauncherService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.filteredNetworks = this.networkFilterCtrl.valueChanges.pipe(
      startWith(''),
      map(value => this.filterNetworks(value || ''))
    );
  }

  ngOnInit() {
    this.loadDropdownData();
    this.searchCreationSettings();
    this.initForm();
  }

  private filterNetworks(value: string): NetworkResponse[] {
    const filterValue = value.toLowerCase();
    return this.networks.filter(network => 
      network.name.toLowerCase().includes(filterValue)
    );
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

  loadDropdownData() {
    this.launcherService.getNetworks().subscribe(
      data => {
        this.networks = data;
        this.networkFilterCtrl.updateValueAndValidity();
      }
    );
    
    this.launcherService.getOwners().subscribe({
      next: (data) => {
        this.owners = data;
        this.filteredOwners = data;
      },
      error: (error) => {
        console.error('Error loading owners:', error);
      }
    });
    
    this.launcherService.getPartners().subscribe({
      next: (data) => {
        this.partners = data;
        this.filteredPartners = data;
      },
      error: (error) => {
        console.error('Error loading partners:', error);
      }
    });
  }

  private initializeDataTable() {
    setTimeout(() => {
      if (this.dataTable && this.creationSettings.data.length > 0) {
        if (this.dataTableInstance) {
          this.dataTableInstance.destroy();
          $(this.dataTable.nativeElement).empty();
        }

        this.dataTableInstance = $(this.dataTable.nativeElement).DataTable({
          data: this.creationSettings.data,
          columns: [
            { 
              data: 'network',
              title: 'Network',
              render: function(data: any) {
                return data?.code || '';
              }
            },
            { 
              data: 'owner',
              title: 'Owner',
              render: function(data: any) {
                return data?.name || '';
              }
            },
            { 
              data: 'partner',
              title: 'Partner',
              render: function(data: any) {
                return data?.code || '';
              }
            },
            // { 
            //   data: 'ad_type',
            //   title: 'Ad Type'
            // },
            { 
              data: 'urlrotation_type',
              title: 'URL Rotation Type'
            },
            { 
              data: 'updated_on_datetime',
              title: 'Updated On',
              render: function(data: any) {
                return data ? new Date(data).toLocaleString() : '';
              }
            },
            {
              data: 'id',
              title: 'Actions',
              orderable: false,
              render: function(data: any) {
                return `<button class="mat-icon-button mat-primary edit-button" style="background-color: #1b84ff !important;color: white;font-size: 20px;" data-id="${data}">
                         <span class="iconify" data-icon="tabler:edit"></span>
                       </button>`;
              }
            }
          ],
          destroy: true,
          pageLength: 10,
          dom: 'Bfrtip',
          buttons: [
            {
              extend: 'copy',
              className: 'mat-raised-button'
            },
            {
              extend: 'csv',
              className: 'mat-raised-button'
            },
            {
              extend: 'excel',
              className: 'mat-raised-button'
            },
            {
              extend: 'pdf',
              className: 'mat-raised-button'
            }
          ],
          responsive: true,
          processing: true
        });

        $(this.dataTable.nativeElement).on('click', '.edit-button', (event: any) => {
          const id = $(event.currentTarget).data('id');
          this.router.navigate(['/launcher/edit', id]);
        });
      }
    }, 100);
  }

  searchCreationSettings() {
    const params: any = {};
    this.loading = true;
    
    if (this.networkCtrl.value) {
      params.network__in = (this.networkCtrl.value as Network).id || this.networkCtrl.value;
    }
    if (this.ownerCtrl.value) {
      params.owner_id__in = (this.ownerCtrl.value as Owner).id || this.ownerCtrl.value;
    }
    if (this.partnerCtrl.value) {
      params.partner__in = this.partnerCtrl.value;
    }

    this.launcherService.getCreationSettings(params).subscribe({
      next: (data) => {
        this.creationSettings.data = data;
        this.loading = false;
        this.initializeDataTable();
      },
      error: (error) => {
        console.error('Error fetching creation settings:', error);
        this.loading = false;
      }
    });
  }

  onSearch() {
    this.searchCreationSettings();
  }

  onAddNew() {
    this.router.navigate(['/launcher/fba-settings']);
  }

  private initForm() {
    this.fbaSettingsForm = this.fb.group({
      owner_id: ['', Validators.required],
    });
  }

  getOwnerTypeDisplay(type: string | undefined): string {
    if (!type) return ''; 
    return type === 'organization' ? 'Organization' : 'User';
  }
} 