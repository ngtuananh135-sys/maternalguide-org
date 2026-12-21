import type { Locale } from './i18n';

// Keep answers in the verified articles. One guide can answer several questions.
export const questionTypes = {
  time: { en: 'How long / how soon', es: 'Cuánto tiempo' },
  frequency: { en: 'How often', es: 'Con qué frecuencia' },
  amount: { en: 'How much', es: 'Qué cantidad' },
  steps: { en: 'How to', es: 'Cómo hacerlo' },
  explanation: { en: 'How it works', es: 'Cómo funciona' },
};

type HowQuestion = {
  kind: keyof typeof questionTypes;
  slug: string;
  featured?: 'fridge' | 'room' | 'thawed';
} & Record<Locale, [question: string, section: string]>;

export const howQuestions: HowQuestion[] = [
  // Breast milk storage
  {
    kind: 'time',
    slug: 'pumping-and-breast-milk-storage-cdc-rules',
    featured: 'fridge',
    en: ['How long does fresh breast milk last in the fridge?', 'cdc-storage-rules-for-fresh-milk'],
    es: ['¿Cuánto dura la leche materna fresca en el refrigerador?', 'reglas-de-los-cdc-para-guardar-leche-fresca'],
  },
  {
    kind: 'time',
    slug: 'pumping-and-breast-milk-storage-cdc-rules',
    featured: 'room',
    en: ['How long can fresh breast milk sit at room temperature?', 'cdc-storage-rules-for-fresh-milk'],
    es: ['¿Cuánto dura la leche materna fresca a temperatura ambiente?', 'reglas-de-los-cdc-para-guardar-leche-fresca'],
  },
  {
    kind: 'time',
    slug: 'pumping-and-breast-milk-storage-cdc-rules',
    featured: 'thawed',
    en: ['How long does breast milk last after thawing?', 'thawed-and-leftover-milk'],
    es: ['¿Cuánto dura la leche materna después de descongelarla?', 'leche-descongelada-y-leche-que-sobra'],
  },
  // Before pregnancy
  {
    kind: 'time',
    slug: 'fertility-and-when-to-seek-help',
    en: ['How long should I try to conceive before seeking help?', 'how-long-to-try-before-getting-checked'],
    es: ['¿Cuánto tiempo debo intentar quedar embarazada antes de pedir ayuda?', 'cuánto-tiempo-intentar-antes-de-hacerse-una-revisión'],
  },
  {
    kind: 'time',
    slug: 'stopping-birth-control-to-conceive',
    en: ['How soon can fertility return after stopping birth control?', 'how-fast-fertility-returns-by-method'],
    es: ['¿Cuándo puede volver la fertilidad al dejar los anticonceptivos?', 'qué-tan-rápido-vuelve-la-fertilidad-según-el-método'],
  },
  {
    kind: 'frequency',
    slug: 'ovulation-tracking-and-fertile-window',
    en: ['How often should we have sex during the fertile window?', 'how-often-to-have-sex'],
    es: ['¿Con qué frecuencia debemos tener relaciones durante los días fértiles?', 'con-qué-frecuencia-tener-relaciones-sexuales'],
  },
  {
    kind: 'amount',
    slug: 'folic-acid-and-neural-tube-defects',
    en: ['How much folic acid do I need before pregnancy?', 'how-much-to-take'],
    es: ['¿Cuánto ácido fólico necesito antes del embarazo?', 'cuánto-tomar'],
  },
  {
    kind: 'steps',
    slug: 'preconception-checkup',
    en: ['How do I prepare for a preconception checkup?', 'what-the-visit-covers'],
    es: ['¿Cómo me preparo para una consulta antes del embarazo?', 'qué-incluye-la-visita'],
  },
  {
    kind: 'explanation',
    slug: 'age-35-and-older-pregnancy-planning',
    en: ['How does age affect fertility and pregnancy?', 'how-age-affects-fertility-and-pregnancy'],
    es: ['¿Cómo afecta la edad a la fertilidad y al embarazo?', 'cómo-afecta-la-edad-a-la-fertilidad-y-al-embarazo'],
  },
  {
    kind: 'explanation',
    slug: 'pcos-and-getting-pregnant',
    en: ['How does PCOS affect my chances of getting pregnant?', 'how-pcos-affects-getting-pregnant'],
    es: ['¿Cómo afecta el síndrome de ovario poliquístico a mis posibilidades de quedar embarazada?', 'cómo-afecta-el-sop-a-las-posibilidades-de-quedar-embarazada'],
  },
  {
    kind: 'explanation',
    slug: 'endometriosis-and-fertility',
    en: ['How can endometriosis affect fertility?', 'how-endometriosis-can-affect-fertility'],
    es: ['¿Cómo puede afectar la endometriosis a la fertilidad?', 'cómo-la-endometriosis-puede-afectar-la-fertilidad'],
  },
  {
    kind: 'explanation',
    slug: 'genetic-carrier-screening',
    en: ['How can parents pass on a genetic condition?', 'how-carriers-can-pass-on-a-condition'],
    es: ['¿Cómo pueden los padres transmitir una afección genética?', 'cómo-los-portadores-pueden-transmitir-una-afección'],
  },
  {
    kind: 'explanation',
    slug: 'ivf-iui-and-fertility-treatments-overview',
    en: ['How does intrauterine insemination (IUI) work?', 'how-iui-works'],
    es: ['¿Cómo funciona la inseminación intrauterina (IIU)?', 'cómo-funciona-la-iiu'],
  },
  {
    kind: 'explanation',
    slug: 'ivf-iui-and-fertility-treatments-overview',
    en: ['How does in vitro fertilization (IVF) work?', 'how-ivf-works'],
    es: ['¿Cómo funciona la fecundación in vitro (FIV)?', 'cómo-funciona-la-fiv'],
  },
  {
    kind: 'explanation',
    slug: 'medicaid-and-chip-eligibility-before-pregnancy',
    en: ['How does pregnancy affect Medicaid eligibility?', 'how-pregnancy-changes-who-qualifies'],
    es: ['¿Cómo cambia el embarazo los requisitos para recibir Medicaid?', 'cómo-cambia-el-embarazo-quién-califica'],
  },
  {
    kind: 'steps',
    slug: 'medicaid-and-chip-eligibility-before-pregnancy',
    en: ['How do I apply for Medicaid or CHIP?', 'apply-any-time-of-year'],
    es: ['¿Cómo solicito Medicaid o CHIP?', 'solicite-en-cualquier-momento-del-año'],
  },
  {
    kind: 'explanation',
    slug: 'short-term-disability-and-paid-family-leave-us',
    en: ['How do short-term disability and paid family leave differ?', 'how-the-benefits-compare'],
    es: ['¿En qué se diferencian la incapacidad a corto plazo y la licencia familiar pagada?', 'cómo-se-comparan-los-beneficios'],
  },
  {
    kind: 'explanation',
    slug: 'short-term-disability-and-paid-family-leave-us',
    en: ['How does FMLA leave work with paid benefits?', 'how-your-benefits-stack'],
    es: ['¿Cómo se combina la licencia de la FMLA con los beneficios pagados?', 'cómo-se-combinan-sus-beneficios'],
  },
  // Pregnancy
  {
    kind: 'frequency',
    slug: 'prenatal-visit-schedule',
    en: ['How often are prenatal visits?', 'how-often-you-will-go'],
    es: ['¿Con qué frecuencia son las consultas prenatales?', 'con-qué-frecuencia-irá-a-consulta'],
  },
  {
    kind: 'time',
    slug: 'morning-sickness-and-hyperemesis-gravidarum',
    en: ['How long does morning sickness usually last?', 'when-nausea-usually-starts-and-ends'],
    es: ['¿Cuánto suelen durar las náuseas del embarazo?', 'cuándo-suelen-empezar-y-terminar-las-náuseas'],
  },
  {
    kind: 'amount',
    slug: 'pregnancy-weight-gain-guidelines',
    en: ['How much weight might I gain if I’m expecting one baby?', 'weight-gain-ranges-for-one-baby'],
    es: ['¿Cuánto peso podría aumentar si espero un solo bebé?', 'rangos-de-aumento-de-peso-con-un-solo-bebé'],
  },
  {
    kind: 'amount',
    slug: 'exercise-and-physical-activity-in-pregnancy',
    en: ['How much exercise should I aim for during pregnancy?', 'how-much-activity-to-aim-for'],
    es: ['¿Cuánta actividad física debo hacer durante el embarazo?', 'cuánta-actividad-debe-hacer'],
  },
  {
    kind: 'steps',
    slug: 'kick-counts-and-fetal-movement',
    en: ['How do I count my baby’s kicks?', 'how-to-do-a-kick-count'],
    es: ['¿Cómo cuento las patadas de mi bebé?', 'cómo-hacer-un-conteo-de-patadas'],
  },
  {
    kind: 'explanation',
    slug: 'ultrasounds-in-pregnancy-what-to-expect',
    en: ['How does a prenatal ultrasound work?', 'how-ultrasound-works'],
    es: ['¿Cómo funciona un ultrasonido prenatal?', 'cómo-funciona-el-ultrasonido'],
  },
  {
    kind: 'steps',
    slug: 'travel-flying-and-seatbelt-safety-pregnancy',
    en: ['How do I wear a seat belt during pregnancy?', 'how-to-wear-a-seatbelt'],
    es: ['¿Cómo me pongo el cinturón de seguridad durante el embarazo?', 'cómo-usar-el-cinturón-de-seguridad'],
  },
  {
    kind: 'explanation',
    slug: 'breech-baby-and-ecv-options',
    en: ['How can a doctor turn a breech baby before birth?', 'how-ecv-works'],
    es: ['¿Cómo puede un médico girar a un bebé de nalgas antes del parto?', 'cómo-funciona-la-ecv'],
  },
  {
    kind: 'explanation',
    slug: 'labor-induction-reasons-and-methods',
    en: ['How does labor induction work?', 'how-induction-works-step-by-step'],
    es: ['¿Cómo se induce el parto?', 'cómo-funciona-la-inducción-paso-a-paso'],
  },
  {
    kind: 'explanation',
    slug: 'cholestasis-of-pregnancy-icp',
    en: ['How is cholestasis of pregnancy diagnosed?', 'how-icp-is-diagnosed'],
    es: ['¿Cómo se diagnostica la colestasis del embarazo?', 'cómo-se-diagnostica-la-icp'],
  },
  {
    kind: 'explanation',
    slug: 'pregnancy-loss-and-ectopic-pregnancy',
    en: ['How do doctors check for early pregnancy loss?', 'signs-and-how-it-is-checked'],
    es: ['¿Cómo se comprueba si hubo una pérdida temprana del embarazo?', 'señales-y-cómo-se-revisa'],
  },
  {
    kind: 'steps',
    slug: 'pregnancy-red-flags-and-workplace-rights',
    en: ['How do I explain pregnancy warning signs in the ER?', 'how-to-speak-up-in-urgent-care-or-the-er'],
    es: ['¿Cómo explico mis señales de alarma del embarazo en urgencias?', 'cómo-hacerse-escuchar-en-la-atención-urgente-o-en-la-sala-de-emergencias'],
  },
  // Postpartum
  {
    kind: 'steps',
    slug: 'pumping-and-breast-milk-storage-cdc-rules',
    en: ['How do I thaw and warm breast milk?', 'safe-thawing-and-warming'],
    es: ['¿Cómo descongelo y caliento la leche materna?', 'cómo-descongelar-y-calentar-la-leche-de-forma-segura'],
  },
  {
    kind: 'steps',
    slug: 'pumping-and-breast-milk-storage-cdc-rules',
    en: ['How do I clean my breast pump parts?', 'cleaning-pump-parts'],
    es: ['¿Cómo limpio las piezas del extractor?', 'cómo-limpiar-las-piezas-del-extractor'],
  },
  {
    kind: 'steps',
    slug: 'returning-to-work-pump-act-and-pumping-plan',
    en: ['How do I store milk at work and bring it home?', 'storing-milk-at-work-and-on-the-way-home'],
    es: ['¿Cómo guardo la leche en el trabajo y la llevo a casa?', 'cómo-guardar-la-leche-en-el-trabajo-y-de-camino-a-casa'],
  },
  {
    kind: 'frequency',
    slug: 'breastfeeding-latch-milk-supply-and-cluster-feeding',
    en: ['How often should my newborn feed?', 'how-often-newborns-eat'],
    es: ['¿Cada cuánto come un recién nacido?', 'cada-cuánto-comen-los-recién-nacidos'],
  },
  {
    kind: 'steps',
    slug: 'breastfeeding-latch-milk-supply-and-cluster-feeding',
    en: ['How can I tell if my baby gets enough milk?', 'signs-your-baby-is-getting-enough-milk'],
    es: ['¿Cómo sé si mi bebé recibe suficiente leche?', 'señales-de-que-su-bebé-recibe-suficiente-leche'],
  },
  {
    kind: 'time',
    slug: 'breastfeeding-and-lactation-rights',
    en: ['How long can I keep breastfeeding?', 'how-long-to-breastfeed'],
    es: ['¿Cuánto tiempo puedo seguir amamantando?', 'cuánto-tiempo-amamantar'],
  },
  {
    kind: 'steps',
    slug: 'breast-pumps-and-lactation-coverage-under-aca',
    en: ['How do I check which breast pump my insurance covers?', 'what-to-check-with-your-plan'],
    es: ['¿Cómo averiguo qué extractor de leche cubre mi seguro?', 'qué-preguntar-a-su-plan'],
  },
  {
    kind: 'explanation',
    slug: 'mastitis-engorgement-and-clogged-ducts',
    en: ['How do engorgement and mastitis differ?', 'engorgement-vs-mastitis'],
    es: ['¿Cómo se distinguen la congestión mamaria y la mastitis?', 'congestión-mamaria-o-mastitis'],
  },
  {
    kind: 'steps',
    slug: 'medications-while-breastfeeding',
    en: ['How can LactMed help me check a medicine?', 'what-is-lactmed'],
    es: ['¿Cómo me ayuda LactMed a consultar un medicamento?', 'qué-es-lactmed'],
  },
  {
    kind: 'amount',
    slug: 'alcohol-caffeine-and-diet-while-breastfeeding',
    en: ['How much caffeine can I have while breastfeeding?', 'caffeine-a-moderate-amount-is-usually-fine'],
    es: ['¿Cuánta cafeína puedo tomar mientras amamanto?', 'cafeína-una-cantidad-moderada-suele-estar-bien'],
  },
  {
    kind: 'steps',
    slug: 'formula-feeding-and-safe-preparation',
    en: ['How do I mix powdered infant formula?', 'step-by-step-mixing-powdered-formula'],
    es: ['¿Cómo preparo la fórmula infantil en polvo?', 'paso-a-paso-cómo-mezclar-fórmula-en-polvo'],
  },
  {
    kind: 'time',
    slug: 'formula-feeding-and-safe-preparation',
    en: ['How long can I keep prepared formula?', 'storage-time-limits'],
    es: ['¿Cuánto tiempo puedo guardar la fórmula preparada?', 'límites-de-tiempo-para-guardar-la-fórmula'],
  },
  {
    kind: 'explanation',
    slug: 'newborn-jaundice-weight-loss-and-diaper-counts',
    en: ['How is newborn jaundice checked and treated?', 'how-jaundice-is-checked-and-treated'],
    es: ['¿Cómo se detecta y se trata la ictericia en un recién nacido?', 'cómo-se-revisa-y-se-trata-la-ictericia'],
  },
  {
    kind: 'explanation',
    slug: 'postpartum-hemorrhage-and-normal-lochia',
    en: ['How does bleeding change after giving birth?', 'how-normal-bleeding-changes'],
    es: ['¿Cómo cambia el sangrado después del parto?', 'cómo-cambia-el-sangrado-normal'],
  },
  {
    kind: 'explanation',
    slug: 'postpartum-preeclampsia-and-blood-pressure',
    en: ['How is postpartum preeclampsia treated?', 'how-it-is-treated'],
    es: ['¿Cómo se trata la preeclampsia posparto?', 'cómo-se-trata'],
  },
  {
    kind: 'time',
    slug: 'postpartum-contraception-and-spacing',
    en: ['How long should I wait between pregnancies?', 'how-long-to-wait-between-pregnancies'],
    es: ['¿Cuánto tiempo debo esperar entre embarazos?', 'cuánto-esperar-entre-embarazos'],
  },
  // Baby and toddler
  {
    kind: 'steps',
    slug: 'feeding-solids-and-allergens',
    en: ['How can I tell if my baby is ready for solids?', 'when-to-start-solid-foods'],
    es: ['¿Cómo sé si mi bebé está listo para comer alimentos sólidos?', 'cuándo-empezar-los-alimentos-sólidos'],
  },
  {
    kind: 'steps',
    slug: 'choking-hazards-and-safe-food-prep-0-to-3',
    en: ['How do I cut foods to reduce the risk of choking?', 'how-to-make-common-foods-safer'],
    es: ['¿Cómo corto los alimentos para reducir el riesgo de atragantamiento?', 'cómo-hacer-más-seguros-los-alimentos-comunes'],
  },
  {
    kind: 'amount',
    slug: 'transitioning-to-whole-milk-and-cups-at-12-months',
    en: ['How much milk and water should children drink by age?', 'how-much-to-drink-each-day'],
    es: ['¿Cuánta leche y agua deben tomar los niños según su edad?', 'cuánto-debe-beber-cada-día'],
  },
  {
    kind: 'steps',
    slug: 'weaning-from-breastfeeding-or-bottles-0-to-2',
    en: ['How do I wean my baby gradually?', 'breastfeeding-weaning-is-flexible-and-gradual'],
    es: ['¿Cómo dejo de amamantar poco a poco?', 'el-destete-del-pecho-es-flexible-y-gradual'],
  },
  {
    kind: 'steps',
    slug: 'traveling-with-babies-and-toddlers-flying-and-car-trips',
    en: ['How do I fly with breast milk in the US?', 'flying-with-breast-milk-and-formula-us-travel-guidance'],
    es: ['¿Cómo viajo en avión con leche materna en EE. UU.?', 'volar-con-leche-materna-y-fórmula-guía-de-viaje-en-estados-unidos'],
  },
  {
    kind: 'frequency',
    slug: 'well-child-visits-0-to-3',
    en: ['How often does my child need well-child visits?', 'the-checkup-schedule'],
    es: ['¿Con qué frecuencia necesita mi hijo consultas de niño sano?', 'el-calendario-de-consultas'],
  },
  {
    kind: 'explanation',
    slug: 'child-vaccine-schedule-0-to-3',
    en: ['How does the vaccine schedule change as my baby grows?', 'vaccines-by-age'],
    es: ['¿Cómo cambia el calendario de vacunas a medida que crece mi bebé?', 'vacunas-por-edad'],
  },
  {
    kind: 'explanation',
    slug: 'vision-and-hearing-checks-0-to-3',
    en: ['How do doctors check my child’s vision?', 'how-eyes-are-checked-at-well-child-visits'],
    es: ['¿Cómo revisan los médicos la vista de mi hijo?', 'cómo-se-revisan-los-ojos-en-las-consultas-de-niño-sano'],
  },
  {
    kind: 'steps',
    slug: 'premature-baby-adjusted-age-and-nicu-follow-up',
    en: ['How do I calculate my premature baby’s adjusted age?', 'how-to-calculate-corrected-adjusted-age'],
    es: ['¿Cómo calculo la edad corregida de mi bebé prematuro?', 'cómo-calcular-la-edad-corregida-ajustada'],
  },
  {
    kind: 'amount',
    slug: 'tummy-time-and-flat-head-prevention',
    en: ['How much tummy time does my baby need by age?', 'how-much-tummy-time-by-age'],
    es: ['¿Cuánto tiempo boca abajo necesita mi bebé según su edad?', 'cuánto-tiempo-boca-abajo-según-la-edad'],
  },
  {
    kind: 'steps',
    slug: 'tummy-time-and-flat-head-prevention',
    en: ['How can I help prevent flat spots on my baby’s head?', 'how-to-prevent-flat-spots-on-the-head'],
    es: ['¿Cómo puedo prevenir zonas planas en la cabeza de mi bebé?', 'cómo-prevenir-zonas-planas-en-la-cabeza'],
  },
  {
    kind: 'steps',
    slug: 'sleep-regressions-night-wakings-and-night-terrors',
    en: ['How can I help my toddler during a night terror?', 'how-to-handle-a-toddler-night-terror-safely'],
    es: ['¿Cómo ayudo a mi niño pequeño durante un terror nocturno?', 'cómo-manejar-con-seguridad-un-terror-nocturno'],
  },
  {
    kind: 'steps',
    slug: 'stomach-flu-vomiting-diarrhea-and-dehydration',
    en: ['How do I offer fluids after my child vomits?', 'how-to-give-fluids-after-vomiting'],
    es: ['¿Cómo le doy líquidos a mi hijo después de que vomite?', 'cómo-dar-líquidos-después-de-un-vómito'],
  },
  {
    kind: 'steps',
    slug: 'potty-training-readiness-signs-18-to-36-months',
    en: ['How do I start potty training without pressure?', 'how-to-start-positive-and-pressure-free'],
    es: ['¿Cómo enseño a mi hijo a usar el baño sin presionarlo?', 'cómo-empezar-con-una-actitud-positiva-y-sin-presión'],
  },
];
