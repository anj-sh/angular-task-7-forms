import { Component, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, Validators, FormArray } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AbstractControl, ValidationErrors } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  form;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        username: ['', [Validators.required, Validators.minLength(3)]],
        birthdate: ['', [Validators.required, minAgeValidator(14)]],
        password: ['', [Validators.minLength(3), passwordValidator]],
        confirmPassword: ['', Validators.required],
        hobbies: this.fb.array([this.fb.control('')])
      },
      { validators: passwordMatchValidator }
    );
  }

  get hobbies(): FormArray {
    return this.form.get('hobbies') as FormArray;
  }  

  addHobby() {
    this.hobbies.push(this.fb.control(''));
  }

  removeHobby(index: number) {
    if (this.hobbies.length > 1) {
      this.hobbies.removeAt(index);
    }
  }  

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
  
    console.log('FORM VALUE:', this.form.value);
  }  

  ngOnInit() {
    this.form.statusChanges.subscribe(status => {
      console.log('FORM STATUS:', status);
    });
  
    this.form.get('password')?.statusChanges.subscribe(status => {
      console.log('PASSWORD STATUS:', status);
    });
  }
}

function passwordValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value || '';

  const hasUpperCase = /[A-Z]/.test(value);
  const hasSpecialChar = /[!#$%&]/.test(value);

  if (!hasUpperCase || !hasSpecialChar) {
    return { passwordInvalid: true };
  }

  return null;
}

export function passwordMatchValidator(
  control: AbstractControl
): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordMismatch: true };
}

function minAgeValidator(minAge: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const birthDate = new Date(control.value);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age >= minAge ? null : { minAge: { requiredAge: minAge, actualAge: age } };
  };
}