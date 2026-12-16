import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-uk-how-to-choose-a-cryptocurrency-for-trading',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './how-to-choose-a-cryptocurrency-for-trading.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class BeginnerCryptoUkComponent {}
