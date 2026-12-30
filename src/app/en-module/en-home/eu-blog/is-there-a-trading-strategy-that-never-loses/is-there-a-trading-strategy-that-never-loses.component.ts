import { practiceForArticle } from '../../../../article-visual-practice/topics/is-there-a-trading-strategy-that-never-loses';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-is-there-a-trading-strategy-that-never-loses',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './is-there-a-trading-strategy-that-never-loses.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerWinEnComponent {
  readonly articlePracticeData = practiceForArticle;}
