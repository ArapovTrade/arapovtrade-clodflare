import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
  standalone: true,
  selector: 'app-ru-support-and-resistance-levels',
  imports: [LibraryArticleComponent, MatExpansionModule],
  templateUrl: './support-and-resistance-levels.component.html',
  styleUrl: '../../../../library-article/beginner-guides.scss',
})
export class SupportResistanceRuComponent {}
