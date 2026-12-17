import { ArticlesService } from './articles.service';

describe('Sidebar thumbnails', () => {
  it('uses small images in each language and keeps the original covers in the catalogue', () => {
    const service = new ArticlesService();
    const originals = service.ukrArtickles.map(article => ({ ...article }));
    const sidebar = service.getRandomUkArticles();

    expect(service.getRandomUkArticlesFive()).toEqual(sidebar);
    expect(sidebar.length).toBe(4);
    expect(new Set(sidebar.map(card => card.imgUkr)).size).toBe(4);
    for (const card of sidebar) {
      const source = originals.find(article => article.linkUkr === card.linkUkr);
      expect(card.imgUkr).toMatch(/^\/assets\/img\/sidebar\/[\w-]+\.webp$/);
      const { sidebarSrcset, ...rest } = card;
      expect(rest).toEqual({ ...source!, imgUkr: card.imgUkr, imgUk: card.imgUkr, imgEn: card.imgUkr });
      const file = card.imgUkr.split('/').pop();
      expect(sidebarSrcset).toContain(`/assets/img/sidebar/70/${file} 1x`);
      expect(sidebarSrcset.includes(' 2x')).toBe(card.linkUkr !== 'market-microstructure');
      expect(sidebarSrcset.endsWith(card.imgUkr + ' 3x')).toBeTrue();
    }
    expect(service.ukrArtickles).toEqual(originals);
  });
});
