import { ArticleTrainerComponent } from '../../../../article-trainers/article-trainer.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEuBlogThirtyFourComponent } from './home-eu-blog-thirty-four/home-eu-blog-thirty-four.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEuBlogThirtyFourComponent }];

@NgModule({
  declarations: [HomeEuBlogThirtyFourComponent],
  imports: [ArticleTrainerComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class ThirtyFourEuBlogModule {}
