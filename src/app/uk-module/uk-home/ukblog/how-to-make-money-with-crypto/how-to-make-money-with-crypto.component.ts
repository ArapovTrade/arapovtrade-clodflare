import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';
import { BuybackExample } from '../../../../library-article/income-examples';

@Component({
  standalone: true,
  selector: 'app-uk-how-to-make-money-with-crypto',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './how-to-make-money-with-crypto.component.html',
  styleUrl: '../../../../library-article/income-lesson.scss',
})
export class CryptoIncomeUkComponent {
  readonly example = new BuybackExample();
}
