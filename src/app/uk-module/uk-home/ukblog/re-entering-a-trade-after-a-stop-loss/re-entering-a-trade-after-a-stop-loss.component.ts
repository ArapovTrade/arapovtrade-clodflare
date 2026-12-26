import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-uk-re-entering-a-trade-after-a-stop-loss',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './re-entering-a-trade-after-a-stop-loss.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class ReentryAfterStopLossUkComponent {}
