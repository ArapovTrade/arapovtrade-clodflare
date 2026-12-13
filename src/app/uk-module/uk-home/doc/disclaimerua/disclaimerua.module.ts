import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DisclaimeruaComponent } from './disclaimerua.component';

@NgModule({
  declarations: [DisclaimeruaComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: DisclaimeruaComponent }]),
  ],
})
export class UkDisclaimerModule {}
