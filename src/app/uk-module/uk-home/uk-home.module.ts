import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UkHomeComponent } from './uk-home.component';

@NgModule({
  declarations: [UkHomeComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: UkHomeComponent }]),
  ],
})
export class UkHomeModule {}
