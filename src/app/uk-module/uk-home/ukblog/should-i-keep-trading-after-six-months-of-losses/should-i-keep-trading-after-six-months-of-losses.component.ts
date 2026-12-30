import { JournalPracticeComponent } from '../../../../course-journal-practice/journal-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-uk-should-i-keep-trading-after-six-months-of-losses',
    imports: [JournalPracticeComponent, LibraryArticleComponent],
    templateUrl: './should-i-keep-trading-after-six-months-of-losses.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class SixMonthsOfLossesUkComponent {}
