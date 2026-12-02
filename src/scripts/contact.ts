/** Formulaire « Proposer un échange ».
 *  Avec un service d'envoi (site.json > contact.formulaire) : envoi direct, sans quitter la page.
 *  Sans : le message préparé s'ouvre dans la messagerie du visiteur. */
import { $, $$ } from './util';

export function initContact() {
  for (const form of $$<HTMLFormElement>('[data-contact]')) {
    const status = $('[data-contact-status]', form);
    const endpoint = form.dataset.endpoint;
    const email = form.dataset.email;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      if (data.get('_gotcha')) return;
      const v = (k: string) => String(data.get(k) ?? '').trim();
      if (endpoint) {
        if (status) status.textContent = 'Envoi en cours…';
        try {
          const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error(String(res.status));
          form.reset();
          if (status) status.textContent = 'Merci, votre demande est bien partie. Je vous recontacte très vite.';
        } catch {
          if (status) status.textContent = `L’envoi n’a pas abouti. Vous pouvez m’écrire directement à ${email}.`;
        }
        return;
      }
      if (!email) return;
      const subject = `Proposition d’échange${v('entreprise') ? ` · ${v('entreprise')}` : ''}`;
      const body = [
        `Bonjour ${form.dataset.nom ?? ''},`.replace(' ,', ','),
        '',
        v('message') || 'J’aimerais échanger avec vous.',
        '',
        `${v('nom')}${v('entreprise') ? `, ${v('entreprise')}` : ''}`,
        v('email'),
        v('telephone') ? `Téléphone : ${v('telephone')}` : '',
      ].filter((l, i, a) => l !== '' || (i > 0 && a[i - 1] !== '')).join('\n');
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (status) status.textContent = 'Votre messagerie s’ouvre avec le message prêt à partir.';
    });
  }
}
