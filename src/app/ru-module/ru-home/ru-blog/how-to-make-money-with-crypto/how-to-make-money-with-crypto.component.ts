import { Component } from '@angular/core';
import { ExerciseOptionsComponent } from '../../../../library-article/exercise-options.component';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';
import { BuybackExample } from '../../../../library-article/income-examples';

@Component({
    selector: 'app-ru-how-to-make-money-with-crypto',
    imports: [LibraryArticleComponent, ExerciseOptionsComponent],
    templateUrl: './how-to-make-money-with-crypto.component.html',
    styleUrl: '../../../../library-article/income-lesson.scss'
})
export class CryptoIncomeRuComponent {
  readonly example = new BuybackExample('ru');
}
