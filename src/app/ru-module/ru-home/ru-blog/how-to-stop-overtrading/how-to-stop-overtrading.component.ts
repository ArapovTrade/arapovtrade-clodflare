import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-ru-how-to-stop-overtrading',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './how-to-stop-overtrading.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class OvertradingRuComponent {}
