import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-en-why-traders-buy-high-and-sell-low',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './why-traders-buy-high-and-sell-low.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class PriceAndVolumeEnComponent {}
