import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-uk-stop-loss-bid-ask',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './stop-loss-bid-ask.component.html',
  styleUrls: [
    '../../../../library-article/beginner-guides.scss',
    '../../../../library-article/bid-ask.scss',
  ],
})
export class StopLossBidAskUkComponent {
  showAsk = false;
}
