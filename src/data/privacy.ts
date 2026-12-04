/**
 * Privacy copy. Facts below are taken from this repository and from the
 * vendors' public documentation where a duration is not set in our code.
 *
 * TODO(yezid): legal review — the “we do not sell or share” sentence is unchanged and sits next to Apollo person-level tracking (US individuals, and LiveIntent hashed email when Apollo allows it).
 * TODO(yezid): confirm which model-provider key is set on the Worker. Code prefers GEMINI_API_KEY, then OPENAI_API_KEY, then ANTHROPIC_API_KEY. Production health detail is token-gated, so the live provider is not visible here.
 * TODO(yezid): confirm how long Google Gemini, OpenAI, or Anthropic retain chat prompts, and how long Attio keeps notes. This repository does not set those periods.
 * TODO(yezid): confirm the GA4 property has not overridden Google’s 2-year cookie default. Analytics.astro sets anonymize_ip only.
 * TODO(yezid): confirm Turnstile pre-clearance and Bot Fight Mode in the Cloudflare dashboard. They are not in this repository. Pre-clearance defaults off, so cf_clearance is not confirmed.
 * TODO(yezid): confirm whether any Zaraz tools are configured and their purpose IDs. None are in this repository. The live homepage HTML on 2026-12-01 did not include /cdn-cgi/zaraz/s.js.
 * TODO(yezid): confirm who injects /.webmcp/bridge.js on production. It is not in this repository. A string search of that file found no cookies, localStorage, or analytics calls.
 * TODO(yezid): confirm whether Cybercon Solutions meets the controller thresholds in the Florida Digital Bill of Rights. The policy says the rights apply where the law applies.
 * TODO(yezid): confirm Apollo account settings for person-level identification. The tracker we load calls Apollo’s can_track endpoint and, when that allows it, loads LiveIntent from d-code.liadm.com.
 */
export type PrivacyLocale = 'en' | 'es';

