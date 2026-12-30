import { SmaPracticeComponent } from '../../../../course-sma-practice/sma-practice.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-ru-best-trading-indicators-for-beginners',
    imports: [SmaPracticeComponent, LibraryArticleComponent],
    templateUrl: './best-trading-indicators-for-beginners.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerIndicatorsRuComponent {}
