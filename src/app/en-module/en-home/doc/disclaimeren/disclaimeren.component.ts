import { Component } from '@angular/core';
import { LangService } from '../../../../servises/lang.service';

@Component({
    selector: 'app-disclaimeren',
    templateUrl: './disclaimeren.component.html',
    styleUrl: '../../../../styles/disclaimer.scss',
    standalone: false
})
export class DisclaimerenComponent {
  constructor(private lang: LangService) {}

  ngOnInit(): void {
    this.lang.setNumber(3);
  }
}
