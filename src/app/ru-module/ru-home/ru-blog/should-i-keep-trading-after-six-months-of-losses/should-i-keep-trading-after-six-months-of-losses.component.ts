import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-ru-should-i-keep-trading-after-six-months-of-losses',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './should-i-keep-trading-after-six-months-of-losses.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class SixMonthsOfLossesRuComponent {}
