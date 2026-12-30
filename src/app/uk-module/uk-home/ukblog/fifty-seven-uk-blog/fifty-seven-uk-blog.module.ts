import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogFiftySevenComponent } from './home-uk-blog-fifty-seven/home-uk-blog-fifty-seven.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogFiftySevenComponent }];

@NgModule({
  declarations: [HomeUkBlogFiftySevenComponent],
    imports: [ArticleVisualPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class FiftySevenUkBlogModule {}
