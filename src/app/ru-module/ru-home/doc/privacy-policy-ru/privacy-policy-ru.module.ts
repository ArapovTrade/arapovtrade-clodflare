import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PrivacyPolicyRuComponent } from './privacy-policy-ru.component';

@NgModule({
  declarations: [PrivacyPolicyRuComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: PrivacyPolicyRuComponent }]),
  ],
})
export class RuPrivacyPolicyModule {}
