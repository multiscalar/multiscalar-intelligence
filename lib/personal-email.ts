// Personal and throwaway email providers, which the contact form turns away:
// the lab replies to work addresses only (lib/contact.ts). Not exhaustive; add
// a domain here when one gets through.

// Exact domains.
const DOMAINS = new Set([
  // Google, Apple, Microsoft
  "gmail.com", "googlemail.com", "icloud.com", "me.com", "mac.com", "msn.com", "passport.com",
  // Privacy-minded
  "proton.me", "protonmail.com", "protonmail.ch", "pm.me", "tutanota.com", "tutanota.de", "tuta.io",
  "tuta.com", "keemail.me", "fastmail.com", "fastmail.fm", "hey.com", "duck.com", "mailbox.org",
  "posteo.de", "posteo.net", "runbox.com", "startmail.com", "skiff.com", "simplelogin.com",
  "anonaddy.me", "addy.io",
  // Other webmail
  "mail.com", "email.com", "usa.com", "zoho.com", "zohomail.com", "zohomail.eu", "gmx.com", "gmx.net",
  "gmx.de", "gmx.at", "gmx.ch", "gmx.co.uk", "gmx.fr", "web.de", "inbox.com", "rocketmail.com",
  "rediffmail.com", "lycos.com", "hushmail.com", "mail.ee",
  // Russia, China, Korea, Japan
  "yandex.com", "yandex.ru", "ya.ru", "mail.ru", "bk.ru", "inbox.ru", "list.ru", "rambler.ru",
  "qq.com", "foxmail.com", "163.com", "126.com", "yeah.net", "sina.com", "sina.cn", "sohu.com",
  "aliyun.com", "naver.com", "hanmail.net", "daum.net", "nate.com", "docomo.ne.jp", "ezweb.ne.jp",
  "softbank.ne.jp",
  // Europe's internet providers
  "libero.it", "virgilio.it", "tiscali.it", "tin.it", "alice.it", "tim.it", "fastwebnet.it",
  "email.it", "inwind.it", "iol.it", "orange.fr", "wanadoo.fr", "free.fr", "laposte.net", "sfr.fr",
  "neuf.fr", "bbox.fr", "t-online.de", "freenet.de", "arcor.de", "telefonica.net", "terra.es",
  "btinternet.com", "btopenworld.com", "sky.com", "virginmedia.com", "ntlworld.com", "talktalk.net",
  "blueyonder.co.uk", "o2.co.uk", "seznam.cz", "wp.pl", "o2.pl", "onet.pl", "interia.pl",
  "telenet.be", "skynet.be", "ziggo.nl", "kpnmail.nl", "planet.nl", "home.nl", "bluewin.ch",
  "sapo.pt", "abv.bg", "ukr.net",
  // North America's internet providers
  "comcast.net", "verizon.net", "att.net", "sbcglobal.net", "bellsouth.net", "cox.net",
  "charter.net", "earthlink.net", "optonline.net", "frontier.com", "shaw.ca", "rogers.com",
  "sympatico.ca", "videotron.ca", "telus.net",
  // Elsewhere
  "bigpond.com", "bigpond.net.au", "optusnet.com.au", "xtra.co.nz", "uol.com.br", "bol.com.br",
  "terra.com.br", "ig.com.br",
  // Throwaway
  "mailinator.com", "guerrillamail.com", "guerrillamail.net", "sharklasers.com", "10minutemail.com",
  "temp-mail.org", "tempmail.com", "yopmail.com", "yopmail.fr", "trashmail.com", "getnada.com",
  "dispostable.com", "maildrop.cc", "mintemail.com", "throwawaymail.com", "mohmal.com",
  "emailondeck.com", "burnermail.io", "spamgourmet.com", "33mail.com", "mailnesia.com",
]);

// Providers with an address under many country domains (hotmail.co.uk,
// yahoo.fr, outlook.it, aol.de…): the name, then .com, .net or a country
// ending, so a company's live.example.com still passes.
const FAMILIES =
  /^(hotmail|outlook|live|windowslive|yahoo|ymail|aol|aim|gmx|yandex|googlemail)\.(com|net|[a-z]{2}|(co|com)\.[a-z]{2})$/;

export function isPersonalEmail(email: string): boolean {
  const domain = email.split("@").pop()?.toLowerCase().replace(/\.$/, "") ?? "";
  return DOMAINS.has(domain) || FAMILIES.test(domain);
}
