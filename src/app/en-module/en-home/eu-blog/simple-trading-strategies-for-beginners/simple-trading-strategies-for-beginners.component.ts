import { practiceForArticle } from '../../../../article-visual-practice/topics/simple-trading-strategies-for-beginners';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-simple-trading-strategies-for-beginners',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './simple-trading-strategies-for-beginners.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerStrategiesEnComponent {
  readonly articlePracticeData = practiceForArticle;}
