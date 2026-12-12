import { Component } from '@angular/core';
import { LangService } from '../../../../servises/lang.service';
import { Meta, Title } from '@angular/platform-browser';
@Component({
  selector: 'app-privacy-policy-ru',
  templateUrl: './privacy-policy-ru.component.html',
  styleUrl: '../../../../styles/privacy-policy.scss'
})
export class PrivacyPolicyRuComponent {
constructor(private meta: Meta,
    private titleService: Title,private lang: LangService) {}

    ngOnInit(): void {
    this.lang.setNumber(1);

    this.titleService.setTitle('Политика конфиденциальности | ArapovTrade');
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        "Политика конфиденциальности сайта arapovtrade.com — информация об использовании данных и файлов cookie.",
    });
  }
}
