import { practiceForArticle } from '../../../../article-visual-practice/topics/how-to-choose-a-cryptocurrency-for-trading';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-uk-how-to-choose-a-cryptocurrency-for-trading',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './how-to-choose-a-cryptocurrency-for-trading.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerCryptoUkComponent {
  readonly articlePracticeData = practiceForArticle;}
