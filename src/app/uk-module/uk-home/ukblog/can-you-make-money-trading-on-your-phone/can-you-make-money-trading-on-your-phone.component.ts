import { practiceForArticle } from '../../../../article-visual-practice/topics/can-you-make-money-trading-on-your-phone';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-uk-can-you-make-money-trading-on-your-phone',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './can-you-make-money-trading-on-your-phone.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerPhoneUkComponent {
  readonly articlePracticeData = practiceForArticle;}
