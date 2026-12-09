import { Locale } from './textos';

export interface SecaoLegal {
  titulo: string;
  paragrafos: string[];
  itens: string[];
}

export interface DocumentoLegal {
  titulo: string;
  atualizado: string;
  secoes: SecaoLegal[];
}

const termosPt: DocumentoLegal = {
  titulo: 'Termos de Uso',
  atualizado: 'Última atualização: 09/12/2026',
  secoes: [
    {
      titulo: '1. Aceitação dos Termos',
      paragrafos: [
        'Ao acessar e usar a plataforma MayahTrip, você concorda com estes Termos de Uso. Se você não concordar com qualquer parte destes termos, não deve utilizar nossos serviços.',
      ],
      itens: [],
    },
    {
      titulo: '2. Descrição do Serviço',
      paragrafos: ['A MayahTrip é uma plataforma de planejamento de viagens que utiliza inteligência artificial para criar roteiros personalizados. Nossos serviços incluem:'],
      itens: [
        'Criação de roteiros personalizados de viagem',
        'Recomendações de destinos, hospedagens e atividades',
        'Suporte e assistência durante a viagem',
        'Acesso a ofertas e promoções de parceiros',
      ],
    },
    {
      titulo: '3. Cadastro e Conta',
      paragrafos: [
        'Para utilizar alguns recursos da plataforma, você precisará criar uma conta. Você é responsável por manter a confidencialidade de suas credenciais e por todas as atividades realizadas em sua conta.',
      ],
      itens: [],
    },
    {
      titulo: '4. Uso Aceitável',
      paragrafos: ['Você concorda em não:'],
      itens: [
        'Violar leis ou regulamentos aplicáveis',
        'Fornecer informações falsas ou enganosas',
        'Tentar acessar sistemas não autorizados',
        'Usar o serviço para fins ilegais ou não autorizados',
        'Interferir no funcionamento da plataforma',
      ],
    },
    {
      titulo: '5. Pagamentos e Reembolsos',
      paragrafos: [
        'Os preços dos serviços são exibidos na plataforma. Pagamentos são processados por provedores terceirizados seguros. Políticas de reembolso específicas serão informadas no momento da contratação de cada serviço.',
      ],
      itens: [],
    },
    {
      titulo: '6. Propriedade Intelectual',
      paragrafos: [
        'Todo o conteúdo da plataforma, incluindo textos, gráficos, logos, imagens e software, é propriedade da MayahTrip ou de seus licenciadores e está protegido por leis de propriedade intelectual.',
      ],
      itens: [],
    },
    {
      titulo: '7. Limitação de Responsabilidade',
      paragrafos: ['A MayahTrip fornece recomendações baseadas em inteligência artificial. Não nos responsabilizamos por:'],
      itens: [
        'Alterações em preços ou disponibilidade de serviços de terceiros',
        'Condições climáticas ou eventos imprevisíveis',
        'Decisões tomadas com base em nossas recomendações',
        'Serviços prestados por parceiros e fornecedores',
      ],
    },
    {
      titulo: '8. Modificações dos Termos',
      paragrafos: [
        'Reservamo-nos o direito de modificar estes termos a qualquer momento. Alterações significativas serão comunicadas por e-mail ou através da plataforma. O uso continuado após alterações constitui aceitação dos novos termos.',
      ],
      itens: [],
    },
    {
      titulo: '9. Rescisão',
      paragrafos: [
        'Podemos suspender ou encerrar seu acesso à plataforma a qualquer momento, por qualquer motivo, incluindo violação destes termos. Você também pode encerrar sua conta a qualquer momento.',
      ],
      itens: [],
    },
    {
      titulo: '10. Lei Aplicável',
      paragrafos: ['Estes termos são regidos pelas leis do Brasil. Qualquer disputa será resolvida nos tribunais competentes do Brasil.'],
      itens: [],
    },
    {
      titulo: '11. Contato',
      paragrafos: ['Para dúvidas sobre estes Termos de Uso, entre em contato:', 'E-mail: contato@myiatrip.com'],
      itens: [],
    },
  ],
};

