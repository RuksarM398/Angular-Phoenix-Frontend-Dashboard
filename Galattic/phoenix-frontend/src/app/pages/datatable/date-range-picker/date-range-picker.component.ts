import { Component, ElementRef, ViewChild, AfterViewInit, Output, EventEmitter } from '@angular/core';
import flatpickr from 'flatpickr';
import { Options } from 'flatpickr/dist/types/options';
import { MaterialModule } from 'src/app/material.module';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-date-range-picker',
  templateUrl: './date-range-picker.component.html',
  styleUrls: ['./date-range-picker.component.scss'],
  imports: [    
      MaterialModule,
      FormsModule],
})
export class DateRangePickerComponent implements AfterViewInit {
  @ViewChild('dateRangeInput') dateRangeInput!: ElementRef;
  @Output() dateSelected = new EventEmitter<string>();

  ngAfterViewInit() {
    const options: Options = {
      mode: 'range',
      dateFormat: 'Y-m-d',
      altInput: true,
      altFormat: 'F j, Y',
      allowInput: false,
      onClose: (selectedDates, dateStr) => {
        this.dateSelected.emit(dateStr);
      }
    };

    flatpickr(this.dateRangeInput.nativeElement, options);
  }
}
