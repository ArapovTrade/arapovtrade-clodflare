import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-can-you-lose-more-than-you-invest-in-trading',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './can-you-lose-more-than-you-invest-in-trading.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerDebtEnComponent {}
