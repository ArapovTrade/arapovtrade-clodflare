import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogThirtyFiveComponent } from './home-uk-blog-thirty-five/home-uk-blog-thirty-five.component';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogThirtyFiveComponent }];

@NgModule({
  declarations: [HomeUkBlogThirtyFiveComponent],
   imports: [ArticleVisualPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class ThirtyFiveUkBlogModule {}
