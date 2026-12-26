import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogFourComponent } from './home-en-blog-four/home-en-blog-four.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEnBlogFourComponent }];

@NgModule({
  declarations: [HomeEnBlogFourComponent],
  imports: [ArticleVisualPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class FourEnBlogModule {}
