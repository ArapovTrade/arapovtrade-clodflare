import { NgModule } from '@angular/core';
import {
  BrowserModule,
  provideClientHydration,
  withIncrementalHydration,
  Title,
  Meta,
} from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';

@NgModule({
  declarations: [AppComponent, PageNotFoundComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
  ],
  providers: [provideClientHydration(withIncrementalHydration()), Title, Meta],
  bootstrap: [AppComponent],
})
export class AppModule {}
