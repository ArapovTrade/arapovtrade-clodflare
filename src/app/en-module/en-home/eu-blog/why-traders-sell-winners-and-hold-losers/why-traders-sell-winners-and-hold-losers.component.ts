import { practiceForArticle } from '../../../../article-visual-practice/topics/why-traders-sell-winners-and-hold-losers';
import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-why-traders-sell-winners-and-hold-losers',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent],
    templateUrl: './why-traders-sell-winners-and-hold-losers.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class DispositionEffectEnComponent {
  readonly articlePracticeData = practiceForArticle;}
