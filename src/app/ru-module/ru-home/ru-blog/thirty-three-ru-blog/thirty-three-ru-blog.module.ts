import { ArticleTrainerComponent } from '../../../../article-trainers/article-trainer.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogThirtyThreeComponent } from './home-ru-blog-thirty-three/home-ru-blog-thirty-three.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [
  { path: '', component: HomeRuBlogThirtyThreeComponent },
];

@NgModule({
  declarations: [HomeRuBlogThirtyThreeComponent],
  imports: [ArticleTrainerComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class ThirtyThreeRuBlogModule {}
