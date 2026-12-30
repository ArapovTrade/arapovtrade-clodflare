import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogTwentyComponent } from './home-uk-blog-twenty/home-uk-blog-twenty.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogTwentyComponent }];

@NgModule({
  declarations: [HomeUkBlogTwentyComponent],
    imports: [ArticleVisualPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class TwentyUkBlogModule {}