const privacidadePt: DocumentoLegal = {
  titulo: 'Política de Privacidade',
  atualizado: 'Última atualização: 09/12/2026',
  secoes: [
    {
      titulo: '1. Introdução',
      paragrafos: [
        'A MayahTrip está comprometida em proteger sua privacidade. Esta Política de Privacidade explica como coletamos, usamos, divulgamos e protegemos suas informações quando você utiliza nosso serviço de planejamento de viagens com inteligência artificial.',
      ],
      itens: [],
    },
    {
      titulo: '2. Informações que Coletamos',
      paragrafos: ['Podemos coletar as seguintes informações:'],
      itens: [
        'Informações de cadastro (nome, e-mail, telefone)',
        'Preferências de viagem e destinos de interesse',
        'Dados de uso do serviço e interações com a plataforma',
        'Informações de pagamento (processadas por terceiros seguros)',
        'Dados de localização (quando autorizado)',
      ],
    },
    {
      titulo: '3. Como Usamos suas Informações',
      paragrafos: ['Utilizamos suas informações para:'],
      itens: [
        'Personalizar roteiros de viagem com base em suas preferências',
        'Melhorar nossos serviços e experiência do usuário',
        'Enviar comunicações relevantes sobre sua viagem',
        'Processar pagamentos e transações',
        'Cumprir obrigações legais',
      ],
    },
    {
      titulo: '4. Compartilhamento de Dados',
      paragrafos: ['Não vendemos suas informações pessoais. Podemos compartilhar dados com:'],
      itens: [
        'Parceiros de viagem para efetuar reservas',
        'Provedores de serviço que nos auxiliam na operação',
        'Autoridades quando exigido por lei',
      ],
    },
    {
      titulo: '5. Segurança dos Dados',
      paragrafos: [
        'Implementamos medidas de segurança técnicas e organizacionais para proteger suas informações contra acesso não autorizado, alteração, divulgação ou destruição.',
      ],
      itens: [],
    },
    {
      titulo: '6. Seus Direitos',
      paragrafos: ['Você tem direito a:'],
      itens: [
        'Acessar seus dados pessoais',
        'Corrigir informações incorretas',
        'Solicitar exclusão de seus dados',
        'Revogar consentimento a qualquer momento',
        'Portabilidade dos dados',
      ],
    },
    {
      titulo: '7. Cookies',
      paragrafos: [
        'Utilizamos cookies e tecnologias similares para melhorar sua experiência, analisar o uso do site e personalizar conteúdo. Você pode gerenciar suas preferências de cookies nas configurações do navegador.',
      ],
      itens: [],
    },
    {
      titulo: '8. Contato',
      paragrafos: ['Para questões sobre esta política ou seus dados pessoais, entre em contato:', 'E-mail: privacidade@myiatrip.com'],
      itens: [],
    },
  ],
};

const termosEn: DocumentoLegal = {
  titulo: 'Terms of Use',
  atualizado: 'Last updated: 09/12/2026',
  secoes: [
    {
      titulo: '1. Acceptance of the Terms',
      paragrafos: [
        'By accessing and using the MayahTrip platform, you agree to these Terms of Use. If you do not agree with any part of these terms, you must not use our services.',
      ],
      itens: [],
    },
    {
      titulo: '2. Description of the Service',
      paragrafos: ['MayahTrip is a trip-planning platform that uses artificial intelligence to create personalized itineraries. Our services include:'],
      itens: [
        'Creation of personalized trip itineraries',
        'Recommendations of destinations, stays, and activities',
        'Support and assistance during the trip',
        'Access to partner offers and promotions',
      ],
    },
    {
      titulo: '3. Registration and Account',
      paragrafos: [
        'To use some features of the platform, you will need to create an account. You are responsible for keeping your credentials confidential and for all activity on your account.',
      ],
      itens: [],
    },
    {
      titulo: '4. Acceptable Use',
      paragrafos: ['You agree not to:'],
      itens: [
        'Violate applicable laws or regulations',
        'Provide false or misleading information',
        'Try to access systems you are not authorized to use',
        'Use the service for illegal or unauthorized purposes',
        'Interfere with the operation of the platform',
      ],
    },
    {
      titulo: '5. Payments and Refunds',
      paragrafos: [
        'Service prices are shown on the platform. Payments are processed by secure third-party providers. Specific refund policies are stated when each service is purchased.',
      ],
      itens: [],
    },
    {
      titulo: '6. Intellectual Property',
      paragrafos: [
        'All content on the platform, including text, graphics, logos, images, and software, is owned by MayahTrip or its licensors and is protected by intellectual property laws.',
      ],
      itens: [],
    },
    {
      titulo: '7. Limitation of Liability',
      paragrafos: ['MayahTrip provides recommendations based on artificial intelligence. We are not responsible for:'],
      itens: [
        'Changes in prices or availability of third-party services',
        'Weather or other unforeseeable events',
        'Decisions made based on our recommendations',
        'Services provided by partners and suppliers',
      ],
    },
    {
      titulo: '8. Changes to the Terms',
      paragrafos: [
        'We may change these terms at any time. Significant changes will be communicated by email or through the platform. Continued use after a change means you accept the new terms.',
      ],
      itens: [],
    },
    {
      titulo: '9. Termination',
      paragrafos: [
        'We may suspend or end your access to the platform at any time, for any reason, including a breach of these terms. You may also close your account at any time.',
      ],
      itens: [],
    },
    {
      titulo: '10. Governing Law',
      paragrafos: ['These terms are governed by the laws of Brazil. Any dispute will be resolved in the competent courts of Brazil.'],
      itens: [],
    },
    {
      titulo: '11. Contact',
      paragrafos: ['For questions about these Terms of Use, contact us:', 'Email: contato@myiatrip.com'],
      itens: [],
    },
  ],
};

