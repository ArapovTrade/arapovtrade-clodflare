import { ArticlesService } from './articles.service';

describe('Sidebar thumbnails', () => {
  it('uses small images in each language and keeps the original covers in the catalogue', () => {
    const service = new ArticlesService();
    const originals = service.ukrArtickles.map(article => ({ ...article }));
    const sidebar = service.getRandomUkArticles();

    expect(service.getRandomUkArticlesFive()).toEqual(sidebar);
    expect(sidebar.length).toBe(4);
    expect(sidebar.map(card=>card.linkUkr)).toEqual(['trading-practice','trading-strategies','trading-faq','library-knowledge-map']);
    expect(new Set(sidebar.map(card => card.imgUkr)).size).toBe(4);
    for (const card of sidebar) {
      const source = originals.find(article => article.linkUkr === card.linkUkr);
      if(card.linkUkr==='trading-practice')expect(card.imgUkr).toBe('/assets/img/covers/544/trading-practice.webp.webp');
      else expect(card.imgUkr).toMatch(/^\/assets\/img\/sidebar\/[\w-]+\.webp$/);
      const { sidebarSrcset, ...rest } = card;
      expect(rest).toEqual({ ...source!, imgUkr: card.imgUkr, imgUk: card.imgUkr, imgEn: card.imgUkr });
      const file = card.imgUkr.split('/').pop();
      if(card.linkUkr==='trading-practice'){expect(sidebarSrcset).toContain('/assets/img/covers/544/trading-practice.webp.webp 1x');expect(sidebarSrcset).toContain('/assets/img/covers/896/trading-practice.webp.webp 2x');expect(sidebarSrcset.endsWith('/assets/img/content/trading-practice.webp 3x')).toBeTrue();}
      else{expect(sidebarSrcset).toContain(`/assets/img/sidebar/70/${file} 1x`);expect(sidebarSrcset.includes(' 2x')).toBeTrue();expect(sidebarSrcset.endsWith(card.imgUkr+' 3x')).toBeTrue();}
    }
    expect(service.ukrArtickles).toEqual(originals);
  });
});
