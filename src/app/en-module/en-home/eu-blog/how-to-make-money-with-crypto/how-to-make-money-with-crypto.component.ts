import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { ExerciseOptionsComponent } from '../../../../library-article/exercise-options.component';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';
import { BuybackExample } from '../../../../library-article/income-examples';

@Component({
  standalone: true,
  selector: 'app-en-how-to-make-money-with-crypto',
  imports: [LibraryArticleComponent, MatExpansionModule, ExerciseOptionsComponent],
  templateUrl: './how-to-make-money-with-crypto.component.html',
  styleUrl: '../../../../library-article/income-lesson.scss',
})
export class CryptoIncomeEnComponent {
  readonly example = new BuybackExample('en');
}
