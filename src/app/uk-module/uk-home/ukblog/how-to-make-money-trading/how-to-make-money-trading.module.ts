import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { HowToMakeMoneyTradingUkComponent } from './how-to-make-money-trading.component';

@NgModule({
  declarations: [HowToMakeMoneyTradingUkComponent],
  imports: [
    CommonModule,

    RouterModule.forChild([{ path: '', component: HowToMakeMoneyTradingUkComponent }]),
  ],
})
export class HowToMakeMoneyTradingUkModule {}
