import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-uk-can-you-make-money-trading-on-your-phone',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './can-you-make-money-trading-on-your-phone.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class BeginnerPhoneUkComponent {}
