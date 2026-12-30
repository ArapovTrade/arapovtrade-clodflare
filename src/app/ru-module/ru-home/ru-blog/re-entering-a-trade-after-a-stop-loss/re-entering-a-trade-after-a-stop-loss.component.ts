import { practiceForArticle } from '../../../../article-visual-practice/topics/re-entering-a-trade-after-a-stop-loss';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-ru-re-entering-a-trade-after-a-stop-loss',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './re-entering-a-trade-after-a-stop-loss.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class ReentryAfterStopLossRuComponent {
  readonly articlePracticeData = practiceForArticle;}
