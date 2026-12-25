import { Component } from '@angular/core';
import { LangService } from '../../../../servises/lang.service';

@Component({
    selector: 'app-privacy-policy-ua',
    templateUrl: './privacy-policy-ua.component.html',
    styleUrl: '../../../../styles/privacy-policy.scss',
    standalone: false
})
export class PrivacyPolicyUaComponent {
  constructor(private lang: LangService) {}

  ngOnInit(): void {
    this.lang.setNumber(1);
  }
}
