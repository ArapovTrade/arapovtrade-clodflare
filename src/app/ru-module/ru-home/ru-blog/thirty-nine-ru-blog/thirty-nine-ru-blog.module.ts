import { DepositRecoveryComponent } from '../../../../article-trainers/deposit-recovery/deposit-recovery.component';
import { ArticleTrainerComponent } from '../../../../article-trainers/article-trainer.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogThirtyNineComponent } from './home-ru-blog-thirty-nine/home-ru-blog-thirty-nine.component';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogThirtyNineComponent }];

@NgModule({
  declarations: [HomeRuBlogThirtyNineComponent],
   imports: [ArticleTrainerComponent, DepositRecoveryComponent, CommonModule, RouterModule.forChild(routes)],
})
export class ThirtyNineRuBlogModule {}
