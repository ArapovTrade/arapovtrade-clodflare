import { ResearchLearningListComponent } from '../../../../learning/research-learning-list.component';
import { PendingPracticeComponent } from '../../../../course-pending-practice/pending-practice.component';
import { JournalPracticeComponent } from '../../../../course-journal-practice/journal-practice.component';
import { DemoPracticeComponent } from '../../../../course-demo-practice/demo-practice.component';
import { VolumePracticeComponent } from '../../../../course-volume-practice/volume-practice.component';
import { DisciplinePracticeComponent } from '../../../../course-discipline-practice/discipline-practice.component';
import { TrendPracticeComponent } from '../../../../course-trend-practice/trend-practice.component';
import { EntryPracticeComponent } from '../../../../course-entry-practice/entry-practice.component';
import { SmaPracticeComponent } from '../../../../course-sma-practice/sma-practice.component';
import { MarketPracticeComponent } from '../../../../course-market-practice/market-practice.component';
import { MicroPracticeComponent } from '../../../../course-micro-practice/micro-practice.component';
import { ChartReadingTrainerComponent } from '../../../../chart-reading-trainer/chart-reading-trainer.component';
import { NgModule } from '@angular/core';
import { ChartExerciseComponent } from '../../../../course/chart-exercise.component';
import { CommonModule } from '@angular/common';
import { HomeRuFourtyFiveComponent } from './home-ru-fourty-five/home-ru-fourty-five.component';

import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [{ path: '', component: HomeRuFourtyFiveComponent }];

@NgModule({
  declarations: [HomeRuFourtyFiveComponent],
  imports: [ResearchLearningListComponent, PendingPracticeComponent, JournalPracticeComponent, DemoPracticeComponent, VolumePracticeComponent, DisciplinePracticeComponent, TrendPracticeComponent, EntryPracticeComponent, SmaPracticeComponent, MarketPracticeComponent, MicroPracticeComponent, ChartReadingTrainerComponent, ChartExerciseComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class FourtyFiveRuArtickleModule {}
