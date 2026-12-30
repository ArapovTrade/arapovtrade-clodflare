import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogFourtyFourComponent } from './home-en-blog-fourty-four/home-en-blog-fourty-four.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEnBlogFourtyFourComponent }];

@NgModule({
  declarations: [HomeEnBlogFourtyFourComponent],
  imports: [ArticleVisualPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class FourtyFourEnBlogModule {}
