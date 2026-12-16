import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-uk-can-you-make-money-with-a-trading-bot',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './can-you-make-money-with-a-trading-bot.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class BeginnerBotUkComponent {}
