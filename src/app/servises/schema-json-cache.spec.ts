import {TestBed} from '@angular/core/testing';
import {RendererFactory2} from '@angular/core';
import {MetaservService} from './metaserv.service';
import {readSchemaJson} from './schema-json-cache';
import {removeArticlePageSchemas} from './article-schema-helpers';

describe('Shared schema handling',()=>{
 it('parses identical script text only once and invalidates on replacement',()=>{
  const script=document.createElement('script');script.textContent='{"@type":"Article","name":"first"}';
  const parse=spyOn(JSON,'parse').and.callThrough();
  const first=readSchemaJson(script);
  expect(readSchemaJson(script)).toBe(first);expect(parse).toHaveBeenCalledTimes(1);
  script.textContent='{"@type":"Article","name":"second"}';
  const second=readSchemaJson(script);expect(second.name).toBe('second');
  expect(readSchemaJson(script)).toBe(second);expect(parse).toHaveBeenCalledTimes(2);
 });
 it('keeps exactly one Organization, preserving its position and reusing an identical script',()=>{
  const doc=document.implementation.createHTMLDocument('test');
  const service=new MetaservService('browser',doc,TestBed.inject(RendererFactory2));
  const script=(value:unknown)=>{const s=doc.createElement('script');s.type='application/ld+json';s.text=JSON.stringify(value);doc.head.append(s);return s;};
  const other=script({'@type':'WebSite'});const old=script({'@type':'Organization',name:'obsolete'});
  service.addOrganizationSchema();
  const organization=doc.head.lastElementChild as HTMLScriptElement;
  const text=organization.text;expect(JSON.parse(text)['@type']).toBe('Organization');
  expect(old.isConnected).toBeFalse();
  service.addOrganizationSchema();expect(doc.head.lastElementChild).toBe(organization);
  const article=script({'@type':'Article'});service.addOrganizationSchema();
  expect(doc.head.lastElementChild).toBe(organization);
  expect([...doc.querySelectorAll('script')]).toEqual([other,article,organization]);
  script(JSON.parse(text));service.addOrganizationSchema();
  expect([...doc.querySelectorAll('script')]).toEqual([other,article,organization]);
  removeArticlePageSchemas(doc);expect([...doc.querySelectorAll('script')]).toEqual([other,organization]);
  expect(organization.text).toBe(text);
 });
});
