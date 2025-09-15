import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataService, NotificationService, SharedModule } from '@vendure/admin-ui/core';
import gql from 'graphql-tag';
import { debounceTime, distinctUntilChanged, filter, map as rxMap } from 'rxjs/operators';

@Component({
  selector: 'edit-page',
  standalone: true,
  templateUrl: './page-edit.component.html',
  imports: [SharedModule],
})
export class PageEditComponent implements OnInit {
  form: FormGroup;
  id!: string;
  isCreateMode = false;
  private autoSlugLocked = true; // stop auto-slugging once user edits slug

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private dataService: DataService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.form = this.fb.group({
      isPublished: [false],
      name: ['', Validators.required],
      slug: ['', Validators.required],
      content: ['', Validators.required],
      metaTags: [''],        // comma-separated in the UI
      metaTitle: [''],
      metaDescription: [''],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.id = id;
    this.isCreateMode = id === 'create';

    // Auto-slug from name until user touches slug manually
    this.form.get('slug')!.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => (this.autoSlugLocked = false));

    this.form.get('name')!.valueChanges
      .pipe(debounceTime(120), distinctUntilChanged(), filter(() => this.autoSlugLocked))
      .subscribe((val: string) => {
        this.form.get('slug')!.setValue(this.slugify(val), { emitEvent: false });
      });

    if (!this.isCreateMode) {
      const GET_PAGE = gql`
        query GetPage($id: ID!) {
          page(id: $id) {
            id
            isPublished
            name
            slug
            content
            metaTags
            metaTitle
            metaDescription
          }
        }
      `;

      this.dataService
        .query<{ page: any }>(GET_PAGE, { id: this.id })
        .mapSingle(data => data.page)
        .subscribe(page => {
          this.form.patchValue({
            isPublished: !!page.isPublished,
            name: page.name ?? '',
            slug: page.slug ?? '',
            content: page.content ?? '',
            metaTags: Array.isArray(page.metaTags) ? page.metaTags.join(', ') : (page.metaTags ?? ''),
            metaTitle: page.metaTitle ?? '',
            metaDescription: page.metaDescription ?? '',
          });
          // If slug came empty and name exists, allow auto-slug initially
          this.autoSlugLocked = !(!page.slug && page.name);
        });
    }
  }

  submit() {
    if (this.form.invalid) return;

    const value = this.form.value;

    const input = {
      isPublished: !!value.isPublished,
      name: value.name,
      slug: value.slug,
      content: value.content,
      metaTitle: value.metaTitle || null,
      metaDescription: value.metaDescription || null,
      // Convert comma string to string[]
      metaTags: this.parseTags(value.metaTags),
    };

    const CREATE_PAGE = gql`
      mutation CreatePage($input: CreatePageInput!) {
        createPage(input: $input) { id }
      }
    `;

    const UPDATE_PAGE = gql`
      mutation UpdatePage($input: UpdatePageInput!) {
        updatePage(input: $input) { id }
      }
    `;

    const mutation = this.isCreateMode ? CREATE_PAGE : UPDATE_PAGE;
    const variables = { input: this.isCreateMode ? input : { id: this.id, ...input } };

    this.dataService
      .mutate<{ createPage?: { id: string }; updatePage?: { id: string } }>(mutation, variables)
      .subscribe({
        next: (res) => {
          const pageId = res.createPage?.id || res.updatePage?.id;
          this.notificationService.success(this.isCreateMode ? 'Page created' : 'Page updated');
          if (this.isCreateMode && pageId) {
            this.router.navigate(['/extensions/page/pages', pageId]);
          }
        },
        error: (err) => {
          this.notificationService.error('Failed to save: ' + err.message);
        },
      });
  }

  deletePage() {
    if (this.isCreateMode) return;
    const confirmed = confirm('Are you sure you want to delete this page?');
    if (!confirmed) return;

    const DELETE_PAGE = gql`
      mutation DeletePage($id: ID!) {
        deletePage(id: $id) { result message }
      }
    `;

    this.dataService
      .mutate<{ deletePage: { result: string; message: string } }>(DELETE_PAGE, { id: this.id })
      .subscribe({
        next: ({ deletePage }) => {
          if (deletePage.result === 'DELETED') {
            this.notificationService.success('Page deleted');
            this.router.navigate(['/extensions/page/pages']);
          } else {
            this.notificationService.error('Failed to delete: ' + deletePage.message);
          }
        },
        error: err => {
          this.notificationService.error('Deletion failed: ' + err.message);
        },
      });
  }

  private slugify(s: string): string {
    return (s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 120);
  }

  private parseTags(input: string | string[]): string[] {
    if (Array.isArray(input)) return input;
    if (!input) return [];
    return input
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)
      .slice(0, 50); // guardrail
  }
}
