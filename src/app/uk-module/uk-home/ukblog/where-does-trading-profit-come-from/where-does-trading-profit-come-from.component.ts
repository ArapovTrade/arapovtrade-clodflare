import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-uk-where-does-trading-profit-come-from',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './where-does-trading-profit-come-from.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerPaysUkComponent {}
