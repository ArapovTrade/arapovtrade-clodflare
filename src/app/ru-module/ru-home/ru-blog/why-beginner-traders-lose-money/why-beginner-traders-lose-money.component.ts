import { Component, computed, signal } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-ru-why-beginner-traders-lose-money',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './why-beginner-traders-lose-money.component.html',
  styleUrl: '../../../../library-article/income-lesson.scss',
})
export class BeginnerLossesRuComponent {
  readonly added = signal(10);
  // The first ten shares lose $2 each. Each additional share loses $1.
  readonly loss = computed(() => 10 * (20 - 18) + this.added() * (19 - 18));
  readonly balance = computed(() => 520 - this.loss());
}
