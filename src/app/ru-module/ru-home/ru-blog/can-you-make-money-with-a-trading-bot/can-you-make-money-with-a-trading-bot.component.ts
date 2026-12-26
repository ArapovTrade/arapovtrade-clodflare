import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-ru-can-you-make-money-with-a-trading-bot',
    imports: [ArticleVisualPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './can-you-make-money-with-a-trading-bot.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerBotRuComponent {}
