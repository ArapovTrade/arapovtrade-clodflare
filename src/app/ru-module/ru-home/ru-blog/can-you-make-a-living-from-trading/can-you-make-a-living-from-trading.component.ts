import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { ExerciseOptionsComponent } from '../../../../library-article/exercise-options.component';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';
import { WithdrawalExample } from '../../../../library-article/income-examples';

@Component({
  standalone: true,
  selector: 'app-ru-can-you-make-a-living-from-trading',
  imports: [LibraryArticleComponent, MatExpansionModule, ExerciseOptionsComponent],
  templateUrl: './can-you-make-a-living-from-trading.component.html',
  styleUrl: '../../../../library-article/income-lesson.scss',
})
export class TradingForALivingRuComponent {
  readonly example = new WithdrawalExample('ru');
}
