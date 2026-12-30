import { ChartReadingTrainerComponent } from '../../../../chart-reading-trainer/chart-reading-trainer.component';
import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-en-support-and-resistance-levels',
    imports: [ChartReadingTrainerComponent, LibraryArticleComponent],
    templateUrl: './support-and-resistance-levels.component.html',
    styleUrl: '../../../../library-article/beginner-guides.scss'
})
export class SupportResistanceEnComponent {}
