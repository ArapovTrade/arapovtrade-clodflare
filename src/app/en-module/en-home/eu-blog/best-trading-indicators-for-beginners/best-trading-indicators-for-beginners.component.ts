import { SmaPracticeComponent } from '../../../../course-sma-practice/sma-practice.component';
import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-best-trading-indicators-for-beginners',
    imports: [SmaPracticeComponent, LibraryArticleComponent, MatExpansionModule],
    templateUrl: './best-trading-indicators-for-beginners.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class BeginnerIndicatorsEnComponent {}
