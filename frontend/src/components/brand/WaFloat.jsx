import { MessageCircle } from 'lucide-react';
import { WA_HREF } from './siteData';

export default function WaFloat() {
  return (
    <a href={WA_HREF} target="_blank" rel="noopener noreferrer" className="b-wa" aria-label="Napsat na WhatsApp" data-testid="whatsapp-button" data-cur="Napsat">
      <MessageCircle aria-hidden="true" />
    </a>
  );
}
