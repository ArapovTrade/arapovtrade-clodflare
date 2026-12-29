import { Component } from '@angular/core';
import { AppliedStudyComponent } from './applied-study.component';
import { AiPromptCopy } from './ai-practical-copy';
@Component({selector:'app-applied-ai-practical-en',standalone:true,imports:[AppliedStudyComponent],templateUrl:'./ai-practical.en.html',styleUrl:'./ai-practical.component.scss',host:{'(click)':'copyPrompt($event)'}})
export class AppliedAiPracticalEnComponent extends AiPromptCopy { readonly locale = 'en' as const; }
