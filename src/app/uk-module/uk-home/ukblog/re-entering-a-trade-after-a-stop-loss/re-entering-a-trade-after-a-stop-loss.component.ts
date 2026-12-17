import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-uk-re-entering-a-trade-after-a-stop-loss',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './re-entering-a-trade-after-a-stop-loss.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class ReentryAfterStopLossUkComponent {}
