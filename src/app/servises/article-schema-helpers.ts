import type { Renderer2 } from '@angular/core';
import {readSchemaJson} from './schema-json-cache';

/** Keep exactly the same page-specific schema cleanup used by the article components. */
export function removeArticlePageSchemas(document: Document): void {
    const typesToRemove = [
      'Article',
      'FAQPage',
      'HowTo',
      'DefinedTermSet',
      'Person',
    ];

    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );

    scripts.forEach((script) => {
      try {
        const json = readSchemaJson(script);

        // Массив, объект-граф или одиночный объект
        const candidates =
          json['@graph'] ?? (Array.isArray(json) ? json : [json]);

        const shouldRemove = candidates.some(
          (entry: any) =>
            entry['@type'] && typesToRemove.includes(entry['@type']),
        );

        if (shouldRemove) {
          script.remove();
        }
      } catch {
        /* ignore invalid */
      }
    });
  }

/** The existing renderer-based JSON-LD insertion, shared by each article. */
export function appendArticlePageSchema(document: Document, renderer: Renderer2, data: unknown): void {
    const script = renderer.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    renderer.appendChild(document.head, script);
  }
