import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogTwentyFiveComponent } from './home-ru-blog-twenty-five/home-ru-blog-twenty-five.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogTwentyFiveComponent }];

@NgModule({
  declarations: [HomeRuBlogTwentyFiveComponent],
   imports: [ArticleVisualPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class TwentyFiveRuBlogModule {}
