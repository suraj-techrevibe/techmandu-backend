import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DataService, NotificationService, TypedBaseDetailComponent } from '@vendure/admin-ui/core';
import { Observable, of } from 'rxjs';
import { filter, map, mapTo, switchMap } from 'rxjs/operators';

import { ReviewState } from '../../common/ui-types';
import {
    ApproveReviewDocument,
    GetReviewDetailDocument,
    ProductReviewFragment,
    RejectReviewDocument,
    UpdateProductReviewInput,
    UpdateReviewDocument,
} from '../../generated-types';
@Component({
    selector: 'product-review-detail',
    templateUrl: './product-review-detail.component.html',
    styleUrls: ['./product-review-detail.component.scss'],
    changeDetection: ChangeDetectionStrategy.Default,
})
export class ProductReviewDetailComponent
    extends TypedBaseDetailComponent<typeof GetReviewDetailDocument, 'productReview'>
    implements OnInit, OnDestroy
{
    reviewState$: Observable<ReviewState>;
    detailForm: any;

    constructor(
        private formBuilder: FormBuilder,
        protected dataService: DataService,
        private changeDetector: ChangeDetectorRef,
        private notificationService: NotificationService,
    ) {
        super();

        this.detailForm = this.formBuilder.group({
            summary: '',
            body: ['', Validators.required],
            rating: [0, Validators.required],
            authorName: '',
            authorLocation: '',
            state: '',
            response: '',
        });
    }

    ngOnInit(): void {
        this.init();
        this.reviewState$ = this.entity$.pipe(map(review => review.state as ReviewState));
    }

    ngOnDestroy(): void {
        this.destroy();
    }

    approve() {
        this.saveChanges()
            .pipe(switchMap(() => this.dataService.mutate(ApproveReviewDocument, { id: this.id })))
            .subscribe({
                next: () => {
                    this.detailForm.markAsPristine();
                    this.changeDetector.markForCheck();
                    this.notificationService.success('Review was approved');
                },
                error: () => {
                    this.notificationService.error('An error occurred when attempting to approve the review');
                }
            });
    }
    reject() {
        this.saveChanges()
            .pipe(switchMap(() => this.dataService.mutate(RejectReviewDocument, { id: this.id })))
            .subscribe({
                next: () => {
                    this.detailForm.markAsPristine();
                    this.changeDetector.markForCheck();
                    this.notificationService.success('Review was rejected');
                },
                error: () => {
                    this.notificationService.error('An error occurred when attempting to reject the review');
                }
            });
    }

    save() {
        this.saveChanges()
            .pipe(filter(result => !!result))
            .subscribe({
                next: () => {
                    this.detailForm.markAsPristine();
                    this.changeDetector.markForCheck();
                    this.notificationService.success('Review was saved');
                },
                error: () => {
                    this.notificationService.error('An error occurred when attempting to save the review');
                }
            });
    }

    private saveChanges(): Observable<boolean> {
        if (this.detailForm.dirty) {
            const { summary, body, response } = this.detailForm.value;
            const input: UpdateProductReviewInput = {
                id: this.id,
                summary: summary ?? undefined,
                body: body ?? undefined,
                response: response ?? undefined,
            };
            return this.dataService.mutate(UpdateReviewDocument, { input }).pipe(mapTo(true));
        } else {
            return of(false);
        }
    }

    protected setFormValues(entity: ProductReviewFragment): void {
        this.detailForm.patchValue({
            summary: entity.summary,
            body: entity.body,
            rating: entity.rating,
            authorName: entity.authorName,
            authorLocation: entity.authorLocation,
            state: entity.state,
            response: entity.response,
        });
    }
}