const privacidadeEn: DocumentoLegal = {
  titulo: 'Privacy Policy',
  atualizado: 'Last updated: 09/12/2026',
  secoes: [
    {
      titulo: '1. Introduction',
      paragrafos: [
        'MayahTrip is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and protect your information when you use our AI trip-planning service.',
      ],
      itens: [],
    },
    {
      titulo: '2. Information We Collect',
      paragrafos: ['We may collect the following information:'],
      itens: [
        'Account information (name, email, phone)',
        'Travel preferences and destinations of interest',
        'Service usage data and interactions with the platform',
        'Payment information (processed by secure third parties)',
        'Location data (when you allow it)',
      ],
    },
    {
      titulo: '3. How We Use Your Information',
      paragrafos: ['We use your information to:'],
      itens: [
        'Personalize trip itineraries based on your preferences',
        'Improve our services and the user experience',
        'Send relevant messages about your trip',
        'Process payments and transactions',
        'Meet legal obligations',
      ],
    },
    {
      titulo: '4. Sharing of Data',
      paragrafos: ['We do not sell your personal information. We may share data with:'],
      itens: [
        'Travel partners in order to make bookings',
        'Service providers that help us operate',
        'Authorities when required by law',
      ],
    },
    {
      titulo: '5. Data Security',
      paragrafos: [
        'We use technical and organizational security measures to protect your information against unauthorized access, alteration, disclosure, or destruction.',
      ],
      itens: [],
    },
    {
      titulo: '6. Your Rights',
      paragrafos: ['You have the right to:'],
      itens: [
        'Access your personal data',
        'Correct inaccurate information',
        'Request deletion of your data',
        'Withdraw consent at any time',
        'Data portability',
      ],
    },
    {
      titulo: '7. Cookies',
      paragrafos: [
        'We use cookies and similar technologies to improve your experience, analyze site usage, and personalize content. You can manage cookie preferences in your browser settings.',
      ],
      itens: [],
    },
    {
      titulo: '8. Contact',
      paragrafos: ['For questions about this policy or your personal data, contact us:', 'Email: privacidade@myiatrip.com'],
      itens: [],
    },
  ],
};

const termosEs: DocumentoLegal = {
  titulo: 'Términos de Uso',
  atualizado: 'Última actualización: 09/12/2026',
  secoes: [
    {
      titulo: '1. Aceptación de los Términos',
      paragrafos: [
        'Al acceder y usar la plataforma MayahTrip, aceptas estos Términos de Uso. Si no estás de acuerdo con alguna parte, no debes usar nuestros servicios.',
      ],
      itens: [],
    },
    {
      titulo: '2. Descripción del Servicio',
      paragrafos: ['MayahTrip es una plataforma de planificación de viajes que usa inteligencia artificial para crear itinerarios personalizados. Nuestros servicios incluyen:'],
      itens: [
        'Creación de itinerarios de viaje personalizados',
        'Recomendaciones de destinos, alojamientos y actividades',
        'Soporte y asistencia durante el viaje',
        'Acceso a ofertas y promociones de socios',
      ],
    },
    {
      titulo: '3. Registro y Cuenta',
      paragrafos: [
        'Para usar algunas funciones necesitas crear una cuenta. Eres responsable de mantener la confidencialidad de tus credenciales y de toda la actividad en tu cuenta.',
      ],
      itens: [],
    },
    {
      titulo: '4. Uso Aceptable',
      paragrafos: ['Aceptas no:'],
      itens: [
        'Violar leyes o normas aplicables',
        'Dar información falsa o engañosa',
        'Intentar acceder a sistemas no autorizados',
        'Usar el servicio con fines ilegales o no autorizados',
        'Interferir en el funcionamiento de la plataforma',
      ],
    },
    {
      titulo: '5. Pagos y Reembolsos',
      paragrafos: [
        'Los precios se muestran en la plataforma. Los pagos los procesan proveedores terceros seguros. Las políticas de reembolso se informan al contratar cada servicio.',
      ],
      itens: [],
    },
    {
      titulo: '6. Propiedad Intelectual',
      paragrafos: [
        'Todo el contenido de la plataforma, incluidos textos, gráficos, logos, imágenes y software, es propiedad de MayahTrip o de sus licenciantes y está protegido por las leyes de propiedad intelectual.',
      ],
      itens: [],
    },
    {
      titulo: '7. Limitación de Responsabilidad',
      paragrafos: ['MayahTrip ofrece recomendaciones basadas en inteligencia artificial. No nos responsabilizamos por:'],
      itens: [
        'Cambios de precio o de disponibilidad de servicios de terceros',
        'Condiciones climáticas o hechos imprevisibles',
        'Decisiones tomadas a partir de nuestras recomendaciones',
        'Servicios prestados por socios y proveedores',
      ],
    },
    {
      titulo: '8. Modificaciones de los Términos',
      paragrafos: [
        'Podemos modificar estos términos en cualquier momento. Los cambios importantes se comunican por correo o en la plataforma. Seguir usando el servicio después de un cambio implica aceptar los nuevos términos.',
      ],
      itens: [],
    },
    {
      titulo: '9. Rescisión',
      paragrafos: [
        'Podemos suspender o cerrar tu acceso en cualquier momento, por cualquier motivo, incluida la violación de estos términos. Tú también puedes cerrar tu cuenta cuando quieras.',
      ],
      itens: [],
    },
    {
      titulo: '10. Ley Aplicable',
      paragrafos: ['Estos términos se rigen por las leyes de Brasil. Cualquier disputa se resolverá en los tribunales competentes de Brasil.'],
      itens: [],
    },
    {
      titulo: '11. Contacto',
      paragrafos: ['Para dudas sobre estos Términos de Uso, contáctanos:', 'Correo: contato@myiatrip.com'],
      itens: [],
    },
  ],
};

