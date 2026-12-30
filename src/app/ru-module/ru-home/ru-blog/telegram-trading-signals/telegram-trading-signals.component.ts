import { practiceForArticle } from '../../../../article-visual-practice/topics/telegram-trading-signals';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-ru-telegram-trading-signals',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './telegram-trading-signals.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerSignalsRuComponent {
  readonly articlePracticeData = practiceForArticle;}
