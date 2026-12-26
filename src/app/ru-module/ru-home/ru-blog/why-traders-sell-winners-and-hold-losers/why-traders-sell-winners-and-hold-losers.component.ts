import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-ru-why-traders-sell-winners-and-hold-losers',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './why-traders-sell-winners-and-hold-losers.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class DispositionEffectRuComponent {}
