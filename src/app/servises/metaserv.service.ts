import {readSchemaJson} from './schema-json-cache';
import {
  Injectable,
  PLATFORM_ID,
  Inject,
  Renderer2,
  RendererFactory2,
  DOCUMENT
} from '@angular/core';


const ORGANIZATION_JSON = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': 'https://arapovtrade.com/#organization', // ← связка с publisher статей
      name: 'ArapovTrade', // ← единое имя (было 'Arapov Trade')
      alternateName: ['arapov.trade',  'Arapov.Trade', 'Arapov Trade'],

      legalName: 'ФОП Арапов І.В.',
      taxID: '3314507171',
      foundingDate: '2020-07',
      url: 'https://arapovtrade.com',
      sameAs: [
        'https://www.wikidata.org/wiki/Q140744162',
        'https://www.linkedin.com/company/arapovtrade',
        'https://wellfound.com/company/arapovtrade',
        'https://www.youtube.com/@ArapovTrade',
      ],
      // ← мост к платформе в Wikidata
      logo: {
        '@type': 'ImageObject',
        '@id': 'https://arapovtrade.com/#logo',
        url: 'https://arapovtrade.com/favicon.ico',
        contentUrl: 'https://arapovtrade.com/favicon.ico',
        width: 200,
        height: 200,
        caption: 'ArapovTrade',
      },

      description:
        'ArapovTrade is a free multilingual educational platform focused on trading, financial markets, investment analysis, risk management, behavioral finance, and trading psychology.',

      image: {
        '@type': 'ImageObject',
        url: 'https://arapovtrade.com/assets/img/photo_mainpage.jpg',
      },

      email: 'arapov.trade@gmail.com',
      telephone: '+380502933075',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Uria Lipi St. 9',
        addressLocality: 'Dnipro',
        addressRegion: 'Dnipropetrovsk Oblast',
        postalCode: '49130',
        addressCountry: 'UA',
      },
      founder: { '@id': 'https://arapovtrade.com/#person' }, // ← привязка к каноническому Person
      numberOfEmployees: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 10,
      },

      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+380502933075',
        email: 'arapov.trade@gmail.com',
        contactType: 'customer service',
        areaServed: 'Worldwide',
        availableLanguage: ['uk', 'en', 'ru'],
      },
});

@Injectable({
  providedIn: 'root',
})
export class MetaservService {
  private renderer: Renderer2;
  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(DOCUMENT) private document: Document,
    rendererFactory: RendererFactory2,
  ) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }

  addOrganizationSchema() {


    // Keep the same single canonical Organization and exact script order.
    // Hydration and a library shell can request it twice for the same page.
    const existing = this.document.querySelectorAll('script[type="application/ld+json"]');
    let canonical:Element|undefined;
    existing.forEach(script => {
      try {
        if(script.textContent===ORGANIZATION_JSON&&script.attributes.length===1&&!canonical){
          canonical=script;
        }else if(readSchemaJson(script)?.['@type']==='Organization'){
          this.renderer.removeChild(script.parentNode,script);
        }
      }catch{/* ignore invalid JSON-LD */}
    });
    if(canonical){
      if(this.document.head.lastChild!==canonical)this.renderer.appendChild(this.document.head,canonical);
      return;
    }
    const script=this.renderer.createElement('script');
    script.type='application/ld+json';
    script.text=ORGANIZATION_JSON;
    this.renderer.appendChild(this.document.head,script);
  }
}
