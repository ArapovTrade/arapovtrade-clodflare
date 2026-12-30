import { NgModule } from '@angular/core';
import { HomeEnFourtyFiveComponent } from './home-en-fourty-five/home-en-fourty-five.component';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [{ path: '', component: HomeEnFourtyFiveComponent }];

@NgModule({
  imports: [HomeEnFourtyFiveComponent, RouterModule.forChild(routes)],
})
export class FourtyFiveEnArtickleModule {}
