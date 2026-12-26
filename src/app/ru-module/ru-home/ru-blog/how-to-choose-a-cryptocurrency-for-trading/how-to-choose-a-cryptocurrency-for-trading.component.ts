import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-ru-how-to-choose-a-cryptocurrency-for-trading',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './how-to-choose-a-cryptocurrency-for-trading.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerCryptoRuComponent {}
