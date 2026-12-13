import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { EnHomeComponent } from './en-home.component';

@NgModule({
  declarations: [EnHomeComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: EnHomeComponent }]),
  ],
})
export class EnHomeModule {}
