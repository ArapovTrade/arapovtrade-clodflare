import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogOneComponent } from './home-en-blog-one/home-en-blog-one.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEnBlogOneComponent }];
import { MatExpansionModule } from '@angular/material/expansion';
@NgModule({
  declarations: [HomeEnBlogOneComponent],
  imports: [ArticleVisualPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class OneEnBlogModule {}
