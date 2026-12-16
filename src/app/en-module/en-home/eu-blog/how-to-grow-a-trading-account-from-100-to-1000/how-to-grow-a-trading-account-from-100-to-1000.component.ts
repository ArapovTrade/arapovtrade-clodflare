import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { AccountExample } from '../../../../library-article/account-example';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-en-how-to-grow-a-trading-account-from-100-to-1000',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './how-to-grow-a-trading-account-from-100-to-1000.component.html',
  styleUrl: '../../../../library-article/income-lesson.scss',
})
export class BeginnerDepositEnComponent {
  readonly example = new AccountExample('en');
}
