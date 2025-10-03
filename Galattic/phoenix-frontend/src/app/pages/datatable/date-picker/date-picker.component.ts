import { Component, ElementRef, ViewChild, AfterViewInit, Output, EventEmitter, Input } from '@angular/core';
import flatpickr from 'flatpickr';
import { Options } from 'flatpickr/dist/types/options';
import { MaterialModule } from 'src/app/material.module';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-date-picker',
  standalone: true,
  imports: [    
    MaterialModule,
    FormsModule],
  templateUrl: './date-picker.component.html',
  styleUrl: './date-picker.component.scss'
})
export class DatePickerComponent implements AfterViewInit{
  @ViewChild('dateInput') dateInput!: ElementRef;
  @Output() dateSelected = new EventEmitter<string>();
  @Input() addDefaultDate: string = "";

  ngAfterViewInit() {
    const options: Options = {
      dateFormat: 'Y-m-d',
      altInput: true,
      altFormat: 'F j, Y',
      allowInput: false,
      defaultDate: this.addDefaultDate,
      onClose: (selectedDates, dateStr) => {
        this.dateSelected.emit(dateStr);
      }
    };

    flatpickr(this.dateInput.nativeElement, options);
  }
}
