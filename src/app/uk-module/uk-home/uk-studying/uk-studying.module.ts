import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UkStudyingHomeComponent } from './uk-studying-home/uk-studying-home.component';
import { RouterModule } from '@angular/router';
import { Routes } from '@angular/router';
import { CoursePageComponent } from '../../../studying/course-page.component';

const routes: Routes = [{ path: '', component: UkStudyingHomeComponent }];

@NgModule({
  declarations: [UkStudyingHomeComponent],
  imports: [CoursePageComponent, CommonModule, RouterModule.forChild(routes)],
})
export class UkStudyingModule {}
