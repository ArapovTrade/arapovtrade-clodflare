import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogFiftyTwoComponent } from './home-uk-blog-fifty-two/home-uk-blog-fifty-two.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogFiftyTwoComponent }];

@NgModule({
  declarations: [HomeUkBlogFiftyTwoComponent],
 imports: [ArticleVisualPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class FiftyTwoUkBlogModule {}
