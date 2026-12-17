import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-en-holding-trades-overnight-and-over-the-weekend',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './holding-trades-overnight-and-over-the-weekend.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class HoldingTradesOvernightEnComponent {}
