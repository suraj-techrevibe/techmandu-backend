import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService, SharedModule, NotificationService } from '@vendure/admin-ui/core';
import gql from 'graphql-tag';
import { map } from 'rxjs/operators';

type SellerRegistration = {
  id: string;
  createdAt: string;
  updatedAt: string;
  panNo: string;
  businessName: string;
  businessRegistrationNo: string;
  address: string;
  ownerName: string;
  phone: string;
  email: string;
  isVerified: boolean;
  panPhoto: { id: string, preview: string };
  documents: { id: string, preview: string, name: string, source: string }[];
};

@Component({
  selector: 'seller-registration-detail',
  standalone: true,
  templateUrl: './seller-registration-detail.component.html',
  styleUrls: ['./seller-registration-detail.component.scss'],
  imports: [SharedModule, CommonModule],
})
export class SellerRegistrationDetailComponent implements OnInit {
  id!: string;
  loading = true;
  registration: SellerRegistration | null = null;

  private readonly GET_REGISTRATION = gql`
    query GetSellerRegistration($id: ID!) {
      sellerRegistration(id: $id) {
        id
        createdAt
        updatedAt
        panNo
        businessName
        businessRegistrationNo
        address
        ownerName
        phone
        email
        isVerified
        panPhoto { 
                id
                preview
                source
            }
                documents { 
                id 
                preview 
                source 
                name 
                type 
            }
      }
    }
  `;

  private readonly DELETE_REGISTRATION = gql`
    mutation DeleteSellerRegistration($id: ID!) {
      deleteSellerRegistration(id: $id) {
        result
        message
      }
    }
  `;

  private readonly VERIFY_REGISTRATION = gql`
    mutation VerifySellerRegistration($id: ID!) {
      verifySellerRegistration(id: $id) {
        success
        message
      }
    }
  `;

  constructor(
    private route: ActivatedRoute,
    private dataService: DataService,
    private notificationService: NotificationService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.notificationService.error('Invalid registration id');
      this.router.navigate(['/extensions/seller-registrations']);
      return;
    }
    this.id = id;
    this.loadRegistration();
  }

  /** Fetch seller registration detail */
  private loadRegistration() {
    this.loading = true;
    this.dataService
      .query<{ sellerRegistration: SellerRegistration }>(this.GET_REGISTRATION, { id: this.id })
      .mapSingle(d => d.sellerRegistration)
      .subscribe({
        next: reg => {
          this.registration = reg;
          this.loading = false;
        },
        error: err => {
          this.loading = false;
          this.notificationService.error('Failed to load: ' + err.message);
          this.router.navigate(['/extensions/seller-registrations']);
        },
      });
  }

  /** Navigate back to list view */
  backToList() {
    this.router.navigate(['/extensions/seller-registrations']);
  }

  /** Delete seller registration */
  onDelete() {
    if (!this.id) {
      this.notificationService.error('Invalid registration id');
      return;
    }

    this.loading = true;
    this.dataService
      .mutate<{ deleteSellerRegistration: { result: string; message?: string } }>(
        this.DELETE_REGISTRATION,
        { id: this.id },
      )
      .pipe(map(res => res.deleteSellerRegistration))
      .subscribe({
        next: ({ result, message }) => {
          this.loading = false;
          if (result === 'DELETED') {
            this.notificationService.success('Registration deleted');
            setTimeout(() => {
              this.router.navigate(['/extensions/seller-registrations']);
            }, 1000);
          } else {
            this.notificationService.warning(message || 'Delete reported no change');
          }
        },
        error: err => {
          this.loading = false;
          this.notificationService.error('Failed to delete: ' + err.message);
        },
      });
  }

  /**
   * Verify seller registration OR resend verification email if already verified.
   * Calls the same mutation in both cases, and reloads page after success.
   */
  onVerify() {
    if (!this.id) {
      this.notificationService.error('Invalid registration id');
      return;
    }

    const isResend = !!this.registration?.isVerified;

    this.loading = true;
    this.dataService
      .mutate<{ verifySellerRegistration: { success: boolean; message: string } }>(
        this.VERIFY_REGISTRATION,
        { id: this.id },
      )
      .pipe(map(res => res.verifySellerRegistration))
      .subscribe({
        next: ({ success, message }) => {
          this.loading = false;
          if (success) {
            if (isResend) {
              this.notificationService.success(message || 'Verification email resent');
            } else {
              this.notificationService.success(message || 'Seller verified successfully');
              setTimeout(() => window.location.reload(), 800);

            }
            // ✅ Reload after success to refresh latest data
          } else {
            this.notificationService.warning(message || (isResend ? 'Resend failed' : 'Verification failed'));
          }
        },
        error: err => {
          this.loading = false;
          this.notificationService.error(
            (isResend ? 'Failed to resend email: ' : 'Failed to verify: ') + err.message,
          );
        },
      });
  }

  /** Display label if you want to use it elsewhere */
  get verifiedLabel(): string {
    return this.registration?.isVerified ? 'Resend Email' : 'Verify';
  }
}
