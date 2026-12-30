import { practiceForArticle } from '../../../../article-visual-practice/topics/trading-without-a-stop-loss';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-trading-without-a-stop-loss',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './trading-without-a-stop-loss.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class NoStopLossEnComponent {
  readonly articlePracticeData = practiceForArticle;}
