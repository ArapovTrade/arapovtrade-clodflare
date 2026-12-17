import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-uk-why-traders-sell-winners-and-hold-losers',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './why-traders-sell-winners-and-hold-losers.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class DispositionEffectUkComponent {}
