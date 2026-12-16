import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-ru-best-trading-indicators-for-beginners',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './best-trading-indicators-for-beginners.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class BeginnerIndicatorsRuComponent {}
