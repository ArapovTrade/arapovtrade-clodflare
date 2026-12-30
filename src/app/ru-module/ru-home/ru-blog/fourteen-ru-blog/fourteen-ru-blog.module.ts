import { ArticleVisualPracticeComponent } from '../../../../article-visual-practice/article-visual-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogFourteenComponent } from './home-ru-blog-fourteen/home-ru-blog-fourteen.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogFourteenComponent }];

@NgModule({
  declarations: [HomeRuBlogFourteenComponent],
    imports: [ArticleVisualPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class FourteenRuBlogModule {}
