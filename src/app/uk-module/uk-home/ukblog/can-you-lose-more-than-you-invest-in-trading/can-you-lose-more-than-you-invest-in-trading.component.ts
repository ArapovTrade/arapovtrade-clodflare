import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-uk-can-you-lose-more-than-you-invest-in-trading',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './can-you-lose-more-than-you-invest-in-trading.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class BeginnerDebtUkComponent {}
