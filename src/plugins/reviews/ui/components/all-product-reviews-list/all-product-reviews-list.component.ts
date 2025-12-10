import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TypedBaseListComponent, ModalService, NotificationService } from '@vendure/admin-ui/core';
import { GetAllReviewsDocument, DeleteProductReviewMutation, DeleteProductReviewMutationVariables } from '../../generated-types';
import { EMPTY } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { marker as _ } from '@biesbjerg/ngx-translate-extract-marker';
import { DELETE_REVIEW } from './all-product-reviews-list.graphql';
@Component({
    selector: 'all-product-reviews-list',
    templateUrl: './all-product-reviews-list.component.html',
    styleUrls: ['./all-product-reviews-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AllProductReviewsListComponent extends TypedBaseListComponent<
    typeof GetAllReviewsDocument,
    'productReviews'
> {
    filteredState: string | null = 'new';

    // Here we set up the filters that will be available
    // to use in the data table
    readonly filters = this.createFilterCollection()
        .addDateFilters()
        .addFilter({
            name: 'summary',
            type: { kind: 'text' },
            label: 'Summary',
            filterField: 'summary',
        })
        .addFilter({
            name: 'rating',
            type: { kind: 'number' },
            label: 'Rating',
            filterField: 'rating',
        })
        .addFilter({
            name: 'state',
            type: {
                kind: 'select',
                options: [
                    { value: 'new', label: 'New' },
                    { value: 'approved', label: 'Approved' },
                    { value: 'rejected', label: 'Rejected' },
                ],
            },
            label: 'State',
            filterField: 'state',
        })
        .addFilter({
            name: 'authorName',
            type: { kind: 'text' },
            label: 'Author',
            filterField: 'authorName',
        })
        .addFilter({
            name: 'authorLocation',
            type: { kind: 'text' },
            label: 'Location',
            filterField: 'authorLocation',
        })
        .addFilter({
            name: 'upvotes',
            type: { kind: 'number' },
            label: 'Upvotes',
            filterField: 'upvotes',
        })
        .addFilter({
            name: 'downvotes',
            type: { kind: 'number' },
            label: 'Downvotes',
            filterField: 'downvotes',
        })
        .connectToRoute(this.route);

    // Here we set up the sorting options that will be available
    // to use in the data table
    readonly sorts = this.createSortCollection()
        .defaultSort('createdAt', 'DESC')
        .addSort({ name: 'createdAt' })
        .addSort({ name: 'updatedAt' })
        .addSort({ name: 'summary' })
        .addSort({ name: 'state' })
        .addSort({ name: 'upvotes' })
        .addSort({ name: 'downvotes' })
        .addSort({ name: 'rating' })
        .addSort({ name: 'authorName' })
        .addSort({ name: 'authorLocation' })
        .connectToRoute(this.route);

    constructor(
        private modalService: ModalService,
        private notificationService: NotificationService,
    ) {
        super();
        super.configure({
            document: GetAllReviewsDocument,
            getItems: data => data.productReviews,
            setVariables: (skip, take) => ({
                options: {
                    skip,
                    take,
                    filter: {
                        authorName: {
                            contains: this.searchTermControl.value ?? undefined,
                        },
                        ...this.filters.createFilterInput(),
                    },
                    sort: this.sorts.createSortInput(),
                },
            }),
            refreshListOnChanges: [this.filters.valueChanges, this.sorts.valueChanges],
        });
    }

    deleteReview(id: string) {
        this.modalService
            .dialog({
                title: 'Delete Review?',
                buttons: [
                    { type: 'secondary', label: _('common.cancel') },
                    { type: 'danger', label: _('common.delete'), returnValue: true },
                ],
            })
            .pipe(
                switchMap(response =>
                    response
                        ? this.dataService.mutate<DeleteProductReviewMutation, DeleteProductReviewMutationVariables>(
                              DELETE_REVIEW,
                              {
                                  id,
                              },
                          )
                        : EMPTY,
                ),
            )
            .subscribe({
                next: () => {
                    this.notificationService.success(_('common.notify-delete-success'), {
                        entity: 'Review',
                    });
                    this.refresh();
                },
                error: () => {
                    this.notificationService.error(_('common.notify-delete-error'), {
                        entity: 'Review',
                    });
                },
            });
    }
}
