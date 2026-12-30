import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogTwentyFourComponent } from './home-ru-blog-twenty-four/home-ru-blog-twenty-four.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogTwentyFourComponent }];

@NgModule({
  declarations: [HomeRuBlogTwentyFourComponent],
    imports: [ArticleVisualPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class TwentyFourRuBlogModule {}
