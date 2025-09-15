import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataService, NotificationService, SharedModule } from '@vendure/admin-ui/core';
import gql from 'graphql-tag';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface Page {
    id: string;
    name: string;
    slug: string;
}

interface DeletionResponse {
    result: 'DELETED' | 'NOT_DELETED';
    message?: string;
}

@Component({
    selector: 'page-list',
    templateUrl: './page-list.component.html',
    standalone: true,
    imports: [SharedModule],
})
export class PageListComponent implements OnInit {
    itemsPerPage$ = new BehaviorSubject<number>(10);
    currentPage$ = new BehaviorSubject<number>(1);
    totalItems$ = new BehaviorSubject<number>(0);
    pages$: Observable<Page[]>;
    selectedPageIds: string[] = [];
    totalPages$: Observable<number>;

    constructor(
        private dataService: DataService,
        private router: Router,
        private notificationService: NotificationService
    ) {}

    ngOnInit() {
        this.pages$ = this.fetchPages();
        this.totalPages$ = this.totalItems$.pipe(
            map(total => Math.ceil(total / this.itemsPerPage$.getValue()))
        );
    }

    setPageNumber(page: number) {
        this.currentPage$.next(page);
        this.pages$ = this.fetchPages();
    }

    setItemsPerPage(count: number) {
        this.itemsPerPage$.next(count);
        this.pages$ = this.fetchPages();
    }

    fetchPages(): Observable<Page[]> {
        const GET_PAGES = gql`
            query GetPages($skip: Int!, $take: Int!) {
                pages(options: { skip: $skip, take: $take, sort: { createdAt: DESC } }) {
                    items {
                        id
                        name
                        slug
                    }
                    totalItems
                }
            }
        `;

        return this.dataService
            .query<{ pages: { items: Page[]; totalItems: number } }>(GET_PAGES, {
                skip: this.itemsPerPage$.getValue() * (this.currentPage$.getValue() - 1),
                take: this.itemsPerPage$.getValue(),
            })
            .mapSingle(({ pages }) => {
                this.totalItems$.next(pages.totalItems);
                return pages.items;
            });
    }

    editPage(id: string) {
        this.router.navigate(['/extensions/pages', id]);
    }

    toggleSelection(id: string, checked: boolean) {
        if (checked) {
            this.selectedPageIds.push(id);
        } else {
            this.selectedPageIds = this.selectedPageIds.filter(existingId => existingId !== id);
        }
    }

    isSelected(id: string): boolean {
        return this.selectedPageIds.includes(id);
    }

    deleteSelectedPages() {
        if (!this.selectedPageIds.length) return;

        const DELETE_PAGES = gql`
            mutation DeletePages($ids: [ID!]!) {
                deletePages(ids: $ids) {
                    result
                    message
                }
            }
        `;

        this.dataService
            .mutate<{ deletePages: DeletionResponse[] }>(DELETE_PAGES, {
                ids: this.selectedPageIds,
            })
            .subscribe(({ deletePages }) => {
                const failed = deletePages.filter(res => res.result !== 'DELETED');
                if (failed.length) {
                    this.notificationService.error('Some pages could not be deleted');
                } else {
                    this.notificationService.success('Pages deleted');
                }
                this.pages$ = this.fetchPages();
                this.selectedPageIds = [];
            });
    }

    navigateToCreate() {
        this.router.navigate(['/extensions/page/pages/create']);
    }
}
