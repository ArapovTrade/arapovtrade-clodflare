import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-en-where-does-trading-profit-come-from',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './where-does-trading-profit-come-from.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class BeginnerPaysEnComponent {}
