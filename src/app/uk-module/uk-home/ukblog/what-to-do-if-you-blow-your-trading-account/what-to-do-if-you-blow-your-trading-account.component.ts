import { JournalPracticeComponent } from '../../../../course-journal-practice/journal-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-uk-what-to-do-if-you-blow-your-trading-account',
    imports: [JournalPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './what-to-do-if-you-blow-your-trading-account.component.html',
    styleUrl: '../../../../library-article/trading-account-loss.scss'
})
export class TradingAccountLossUkComponent {}
