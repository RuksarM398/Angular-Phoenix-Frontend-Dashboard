import { Component, OnInit } from '@angular/core';
import { CoreService } from 'src/app/services/core.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { MaterialModule } from 'src/app/material.module';
import { NgIf } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; 
import { LoginService } from 'src/app/services/login/login.service';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-side-login',
  standalone: true,
  imports: [RouterModule, MaterialModule, NgIf, FormsModule, ReactiveFormsModule], 
  templateUrl: './side-login.component.html',
})
export class AppSideLoginComponent implements OnInit {
  options = this.settings.getOptions();
  errorMessage: string | null = null;
  isLoading: boolean = false; 
  constructor(
    private authService: AuthService,
    private settings: CoreService,
    private router: Router,
    private loginService: LoginService
  ) {}

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 100);
    }
  }

  form = new FormGroup({
    uname: new FormControl('', [Validators.required, Validators.minLength(4)]),
    password: new FormControl('', [Validators.required]),
  });

  get f() {
    return this.form.controls;
  }

  clearErrorMessage() {
    this.errorMessage = null;
  }

  submit() {
    if (this.form.invalid) {
      return;
    }

    this.isLoading = true; 
    const uname = this.form.value.uname ?? '';
    const password = this.form.value.password ?? '';

    this.loginService.login(uname, password).subscribe({
      next: (response) => {
        this.loginService.saveUserData(response.token, response.id, response.username);
        this.isLoading = false; 
        this.router.navigate(['/home']);
      },
      error: (error) => {
        console.error('Login failed:', error);
        this.errorMessage = 'Login failed. Please check your credentials and try again.';
        this.isLoading = false; 
      },
      complete: () => {
        console.log('Login process completed.');
      }
    });
  }
}
