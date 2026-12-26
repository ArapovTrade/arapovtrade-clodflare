import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEuBlogFiftyNineComponent } from './home-eu-blog-fifty-nine/home-eu-blog-fifty-nine.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEuBlogFiftyNineComponent }];

@NgModule({
  declarations: [HomeEuBlogFiftyNineComponent],
  imports: [ArticleVisualPracticeComponent, CommonModule, MatExpansionModule, RouterModule.forChild(routes)],
})
export class FiftyNineEuBlogModule {}
