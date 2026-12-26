import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogFourtyFiveComponent } from './home-ru-blog-fourty-five/home-ru-blog-fourty-five.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogFourtyFiveComponent }];

@NgModule({
  declarations: [HomeRuBlogFourtyFiveComponent],
 imports: [ArticleVisualPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class FourtyFiveRuBlogModule {}
