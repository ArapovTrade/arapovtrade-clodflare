import { DepositRecoveryComponent } from '../../../../article-trainers/deposit-recovery/deposit-recovery.component';
import { ArticleTrainerComponent } from '../../../../article-trainers/article-trainer.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogThirtyNineComponent } from './home-uk-blog-thirty-nine/home-uk-blog-thirty-nine.component';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogThirtyNineComponent }];

@NgModule({
  declarations: [HomeUkBlogThirtyNineComponent],
    imports: [ArticleTrainerComponent, DepositRecoveryComponent, CommonModule, RouterModule.forChild(routes)],
})
export class ThirtyNineUkBlogModule {}
