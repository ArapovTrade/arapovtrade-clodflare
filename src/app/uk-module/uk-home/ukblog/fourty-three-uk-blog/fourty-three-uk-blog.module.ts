import { JournalPracticeComponent } from '../../../../course-journal-practice/journal-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogFourtyThreeComponent } from './home-uk-blog-fourty-three/home-uk-blog-fourty-three.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [
  { path: '', component: HomeUkBlogFourtyThreeComponent },
];

@NgModule({
  declarations: [HomeUkBlogFourtyThreeComponent],
   imports: [JournalPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class FourtyThreeUkBlogModule {}
