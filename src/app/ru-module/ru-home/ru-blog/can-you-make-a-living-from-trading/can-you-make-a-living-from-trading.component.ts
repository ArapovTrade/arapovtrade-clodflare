import { Component } from '@angular/core';
import { ExerciseOptionsComponent } from '../../../../library-article/exercise-options.component';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';
import { WithdrawalExample } from '../../../../library-article/income-examples';

@Component({
    selector: 'app-ru-can-you-make-a-living-from-trading',
    imports: [LibraryArticleComponent, ExerciseOptionsComponent],
    templateUrl: './can-you-make-a-living-from-trading.component.html',
    styleUrl: '../../../../library-article/income-lesson.scss'
})
export class TradingForALivingRuComponent {
  readonly example = new WithdrawalExample('ru');
}
