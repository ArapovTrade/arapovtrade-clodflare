import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DisclaimerenComponent } from './disclaimeren.component';

@NgModule({
  declarations: [DisclaimerenComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: DisclaimerenComponent }]),
  ],
})
export class EnDisclaimerModule {}
