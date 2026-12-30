import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogTwentyFiveComponent } from './home-en-blog-twenty-five/home-en-blog-twenty-five.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEnBlogTwentyFiveComponent }];

@NgModule({
  declarations: [HomeEnBlogTwentyFiveComponent],
   imports: [ArticleVisualPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class TwentyFiveEnBlogModule {}
