import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface ParentConsentEmailPayload {
  parentEmail: string;
  userId: string;
  consentToken: string;
  expiresAt: Date;
}

interface DeletionEmailPayload {
  parentEmail: string;
  childDisplayName: string;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly configService: ConfigService) {}

  sendParentConsentEmail(payload: ParentConsentEmailPayload) {
    const appUrl = this.configService.get<string>('APP_PUBLIC_URL') ?? 'http://localhost:8081';
    const consentLink = `${appUrl}/parent-consent?userId=${encodeURIComponent(payload.userId)}&token=${encodeURIComponent(payload.consentToken)}`;

    // Mail dispatch is abstracted here; production wiring can plug a real provider.
    return {
      queued: true,
      to: payload.parentEmail,
      consentLink,
      expiresAt: payload.expiresAt.toISOString(),
    };
  }

  sendDeletionConfirmationEmail(payload: DeletionEmailPayload) {
    return {
      queued: true,
      to: payload.parentEmail,
      subject: 'Confirmation de suppression de compte',
      childDisplayName: payload.childDisplayName,
    };
  }
}
