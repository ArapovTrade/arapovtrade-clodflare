import { Component } from '@angular/core';
import { LibraryArticleComponent } from '../../../../library-article/library-article.component';

@Component({
    selector: 'app-uk-stop-loss-bid-ask',
    imports: [LibraryArticleComponent],
    templateUrl: './stop-loss-bid-ask.component.html',
    styleUrls: [
        '../../../../library-article/beginner-guides.scss',
        '../../../../library-article/bid-ask.scss',
    ]
})
export class StopLossBidAskUkComponent {}
