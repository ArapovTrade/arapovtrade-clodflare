import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';
import { WithdrawalExample } from '../../../../library-article/income-examples';

@Component({
  standalone: true,
  selector: 'app-en-can-you-make-a-living-from-trading',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './can-you-make-a-living-from-trading.component.html',
  styleUrl: '../../../../library-article/income-lesson.scss',
})
export class TradingForALivingEnComponent {
  readonly example = new WithdrawalExample('en');
}
