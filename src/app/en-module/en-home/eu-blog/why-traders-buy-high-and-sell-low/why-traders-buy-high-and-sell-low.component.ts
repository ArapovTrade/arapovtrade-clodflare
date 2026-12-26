import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-why-traders-buy-high-and-sell-low',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './why-traders-buy-high-and-sell-low.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class PriceAndVolumeEnComponent {}
