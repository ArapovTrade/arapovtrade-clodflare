import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-holding-trades-overnight-and-over-the-weekend',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './holding-trades-overnight-and-over-the-weekend.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class HoldingTradesOvernightEnComponent {}
