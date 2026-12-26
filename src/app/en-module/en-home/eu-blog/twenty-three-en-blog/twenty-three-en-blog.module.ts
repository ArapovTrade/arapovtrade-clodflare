import { MarketPracticeComponent } from '../../../../course-market-practice/market-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogTwentyThreeComponent } from './home-en-blog-twenty-three/home-en-blog-twenty-three.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [
  { path: '', component: HomeEnBlogTwentyThreeComponent },
];

@NgModule({
  declarations: [HomeEnBlogTwentyThreeComponent],
  imports: [MarketPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class TwentyThreeEnBlogModule {}
