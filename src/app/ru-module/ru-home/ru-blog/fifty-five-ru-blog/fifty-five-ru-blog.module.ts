import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogFiftyFiveComponent } from './home-ru-blog-fifty-five/home-ru-blog-fifty-five.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogFiftyFiveComponent }];

@NgModule({
  declarations: [HomeRuBlogFiftyFiveComponent],
  imports: [ArticleVisualPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class FiftyFiveRuBlogModule {}
