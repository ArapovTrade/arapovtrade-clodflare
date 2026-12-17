import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-ru-what-to-do-if-you-blow-your-trading-account',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './what-to-do-if-you-blow-your-trading-account.component.html',
  styleUrl: '../../../../library-article/trading-account-loss.scss',
})
export class TradingAccountLossRuComponent {}
