import { Component } from '@angular/core';
import { LangService } from '../../../../servises/lang.service';

@Component({
    selector: 'app-privacy-policy-uk',
    templateUrl: './privacy-policy-uk.component.html',
    styleUrl: '../../../../styles/privacy-policy.scss',
    standalone: false
})
export class PrivacyPolicyUkComponent {
  constructor(private lang: LangService) {}

  ngOnInit(): void {
    this.lang.setNumber(1);
  }
}
