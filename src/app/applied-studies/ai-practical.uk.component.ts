import { Component } from '@angular/core';
import { AppliedStudyComponent } from './applied-study.component';
import { AiPromptCopy } from './ai-practical-copy';
@Component({selector:'app-applied-ai-practical-uk',standalone:true,imports:[AppliedStudyComponent],templateUrl:'./ai-practical.uk.html',styleUrl:'./ai-practical.component.scss',host:{'(click)':'copyPrompt($event)'}})
export class AppliedAiPracticalUkComponent extends AiPromptCopy { readonly locale = 'uk' as const; }
