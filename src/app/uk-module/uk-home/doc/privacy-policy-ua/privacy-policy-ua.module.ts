import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PrivacyPolicyUaComponent } from './privacy-policy-ua.component';

@NgModule({
  declarations: [PrivacyPolicyUaComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: PrivacyPolicyUaComponent }]),
  ],
})
export class UkPrivacyPolicyModule {}
