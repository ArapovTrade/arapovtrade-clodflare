import { practiceForArticle } from '../../../../article-visual-practice/topics/can-you-lose-more-than-you-invest-in-trading';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-uk-can-you-lose-more-than-you-invest-in-trading',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './can-you-lose-more-than-you-invest-in-trading.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerDebtUkComponent {
  readonly articlePracticeData = practiceForArticle;}
