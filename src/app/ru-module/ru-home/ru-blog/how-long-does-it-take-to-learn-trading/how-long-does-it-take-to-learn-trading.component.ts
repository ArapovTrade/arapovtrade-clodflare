import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-ru-how-long-does-it-take-to-learn-trading',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './how-long-does-it-take-to-learn-trading.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class LearnTradingTimeRuComponent {}
