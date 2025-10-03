// import { Component } from '@angular/core';
// import {
//   FormBuilder,
//   FormsModule,
//   ReactiveFormsModule,
//   Validators,
// } from '@angular/forms';
// import { MaterialModule } from '../../../material.module';

// @Component({
//   selector: 'app-form-toastr',
//   standalone: true,
//   imports: [MaterialModule, FormsModule, ReactiveFormsModule],
//   templateUrl: './form-toastr.component.html',
// })
// export class AppFormToastrComponent {
//   firstFormGroup = this._formBuilder.group({
//     firstCtrl: ['', Validators.required],
//   });
//   secondFormGroup = this._formBuilder.group({
//     secondCtrl: ['', Validators.required],
//   });

//   constructor(private _formBuilder: FormBuilder) {}
// }



import { CommonModule } from '@angular/common';
import { Component, Inject  } from '@angular/core';
import { ToastrService, ToastrModule } from 'ngx-toastr';
import { MaterialModule } from '../../../material.module';


@Component({
  selector: 'app-form-toastr',
  templateUrl: './form-toastr.component.html',
  standalone: true,
  imports: [MaterialModule, CommonModule, ToastrModule],
  providers: [ToastrService],
})
export class AppFormToastrComponent {
  constructor(private toastr: ToastrService) {}

  showSuccess() {
    this.toastr.success('You are awesome!', 'Success!');
  }

  showError() {
    this.toastr.error('This is not good!', 'Oops!');
  }

  showWarning() {
    this.toastr.warning('You are being warned.', 'Alert!');
  }

  showInfo() {
    this.toastr.info('Just some information for you.');
  }
}
