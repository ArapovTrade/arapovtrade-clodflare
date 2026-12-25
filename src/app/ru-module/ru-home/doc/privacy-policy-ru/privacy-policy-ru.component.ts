import { Component } from '@angular/core';
import { LangService } from '../../../../servises/lang.service';

@Component({
    selector: 'app-privacy-policy-ru',
    templateUrl: './privacy-policy-ru.component.html',
    styleUrl: '../../../../styles/privacy-policy.scss',
    standalone: false
})
export class PrivacyPolicyRuComponent {
  constructor(private lang: LangService) {}

  ngOnInit(): void {
    this.lang.setNumber(1);
  }
}
