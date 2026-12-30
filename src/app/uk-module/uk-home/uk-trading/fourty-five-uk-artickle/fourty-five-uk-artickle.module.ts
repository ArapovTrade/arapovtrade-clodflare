import { NgModule } from '@angular/core';
import { HomeUkFourtyFiveComponent } from './home-uk-fourty-five/home-uk-fourty-five.component';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [{ path: '', component: HomeUkFourtyFiveComponent }];

@NgModule({
  imports: [HomeUkFourtyFiveComponent, RouterModule.forChild(routes)],
})
export class FourtyFiveUkArtickleModule {}
