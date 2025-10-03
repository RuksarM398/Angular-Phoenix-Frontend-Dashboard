import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MaterialModule } from 'src/app/material.module';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: true,
  imports: [
    MaterialModule, 
    CommonModule
  ],
})

export class HomeComponent implements OnInit  {
  countries: any[] = []; 
  errorMessage: string | null = null; 

  constructor() {}

  ngOnInit(): void {}
}
