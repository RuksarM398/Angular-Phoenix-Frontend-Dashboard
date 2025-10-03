import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'countryName',
  standalone: true
})
export class CountryNamePipe implements PipeTransform {
  transform(countries: any[], countryCode: string): string {
    const country = countries.find(c => c.code === countryCode);
    return country ? country.name : countryCode;
  }
} 