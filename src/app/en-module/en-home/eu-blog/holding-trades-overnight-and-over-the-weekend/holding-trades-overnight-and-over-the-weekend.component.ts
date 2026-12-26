import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-holding-trades-overnight-and-over-the-weekend',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './holding-trades-overnight-and-over-the-weekend.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class HoldingTradesOvernightEnComponent {}
