import { practiceForArticle } from '../../../../article-visual-practice/topics/how-to-stop-overtrading';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-how-to-stop-overtrading',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './how-to-stop-overtrading.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class OvertradingEnComponent {
  readonly articlePracticeData = practiceForArticle;}
