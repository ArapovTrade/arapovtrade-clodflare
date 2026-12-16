import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-uk-is-there-a-trading-strategy-that-never-loses',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './is-there-a-trading-strategy-that-never-loses.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class BeginnerWinUkComponent {}
