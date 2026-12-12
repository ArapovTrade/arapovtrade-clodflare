import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ArticlesService } from './articles.service';

export const library = {
  uk: {
    title: 'Безкоштовна бібліотека з трейдингу | ArapovTrade',
    description: 'Виберіть тему або почніть із безкоштовного курсу. У бібліотеці є статті про роботу біржі, аналіз графіків та обсягів, ризики й криптовалюти.',
    field: 'titleUkr',
    locale: 'uk_UA',
  },
  ru: {
    title: 'Бесплатная библиотека по трейдингу | ArapovTrade',
    description: 'Выберите тему или начните с бесплатного курса. В библиотеке есть статьи о работе биржи, анализе графиков и объёмов, рисках и криптовалютах.',
    field: 'titleRus',
    locale: 'ru_RU',
  },
  en: {
    title: 'Free Trading Education Library | ArapovTrade',
    description: 'Browse articles on how exchanges work, chart and volume analysis, risk management and cryptocurrencies, or start the free trading course for beginners.',
    field: 'titleEn',
    locale: 'en_US',
  },
} as const;

@Injectable({ providedIn: 'root' })
export class LibraryMetadataService {
  constructor(
    @Inject(DOCUMENT) private document: Document,
    private articles: ArticlesService,
    private title: Title,
    private meta: Meta,
  ) {}

  show(lang: keyof typeof library) {
    const { title, description, locale, field } = library[lang];
    const site = 'https://arapovtrade.com';
    const url = `${site}/${lang}/freestudying`;
    const image = `${site}/assets/redesignArapovTrade/img/trading-education-library-${lang}.jpg`;
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    const preview = { title, description, url, image, 'image:alt': title };
    const openGraph = {
      ...preview, locale, type: 'website', site_name: 'ArapovTrade',
      'image:secure_url': image, 'image:type': 'image/jpeg',
      'image:width': '1200', 'image:height': '630',
    };
    for (const [key, content] of Object.entries(openGraph)) {
      this.meta.updateTag({ property: 'og:' + key, content });
    }
    for (const [key, content] of Object.entries({ ...preview, card: 'summary_large_image' })) {
      this.meta.updateTag({ name: 'twitter:' + key, content });
    }

    // Describe the full catalogue at its canonical URL, independently of the active filter.
    const items = this.articles.ukrArtickles.map((article, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: article[field],
      url: `${url}/${article.linkUkr}`,
    }));
    this.clear();
    const script = this.document.createElement('script');
    script.id = 'library-collection';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': url + '#collection',
      name: title, description, url, inLanguage: lang, image,
      isPartOf: { '@id': site + '/#website' },
      author: { '@type': 'Person', '@id': site + '/#person', name: 'Igor Arapov', url: site + '/' + lang },
      publisher: { '@type': 'Organization', '@id': site + '/#organization', name: 'ArapovTrade', url: site },
      mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items },
    });
    this.document.head.appendChild(script);
  }

  clear() {
    this.document.getElementById('library-collection')?.remove();
  }
}
