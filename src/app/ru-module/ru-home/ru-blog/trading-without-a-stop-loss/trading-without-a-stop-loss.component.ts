import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-ru-trading-without-a-stop-loss',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './trading-without-a-stop-loss.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class NoStopLossRuComponent {}