const privacidadeEs: DocumentoLegal = {
  titulo: 'Política de Privacidad',
  atualizado: 'Última actualización: 09/12/2026',
  secoes: [
    {
      titulo: '1. Introducción',
      paragrafos: [
        'MayahTrip se compromete a proteger tu privacidad. Esta Política de Privacidad explica cómo recopilamos, usamos, divulgamos y protegemos tu información cuando usas nuestro servicio de planificación de viajes con inteligencia artificial.',
      ],
      itens: [],
    },
    {
      titulo: '2. Información que Recopilamos',
      paragrafos: ['Podemos recopilar la siguiente información:'],
      itens: [
        'Datos de registro (nombre, correo, teléfono)',
        'Preferencias de viaje y destinos de interés',
        'Datos de uso del servicio e interacciones con la plataforma',
        'Información de pago (procesada por terceros seguros)',
        'Datos de ubicación (cuando lo autorizas)',
      ],
    },
    {
      titulo: '3. Cómo Usamos tu Información',
      paragrafos: ['Usamos tu información para:'],
      itens: [
        'Personalizar itinerarios según tus preferencias',
        'Mejorar nuestros servicios y la experiencia',
        'Enviar comunicaciones relevantes sobre tu viaje',
        'Procesar pagos y transacciones',
        'Cumplir obligaciones legales',
      ],
    },
    {
      titulo: '4. Compartición de Datos',
      paragrafos: ['No vendemos tu información personal. Podemos compartir datos con:'],
      itens: [
        'Socios de viaje para hacer reservas',
        'Proveedores que nos ayudan a operar',
        'Autoridades cuando la ley lo exige',
      ],
    },
    {
      titulo: '5. Seguridad de los Datos',
      paragrafos: [
        'Aplicamos medidas de seguridad técnicas y organizativas para proteger tu información contra acceso no autorizado, alteración, divulgación o destrucción.',
      ],
      itens: [],
    },
    {
      titulo: '6. Tus Derechos',
      paragrafos: ['Tienes derecho a:'],
      itens: [
        'Acceder a tus datos personales',
        'Corregir información incorrecta',
        'Solicitar la eliminación de tus datos',
        'Revocar el consentimiento en cualquier momento',
        'Portabilidad de los datos',
      ],
    },
    {
      titulo: '7. Cookies',
      paragrafos: [
        'Usamos cookies y tecnologías similares para mejorar tu experiencia, analizar el uso del sitio y personalizar el contenido. Puedes gestionar las cookies en la configuración del navegador.',
      ],
      itens: [],
    },
    {
      titulo: '8. Contacto',
      paragrafos: ['Para cuestiones sobre esta política o tus datos personales, contáctanos:', 'Correo: privacidade@myiatrip.com'],
      itens: [],
    },
  ],
};

const documentos: Record<Locale, { termos: DocumentoLegal; privacidade: DocumentoLegal }> = {
  'pt-BR': { termos: termosPt, privacidade: privacidadePt },
  en: { termos: termosEn, privacidade: privacidadeEn },
  es: { termos: termosEs, privacidade: privacidadeEs },
};

export function documentosLegais(locale: Locale): { termos: DocumentoLegal; privacidade: DocumentoLegal } {
  return documentos[locale];
}
