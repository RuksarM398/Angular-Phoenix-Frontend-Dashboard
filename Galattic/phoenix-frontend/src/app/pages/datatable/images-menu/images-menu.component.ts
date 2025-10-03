import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/material.module';
import { MatPaginator } from '@angular/material/paginator';
import { CommonModule, DatePipe } from '@angular/common';
import { MatTable } from '@angular/material/table';
import { ImagesMenuService } from 'src/app/services/datatable/imagesMenu/images-menu.service';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatNativeDateModule } from '@angular/material/core';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { environment } from 'src/environments/environment';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DateRangePickerComponent } from '../date-range-picker/date-range-picker.component';

@Component({
  selector: 'app-images-menu',
  standalone: true,
  templateUrl: './images-menu.component.html',
  styleUrl: './images-menu.component.scss',
  imports: [    
    MaterialModule,
    TablerIconsModule,
    MatNativeDateModule,
    NgScrollbarModule,
    CommonModule,
    FormsModule,  
    MatProgressSpinnerModule,
    DateRangePickerComponent],
  providers: [DatePipe],
})

export class ImagesMenuComponent implements OnInit {

  @ViewChild(MatTable, { static: true }) table: MatTable<any> = Object.create(null);
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator = Object.create(null);

  isLoading = false;
  keywordsParams: string = "";
  params: string = "";
  selectedValue: string = '';
  imagesUrls: any[] = [];
  keywords: { name: string, id:string }[] = [];
  networks: any[] = [];
  selectedNetworks: string[] = [];
  products: any[] = [];
  selectedProducts: string[] = [];
  partners: any[] = [];
  selectedPartners: string[] = [];
  totalItems: number = 0;
  pageSize: number = 1;
  pageIndex: number = 0;
  pageCount: number = 0;
  editingKeywordId: string | null = null;
  // selectedDate1: any = '';
  // selectedDate2: any = '';
  minImagesLinked: number | null = 0;
  maxImagesLinked: number | null = 0;
  allProducts: any[] = [];
  selectedImages: string[] = [];
  selectedKeyword: string;
  selectedKeywordId: string;

  selectedKeywordIds: string[] = [];
  selectedKeywordNames: string[] = [];
  searchTerm: string = ''; 
  filteredKeywords: { id: string, name: string }[] = [];
  selectedDatePickerDate: string = '';
  dateRange: string;

  constructor(
    private ImagesMenuService : ImagesMenuService,private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.fetchNetworksResults();
    this.fetchPartnersResults();
    this.fetchProductsResults();
    this.keywordsParams = this.params = "?images_count__lte=0&images_count__gte=0&";
    this.fetchKeywordsResults();
  }

  onDateSelected(dateRange: string) {
    this.selectedDatePickerDate = dateRange;
  }

  buildQueryParams(): string {
    const queryParams: any = {};
    this.selectedDatePickerDate = this.selectedDatePickerDate;
    // this.selectedDate1 = this.selectedDate1 
    // ? this.datePipe.transform(this.selectedDate1, 'yyyy-MM-dd') 
    // : null;

    // this.selectedDate2 = this.selectedDate2 
    // ? this.datePipe.transform(this.selectedDate2, 'yyyy-MM-dd') 
    // : null;

    if (this.selectedNetworks.length) queryParams.network__in = this.selectedNetworks.join(",");
    if (this.selectedPartners.length) queryParams.partner__in = this.selectedPartners.join(",");
    if (this.selectedProducts.length) queryParams.products__in = this.selectedProducts.join(",");
    if (this.selectedDatePickerDate) {
      const [updated_from, updated_to] = this.selectedDatePickerDate.split(' to ');
      queryParams.updated_from = updated_from;
      queryParams.updated_to = updated_to;
    }  
    // if (this.selectedDate1) queryParams.updated_from = this.selectedDate1;
    // if (this.selectedDate2) queryParams.updated_to = this.selectedDate2;
    if (this.minImagesLinked !== null && this.minImagesLinked !== undefined) queryParams.images_count__gte = this.minImagesLinked;
    if (this.maxImagesLinked !== null && this.maxImagesLinked !== undefined) queryParams.images_count__lte = this.maxImagesLinked;
    if (localStorage.getItem('uxp') !== null) {
      queryParams.user = localStorage.getItem('uxp');
    }

    return Object.entries(queryParams)
      .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
      .join("&");
  }

  async submitForm(): Promise<any> {
    this.clearVariables();
    this.keywordsParams = this.params = "?"+this.buildQueryParams();
    this.isLoading = true;
    this.fetchKeywordsResults();
    this.isLoading = false;
  }

  fetchKeywordsResults(): any {
    this.ImagesMenuService.fetchApiKeywords(this.params).subscribe((response) => {
      if (response && response.results) {
        this.keywords = response.results.map((item: any) => ({
          id: item.id,  
          name: item.keyword.name
        }));
        this.filteredKeywords = [...this.keywords];
        if (this.keywords.length > 0) {
          this.selectedValue = this.keywords[0]['name'];
          this.selectedKeyword = this.keywords[0].name;
          this.selectedKeywordId = this.keywords[0].id; 
          this.params = "?keyword_name="+this.keywords[0]['name'];
          this.fetchImagesResults();
        }else{
          this.clearVariables();
        }
      }
    });
  }

