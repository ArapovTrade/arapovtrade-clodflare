import { Component, signal } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { ExerciseOptionsComponent } from '../../../../library-article/exercise-options.component';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-en-why-beginner-traders-lose-money',
  imports: [LibraryArticleComponent, MatExpansionModule, ExerciseOptionsComponent],
  templateUrl: './why-beginner-traders-lose-money.component.html',
  styleUrl: '../../../../library-article/income-lesson.scss',
})
export class BeginnerLossesEnComponent {
  readonly added = signal(10);
  readonly options = [
    { value: 0, label: 'None' },
    { value: 5, label: '5 shares' },
    { value: 10, label: '10 shares' },
    { value: 20, label: '20 shares' },
  ];

  // The first ten shares lose $2 each. Each additional share loses $1.
  loss(amount: number) {
    return 10 * (20 - 18) + amount * (19 - 18);
  }
}
