import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-ru-simple-trading-strategies-for-beginners',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './simple-trading-strategies-for-beginners.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerStrategiesRuComponent {}
