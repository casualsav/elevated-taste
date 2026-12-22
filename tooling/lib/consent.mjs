/**
 * consent.mjs — get a site's cookie banner out of the way before anything is captured.
 *
 * A quarter of the library was distilled with a consent banner in frame: it hides part of the
 * screen, adds a foreign layer to the architecture read, and its slide-in was once recorded as
 * the site's own motion. A visitor sees it for a second; the design is what stays.
 *
 * It refuses when the banner offers that, otherwise closes or hides it. It never accepts.
 */

// Containers the common consent tools inject; some draw in a shadow root or an iframe, where
// there is no text to read, so they are known by name.
const KNOWN = '#onetrust-consent-sdk, #CybotCookiebotDialog, #usercentrics-root, #usercentrics-cmp-ui, #didomi-host, #cookie-law-info-bar, #hs-eu-cookie-confirmation, .osano-cm-window, .cky-consent-container, [id^="sp_message_container"], [id^="transcend-consent"]';
const BUTTONS = 'button, [role="button"], a, input[type="button"]';

const REFUSE = /\b(reject|decline|deny|refuse|disagree|opt out)\b|\b(only|just) (the )?(essential|necessary|required)\b|\b(essential|necessary|required)( cookies)? only\b|^(essential|necessary)( cookies)?$|without accepting|^no,? thanks/i;
const CLOSE = /^(close|dismiss|got it|ok|okay|×|✕|✖|x)$/i;
const ACCEPT = /^(accept|allow|agree|i (accept|agree)|enable all)\b/i;

/**
 * Which of a floating box's button labels to press: the index of a refusal, else of a plain
 * close, else -1 (it only offers to accept). null when no label answers a consent question at
 * all: a sidebar on a page about cookies, not a banner.
 */
export function consentChoice(labels) {
  const clean = labels.map((l) => String(l || '').replace(/\s+/g, ' ').trim());
  const refuse = clean.findIndex((l) => l.length < 60 && REFUSE.test(l));
  if (refuse !== -1) return refuse;
  const close = clean.findIndex((l) => CLOSE.test(l));
  return close !== -1 || clean.some((l) => ACCEPT.test(l)) ? close : null;
}

/** Refuse or hide the consent banner on a loaded page. Returns 'refused', 'hidden' or null. */
export async function refuseConsent(page) {
  const boxes = await page.evaluateHandle(([known, buttons]) => {
    const shown = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const floats = (el) => ['fixed', 'sticky'].includes(getComputedStyle(el).position) || el.matches('dialog, [role="dialog"], [role="alertdialog"]');
    const named = [...document.querySelectorAll(known)].find((el) => shown(el) || el.shadowRoot || el.querySelector('iframe'));
    if (named) return [named];
    return [...document.querySelectorAll('body *')].filter((el) => {
      const text = el.textContent;
      return text.length < 3000 && /\bcookies?\b/i.test(text) && floats(el) && shown(el) && el.querySelector(buttons);
    });
  }, [KNOWN, BUTTONS]);
  for (const box of (await boxes.getProperties()).values()) {
    const done = await dismiss(page, box.asElement());
    if (done) return done;
  }
  return null;
}

async function dismiss(page, box) {
  const buttons = [];
  for (const b of await box.$$(BUTTONS)) if (await b.isVisible()) buttons.push(b);
  const labels = await Promise.all(buttons.map((b) => b.evaluate((el) => el.textContent.trim() || el.value || el.getAttribute('aria-label') || '')));
  const pick = consentChoice(labels) ?? (await box.evaluate((el, known) => el.matches(known), KNOWN) ? -1 : null);
  if (pick === null) return null;
  let pressed = false;
  if (pick !== -1) {
    pressed = await buttons[pick].click({ timeout: 2000 }).then(() => true, () => false); // false: covered or moving
    await page.waitForTimeout(700); // the banner's own exit animation
    await page.waitForLoadState('domcontentloaded'); // some sites reload to apply the choice
  }
  // hidden either way: a press can leave a "saved" note, or do nothing
  await box.evaluate((el) => el.style.setProperty('display', 'none', 'important'))
    .catch((e) => console.warn(`  consent banner left with its page: ${e.message.split('\n')[0]}`));
  return pressed ? 'refused' : 'hidden';
}
