import { ForexLotComponent } from '../../../../article-trainers/forex-lot/forex-lot.component';
import { ForexSessionsComponent } from '../../../../article-trainers/forex-sessions/forex-sessions.component';
import { MarketPracticeComponent } from '../../../../course-market-practice/market-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogThirtyOneComponent } from './home-ru-blog-thirty-one/home-ru-blog-thirty-one.component';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogThirtyOneComponent }];

@NgModule({
  declarations: [HomeRuBlogThirtyOneComponent],
   imports: [ForexLotComponent, ForexSessionsComponent, MarketPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class ThirtyOneRuBlogModule {}
