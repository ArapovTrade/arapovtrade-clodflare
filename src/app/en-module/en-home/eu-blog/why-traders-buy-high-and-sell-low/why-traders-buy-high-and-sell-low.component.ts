import { practiceForArticle } from '../../../../article-visual-practice/topics/why-traders-buy-high-and-sell-low';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-why-traders-buy-high-and-sell-low',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './why-traders-buy-high-and-sell-low.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class PriceAndVolumeEnComponent {
  readonly articlePracticeData = practiceForArticle;}