export const privacyContent = {
  en: {
    metaTitle: 'Privacy and Cookie Policy | Cybercon Solutions LLC',
    metaDescription:
      'How Cybercon Solutions collects, uses, and protects your information. Cookie categories, analytics and marketing choices, Global Privacy Control, and your rights.',
    title: 'Privacy & Cookie Policy',
    eyebrow: 'Legal',
    /** ISO date for JSON-LD dateModified (keep in sync with lastUpdated copy). */
    dateModified: '2026-12-04',
    lastUpdated: 'Last updated: December 4, 2026',
    intro:
      'This policy explains what information CYBERCON SOLUTIONS collects when you use this website, how we use and protect it, the cookies and similar technologies we use, and the choices and rights you have. Analytics and marketing tools stay off until you opt in. You can reject them and keep using the site. If your browser sends Global Privacy Control, we treat that as a rejection of those tools.',
    controllerHeading: 'Who is responsible for your data',
    controller:
      'CYBERCON SOLUTIONS (Cybercon Solutions LLC), 407 Lincoln Rd. Suite 6H PMB 7209, Miami Beach, Florida 33139, United States, serving Cooper City & Davie, Florida. Questions about this policy or your data: info@cybercon-solutions.com · (754) 300-9786.',
    sections: [
      {
        heading: '1. Information we collect',
        blocks: [
          {
            sub: 'Information you give us',
            body: 'When you submit the assessment or contact form, we collect the full name, work email, and (when provided) company name and message. When you use the free breach check, we collect the work email you enter so we can look up known breaches and follow up. When you run the free email DNS check, we look up public DNS for the domain you enter. We do not ask for a mailbox password. If you also leave a work email, we store that address with the domain and the score so we can follow up. When you complete the free AI security readiness check and choose to send your result, we collect your name, company, work email, and the readiness score and answers so we can follow up. We use these only to respond to your request and to contact you about the services you asked about.',
          },
          {
            sub: 'Information collected automatically',
            body: 'If you allow analytics, Google Analytics collects usage data (pages viewed, approximate location derived by Google, device and browser type, and referral source). If you allow marketing, the Apollo.io website tracker identifies the company associated with a visit and, for visitors in the United States, can identify individuals for B2B outreach. When Apollo’s own can_track check allows it, that tracker also loads LiveIntent, which can return a hashed email. For security, Cloudflare Turnstile processes limited technical data (including your IP address) when you complete a form’s human-verification check. Typefaces on this site (Inter, Sora, and IBM Plex Mono) are files we host ourselves. They do not set cookies and they do not contact a third-party font service.',
          },
        ],
      },
      {
        heading: '2. Cookies and similar technologies',
        body: 'Strictly necessary storage runs so the site, the consent choice, and security checks work. Analytics and marketing stay off until you turn them on. Accept all turns both on. Reject non-essential leaves both off. Preferences lets you choose each one; both start off. Closing the banner, pressing Escape on a first visit, or scrolling does not record a choice. You can change your mind anytime with Cookie settings in the footer. Withdrawing analytics deletes Google Analytics cookies (_ga and _ga_*) and our first-party attribution memory. Withdrawing marketing deletes Apollo’s browser storage. We remember the choice for 12 months. Fonts are self-hosted. Site search loads Pagefind from this website when you search; it does not set a tracking cookie. This repository does not embed a Cloudflare Zaraz loader. If Zaraz is present on the domain, the banner tells it to follow the same analytics and marketing choices. Whether any Zaraz tool is turned on in the Cloudflare dashboard is not visible in this website’s code.',
        table: {
          headers: ['Name / provider', 'Purpose', 'Category', 'Duration'],
          rows: [
            [
              'Cloudflare Turnstile (Cloudflare, Inc.)',
              'Human verification on the assessment, contact, site-check, breach-check, email DNS, and AI readiness forms, and in chat after repeated messages. The script is challenges.cloudflare.com/turnstile/v0/api.js. This site’s code does not set a first-party Turnstile cookie. Cloudflare documents a __cf_bm bot cookie that expires after 30 minutes of inactivity. A cf_clearance cookie is issued only if Turnstile pre-clearance is enabled; that switch is not in this repository and Cloudflare’s default is off.',
              'Strictly necessary',
              '30 minutes of inactivity for __cf_bm, when Cloudflare sets it',
            ],
            [
              'Consent choice (cookie: cybercon_consent; local storage: cybercon-consent-v2)',
              'Remembers analytics and marketing on or off, the configuration version, and whether the choice came from the banner or from Global Privacy Control. An older cybercon-consent-v1 value is read once so a previous “accept” keeps analytics on and marketing off until you choose again.',
              'Strictly necessary',
              '12 months',
            ],
            [
              'Consent log id (local storage: cybercon-consent-vid)',
              'A random id created in the browser so we can hash it and group your consent events. It is not sent to Google or Apollo.',
              'Strictly necessary',
              'Until you clear site data',
            ],
            [
              'Client session (cookie: cybercon_session)',
              'Keeps you signed in to the client area after Auth0 authentication. The cookie max age in this site’s code is 8 hours.',
              'Strictly necessary (client area only)',
              '8 hours',
            ],
            [
              'Auth0 login state (cookie: auth0_state)',
              'Ties the sign-in request to its callback. Set only when you start client-area login.',
              'Strictly necessary (client area login only)',
              '10 minutes',
            ],
            [
              'Chat session (session storage: cybercon_chat_agent, cybercon_chat_locale)',
              'Remembers which on-site guide and language you are using. Written only after you open the chat widget.',
              'Strictly necessary (after you open chat)',
              'Until the browser tab session ends',
            ],
            [
              'Google Analytics (_ga, _ga_*) — Google LLC',
              'Measures site traffic. gtag.js loads only after you allow analytics. The tag sets anonymize_ip and does not set cookie_expires, so Google’s documented default applies. Consent Mode keeps ad storage denied unless you also allow marketing.',
              'Analytics (optional)',
              '2 years (Google’s default)',
            ],
            [
              'First-party attribution (local storage: cybercon-attribution-v1)',
              'Stores the landing path, referrer, and utm parameters so a later form can include them. Written only after analytics is allowed, and removed when analytics is turned off.',
              'Analytics (optional)',
              'Until analytics is turned off or you clear site data',
            ],
            [
              'Apollo.io website tracker — Apollo Graph, Inc.',
              'Identifies visiting companies and, for visitors in the United States, individuals, for B2B outreach. Loads only after you allow marketing. Browser storage from the tracker we ship: apolloAnonId (no expiry in the script), an event queue named with our Apollo app id (kept until the events are sent), and liveIntentData for 24 hours when LiveIntent runs. LiveIntent’s script is d-code.liadm.com and loads only when Apollo’s can_track endpoint allows it. Events go to aplo-evnt.com.',
              'Marketing (optional)',
              'apolloAnonId until deleted; event queue until sent; liveIntentData 24 hours',
            ],
          ],
        },
      },
      {
        heading: '3. Sophia and the other on-site AI guides',
        body: 'The chat button on each page is an AI assistant. The guides rotate among Sophia, Luci, Gabriella, and Angel. Opening the widget does not send a transcript or an identifier to a third party. Before the first message, the widget shows a short notice. Nothing is sent to the model until you choose Start chat and then send a message. The Worker then forwards the conversation to the configured model provider to write a reply. The code uses Google Gemini (generativelanguage.googleapis.com, model gemini-3.5-flash-lite unless CHAT_AI_MODEL or SITE_CHECK_AI_MODEL overrides it) when GEMINI_API_KEY is set, otherwise OpenAI, otherwise Anthropic. If none of those keys is set, the reply is chosen from on-site answers and is not sent to a model provider. We do not keep a separate chat database. If a message includes an email address, the transcript (up to 4,000 characters) is saved on the matching person in Attio, our CRM, and may also be emailed to us through Web3Forms when that key is set. That lead log written by the server includes the email and IP address. Which provider key is set in production, and how long the provider or Attio keeps the text, is not set in this website’s code. The chat notice links to this policy.',
      },
      {
        heading: '4. Global Privacy Control',
        body: 'If your browser sends Global Privacy Control — navigator.globalPrivacyControl, or the Sec-GPC: 1 header on a request our Worker sees — we treat that as Reject non-essential. Analytics and marketing stay off, and we do not wait for a click. You see a short “Privacy signal honored” note instead of the choice banner. A choice you already saved on this site (Accept all, Reject non-essential, or saved preferences under the current consent version) still wins over the signal. Cookie settings in the footer opens preferences so you can choose again. We publish that this site honors the signal at /.well-known/gpc.json.',
      },
      {
        heading: '5. Consent records',
        body: 'When you make a choice in the banner, or when Global Privacy Control applies and you had not already chosen on this version of the banner, the browser sends a consent event to our server. We store a random visitor id only as a hash, the time, whether analytics was on, whether marketing was on, that strictly necessary storage was on, the consent configuration version, and the source (banner click or Global Privacy Control). The record does not include your IP address, name, or email. Records older than 12 months are deleted when a new event is saved. The log is off until the consent database is connected.',
      },
      {
        heading: '6. How we use your information',
        list: [
          'To respond to your assessment, contact, breach-check, email DNS check, site-check, or readiness request and to communicate with you about our services.',
          'To keep the website secure and prevent spam and abuse.',
          'With your analytics choice, to measure and improve site performance and content.',
          'With your marketing choice, to identify companies (and individuals in the United States, when Apollo’s tracker does so) who use the site so we can follow up about our services.',
          'To answer a chat message you send, and to follow up when you include an email.',
          'To authenticate and protect the client area when you sign in.',
        ],
      },
      {
        heading: '7. Legal bases (for EEA/UK visitors)',
        list: [
          'Consent — for analytics and for marketing, separately. Each category runs only after you opt in, or stays off when Global Privacy Control applies and you have not already chosen. You may withdraw either category with Cookie settings.',
          'Steps taken at your request / legitimate interests — to respond to your inquiry and provide the information you asked for.',
          'Legitimate interests — to protect our website and services from abuse (including strictly necessary security checks such as Turnstile on forms).',
        ],
      },
      {
        heading: '8. Sharing and service providers',
        body: 'We do not sell or rent your personal information. We share it only with service providers who process it on our behalf:',
        list: [
          'Attio — our CRM. Stores an assessment, contact, site-check, breach-check, email DNS check, readiness, or chat request (when an email is present) as a person and company so we can follow up. A chat transcript is included only in that case.',
          'Web3Forms — may deliver a form, breach-check, email DNS check, site-check, readiness, or chat lead to us by email when that key is set.',
          'Have I Been Pwned — when you use the free breach check, we send the email address you enter to Have I Been Pwned’s API to look up known data breaches. We do not send passwords.',
          'Cloudflare DNS — when you use the free email DNS check, we send the domain name to Cloudflare’s public resolver (cloudflare-dns.com) to read DNS records. If an MTA-STS policy is published, we also fetch the policy file on that domain’s mta-sts host.',
          'Cloudflare — website hosting (Cloudflare Workers), bot protection (Turnstile), and CDN.',
          'Auth0 — authentication for the client area.',
          'Google — analytics, only if you allow analytics. Chat replies use Google Gemini when that key is the one configured.',
          'OpenAI or Anthropic — chat replies, only if that provider’s key is the one configured and Gemini is not.',
          'Apollo.io — company and, for visitors in the United States, individual identification for B2B outreach, only if you allow marketing.',
          'LiveIntent — loaded by the Apollo tracker only when Apollo’s can_track endpoint allows it and you have allowed marketing. It can return a hashed email that the tracker sends on to Apollo.',
        ],
        after:
          'These providers may process data outside your country; where required, appropriate safeguards (such as Standard Contractual Clauses) apply.',
      },
      {
        heading: '9. Data retention',
        body: 'We keep form submissions only as long as needed to respond to your request and for reasonable business records, then delete them. Analytics data is retained according to Google Analytics’ retention settings. Apollo.io and LiveIntent retain visitor-identification data according to their own settings. A chat transcript is not stored in a database of ours; when an email is present it is kept with the Attio note and, if configured, the Web3Forms email. Client-area session cookies expire after 8 hours. The login state cookie expires after 10 minutes. Consent records are deleted after 12 months.',
      },
      {
        heading: '10. Your rights',
        body: 'Depending on where you live, you may have the right to access, correct, delete, or restrict use of your personal information, to object to processing, to data portability, and to withdraw consent. Under U.S. state laws such as the CCPA/CPRA, you may request to know or delete your information and to opt out of “sale” or “sharing” — we do not sell or share personal information as those terms are defined. That “do not sell or share” sentence is unchanged. It sits next to Apollo’s identification of individuals in the United States when marketing is on, including a hashed email if LiveIntent runs, and that pairing needs legal review before the sentence is relied on. Florida residents may also have rights under the Florida Digital Bill of Rights — including to access or delete personal data, to opt out of the sale of personal data, and to opt out of certain processing of sensitive data — where that law applies. To exercise any right, contact us at info@cybercon-solutions.com.',
      },
      {
        heading: '11. Children’s privacy',
        body: 'This site is intended for businesses and is not directed to children under 13, and we do not knowingly collect their information.',
      },
      {
        heading: '12. Changes to this policy',
        body: 'We may update this policy as our services and legal obligations evolve. The “Last updated” date above reflects the latest revision.',
      },
      {
        heading: '13. Contact us',
        body: 'CYBERCON SOLUTIONS — info@cybercon-solutions.com · (754) 300-9786 · 407 Lincoln Rd. Suite 6H PMB 7209, Miami Beach, Florida 33139, United States.',
      },
    ],
  },
  es: {
    metaTitle: 'Política de privacidad y cookies | Cybercon Solutions',
    metaDescription:
      'Cómo Cybercon Solutions recopila, usa y protege tu información. Categorías de cookies, analítica y marketing, Control Global de Privacidad y tus derechos.',
    title: 'Política de Privacidad y Cookies',
    eyebrow: 'Legal',
    dateModified: '2026-12-04',
    lastUpdated: 'Última actualización: 4 de diciembre de 2026',
    intro:
      'Esta política explica qué información recopila CYBERCON SOLUTIONS cuando usas este sitio, cómo la usamos y protegemos, las cookies y tecnologías similares que empleamos, y las opciones y derechos que tienes. La analítica y el marketing permanecen desactivados hasta que los aceptes. Puedes rechazarlos y seguir usando el sitio. Si tu navegador envía la señal de Control Global de Privacidad, la tratamos como un rechazo de esas herramientas.',
    controllerHeading: 'Quién es responsable de tus datos',
    controller:
      'CYBERCON SOLUTIONS (Cybercon Solutions LLC), 407 Lincoln Rd. Suite 6H PMB 7209, Miami Beach, Florida 33139, Estados Unidos, con servicio en Cooper City y Davie, Florida. Preguntas sobre esta política o tus datos: info@cybercon-solutions.com · (754) 300-9786.',
    sections: [
      {
        heading: '1. Información que recopilamos',
        blocks: [
          {
            sub: 'Información que nos das',
            body: 'Cuando envías el formulario de evaluación o de contacto, recopilamos el nombre completo, el correo de trabajo y (si los indicas) el nombre de la empresa y el mensaje. Cuando usas la revisión gratuita de filtraciones, recopilamos el correo de trabajo que ingresas para consultar filtraciones conocidas y dar seguimiento. Cuando corres la revisión gratuita de DNS del correo, consultamos el DNS público del dominio que ingresas. No pedimos la contraseña del buzón. Si además dejas un correo de trabajo, guardamos esa dirección con el dominio y el puntaje para dar seguimiento. Cuando completas la revisión gratuita de preparación en seguridad de IA y eliges enviar tu resultado, recopilamos tu nombre, empresa, correo de trabajo y la puntuación y respuestas de preparación para dar seguimiento. Los usamos solo para responder a tu solicitud y contactarte sobre los servicios que pediste.',
          },
          {
            sub: 'Información recopilada automáticamente',
            body: 'Si permites la analítica, Google Analytics recopila datos de uso (páginas vistas, ubicación aproximada calculada por Google, tipo de dispositivo y navegador, y fuente de referencia). Si permites el marketing, el rastreador web de Apollo.io identifica la empresa asociada a una visita y, para visitantes en Estados Unidos, puede identificar a las personas para contacto comercial B2B. Cuando la comprobación can_track de Apollo lo permite, ese rastreador también carga LiveIntent, que puede devolver un correo con hash. Por seguridad, Cloudflare Turnstile procesa datos técnicos limitados (incluida tu dirección IP) cuando completas la verificación humana de un formulario. Las tipografías de este sitio (Inter, Sora e IBM Plex Mono) son archivos que alojamos nosotros. No crean cookies y no contactan un servicio de fuentes de terceros.',
          },
        ],
      },
      {
        heading: '2. Cookies y tecnologías similares',
        body: 'El almacenamiento estrictamente necesario funciona para que operen el sitio, la elección de consentimiento y las comprobaciones de seguridad. La analítica y el marketing permanecen desactivados hasta que los actives. Aceptar todo activa ambos. Rechazar no esenciales deja ambos desactivados. Preferencias te deja elegir cada uno; ambos empiezan desactivados. Cerrar el aviso, pulsar Escape en la primera visita o desplazarte por la página no registra una elección. Puedes cambiar de opinión en cualquier momento con Configuración de cookies en el pie de página. Retirar la analítica borra las cookies de Google Analytics (_ga y _ga_*) y nuestra memoria de atribución. Retirar el marketing borra el almacenamiento de Apollo en el navegador. Recordamos la elección durante 12 meses. Las fuentes están alojadas en el sitio. La búsqueda carga Pagefind desde este sitio cuando buscas; no crea una cookie de rastreo. Este repositorio no incrusta el cargador de Cloudflare Zaraz. Si Zaraz está presente en el dominio, el aviso le indica que siga las mismas elecciones de analítica y marketing. Si hay alguna herramienta de Zaraz activa en el panel de Cloudflare no se ve en el código de este sitio.',
        table: {
          headers: ['Nombre / proveedor', 'Finalidad', 'Categoría', 'Duración'],
          rows: [
            [
              'Cloudflare Turnstile (Cloudflare, Inc.)',
              'Verificación humana en los formularios de evaluación, contacto, revisión del sitio, filtraciones, DNS del correo y preparación de IA, y en el chat después de varios mensajes. El script es challenges.cloudflare.com/turnstile/v0/api.js. El código de este sitio no crea una cookie propia de Turnstile. Cloudflare documenta una cookie antibots __cf_bm que caduca tras 30 minutos de inactividad. La cookie cf_clearance solo se emite si la preautorización de Turnstile está activa; ese ajuste no está en este repositorio y el valor predeterminado de Cloudflare es desactivado.',
              'Estrictamente necesarias',
              '30 minutos de inactividad para __cf_bm, cuando Cloudflare la crea',
            ],
            [
              'Elección de consentimiento (cookie: cybercon_consent; almacenamiento local: cybercon-consent-v2)',
              'Recuerda si la analítica y el marketing están activados o no, la versión de la configuración y si la elección vino del aviso o del Control Global de Privacidad. Un valor anterior en cybercon-consent-v1 se lee una vez: un “accept” previo deja la analítica activada y el marketing desactivado hasta que elijas de nuevo.',
              'Estrictamente necesarias',
              '12 meses',
            ],
            [
              'Id del registro de consentimiento (almacenamiento local: cybercon-consent-vid)',
              'Un id aleatorio creado en el navegador para que podamos aplicarle un hash y agrupar tus eventos de consentimiento. No se envía a Google ni a Apollo.',
              'Estrictamente necesarias',
              'Hasta que borres los datos del sitio',
            ],
            [
              'Sesión de clientes (cookie: cybercon_session)',
              'Mantiene tu sesión en el área de clientes tras autenticarte con Auth0. La edad máxima de la cookie en el código de este sitio es de 8 horas.',
              'Estrictamente necesarias (solo área de clientes)',
              '8 horas',
            ],
            [
              'Estado de inicio de sesión de Auth0 (cookie: auth0_state)',
              'Vincula la solicitud de inicio de sesión con su retorno. Solo se crea cuando empiezas el inicio de sesión del área de clientes.',
              'Estrictamente necesarias (solo el inicio de sesión)',
              '10 minutos',
            ],
            [
              'Sesión del chat (almacenamiento de sesión: cybercon_chat_agent, cybercon_chat_locale)',
              'Recuerda qué guía del sitio y qué idioma estás usando. Se escribe solo después de abrir el widget de chat.',
              'Estrictamente necesarias (después de abrir el chat)',
              'Hasta que termina la sesión de la pestaña',
            ],
            [
              'Google Analytics (_ga, _ga_*) — Google LLC',
              'Mide el tráfico del sitio. gtag.js se carga solo si permites la analítica. La etiqueta activa anonymize_ip y no define cookie_expires, así que aplica el valor predeterminado documentado por Google. El modo de consentimiento mantiene el almacenamiento publicitario denegado salvo que también permitas el marketing.',
              'Analítica (opcional)',
              '2 años (valor predeterminado de Google)',
            ],
            [
              'Atribución propia (almacenamiento local: cybercon-attribution-v1)',
              'Guarda la ruta de llegada, el referente y los parámetros utm para que un formulario posterior pueda incluirlos. Se escribe solo después de permitir la analítica y se borra cuando la analítica se desactiva.',
              'Analítica (opcional)',
              'Hasta que se desactiva la analítica o borras los datos del sitio',
            ],
            [
              'Rastreador web de Apollo.io — Apollo Graph, Inc.',
              'Identifica empresas visitantes y, para visitantes en Estados Unidos, a las personas, para contacto comercial B2B. Se carga solo si permites el marketing. Almacenamiento del rastreador que publicamos: apolloAnonId (el script no le pone caducidad), una cola de eventos con el id de nuestra app de Apollo (hasta que se envían) y liveIntentData durante 24 horas cuando LiveIntent se ejecuta. El script de LiveIntent es d-code.liadm.com y solo se carga cuando el endpoint can_track de Apollo lo permite. Los eventos van a aplo-evnt.com.',
              'Marketing (opcional)',
              'apolloAnonId hasta borrarlo; cola hasta enviarla; liveIntentData 24 horas',
            ],
          ],
        },
      },
      {
        heading: '3. Sophia y las demás guías de IA del sitio',
        body: 'El botón de chat de cada página es un asistente de IA. Las guías rotan entre Sophia, Luci, Gabriella y Angel. Abrir el widget no envía una transcripción ni un identificador a un tercero. Antes del primer mensaje, el widget muestra un aviso breve. No se envía nada al modelo hasta que eliges Empezar el chat y luego envías un mensaje. El Worker reenvía entonces la conversación al proveedor de modelo configurado para redactar la respuesta. El código usa Google Gemini (generativelanguage.googleapis.com, modelo gemini-3.5-flash-lite salvo que CHAT_AI_MODEL o SITE_CHECK_AI_MODEL lo cambien) cuando existe GEMINI_API_KEY; si no, OpenAI; si no, Anthropic. Si ninguna de esas claves está configurada, la respuesta sale de textos del sitio y no se envía a un proveedor de modelo. No guardamos una base de datos de chat aparte. Si un mensaje incluye un correo, la transcripción (hasta 4.000 caracteres) se guarda en la persona correspondiente en Attio, nuestro CRM, y también puede enviarse por correo mediante Web3Forms cuando esa clave existe. Ese registro del servidor incluye el correo y la dirección IP. Qué clave de proveedor está activa en producción, y cuánto tiempo el proveedor o Attio conservan el texto, no está definido en el código de este sitio. El aviso del chat enlaza a esta política.',
      },
      {
        heading: '4. Control Global de Privacidad',
        body: 'Si tu navegador envía el Control Global de Privacidad — navigator.globalPrivacyControl, o el encabezado Sec-GPC: 1 en una solicitud que ve nuestro Worker — lo tratamos como Rechazar no esenciales. La analítica y el marketing siguen desactivados, y no esperamos un clic. Ves una nota breve, “Señal de privacidad respetada”, en lugar del aviso de elección. Una elección que ya guardaste en este sitio (Aceptar todo, Rechazar no esenciales o preferencias guardadas en la versión actual del consentimiento) sigue teniendo prioridad sobre la señal. Configuración de cookies en el pie de página abre las preferencias para que puedas elegir de nuevo. Publicamos que este sitio respeta la señal en /.well-known/gpc.json.',
      },
      {
        heading: '5. Registros de consentimiento',
        body: 'Cuando eliges en el aviso, o cuando aplica el Control Global de Privacidad y aún no habías elegido en esta versión del aviso, el navegador envía un evento de consentimiento a nuestro servidor. Guardamos un id aleatorio de visitante solo como hash, la hora, si la analítica estaba activada, si el marketing estaba activado, que el almacenamiento estrictamente necesario estaba activado, la versión de la configuración y el origen (clic en el aviso o Control Global de Privacidad). El registro no incluye tu dirección IP, nombre ni correo. Los registros de más de 12 meses se eliminan cuando se guarda un evento nuevo. El registro permanece inactivo hasta que la base de datos de consentimiento esté conectada.',
      },
      {
        heading: '6. Cómo usamos tu información',
        list: [
          'Para responder a tu solicitud de evaluación, contacto, filtraciones, DNS del correo, revisión del sitio o preparación, y comunicarnos contigo sobre nuestros servicios.',
          'Para mantener el sitio seguro y prevenir spam y abusos.',
          'Con tu elección de analítica, para medir y mejorar el rendimiento y el contenido del sitio.',
          'Con tu elección de marketing, para identificar empresas (y personas en Estados Unidos, cuando el rastreador de Apollo lo hace) que usan el sitio y dar seguimiento sobre nuestros servicios.',
          'Para responder un mensaje de chat que envías y dar seguimiento cuando incluyes un correo.',
          'Para autenticar y proteger el área de clientes cuando inicias sesión.',
        ],
      },
      {
        heading: '7. Bases legales (visitantes del EEE/Reino Unido)',
        list: [
          'Consentimiento — para la analítica y para el marketing, por separado. Cada categoría se ejecuta solo después de que la aceptes, o permanece desactivada cuando aplica el Control Global de Privacidad y aún no habías elegido. Puedes retirar cualquiera de las dos con Configuración de cookies.',
          'Pasos a tu solicitud / intereses legítimos — para responder a tu consulta y darte la información pedida.',
          'Intereses legítimos — para proteger nuestro sitio y servicios del abuso (incluidas comprobaciones de seguridad estrictamente necesarias como Turnstile en formularios).',
        ],
      },
      {
        heading: '8. Compartir datos y proveedores',
        body: 'No vendemos ni alquilamos tu información personal. Solo la compartimos con proveedores que la procesan en nuestro nombre:',
        list: [
          'Attio — nuestro CRM. Guarda una solicitud de evaluación, contacto, revisión del sitio, filtraciones, DNS del correo, preparación o chat (cuando hay un correo) como persona y empresa para el seguimiento. La transcripción del chat se incluye solo en ese caso.',
          'Web3Forms — puede entregarnos por correo un formulario, una revisión de filtraciones, de DNS del correo, del sitio, de preparación o un lead del chat cuando esa clave está configurada.',
          'Have I Been Pwned — cuando usas la revisión gratuita de filtraciones, enviamos el correo que ingresas a la API de Have I Been Pwned para consultar filtraciones conocidas. No enviamos contraseñas.',
          'DNS de Cloudflare — cuando usas la revisión gratuita de DNS del correo, enviamos el dominio al resolver público de Cloudflare (cloudflare-dns.com) para leer registros DNS. Si hay una política MTA-STS, también pedimos el archivo de política en el host mta-sts de ese dominio.',
          'Cloudflare — alojamiento (Cloudflare Workers), protección antibots (Turnstile) y CDN.',
          'Auth0 — autenticación del área de clientes.',
          'Google — analítica, solo si permites la analítica. Las respuestas del chat usan Google Gemini cuando esa es la clave configurada.',
          'OpenAI o Anthropic — respuestas del chat, solo si la clave de ese proveedor es la configurada y Gemini no lo está.',
          'Apollo.io — identificación de empresas y, para visitantes en Estados Unidos, de personas para contacto comercial B2B, solo si permites el marketing.',
          'LiveIntent — lo carga el rastreador de Apollo solo cuando el endpoint can_track de Apollo lo permite y tú permitiste el marketing. Puede devolver un correo con hash que el rastreador reenvía a Apollo.',
        ],
        after:
          'Estos proveedores pueden procesar datos fuera de tu país; cuando corresponda, se aplican salvaguardas adecuadas (como las Cláusulas Contractuales Tipo).',
      },
      {
        heading: '9. Conservación de datos',
        body: 'Conservamos los envíos del formulario solo el tiempo necesario para responder y para registros comerciales razonables, y luego los eliminamos. Los datos de analítica se conservan según la configuración de Google Analytics. Apollo.io y LiveIntent conservan los datos de identificación de visitantes según su propia configuración. No guardamos la transcripción del chat en una base de datos nuestra; cuando hay un correo, queda en la nota de Attio y, si está configurado, en el correo de Web3Forms. Las cookies de sesión del área de clientes caducan a las 8 horas. La cookie de estado del inicio de sesión caduca a los 10 minutos. Los registros de consentimiento se eliminan a los 12 meses.',
      },
      {
        heading: '10. Tus derechos',
        body: 'Según dónde vivas, puedes tener derecho a acceder, corregir, eliminar o restringir el uso de tu información personal, a oponerte al tratamiento, a la portabilidad y a retirar el consentimiento. Bajo leyes estatales de EE. UU. como la CCPA/CPRA, puedes solicitar conocer o eliminar tu información y optar por no participar en la “venta” o “compartición” — no vendemos ni compartimos información personal según esas definiciones. Esa frase de “no vendemos ni compartimos” no cambia. Queda junto a la identificación de personas en Estados Unidos que hace Apollo cuando el marketing está activado, incluido un correo con hash si LiveIntent se ejecuta, y ese contraste requiere revisión jurídica antes de apoyarse en la frase. Quienes residen en Florida también pueden tener derechos bajo la Declaración de Derechos Digitales de Florida — incluido acceder o eliminar datos personales, optar por no participar en la venta de datos personales y optar por no participar en cierto tratamiento de datos sensibles — cuando esa ley aplique. Para ejercer cualquier derecho, contáctanos en info@cybercon-solutions.com.',
      },
      {
        heading: '11. Privacidad de menores',
        body: 'Este sitio está dirigido a empresas, no a menores de 13 años, y no recopilamos a sabiendas su información.',
      },
      {
        heading: '12. Cambios a esta política',
        body: 'Podemos actualizar esta política a medida que evolucionen nuestros servicios y obligaciones legales. La fecha de “Última actualización” refleja la revisión más reciente.',
      },
      {
        heading: '13. Contáctanos',
        body: 'CYBERCON SOLUTIONS — info@cybercon-solutions.com · (754) 300-9786 · 407 Lincoln Rd. Suite 6H PMB 7209, Miami Beach, Florida 33139, Estados Unidos.',
      },
    ],
  },
} as const;
