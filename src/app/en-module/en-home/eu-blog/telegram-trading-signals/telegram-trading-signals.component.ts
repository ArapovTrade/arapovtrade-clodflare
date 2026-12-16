import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-en-telegram-trading-signals',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './telegram-trading-signals.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class BeginnerSignalsEnComponent {}
