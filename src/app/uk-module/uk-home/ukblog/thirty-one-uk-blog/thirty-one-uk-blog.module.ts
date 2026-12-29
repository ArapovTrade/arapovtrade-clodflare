import { ForexLotComponent } from '../../../../article-trainers/forex-lot/forex-lot.component';
import { ForexSessionsComponent } from '../../../../article-trainers/forex-sessions/forex-sessions.component';
import { MarketPracticeComponent } from '../../../../course-market-practice/market-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogThirtyOneComponent } from './home-uk-blog-thirty-one/home-uk-blog-thirty-one.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogThirtyOneComponent }];

@NgModule({
  declarations: [HomeUkBlogThirtyOneComponent],
 imports: [ForexLotComponent, ForexSessionsComponent, MarketPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class ThirtyOneUkBlogModule {}
