import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-ru-simple-trading-strategies-for-beginners',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './simple-trading-strategies-for-beginners.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class BeginnerStrategiesRuComponent {}