  fetchImagesResults(): void {
    this.isLoading = true;
    this.selectedImages = [];
    this.ImagesMenuService.fetchApiImages(this.params).subscribe((response: any) => {
      if (response && response.image_urls) {
        this.imagesUrls = response.image_urls;
      }
      this.isLoading = false; 
    },
    (error) => {
      console.error("Error fetching images", error);
      this.isLoading = false; 
    });
  }  

  lookupImages(): void {
    if (this.selectedValue) {
      this.params = "?keyword_name=" + this.selectedValue; 
      this.fetchImagesResults(); 
    }
  }  

  toggleSelection(imageUrl: string): void {
    const index = this.selectedImages.indexOf(imageUrl);
    if (index === -1) {
      this.selectedImages.push(imageUrl); 
    } else {
      this.selectedImages.splice(index, 1);
    }
  }

  isSelected(imageUrl: string): boolean {
    return this.selectedImages.includes(imageUrl);
  }

  async addSelectedImages(): Promise<void> {
    if (this.selectedImages.length > 0 && this.selectedKeywordIds.length > 0) {
      try {
        await this.ImagesMenuService.postApiUpdatedImages(this.selectedImages, this.selectedKeywordIds).toPromise();
        this.clearVariables();
        this.params = this.keywordsParams;
        await this.fetchKeywordsResults();
        console.log("Keywords fetch completed!");
      } catch (error) {
        console.error("Error adding images", error);
      }
    } else {
      alert("Please select keywords, images, and try again!");
      console.log("No images or keyword selected");
    }
  }
  
  fetchNetworksResults(): void {
    this.ImagesMenuService.fetchApiNetworks(this.params).subscribe((response)=> {
      if(response){
        this.networks = response.results.map((network: any) => ({
          id: network.id,
          name: network.name
        }));
      }
    })
  }

  fetchPartnersResults(): void {
    this.ImagesMenuService.fetchApiPartners(this.params).subscribe((response)=> {
      if(response){
        this.partners = response.results.map((partner: any) => ({
          id: partner.id,
          name: partner.code
        }));
      }
    })
  }

  fetchProductsResults(): void {
    this.ImagesMenuService.fetchApiProducts(this.params).subscribe((response)=> {
      if(response){
        this.products = response.results.map((product: any) => ({
          id: product.id,
          name: product.name
        }));
      }
    })
  }

  fetchProductsByPartners(selectedPartnerIds: string[]): void {
    const partnerQuery = selectedPartnerIds.join(','); 
    const queryParams = `?partner__in=${partnerQuery}`; 

    this.ImagesMenuService.fetchApiProducts(queryParams).subscribe((response) => {
      if (response) {
        this.products = response.results.map((product: any) => ({
          id: product.id,
          name: product.name
        }));
      }
    });
  }

  onPartnerSelectionChange(): void {
    this.fetchProductsByPartners(this.selectedPartners);
  }

  toggleKeywordSelection(keyword: { id: string, name: string }): void {
    const index = this.selectedKeywordIds.indexOf(keyword.id);
    if (index === -1) {
      this.selectedKeywordIds.push(keyword.id);
      this.selectedKeywordNames.push(keyword.name);
    } else {
      this.selectedKeywordIds.splice(index, 1);
      this.selectedKeywordNames.splice(index, 1);
    }
  
    this.selectedKeywordIds.sort((a, b) => {
      return this.keywords.findIndex(k => k.id === a) - this.keywords.findIndex(k => k.id === b);
    });
  
    this.selectedKeywordNames.sort((a, b) => {
      return this.keywords.findIndex(k => k.name === a) - this.keywords.findIndex(k => k.name === b);
    });
  
    let newSelectedKeyword = "";
    
    if (this.selectedKeywordNames.length > 0) {
      newSelectedKeyword = this.selectedKeywordNames[0];
    } else if (this.keywords.length > 0) {
      newSelectedKeyword = this.keywords[0].name;
    }
  
    if (newSelectedKeyword !== this.selectedKeyword || this.selectedKeywordNames.length === 0) {
      this.selectedKeyword = newSelectedKeyword;
      this.selectedValue = newSelectedKeyword;
      this.selectedImages = [];
      this.params = "?keyword_name=" + this.selectedKeyword;
      this.fetchImagesResults();
    }
  }

  filterKeywords(): void {
    if (!this.searchTerm.trim()) {
      this.filteredKeywords = [...this.keywords];
      return;
    }
    this.filteredKeywords = this.keywords.filter(keyword =>
      keyword.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  updateQueryParams(): void {
    this.params = `?keyword_ids=${this.selectedKeywordIds.join(',')}`;
  }

  clearVariables(): void{ 
    this.selectedImages = [];
    this.selectedKeywordIds = [];
    this.selectedKeywordNames = [];
    this.searchTerm = ''; 
    this.filteredKeywords = [];
    this.selectedValue = '';
    this.selectedKeyword = '';
    this.selectedKeywordId = '';
  }
}
