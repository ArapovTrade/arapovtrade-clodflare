import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PrivacyPolicyUkComponent } from './privacy-policy-uk.component';

@NgModule({
  declarations: [PrivacyPolicyUkComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: PrivacyPolicyUkComponent }]),
  ],
})
export class EnPrivacyPolicyModule {}
