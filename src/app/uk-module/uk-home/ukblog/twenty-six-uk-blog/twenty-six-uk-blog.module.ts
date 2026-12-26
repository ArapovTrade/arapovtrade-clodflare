import { DisciplinePracticeComponent } from '../../../../course-discipline-practice/discipline-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogTwentySixComponent } from './home-uk-blog-twenty-six/home-uk-blog-twenty-six.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogTwentySixComponent }];

@NgModule({
  declarations: [HomeUkBlogTwentySixComponent],
   imports: [DisciplinePracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class TwentySixUkBlogModule {}
