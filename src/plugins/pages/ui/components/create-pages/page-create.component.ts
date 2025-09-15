import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataService, NotificationService, SharedModule } from '@vendure/admin-ui/core';
import gql from 'graphql-tag';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, filter, map } from 'rxjs/operators';

@Component({
  selector: 'create-page',
  standalone: true,
  templateUrl: './page-create.component.html',
  imports: [SharedModule],
})
export class PageCreateComponent {
  pageForm: FormGroup;
  private autoSlugLocked = true; // stops auto-slug after user edits slug

  constructor(
    private fb: FormBuilder,
    private dataService: DataService,
    private notificationService: NotificationService,
    private router: Router,
  ) {
    this.pageForm = this.fb.group({
      isPublished: [false],
      name: ['', Validators.required],
      slug: ['', Validators.required],
      content: ['', Validators.required],
      metaTags: [''],       // comma‑separated string in UI
      metaTitle: [''],
      metaDescription: [''],
    });

    // Auto-slug from Name until user edits slug manually
    this.pageForm.get('slug')!.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => (this.autoSlugLocked = false));

    this.pageForm.get('name')!.valueChanges
      .pipe(debounceTime(120), distinctUntilChanged(), filter(() => this.autoSlugLocked))
      .subscribe((val: string) => {
        this.pageForm.get('slug')!.setValue(this.slugify(val), { emitEvent: false });
      });
  }

  createPage() {
    if (this.pageForm.invalid) return;

    const value = this.pageForm.value;
    const input = {
      isPublished: !!value.isPublished,
      name: value.name,
      slug: value.slug,
      content: value.content,
      metaTitle: value.metaTitle || null,
      metaDescription: value.metaDescription || null,
      metaTags: this.parseTags(value.metaTags), // string -> string[]
    };

    const CREATE_PAGE = gql`
      mutation CreatePage($input: CreatePageInput!) {
        createPage(input: $input) { id }
      }
    `;

    this.dataService
      .mutate<{ createPage: { id: string } }>(CREATE_PAGE, { input })
      .pipe(map(res => res.createPage.id))
      .subscribe({
        next: (pageId) => {
          this.notificationService.success('Page created');
          this.router.navigate(['/extensions/page/pages', pageId]);
        },
        error: (err) => {
          this.notificationService.error('Failed to create: ' + err.message);
        },
      });
  }

  // Helpers
  private parseTags(input: string | string[]): string[] {
    if (Array.isArray(input)) return input;
    if (!input) return [];
    return input
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)
      .slice(0, 50);
  }

  private slugify(s: string): string {
    return (s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 120);
  }
}
