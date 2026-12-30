import { practiceForArticle } from '../../../../article-visual-practice/topics/where-does-trading-profit-come-from';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-where-does-trading-profit-come-from',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './where-does-trading-profit-come-from.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerPaysEnComponent {
  readonly articlePracticeData = practiceForArticle;}
