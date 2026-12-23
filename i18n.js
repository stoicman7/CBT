export const LANGUAGE_STORAGE_KEY = "cbt-interface-language";
export const SUPPORTED_LANGUAGES = ["en", "fr", "ar"];

const rows = [
  ["Skip to content","Aller au contenu","تجاوز إلى المحتوى"],
  ["CBT workspace","Espace TCC","مساحة العلاج المعرفي السلوكي"],
  ["Evidence-informed tools","Outils fondés sur les données probantes","أدوات تستند إلى الأدلة"],
  ["YOUR WORKSPACE","VOTRE ESPACE","مساحة العمل"],
  ["Start","Accueil","ابدأ"],
  ["Explore","Explorer","استكشف"],
  ["My space","Mon espace","مساحتي"],
  ["Learn & safety","Comprendre et sécurité","التعلّم والسلامة"],
  ["Calm now · Breathing","Pause calme · Respiration","اهدأ الآن · التنفس"],
  ["Browse all topics","Parcourir tous les thèmes","تصفّح جميع المواضيع"],
  ["Notes stored locally · not encrypted","Notes stockées sur cet appareil · non chiffrées","الملاحظات محفوظة على هذا الجهاز · غير مشفّرة"],
  ["Appearance","Apparence","المظهر"],
  ["Language","Langue","اللغة"],
  ["Choose language","Choisir la langue","اختر اللغة"],
  ["Search the workspace","Rechercher dans l’espace de travail","ابحث في مساحة العمل"],
  ["Find an emotion, method, or belief…","Rechercher une émotion, une méthode ou une croyance…","ابحث عن شعور أو أسلوب أو اعتقاد…"],
  ["Quick reset","Pause rapide","استراحة سريعة"],
  ["Daily check-in","Point quotidien","تقييم يومي"],
  ["Skills practice, not a diagnosis or a substitute for care.","Un entraînement aux compétences, pas un diagnostic ni un substitut aux soins.","تدريب على المهارات، وليس تشخيصًا أو بديلًا عن الرعاية المتخصصة."],
  ["Evidence & safety","Données probantes et sécurité","الأدلة والسلامة"],
  ["Clinical guidance","Conseils cliniques","إرشادات سريرية"],
  ["Privacy","Confidentialité","الخصوصية"],
  ["Evidence and safety guide","Guide des données probantes et de la sécurité","دليل الأدلة والسلامة"],
  ["How to understand the evidence labels, use the exercises responsibly, and recognise when more support may be needed.","Comment comprendre les niveaux de preuve, utiliser les exercices de manière responsable et reconnaître quand un accompagnement supplémentaire peut être nécessaire.","كيفية فهم درجات الأدلة واستخدام التمارين بمسؤولية ومعرفة متى قد تحتاج إلى دعم إضافي."],
  ["What the evidence labels mean","Signification des niveaux de preuve","ماذا تعني درجات الأدلة"],
  ["Strong:","Élevé :","قوي:"],
  ["Moderate:","Modéré :","متوسط:"],
  ["Foundational / evidence-informed:","Fondamental / étayé par les données probantes :","أساسي / مستند إلى الأدلة:"],
  ["Limited / specialist context:","Limité / contexte spécialisé :","محدود / ضمن سياق متخصص:"],
  ["Using the exercises","Utiliser les exercices","استخدام التمارين"],
  ["When to seek professional support","Quand demander un accompagnement professionnel","متى تطلب دعمًا متخصصًا"],
  ["Breathing practice: keep it comfortable","Exercice respiratoire : restez à l’aise","تمرين التنفس: حافظ على راحتك"],
  ["A note about privacy","À propos de la confidentialité","ملاحظة حول الخصوصية"],
  ["Trusted further reading","Pour approfondir avec des sources fiables","مصادر إضافية موثوقة"],
  ["Close guide","Fermer le guide","إغلاق الدليل"],
  ["Open navigation","Ouvrir la navigation","فتح قائمة التنقل"],
  ["Overview","Vue d’ensemble","نظرة عامة"],
  ["Techniques","Techniques","التقنيات"],
  ["My plan","Mon plan","خطتي"],
  ["Brain & skills","Cerveau et compétences","الدماغ والمهارات"],
  ["BRAIN & SKILLS","CERVEAU ET COMPÉTENCES","الدماغ والمهارات"],
  ["Loading brain and skills…","Chargement du contenu sur le cerveau et les compétences…","جارٍ تحميل محتوى الدماغ والمهارات…"],
  ["Brain & skills could not be opened.","Impossible d’ouvrir Cerveau et compétences.","تعذّر فتح قسم الدماغ والمهارات."],
  ["The research profile did not load. Your notes and emotion workspace are unchanged.","Le profil de recherche n’a pas pu être chargé. Vos notes et votre espace émotionnel n’ont pas été modifiés.","لم يتم تحميل الملف البحثي. لم تتغير ملاحظاتك أو مساحة العمل الخاصة بالمشاعر."],
  ["This workspace could not be loaded.","Impossible de charger cet espace de travail.","تعذّر تحميل مساحة العمل هذه."],
  ["Check your connection and select the workspace again, then retry.","Vérifiez votre connexion, sélectionnez à nouveau cet espace, puis réessayez.","تحقق من اتصالك، ثم اختر مساحة العمل مجددًا وحاول مرة أخرى."],
  ["This workspace could not be rendered.","Impossible d’afficher cet espace de travail.","تعذّر عرض مساحة العمل هذه."],
  ["A view encountered an error. Your saved work has not been deleted. Retry the workspace or return to the overview.","Une erreur est survenue dans cet affichage. Vos travaux enregistrés n’ont pas été supprimés. Réessayez ou revenez à la vue d’ensemble.","حدث خطأ أثناء عرض هذه الصفحة. لم يتم حذف أعمالك المحفوظة. أعد المحاولة أو ارجع إلى النظرة العامة."],
  ["Try again","Réessayer","حاول مرة أخرى"],
  ["No matching emotions or tools.","Aucune émotion ou aucun outil correspondant.","لا توجد مشاعر أو أدوات مطابقة."],
  ["No matching tools or workspaces.","Aucun outil ou espace de travail correspondant.","لا توجد أدوات أو مساحات عمل مطابقة."],
  ["Loading this workspace…","Chargement de cet espace de travail…","جارٍ تحميل مساحة العمل هذه…"],
  ["Loading searchable workspaces…","Chargement des espaces de travail à rechercher…","جارٍ تحميل مساحات العمل للبحث…"],
  ["Search could not be loaded. Please try again.","La recherche n’a pas pu être chargée. Veuillez réessayer.","تعذّر تحميل البحث. حاول مرة أخرى."],
  ["PERSONAL WORKSPACE","ESPACE PERSONNEL","مساحة شخصية"],
  ["4-step practice plan","Plan de pratique en 4 étapes","خطة تدريب من 4 خطوات"],
  ["NOTICE","OBSERVER","لاحظ"],
  ["UNDERSTAND","COMPRENDRE","افهم"],
  ["RESPOND","RÉAGIR","استجب"],
  ["START WITH UNDERSTANDING","COMMENCER PAR COMPRENDRE","ابدأ بالفهم"],
  ["What is happening?","Que se passe-t-il ?","ماذا يحدث؟"],
  ["PRACTICAL METHODS","MÉTHODES PRATIQUES","أساليب عملية"],
  ["Explore tools by type","Explorer les outils par catégorie","استكشف الأدوات حسب النوع"],
  ["View all techniques →","Voir toutes les techniques →","عرض جميع التقنيات ←"],
  ["A SMALL, STRUCTURED START","UN DÉBUT SIMPLE ET STRUCTURÉ","بداية بسيطة ومنظمة"],
  ["Your practice plan","Votre plan de pratique","خطة التدريب الخاصة بك"],
  ["Open the full plan →","Ouvrir le plan complet →","افتح الخطة كاملة ←"],
  ["YOUR FOCUS","VOTRE PRIORITÉ","تركيزك"],
  ["What to practice","Compétence à pratiquer","ما الذي ستتدرب عليه"],
  ["Choose one skill at a time. Repetition and reflection are more useful than doing everything at once.","Choisissez une compétence à la fois. La répétition et la réflexion sont plus utiles que tout faire en même temps.","اختر مهارة واحدة في كل مرة. التكرار والتأمل أنفع من محاولة فعل كل شيء دفعة واحدة."],
  ["EVIDENCE SNAPSHOT","APERÇU DES DONNÉES PROBANTES","لمحة عن الأدلة"],
  ["Evidence labels & safety","Niveaux de preuve et sécurité","درجات الأدلة والسلامة"],
  ["Important boundaries","Limites importantes","حدود مهمة"],
  ["METHOD LIBRARY","BIBLIOTHÈQUE DES MÉTHODES","مكتبة الأساليب"],
  ["Choose a method that fits what is happening. Each row shows a short introduction and when it may help.","Choisissez une méthode adaptée à la situation. Chaque ligne présente une brève introduction et les situations où elle peut être utile.","اختر أسلوبًا يناسب ما يحدث. يعرض كل صف مقدمة قصيرة ومتى قد يكون مفيدًا."],
  ["METHODS","MÉTHODES","أساليب"],
  ["EXERCISE TYPE","TYPE D’EXERCICE","نوع التمرين"],
  ["When it may help","Quand cela peut être utile","متى قد يكون مفيدًا"],
  ["Open exercise","Ouvrir l’exercice","افتح التمرين"],
  ["Progress is saved only in this browser. Completion is a personal reminder, not a clinical measure of recovery.","La progression est enregistrée uniquement dans ce navigateur. Le suivi est un rappel personnel, pas une mesure clinique du rétablissement.","يُحفظ التقدم في هذا المتصفح فقط. إكمال الخطوات تذكير شخصي وليس مقياسًا سريريًا للتعافي."],
  ["PROGRESSIVE PRACTICE","PRATIQUE PROGRESSIVE","تدريب تدريجي"],
  ["A plan you can work through","Un plan à suivre à votre rythme","خطة يمكنك اتباعها تدريجيًا"],
  ["This is a flexible skills-practice sequence, not a fixed clinical treatment protocol. Repeat or adapt each step.","Il s’agit d’un parcours souple d’entraînement aux compétences, et non d’un protocole de traitement clinique fixe. Répétez ou adaptez chaque étape.","هذا تسلسل مرن للتدرب على المهارات، وليس بروتوكولًا علاجيًا سريريًا ثابتًا. كرر كل خطوة أو عدّلها."],
  ["steps complete","étapes terminées","خطوات مكتملة"],
  ["YOUR PRACTICE PATH","VOTRE PARCOURS DE PRATIQUE","مسار التدريب"],
  ["Follow the sequence","Suivre le parcours","اتبع التسلسل"],
  ["Choose an earlier point to revisit it. Your notes update as you write.","Choisissez une étape précédente pour y revenir. Vos notes se mettent à jour pendant la saisie.","اختر مرحلة سابقة للعودة إليها. تُحدّث ملاحظاتك أثناء الكتابة."],
  ["Open ↗","Ouvrir ↗","افتح ↗"],
  ["PRIVATE PRACTICE SPACE","ESPACE PERSONNEL DE PRATIQUE","مساحة التدريب الخاصة"],
  ["Your notes & check-ins","Vos notes et bilans","ملاحظاتك وتقييماتك"],
  ["Entries are stored on this device in this browser. They are not sent to a server.","Les données sont stockées sur cet appareil, dans ce navigateur. Elles ne sont pas envoyées à un serveur.","تُخزَّن البيانات على هذا الجهاز وفي هذا المتصفح، ولا تُرسل إلى خادم."],
  ["Export my data ↓","Exporter mes données ↓","تصدير بياناتي ↓"],
  ["Saved exercises","Exercices enregistrés","التمارين المحفوظة"],
  ["Daily check-ins","Bilans quotidiens","التقييمات اليومية"],
  ["Unfinished drafts","Brouillons inachevés","المسودات غير المكتملة"],
  ["Plan steps checked","Étapes du plan cochées","خطوات الخطة المحددة"],
  ["Unfinished reflections","Réflexions inachevées","التأملات غير المكتملة"],
  ["UNFINISHED","INACHEVÉ","غير مكتمل"],
  ["Draft saved on this device. It is not encrypted.","Brouillon enregistré sur cet appareil. Il n’est pas chiffré.","حُفظت المسودة على هذا الجهاز. وهي غير مشفّرة."],
  ["Resume draft","Reprendre le brouillon","متابعة المسودة"],
  ["Delete draft","Supprimer le brouillon","حذف المسودة"],
  ["Exercise notes","Notes d’exercice","ملاحظات التمارين"],
  ["Delete note","Supprimer la note","حذف الملاحظة"],
  ["No exercise notes yet","Aucune note d’exercice pour le moment","لا توجد ملاحظات تمارين بعد"],
  ["Open a technique and save a reflection. Your notes will appear here.","Ouvrez une technique et enregistrez une réflexion. Vos notes apparaîtront ici.","افتح تمرينًا واحفظ تأملك. ستظهر ملاحظاتك هنا."],
  ["DAILY CHECK-IN","BILAN QUOTIDIEN","تقييم يومي"],
  ["No check-ins yet","Aucun bilan pour le moment","لا توجد تقييمات بعد"],
  ["Use the daily check-in to notice how you are doing over time.","Utilisez le bilan quotidien pour observer votre évolution au fil du temps.","استخدم التقييم اليومي لملاحظة حالتك مع مرور الوقت."],
  ["Your data, your choice","Vos données, votre choix","بياناتك، قرارك"],
  ["Export a copy before clearing this browser’s saved entries.","Exportez une copie avant d’effacer les données enregistrées dans ce navigateur.","صدّر نسخة قبل مسح البيانات المحفوظة في هذا المتصفح."],
  ["Clear all local data","Effacer toutes les données locales","مسح جميع البيانات المحلية"],
  ["BRAIN, BODY & EMOTION","CERVEAU, CORPS ET ÉMOTION","الدماغ والجسم والمشاعر"],
  ["Neuroscience of emotion","Neurosciences des émotions","علم أعصاب المشاعر"],
  ["Brain networks that work together","Les réseaux cérébraux qui travaillent ensemble","شبكات الدماغ التي تعمل معًا"],
  ["These systems contribute to several emotions; none belongs to only one feeling.","Ces systèmes contribuent à plusieurs émotions ; aucun n’est propre à un seul ressenti.","تسهم هذه الأنظمة في عدة مشاعر، ولا يختص أي منها بشعور واحد فقط."],
  ["There is no single brain part responsible for each emotion.","Aucune région cérébrale unique n’est responsable de chaque émotion.","لا توجد منطقة واحدة في الدماغ مسؤولة عن كل شعور."],
  ["Structures often studied","Structures souvent étudiées","البُنى التي تُدرس غالبًا"],
  ["What to practice","Compétence à pratiquer","ما الذي يمكنك التدرب عليه"],
  ["Train the function in everyday life","Entraîner cette fonction au quotidien","درّب هذه المهارة في الحياة اليومية"],
  ["SKILLS TO Practice","COMPÉTENCES À PRATIQUER","مهارات للتدرب عليها"],
  ["LINKED CBT EXERCISES","EXERCICES TCC ASSOCIÉS","تمارين العلاج المعرفي السلوكي المرتبطة"],
  ["Practice in this workspace","Pratiquer dans cet espace","تدرّب في مساحة العمل هذه"],
  ["What the neuroscience does—and does not—say","Ce que les neurosciences disent — et ne disent pas","ما الذي يقوله علم الأعصاب وما الذي لا يقوله"],
  ["How to use this section","Comment utiliser cette section","كيفية استخدام هذا القسم"],
  ["Neuroscience profile not available","Profil de neurosciences indisponible","ملف علم الأعصاب غير متاح"],
  ["This workspace does not yet have a dedicated neuroscience profile.","Cet espace ne dispose pas encore d’un profil de neurosciences dédié.","لا تحتوي مساحة العمل هذه على ملف مخصص لعلم الأعصاب حتى الآن."],
  ["Explore the neuroscience library","Explorer la bibliothèque de neurosciences","استكشف مكتبة علم الأعصاب"],
  ["All neuroscience profiles ↗","Tous les profils de neurosciences ↗","جميع ملفات علم الأعصاب ↗"],
  ["Core sources","Sources principales","المصادر الأساسية"],
  ["Research themes and practical skills connected to this workspace—not a brain scan or a diagnosis.","Thèmes de recherche et compétences pratiques liés à cet espace — il ne s’agit ni d’une imagerie cérébrale ni d’un diagnostic.","موضوعات بحثية ومهارات عملية مرتبطة بمساحة العمل هذه، وليست تصويرًا للدماغ أو تشخيصًا."],
  ["Explore the methods","Explorer les méthodes","استكشف الأساليب"],
  ["What are you trying to change?","Que souhaitez-vous changer ?","ما الذي تحاول تغييره؟"],
  ["How to use a method guide","Comment utiliser un guide méthodologique","كيفية استخدام دليل الأساليب"],
  ["Filter by intervention family","Filtrer par famille d’intervention","تصفية حسب مجموعة التدخلات"],
  ["Filter by therapeutic model or protocol","Filtrer par modèle thérapeutique ou protocole","تصفية حسب النموذج العلاجي أو البروتوكول"],
  ["When it may fit","Quand cette méthode peut convenir","متى قد يناسبك"],
  ["Explore the full method","Explorer la méthode complète","استكشف الأسلوب كاملًا"],
  ["No matching methods","Aucune méthode correspondante","لا توجد أساليب مطابقة"],
  ["Try another search term or select a different intervention family or model.","Essayez un autre terme ou choisissez une autre famille d’intervention ou un autre modèle.","جرّب كلمة بحث أخرى أو اختر مجموعة تدخلات أو نموذجًا مختلفًا."],
  ["Clinical scope","Cadre clinique","النطاق السريري"],
  ["Thoughts, beliefs & schemas","Pensées, croyances et schémas","الأفكار والمعتقدات والمخططات"],
  ["Start with a specific episode—not a diagnosis or a search for a hidden belief.","Commencez par un épisode précis, pas par un diagnostic ni par la recherche d’une croyance cachée.","ابدأ بموقف محدد، لا بتشخيص أو بحث عن اعتقاد خفي."],
  ["Where automatic thoughts show up","Où apparaissent les pensées automatiques","أين تظهر الأفكار التلقائية"],
  ["A seven-stage thought-spotting protocol","Un protocole en sept étapes pour repérer les pensées","بروتوكول من سبع مراحل لرصد الأفكار"],
  ["Not every automatic thought is a sentence","Une pensée automatique n’est pas toujours une phrase","ليست كل فكرة تلقائية جملة"],
  ["Thought, emotion, body and behavior are not interchangeable","Pensée, émotion, corps et comportement ne sont pas interchangeables","الفكر والشعور والجسم والسلوك ليست أمورًا متطابقة"],
  ["Worked examples","Exemples pratiques","أمثلة تطبيقية"],
  ["Tools for each stage","Des outils pour chaque étape","أدوات لكل مرحلة"],
  ["Clinical boundaries and quality checks","Limites cliniques et vérifications de qualité","الحدود السريرية وفحوصات الجودة"],
  ["RELATIONSHIP SKILLS","COMPÉTENCES RELATIONNELLES","مهارات العلاقات"],
  ["TWO-PERSON PRACTICE","PRATIQUE À DEUX","تدريب لشخصين"],
  ["Work on the pattern,","Travaillez sur le schéma,","اعملوا على النمط،"],
  ["together.","ensemble.","معًا."],
  ["Individual and shared prompts","Questions individuelles et communes","أسئلة فردية ومشتركة"],
  ["Check safety and consent before working together","Vérifiez la sécurité et le consentement avant de travailler ensemble","تحققا من الأمان والموافقة قبل العمل معًا"],
  ["Write separately. Understand together.","Écrivez séparément. Comprenez ensemble.","اكتبا بشكل منفصل وافهما معًا."],
  ["Choose one topic both people feel safe discussing.","Choisissez un sujet dont chacun se sent à l’aise de parler.","اختارا موضوعًا يشعر كلاكما بالأمان عند مناقشته."],
  ["SHARED PRACTICE LIBRARY","BIBLIOTHÈQUE DE PRATIQUE PARTAGÉE","مكتبة التدريب المشترك"],
  ["Choose a technique or tool","Choisissez une technique ou un outil","اختر تقنية أو أداة"],
  ["No exercises in this category yet.","Aucun exercice dans cette catégorie pour le moment.","لا توجد تمارين في هذه الفئة بعد."],
  ["Evidence, methods, and limitations","Données probantes, méthodes et limites","الأدلة والأساليب والحدود"],
  ["What happened?","Que s’est-il passé ?","ماذا حدث؟"],
  ["What did you learn?","Qu’avez-vous appris ?","ماذا تعلمت؟"],
  ["Save outcome","Enregistrer le résultat","احفظ النتيجة"],
  ["Predicted","Prévu","المتوقّع"],
  ["Actual","Réel","الفعلي"],
  ["Situation","Situation","الموقف"],
  ["Specific feared outcome","Résultat redouté précis","النتيجة المحددة التي تخشاها"],
  ["Predicted probability","Probabilité estimée","الاحتمال المتوقع"],
  ["Expected severity","Gravité attendue","الشدّة المتوقعة"],
  ["Save prediction","Enregistrer la prédiction","احفظ التوقع"],
  ["Personal pattern map","Carte des schémas personnels","خريطة الأنماط الشخصية"],
  ["Same-day correlations","Corrélations le même jour","الارتباطات في اليوم نفسه"],
  ["Next-day relationships","Relations le lendemain","العلاقات في اليوم التالي"],
  ["These correlations are personal observations, not evidence of cause or diagnosis.","Ces corrélations sont des observations personnelles, pas des preuves de causalité ou un diagnostic.","هذه الارتباطات ملاحظات شخصية وليست دليلًا على السببية أو تشخيصًا."],
  ["PERSONAL PRACTICE & REFLECTION","PRATIQUE PERSONNELLE ET RÉFLEXION","التدريب الشخصي والتأمل"],
  ["Tools for noticing patterns","Outils pour repérer les schémas","أدوات لملاحظة الأنماط"],
  ["LOCAL ONLY · NOT ENCRYPTED","LOCAL UNIQUEMENT · NON CHIFFRÉ","محلي فقط · غير مشفّر"],
  ["Calm-state setup","Préparation au calme","إعداد حالة الهدوء"],
  ["Breathing preset","Rythme respiratoire","نمط التنفس"],
  ["Even pace","Rythme régulier","إيقاع متساوٍ"],
  ["Box pattern","Respiration carrée","التنفس المربّع"],
  ["Grounding cue 1","Repère d’ancrage 1","إشارة تثبيت 1"],
  ["Grounding cue 2","Repère d’ancrage 2","إشارة تثبيت 2"],
  ["Grounding cue 3","Repère d’ancrage 3","إشارة تثبيت 3"],
  ["Values anchor","Repère lié aux valeurs","مرتكز القيم"],
  ["Optional pause timer","Minuteur de pause facultatif","مؤقت استراحة اختياري"],
  ["Save calm-state setup","Enregistrer la préparation au calme","احفظ إعداد الهدوء"],
  ["Choose a process to work with","Choisir un processus à travailler","اختر عملية للعمل عليها"],
  ["Show relevant methods","Afficher les méthodes pertinentes","اعرض الأساليب المناسبة"],
  ["Worry-postponement box","Espace pour reporter les inquiétudes","مساحة لتأجيل القلق"],
  ["What would you like to park for later?","Que souhaitez-vous remettre à plus tard ?","ما الذي تود تأجيله إلى وقت لاحق؟"],
  ["Add to review window","Ajouter à la période de réexamen","أضف إلى فترة المراجعة"],
  ["Start 15-minute review","Commencer la revue de 15 minutes","ابدأ مراجعة لمدة 15 دقيقة"],
  ["Mark reviewed","Marquer comme examiné","وضع علامة تمت المراجعة"],
  ["Perspective and time-distance practice","Exercice de perspective et de distance temporelle","تمرين المنظور والمسافة الزمنية"],
  ["Save this comparison","Enregistrer cette comparaison","احفظ هذه المقارنة"],
  ["Prepare a session brief","Préparer un résumé de séance","إعداد ملخص للجلسة"],
  ["Summary period","Période du résumé","فترة الملخص"],
  ["Last 14 days","14 derniers jours","آخر 14 يومًا"],
  ["Last 30 days","30 derniers jours","آخر 30 يومًا"],
  ["Prepare session brief","Préparer le résumé de séance","إعداد ملخص الجلسة"],
  ["GUIDED PRACTICE","PRATIQUE GUIDÉE","تدريب موجّه"],
  ["About this exercise","À propos de cet exercice","حول هذا التمرين"],
  ["When it may be useful","Quand cela peut être utile","متى قد يكون مفيدًا"],
  ["How to practise","Comment pratiquer","كيفية الممارسة"],
  ["Save reflection","Enregistrer la réflexion","احفظ التأمل"],
  ["Evidence and limitations","Données probantes et limites","الأدلة والحدود"],
  ["A MOMENT TO CHECK IN","UN INSTANT POUR FAIRE LE POINT","لحظة لتقييم حالتك"],
  ["How are you doing today?","Comment allez-vous aujourd’hui ?","كيف تشعر اليوم؟"],
  ["A quick snapshot, not a diagnostic score. There is no right answer.","Un aperçu rapide, pas un score diagnostique. Il n’y a pas de bonne ou de mauvaise réponse.","لمحة سريعة وليست درجة تشخيصية. لا توجد إجابة صحيحة أو خاطئة."],
  ["How manageable does today feel right now?","Dans quelle mesure la journée vous semble-t-elle gérable en ce moment ?","إلى أي مدى تبدو لك أمور اليوم قابلة للتعامل معها الآن؟"],
  ["Very difficult","Très difficile","صعب جدًا"],
  ["Very manageable","Tout à fait gérable","يمكن التعامل معه بسهولة"],
  ["What is most present for you?","Qu’est-ce qui prend le plus de place pour vous ?","ما أكثر شيء يشغل بالك الآن؟"],
  ["Cancel","Annuler","إلغاء"],
  ["Save check-in →","Enregistrer le bilan →","احفظ التقييم ←"],
  ["DATA & PRIVACY","DONNÉES ET CONFIDENTIALITÉ","البيانات والخصوصية"],
  ["Where your data is stored","Où vos données sont stockées","أين تُخزَّن بياناتك"],
  ["Local storage is not encrypted","Le stockage local n’est pas chiffré","التخزين المحلي غير مشفّر"],
  ["Understood","Compris","فهمت"],
  ["No protective rule or working note recorded.","Aucune règle protectrice ni note de travail enregistrée.","لم يتم تسجيل قاعدة وقائية أو ملاحظة عمل."],
  ["No open laboratory drafts in this period.","Aucun brouillon de laboratoire en cours pour cette période.","لا توجد مسودات مختبر غير مكتملة خلال هذه الفترة."],
  ["A quiet place to sort through","Un espace calme pour faire le point sur","مساحة هادئة لترتيب"],
  ["what you're feeling.","vos ressentis.","مشاعرك."],
  ["Choose one small, practical step. You do not need a psychology background or the perfect words to begin.","Choisissez une petite étape concrète. Aucun bagage en psychologie ni formulation parfaite n’est nécessaire pour commencer.","اختر خطوة صغيرة وعملية. لا تحتاج إلى خلفية في علم النفس أو إلى كلمات مثالية كي تبدأ."],
  ["Help me choose a starting step","Aidez-moi à choisir une première étape","ساعدني في اختيار خطوة البداية"],
  ["Start a breathing pause","Commencer une pause respiratoire","ابدأ استراحة تنفّس"],
  ["Continue where you left off","Reprendre là où vous en étiez","تابع من حيث توقفت"],
  ["Your unfinished reflections are saved in this browser.","Vos réflexions inachevées sont enregistrées dans ce navigateur.","تُحفظ تأملاتك غير المكتملة في هذا المتصفح."],
  ["Open My space","Ouvrir Mon espace","افتح مساحتي"],
  ["START HERE","COMMENCER ICI","ابدأ من هنا"],
  ["What would help right now?","De quoi auriez-vous besoin maintenant ?","ما الذي قد يساعدك الآن؟"],
  ["Choose the option that feels closest. It does not need to fit perfectly.","Choisissez l’option qui vous correspond le mieux. Elle n’a pas besoin d’être parfaitement adaptée.","اختر الخيار الأقرب إلى حالتك. ليس من الضروري أن يطابقها تمامًا."],
  ["I'd like a calm moment","J’aimerais retrouver un moment de calme","أحتاج إلى لحظة هدوء"],
  ["Open a gentle, guided breathing practice.","Ouvrir un exercice de respiration doux et guidé.","افتح تمرين تنفّس لطيفًا وموجّهًا."],
  ["I'm stuck in worry or overthinking","Je suis pris dans l’inquiétude ou les pensées répétitives","أنا عالق في القلق أو التفكير المفرط"],
  ["Explore ways to work with repetitive thinking.","Découvrir des moyens de travailler sur les pensées répétitives.","استكشف طرق التعامل مع التفكير المتكرر."],
  ["I want to understand a strong feeling","Je souhaite comprendre une émotion intense","أريد فهم شعور قوي"],
  ["Browse everyday emotions and find a relevant workspace.","Parcourir les émotions courantes et trouver un espace adapté.","تصفّح المشاعر اليومية واعثر على مساحة مناسبة."],
  ["I keep running into the same pattern","Je retrouve sans cesse le même schéma","أواجه النمط نفسه مرارًا"],
  ["Explore recurring patterns without starting with clinical terminology.","Explorer les schémas récurrents sans commencer par le vocabulaire clinique.","استكشف الأنماط المتكررة دون البدء بالمصطلحات السريرية."],
  ["I'm not sure where to start","Je ne sais pas par où commencer","لست متأكدًا من أين أبدأ"],
  ["Take a short check-in to name what is present today.","Faites un bref bilan pour mettre des mots sur ce qui est présent aujourd’hui.","أجرِ تقييمًا قصيرًا لتحديد ما تشعر به اليوم."],
  ["BROWSE","PARCOURIR","تصفّح"],
  ["Explore all topics and methods","Explorer tous les thèmes et toutes les méthodes","استكشف جميع المواضيع والأساليب"],
  ["Find emotions, recurring patterns, specialist topics and practical approaches.","Trouvez des émotions, des schémas récurrents, des thèmes spécialisés et des approches pratiques.","اعثر على المشاعر والأنماط المتكررة والمواضيع المتخصصة والأساليب العملية."],
  ["YOUR NOTES","VOS NOTES","ملاحظاتك"],
  ["Daily check-in and journal","Bilan quotidien et journal","التقييم اليومي والمذكرة"],
  ["Return to saved reflections, unfinished drafts and your personal notes.","Retrouvez vos réflexions enregistrées, vos brouillons inachevés et vos notes personnelles.","ارجع إلى تأملاتك المحفوظة ومسوداتك غير المكتملة وملاحظاتك الشخصية."],
  ["A skills workspace, not a diagnosis.","Un espace d’entraînement, pas un diagnostic.","مساحة للتدرب على المهارات، وليست للتشخيص."],
  ["Understand the ideas behind the tools.","Comprendre les principes qui sous-tendent les outils.","افهم الأفكار التي تقوم عليها الأدوات."],
  ["Find a topic that feels relevant.","Trouvez un thème qui vous semble pertinent.","اعثر على موضوع يبدو مناسبًا لك."],
  ["Start with an experience or pattern you recognise. You do not need to know its clinical name.","Commencez par une expérience ou un schéma que vous reconnaissez. Vous n’avez pas besoin d’en connaître le nom clinique.","ابدأ بتجربة أو نمط تعرفه. لا تحتاج إلى معرفة اسمه السريري."],
  ["EVERYDAY EXPERIENCES","EXPÉRIENCES DU QUOTIDIEN","تجارب يومية"],
  ["Emotions","Émotions","المشاعر"],
  ["Understand what you feel and explore practical ways to respond.","Comprendre ce que vous ressentez et découvrir des façons concrètes d’y répondre.","افهم ما تشعر به واستكشف طرقًا عملية للاستجابة."],
  ["RECURRING EXPERIENCES","EXPÉRIENCES RÉCURRENTES","تجارب متكررة"],
  ["Patterns","Schémas récurrents","الأنماط المتكررة"],
  ["Work with ways of thinking, relating or responding that seem to repeat.","Travailler sur les façons de penser, d’entrer en relation ou de réagir qui semblent se répéter.","اعمل على طرق التفكير أو التواصل أو الاستجابة التي تتكرر."],
  ["Explore specialist care topics","Explorer les thèmes nécessitant un accompagnement spécialisé","استكشف مواضيع الرعاية المتخصصة"],
  ["GO FURTHER","POUR ALLER PLUS LOIN","تابع الاستكشاف"],
  ["More ways to explore","D’autres façons d’explorer","طرق أخرى للاستكشاف"],
  ["Therapeutic method library","Bibliothèque des méthodes thérapeutiques","مكتبة الأساليب العلاجية"],
  ["Couples practice","Pratique en couple","تدريب الأزواج"],
  ["LEARN & SAFETY","COMPRENDRE ET SÉCURITÉ","التعلّم والسلامة"],
  ["Neuroscience & emotions","Neurosciences et émotions","علم الأعصاب والمشاعر"],
  ["Explore neuroscience ↗","Explorer les neurosciences ↗","استكشف علم الأعصاب ↗"],
  ["Evidence & safety guide ↗","Guide des données probantes et de la sécurité ↗","دليل الأدلة والسلامة ↗"],
  ["Read the guide ↗","Lire le guide ↗","اقرأ الدليل ↗"],
  ["Your notes stay in this browser","Vos notes restent dans ce navigateur","تبقى ملاحظاتك في هذا المتصفح"],
  ["Understand privacy ↗","Comprendre la confidentialité ↗","افهم الخصوصية ↗"],
  ["Useful when","Utile lorsque","مفيد عندما"],
  ["Open guided tool","Ouvrir l’outil guidé","افتح الأداة الموجّهة"],
  ["Choose an option","Choisir une option","اختر خيارًا"],
  ["Purpose","Objectif","الهدف"],
  ["Use your own words. Leave any prompt blank when it does not fit. Your notes save automatically on this device.","Utilisez vos propres mots. Laissez une question sans réponse si elle ne vous correspond pas. Vos notes sont enregistrées automatiquement sur cet appareil.","استخدم كلماتك الخاصة. اترك أي سؤال دون إجابة إذا لم يناسبك. تُحفظ ملاحظاتك تلقائيًا على هذا الجهاز."],
  ["← Previous","← Précédent","← السابق"],
  ["Continue →","Continuer →","متابعة →"],
  ["Save to case file ✓","Enregistrer dans le dossier ✓","احفظ في الملف ✓"],
  ["Saved to your case file.","Enregistré dans votre dossier.","حُفظ في ملفك."],
  ["Safety and consent come first","La sécurité et le consentement passent avant tout","السلامة والموافقة أولًا"],
  ["Notes are stored in this browser and are not encrypted.","Les notes sont stockées dans ce navigateur et ne sont pas chiffrées.","تُخزَّن الملاحظات في هذا المتصفح وهي غير مشفّرة."],
  ["Safety and scope","Sécurité et limites","السلامة والنطاق"],
  ["A note about self-guided practice","À propos de la pratique en autonomie","ملاحظة حول التدريب الذاتي"],
  ["Close","Fermer","إغلاق"],
  ["Back","Retour","رجوع"],
  ["Continue","Continuer","متابعة"],
  ["Finish","Terminer","إنهاء"],
  ["Breathe","Respirer","تنفّس"],
  ["Anchor cues","Repères d’ancrage","إشارات التثبيت"],
  ["Short timer","Minuteur court","مؤقت قصير"],
  ["Start timer","Démarrer le minuteur","ابدأ المؤقت"],
  ["Back to overview","Retour à la vue d’ensemble","العودة إلى النظرة العامة"],
  ["All laboratories","Tous les laboratoires","جميع المختبرات"],
  ["Saved locally in this browser","Enregistré localement dans ce navigateur","محفوظ محليًا في هذا المتصفح"],
  ["Reset this draft","Réinitialiser ce brouillon","إعادة ضبط هذه المسودة"],
  ["CONNECTED WORKFLOWS","PARCOURS CONNECTÉS","مسارات مترابطة"],
  ["Where to go next","Quelle est la prochaine étape ?","إلى أين بعد ذلك؟"],
  ["FOUR CONNECTED LABORATORIES","QUATRE LABORATOIRES CONNECTÉS","أربعة مختبرات مترابطة"],
  ["Choose the kind of work you need","Choisissez le type de travail dont vous avez besoin","اختر نوع العمل الذي تحتاجه"],
  ["Continue your case file","Continuer votre dossier personnel","تابع ملفك الشخصي"],
  ["Your latest work is saved in this browser.","Votre travail récent est enregistré dans ce navigateur.","يُحفظ أحدث عمل لك في هذا المتصفح."],
  ["PRIVATE WORKSPACE","ESPACE PRIVÉ","مساحة خاصة"],
  ["Your psychological case file","Votre dossier psychologique personnel","ملفك النفسي الشخصي"],
  ["These are your saved reflections and working hypotheses—not diagnoses or clinical scores.","Il s’agit de vos réflexions et hypothèses de travail enregistrées, pas de diagnostics ni de scores cliniques.","هذه تأملاتك وفرضيات العمل المحفوظة، وليست تشخيصات أو درجات سريرية."],
  ["Your guided laboratories will appear here as you save work.","Vos laboratoires guidés apparaîtront ici au fur et à mesure de vos enregistrements.","ستظهر مختبراتك الموجّهة هنا كلما حفظت عملك."],
  ["Explore the laboratories ↗","Explorer les laboratoires ↗","استكشف المختبرات ↗"],
  ["A SIMPLE ROUTINE","UNE ROUTINE SIMPLE","روتين بسيط"],
  ["Help me choose a process","Aidez-moi à choisir un processus","ساعدني في اختيار طريقة"],
  ["No predictions saved yet. A small, specific prediction is enough to start.","Aucune prédiction enregistrée. Une prédiction simple et précise suffit pour commencer.","لم يتم حفظ توقعات بعد. يكفي توقع صغير ومحدد للبدء."],
  ["No recurring same-day links above the display threshold.","Aucun lien récurrent le même jour ne dépasse le seuil d’affichage.","لا توجد روابط متكررة في اليوم نفسه تتجاوز حد العرض."],
  ["No clear process stood out from these answers. Return to the overview or choose one question that feels most relevant.","Aucun processus clair ne ressort de ces réponses. Revenez à la vue d’ensemble ou choisissez la question qui vous semble la plus pertinente.","لم يظهر نمط واضح من هذه الإجابات. ارجع إلى النظرة العامة أو اختر السؤال الأقرب إلى حالتك."],
  ["Open this method ↗","Ouvrir cette méthode ↗","افتح هذا الأسلوب ↗"],
  ["Find your","Trouvez votre","اعثر على"],
  ["steady pace.","rythme régulier.","إيقاعك الهادئ."],
  ["A quiet space to slow down. Follow the visual rhythm, breathe comfortably, and let each cycle happen without forcing it.","Un espace calme pour ralentir. Suivez le rythme visuel, respirez confortablement et laissez chaque cycle se dérouler sans forcer.","مساحة هادئة للتمهل. اتبع الإيقاع البصري وتنفس براحة ودع كل دورة تحدث دون إجبار."],
  ["YOUR BREATHING SPACE","VOTRE ESPACE RESPIRATION","مساحة التنفس الخاصة بك"],
  ["READY WHEN YOU ARE","PRÊT QUAND VOUS LE SEREZ","جاهز عندما تكون مستعدًا"],
  ["READY","PRÊT","جاهز"],
  ["Press start and follow the circle","Appuyez sur démarrer et suivez le cercle","اضغط على ابدأ واتبع الدائرة"],
  ["Start practice","Commencer l’exercice","ابدأ التدريب"],
  ["Pause","Pause","إيقاف مؤقت"],
  ["Reset","Réinitialiser","إعادة ضبط"],
  ["PRACTICE RHYTHM","RYTHME DE PRATIQUE","إيقاع التدريب"],
  ["cycles","cycles","دورات"],
  ["Customize session","Personnaliser la séance","تخصيص الجلسة"],
  ["Optional · shape, colors & rhythm","Facultatif · forme, couleurs et rythme","اختياري · الشكل والألوان والإيقاع"],
  ["SESSION SETTINGS","PARAMÈTRES DE LA SÉANCE","إعدادات الجلسة"],
  ["Personalise your session","Personnalisez votre séance","خصّص جلستك"],
  ["VISUAL SHAPE","FORME VISUELLE","الشكل المرئي"],
  ["COLORS","COULEURS","الألوان"],
  ["RHYTHM","RYTHME","الإيقاع"],
  ["Inhale","Inspirer","شهيق"],
  ["Exhale","Expirer","زفير"],
  ["Hold after inhale","Retenir après l’inspiration","حبس النفس بعد الشهيق"],
  ["Hold after exhale","Retenir après l’expiration","حبس النفس بعد الزفير"],
  ["SCIENCE-GUIDED STARTING POINTS","POINTS DE DÉPART ÉTAYÉS PAR LA SCIENCE","نقاط بداية تستند إلى العلم"],
  ["Breathing patterns","Rythmes respiratoires","أنماط التنفس"],
  ["Other breathing methods and what the research says","Autres méthodes respiratoires et état de la recherche","طرق تنفس أخرى وما تقوله الأبحاث"],
  ["Keep it comfortable.","Restez à l’aise.","حافظ على راحتك."],
  ["Take your time. Resume when ready.","Prenez votre temps. Reprenez quand vous le souhaitez.","خذ وقتك. استأنف عندما تكون مستعدًا."],
  ["Let the circle gently expand","Laissez le cercle s’agrandir doucement","دع الدائرة تتمدد بلطف"],
  ["Rest comfortably with the breath in","Restez confortablement après l’inspiration","استرح براحة بعد الشهيق"],
  ["Let the circle slowly soften","Laissez le cercle se rétracter lentement","دع الدائرة تنكمش ببطء"],
  ["Pause comfortably before the next inhale","Faites une pause confortable avant l’inspiration suivante","توقف براحة قبل الشهيق التالي"],
  ["Resume practice","Reprendre l’exercice","استئناف التدريب"],
  ["Selected pattern","Rythme sélectionné","النمط المحدد"],
  ["Use this pattern","Utiliser ce rythme","استخدم هذا النمط"],
  ["Practice paused.","Exercice en pause.","التدريب متوقف مؤقتًا."],
  ["Ready to begin.","Prêt à commencer.","مستعد للبدء."],
  ["Cycles completed.","Cycles terminés.","دورات مكتملة."],
  ["No","Non","لا"],
  ["Yes","Oui","نعم"],
  ["Partly","En partie","جزئيًا"],
  ["Choose","Choisir","اختر"],
  ["Actual severity","Gravité réelle","الشدّة الفعلية"],
  ["Catastrophizing Bias Index (CBI)","Indice de biais catastrophiste (CBI)","مؤشر تحيز التهويل (CBI)"],
  ["Brier-style score","Score de type Brier","مقياس من نوع براير"],
  ["Not especially / not sure","Pas vraiment / incertain","ليس كثيرًا / لست متأكدًا"],
  ["Yes, this is relevant","Oui, c’est pertinent","نعم، هذا مناسب"],
  ["Not started","Non commencé","لم يبدأ"],
  ["now - time","maintenant - heure","الآن - الوقت"],
  ["MY PLAN","MON PLAN","خطتي"],
  ["USE THIS WHEN","À UTILISER LORSQUE","استخدم هذا عندما"],
  ["FUNCTIONAL NETWORK","RÉSEAU FONCTIONNEL","شبكة وظيفية"],
  ["NETWORK ATLAS","ATLAS DES RÉSEAUX","أطلس الشبكات"],
  ["01 / THE SHARED SYSTEMS","01 / LES SYSTÈMES PARTAGÉS","01 / الأنظمة المشتركة"],
  ["02 / EMOTIONS","02 / ÉMOTIONS","02 / المشاعر"],
  ["03 / PATTERNS","03 / SCHÉMAS","03 / الأنماط"],
  ["04 / FOCUSED CARE","04 / ACCOMPAGNEMENT CIBLÉ","04 / رعاية متخصصة"],
  ["FUNCTIONAL NETWORKS OF INTEREST","RÉSEAUX FONCTIONNELS CONCERNÉS","الشبكات الوظيفية ذات الصلة"],
  ["No protective rule or working note recorded.","Aucune règle protectrice ni note de travail enregistrée.","لم يتم تسجيل قاعدة وقائية أو ملاحظة عمل."],
  ["Exports are not encrypted either","Les fichiers exportés ne sont pas chiffrés non plus","ملفات التصدير غير مشفّرة أيضًا"],
  ["External requests","Requêtes externes","الطلبات الخارجية"],
  ["Your controls","Vos paramètres","إعداداتك"],
  ["APPEARANCE","APPARENCE","المظهر"],
  ["Choose a dark theme","Choisir un thème sombre","اختر سمة داكنة"],
  ["DARK PALETTES","PALETTES SOMBRES","لوحات داكنة"],
  ["Original light theme","Thème clair d’origine","السمة الفاتحة الأصلية"],
  ["Active","Actif","نشط"],
  ["Saved on this device. Your reflections and progress are unchanged.","Enregistré sur cet appareil. Vos réflexions et votre progression restent inchangées.","تم الحفظ على هذا الجهاز. لم تتغير تأملاتك أو تقدمك."],
  ["Delete all saved notes, check-ins, and plan progress from this browser? This cannot be undone.","Supprimer toutes les notes, les bilans et la progression du plan enregistrés dans ce navigateur ? Cette action est irréversible.","هل تريد حذف جميع الملاحظات والتقييمات وتقدم الخطة المحفوظة في هذا المتصفح؟ لا يمكن التراجع عن هذا الإجراء."],
  ["Local workspace data cleared.","Les données locales de l’espace de travail ont été effacées.","تم مسح بيانات مساحة العمل المحلية."],
  ["Draft deleted.","Brouillon supprimé.","تم حذف المسودة."],
  ["Note deleted.","Note supprimée.","تم حذف الملاحظة."],
  ["Laboratory draft reset.","Brouillon du laboratoire réinitialisé.","تمت إعادة ضبط مسودة المختبر."],
  ["The workspace could not be rendered. Your saved data is unchanged.","L’espace de travail n’a pas pu être affiché. Vos données enregistrées n’ont pas changé.","تعذّر عرض مساحة العمل. لم تتغير بياناتك المحفوظة."],
  ["Brain & skills could not be loaded. Please try again.","Le contenu Cerveau et compétences n’a pas pu être chargé. Veuillez réessayer.","تعذّر تحميل قسم الدماغ والمهارات. حاول مرة أخرى."],
  ["Strong","Élevé","قوي"],
  ["Moderate","Modéré","متوسط"],
  ["Foundational / evidence-informed","Fondamental / étayé par les données probantes","أساسي / مستند إلى الأدلة"],
  ["Limited / specialist context","Limité / contexte spécialisé","محدود / ضمن سياق متخصص"],
  ["Emotions","Émotions","المشاعر"],
  ["Patterns","Schémas récurrents","الأنماط المتكررة"],
  ["Focused care","Accompagnement ciblé","رعاية متخصصة"],
  ["Anger","Colère","الغضب"],
  ["Stress","Stress","التوتر"],
  ["Anxiety","Anxiété","القلق"],
  ["Fear","Peur","الخوف"],
  ["Low mood","Humeur dépressive","المزاج المنخفض"],
  ["Frustration","Frustration","الإحباط"],
  ["Guilt","Culpabilité","الشعور بالذنب"],
  ["Shame","Honte","الخجل"],
  ["Embarrassment","Gêne","الإحراج"],
  ["Jealousy","Jalousie","الغيرة"],
  ["Rumination","Rumination","الاجترار الفكري"],
  ["Self-esteem","Estime de soi","تقدير الذات"],
  ["Social anxiety","Anxiété sociale","القلق الاجتماعي"],
  ["Panic","Panique","الهلع"],
  ["OCD patterns","Schémas liés aux TOC","أنماط الوسواس القهري"],
  ["Trauma reactions","Réactions traumatiques","استجابات الصدمة"],
  ["Sleep difficulties","Troubles du sommeil","صعوبات النوم"],
  ["Perfectionism","Perfectionnisme","الكمالية"],
  ["Health anxiety","Anxiété liée à la santé","قلق الصحة"],
  ["Chronic pain","Douleur chronique","الألم المزمن"],
  ["Adult ADHD skills","Compétences liées au TDAH chez l’adulte","مهارات اضطراب فرط الحركة وتشتت الانتباه لدى البالغين"],
  ["Body-focused repetitive behaviors","Comportements répétitifs centrés sur le corps","السلوكيات التكرارية المركّزة على الجسم"],
  ["Substance-use recovery skills","Compétences de rétablissement liées à l’usage de substances","مهارات التعافي من تعاطي المواد"],
  ["Eating-disorder CBT (CBT-ED)","TCC des troubles des conduites alimentaires (TCC-TCA)","العلاج المعرفي السلوكي لاضطرابات الأكل"],
  ["Prolonged grief support","Accompagnement du deuil prolongé","دعم الحزن المطوّل"],
  ["CBT for psychosis support","TCC d’accompagnement de la psychose","العلاج المعرفي السلوكي المساند للذهان"],
  ["Respond deliberately without denying what matters to you.","Réagissez de manière réfléchie sans nier ce qui compte pour vous.","استجب بوعي دون إنكار ما يهمك."],
  ["Separate what can be changed from what needs to be managed.","Distinguez ce qui peut être changé de ce qui doit être géré.","ميّز بين ما يمكن تغييره وما يحتاج إلى تدبير."],
  ["Work with worry, avoidance, and uncertainty.","Travaillez sur l’inquiétude, l’évitement et l’incertitude.","تعامل مع القلق والتجنب وعدم اليقين."],
  ["Approach manageable fears gradually and safely.","Affrontez progressivement et en sécurité les peurs qui peuvent être abordées.","واجه المخاوف الممكن التعامل معها تدريجيًا وبأمان."],
  ["Reconnect with meaningful action before waiting for motivation.","Renouez avec des actions porteuses de sens sans attendre la motivation.","عُد إلى الأفعال ذات المعنى دون انتظار الدافعية."],
  ["Turn blocked goals into flexible, specific next steps.","Transformez les objectifs bloqués en prochaines étapes souples et précises.","حوّل الأهداف المتعثرة إلى خطوات تالية مرنة ومحددة."],
  ["Distinguish responsibility from endless self-punishment.","Distinguez la responsabilité de l’autopunition sans fin.","ميّز بين المسؤولية ومعاقبة الذات بلا نهاية."],
  ["Question global self-judgements and rebuild perspective.","Remettez en question les jugements globaux sur vous-même et retrouvez du recul.","راجع الأحكام الشاملة على ذاتك واستعد منظورًا متوازنًا."],
  ["Separate observable facts from threat stories and controlling urges.","Distinguez les faits observables des scénarios menaçants et des envies de contrôle.","ميّز بين الوقائع الملحوظة وتفسيرات التهديد ودوافع السيطرة."],
  ["Shift from repetitive analysis to concrete learning and action.","Passez de l’analyse répétitive à l’apprentissage et à l’action concrète.","انتقل من التحليل المتكرر إلى التعلم والعمل الملموس."],
  ["Test global beliefs about your worth with real-life evidence.","Confrontez les croyances globales sur votre valeur aux faits de la vie réelle.","اختبر المعتقدات العامة حول قيمتك بأدلة من الواقع."],
  ["CBT home","Accueil de l’espace TCC","الرئيسية"],
  ["Customize appearance","Personnaliser l’apparence","تخصيص المظهر"],
  ["EXPLORE","EXPLORER","استكشاف"],
  ["MY SPACE","MON ESPACE","مساحتي"],
  ["THOUGHTS & BELIEFS","PENSÉES ET CROYANCES","الأفكار والمعتقدات"],
  ["COUPLES PRACTICE","PRATIQUE EN COUPLE","تدريب الأزواج"],
  ["NEUROSCIENCE","NEUROSCIENCES","علم الأعصاب"],
  ["BREATHING","RESPIRATION","التنفس"],
  ["ANGER","COLÈRE","الغضب"],
  ["STRESS","STRESS","التوتر"],
  ["ANXIETY","ANXIÉTÉ","القلق"],
  ["FEAR","PEUR","الخوف"],
  ["LOW MOOD","HUMEUR DÉPRESSIVE","المزاج المنخفض"],
  ["FRUSTRATION","FRUSTRATION","الإحباط"],
  ["GUILT","CULPABILITÉ","الشعور بالذنب"],
  ["SHAME","HONTE","الخجل"],
  ["EMBARRASSMENT","GÊNE","الإحراج"],
  ["JEALOUSY","JALOUSIE","الغيرة"],
  ["RUMINATION","RUMINATION","الاجترار الفكري"],
  ["SELF-ESTEEM","ESTIME DE SOI","تقدير الذات"],
  ["SOCIAL ANXIETY","ANXIÉTÉ SOCIALE","القلق الاجتماعي"],
  ["OCD PATTERNS","SCHÉMAS LIÉS AUX TOC","أنماط الوسواس القهري"],
  ["TRAUMA REACTIONS","RÉACTIONS TRAUMATIQUES","استجابات الصدمة"],
  ["SLEEP DIFFICULTIES","TROUBLES DU SOMMEIL","صعوبات النوم"],
  ["PERFECTIONISM","PERFECTIONNISME","الكمالية"],
  ["HEALTH ANXIETY","ANXIÉTÉ LIÉE À LA SANTÉ","قلق الصحة"],
  ["CHRONIC PAIN","DOULEUR CHRONIQUE","الألم المزمن"],
  ["ADULT ADHD SKILLS","COMPÉTENCES LIÉES AU TDAH CHEZ L’ADULTE","مهارات اضطراب فرط الحركة وتشتت الانتباه لدى البالغين"],
  ["SUBSTANCE-USE RECOVERY SKILLS","COMPÉTENCES DE RÉTABLISSEMENT LIÉES À L’USAGE DE SUBSTANCES","مهارات التعافي من تعاطي المواد"],
  ["PROLONGED GRIEF SUPPORT","ACCOMPAGNEMENT DU DEUIL PROLONGÉ","دعم الحزن المطوّل"],
  ["CBT FOR PSYCHOSIS SUPPORT","TCC D’ACCOMPAGNEMENT DE LA PSYCHOSE","العلاج المعرفي السلوكي المساند للذهان"],
  ["Replace rigid standards with flexible, testable rules.","Remplacez les exigences rigides par des règles souples et vérifiables.","استبدل المعايير الجامدة بقواعد مرنة قابلة للاختبار."],
  ["Reduce self-focused attention and test feared social predictions.","Réduisez l’attention centrée sur soi et vérifiez les prédictions sociales redoutées.","خفف الانتباه المفرط للذات واختبر التوقعات الاجتماعية المخيفة."],
  ["Understand the panic cycle without misreading physical symptoms.","Comprenez le cycle de panique sans mal interpréter les symptômes physiques.","افهم دورة الهلع دون إساءة تفسير الأعراض الجسدية."],
  ["Understand obsessions, compulsions, and the relief cycle.","Comprenez les obsessions, les compulsions et le cycle du soulagement.","افهم الوساوس والأفعال القهرية ودورة الارتياح."],
  ["Understand trauma responses and choose safe, supported care.","Comprenez les réactions traumatiques et choisissez un accompagnement sûr et adapté.","افهم استجابات الصدمة واختر رعاية آمنة ومدعومة."],
  ["Use sleep-specific behavioral methods, not sleep tips alone.","Utilisez des méthodes comportementales spécifiques au sommeil, pas seulement des conseils généraux.","استخدم أساليب سلوكية مخصصة للنوم، لا مجرد نصائح عامة."],
  ["Respond to health concerns without becoming trapped in checking and reassurance.","Répondez aux préoccupations de santé sans vous enfermer dans les vérifications et la recherche de réassurance.","تعامل مع المخاوف الصحية دون الوقوع في دوامة الفحص وطلب الطمأنة."],
  ["Support meaningful activity while respecting pain and medical care.","Favorisez les activités porteuses de sens tout en respectant la douleur et les soins médicaux.","ادعم الأنشطة ذات المعنى مع احترام الألم والرعاية الطبية."],
  ["Optional starting suggestions, not a diagnosis or treatment plan. You can change direction or browse everything at any time.","Suggestions facultatives pour commencer : elles ne constituent ni un diagnostic ni un plan de traitement. Vous pouvez changer de direction ou tout parcourir à tout moment.","اقتراحات اختيارية للبداية، وليست تشخيصًا أو خطة علاج. يمكنك تغيير المسار أو تصفح كل المحتوى في أي وقت."],
  ["Open a guided workspace, browse therapeutic methods, or explore shared practice.","Ouvrez un espace guidé, parcourez les méthodes thérapeutiques ou découvrez la pratique à deux.","افتح مساحة موجّهة أو تصفح الأساليب العلاجية أو استكشف التدريب المشترك."],
  ["Explore structured reflection and the connected psychological laboratories.","Explorez la réflexion structurée et les laboratoires psychologiques associés.","استكشف التأمل المنظم والمختبرات النفسية المرتبطة به."],
  ["Browse approaches and techniques with evidence context and limitations.","Parcourez les approches et techniques avec leurs données probantes et leurs limites.","تصفح الأساليب والتقنيات مع أدلتها وحدودها."],
  ["Explore communication and shared problem-solving tools with clear safety boundaries.","Découvrez des outils de communication et de résolution commune des problèmes, avec des limites de sécurité clairement définies.","استكشف أدوات التواصل وحل المشكلات بشكل مشترك مع حدود واضحة للسلامة."],
  ["Answer a few prompts to explore a relevant therapeutic approach.","Répondez à quelques questions pour découvrir une approche thérapeutique adaptée.","أجب عن بضعة أسئلة لاستكشاف نهج علاجي مناسب."],
  ["Explore the brain and body systems involved in emotional experiences, with careful distinctions between research findings and individual diagnosis.","Explorez les systèmes cérébraux et corporels impliqués dans les émotions, en distinguant soigneusement les résultats de recherche du diagnostic individuel.","استكشف أنظمة الدماغ والجسم المشاركة في التجارب العاطفية، مع التمييز بوضوح بين نتائج الأبحاث والتشخيص الفردي."],
  ["Understand evidence labels, the limits of self-guided exercises, and when professional support may be important.","Comprenez les niveaux de preuve, les limites des exercices en autonomie et les situations où un accompagnement professionnel peut être important.","افهم درجات الأدلة وحدود التمارين الذاتية ومتى قد يكون الدعم المتخصص مهمًا."],
  ["Go beyond an emotion label. Map an episode, examine an interpretation, or explore a theme that appears across situations.","Allez au-delà du nom d’une émotion. Décrivez un épisode, examinez une interprétation ou explorez un thème récurrent dans différentes situations.","تجاوز مجرد تسمية الشعور. حلّل موقفًا، وافحص تفسيرًا، أو استكشف موضوعًا يتكرر في مواقف مختلفة."],
  ["Move between the laboratories without starting from scratch. Relevant saved details are carried forward as editable notes.","Passez d’un laboratoire à l’autre sans repartir de zéro. Les éléments pertinents déjà enregistrés sont repris sous forme de notes modifiables.","انتقل بين المختبرات دون البدء من الصفر. تُنقل التفاصيل المحفوظة ذات الصلة على شكل ملاحظات قابلة للتعديل."],
  ["Your notes are stored in local browser storage, which is not encrypted. Use a device and browser profile that others cannot access.","Vos notes sont stockées dans le stockage local du navigateur, qui n’est pas chiffré. Utilisez un appareil et un profil de navigateur auxquels les autres n’ont pas accès.","تُحفظ ملاحظاتك في التخزين المحلي للمتصفح وهو غير مشفّر. استخدم جهازًا وملف متصفح لا يستطيع الآخرون الوصول إليهما."],
  ["This exercise is for reflection and skills practice. It is not a diagnosis or a substitute for personalised care. Stop if it increases distress.","Cet exercice sert à la réflexion et à la pratique de compétences. Il ne constitue ni un diagnostic ni un substitut à un accompagnement personnalisé. Arrêtez s’il augmente votre détresse.","هذا التمرين مخصص للتأمل والتدرب على المهارات. وليس تشخيصًا أو بديلًا عن الرعاية الفردية. توقف إذا زاد من ضيقك."],
  ["Evidence for a complete treatment or method does not automatically validate this individual worksheet. Follow specialist-care boundaries where they apply.","Les preuves relatives à un traitement ou à une méthode complète ne valident pas automatiquement cette fiche prise isolément. Respectez les limites liées aux soins spécialisés lorsqu’elles s’appliquent.","وجود أدلة على علاج أو منهج كامل لا يعني تلقائيًا التحقق من صلاحية ورقة العمل هذه بمفردها. التزم بحدود الرعاية المتخصصة عند الاقتضاء."],
  ["This application has no account system, server-side journal, or analytics. Your reflections are not uploaded by the application.","Cette application ne possède ni système de compte, ni journal côté serveur, ni outil d’analyse. Vos réflexions ne sont pas téléversées par l’application.","لا يتضمن هذا التطبيق نظام حسابات أو مذكرة على الخادم أو أدوات تحليل. ولا يرفع التطبيق تأملاتك إلى الإنترنت."],
  ["Saved exercises, unfinished drafts, check-ins, and plan progress are kept in this browser’s local storage on this device.","Les exercices enregistrés, les brouillons inachevés, les bilans et la progression du plan sont conservés dans le stockage local de ce navigateur sur cet appareil.","تُحفظ التمارين والمسودات غير المكتملة والتقييمات وتقدم الخطة في التخزين المحلي لهذا المتصفح على هذا الجهاز."],
  ["The page may request font files from Google Fonts. Journal content and worksheet responses are not included in those font requests.","La page peut demander des fichiers de polices à Google Fonts. Le contenu du journal et les réponses aux fiches ne sont pas inclus dans ces requêtes.","قد تطلب الصفحة ملفات خطوط من Google Fonts. ولا تتضمن طلبات الخطوط محتوى المذكرة أو إجابات أوراق العمل."],
  ["JSON exports contain your reflections and drafts in readable form. Keep exported files somewhere private and delete copies you no longer need.","Les exports JSON contiennent vos réflexions et brouillons sous une forme lisible. Conservez-les dans un endroit privé et supprimez les copies dont vous n’avez plus besoin.","تحتوي ملفات JSON المصدّرة على تأملاتك ومسوداتك بصيغة مقروءة. احتفظ بها في مكان خاص واحذف النسخ التي لم تعد تحتاج إليها."],
  ["Prepared locally in this browser. Review the details before sharing. This brief may contain private information and is not encrypted.","Préparé localement dans ce navigateur. Vérifiez son contenu avant de le partager. Ce résumé peut contenir des informations privées et n’est pas chiffré.","أُعدّ هذا الملخص محليًا في المتصفح. راجع التفاصيل قبل مشاركته. قد يحتوي على معلومات خاصة وهو غير مشفّر."],
  ["At least four different check-in days are needed before this personal pattern view can compare days. The map will update as more entries are saved.","Il faut au moins quatre jours de bilans distincts pour que cette vue puisse comparer les journées. La carte se mettra à jour à mesure que vous enregistrerez des données.","يلزم تسجيل تقييمات في أربعة أيام مختلفة على الأقل حتى تتمكن خريطة الأنماط من مقارنة الأيام. وستتحدث الخريطة مع حفظ المزيد من البيانات."],
  ["A small, specific prediction is enough to start.","Une prédiction simple et précise suffit pour commencer.","يكفي توقع صغير ومحدد للبدء."],
  ["This is a wellbeing aid, not treatment. Breathe gently; stop and return to your normal breathing if you feel dizzy, tingly, short of breath, or distressed.","Il s’agit d’un outil de bien-être, pas d’un traitement. Respirez doucement. Arrêtez et reprenez une respiration normale en cas de vertige, de fourmillements, d’essoufflement ou de détresse.","هذه وسيلة لدعم العافية وليست علاجًا. تنفس بلطف، وتوقف وعد إلى تنفسك الطبيعي إذا شعرت بدوار أو وخز أو ضيق تنفس أو ضيق نفسي."],
  ["The labels help explain the kind of support behind a topic. They are not ratings of you, predictions of success or guarantees that an exercise will work.","Les niveaux indiquent le type de soutien scientifique associé à un sujet. Ils ne vous évaluent pas, ne prédisent pas votre réussite et ne garantissent pas l’efficacité d’un exercice.","توضح الدرجات نوع الأدلة الداعمة للموضوع. وهي لا تقيّمك ولا تتنبأ بنجاحك ولا تضمن أن التمرين سينجح."],
  ["A treatment may have good evidence as a complete programme without every individual exercise being tested separately. A short worksheet on this site is not the same as a full course of therapy.","Un traitement peut être bien étayé en tant que programme complet sans que chaque exercice ait été évalué séparément. Une courte fiche sur ce site n’équivaut pas à une thérapie complète.","قد يكون العلاج مدعومًا بأدلة جيدة كبرنامج متكامل دون اختبار كل تمرين على حدة. ورقة العمل القصيرة في هذا الموقع لا تعادل دورة علاج كاملة."]
];

const dictionaries = Object.fromEntries(["fr", "ar"].map((language, column) => [
  language,
  Object.fromEntries(rows.map(([source, french, arabic]) => [source, language === "fr" ? french : arabic]))
]));

const textOriginals = new WeakMap();
const attributeOriginals = new WeakMap();
const translatedAttributes = ["placeholder", "aria-label", "title", "alt"];

export function normalizeLanguage(language) {
  return SUPPORTED_LANGUAGES.includes(language) ? language : "en";
}

export function getPreferredLanguage(storage) {
  try {
    const selectedStorage = storage ?? globalThis.localStorage;
    return normalizeLanguage(selectedStorage?.getItem(LANGUAGE_STORAGE_KEY) || "en");
  } catch {
    return "en";
  }
}

export function translateText(value, language = "en") {
  const selected = normalizeLanguage(language);
  if (selected === "en" || typeof value !== "string") return value;
  const leading = value.match(/^\\s*/)?.[0] || "";
  const trailing = value.match(/\\s*$/)?.[0] || "";
  const key = value.trim();
  const suffixes = [
    [" · BRAIN & SKILLS", " · CERVEAU ET COMPÉTENCES", " · الدماغ والمهارات"],
    [" · METHODS", " · MÉTHODES", " · الأساليب"],
    [" · MY PLAN", " · MON PLAN", " · خطتي"]
  ];
  for (const [sourceSuffix, frenchSuffix, arabicSuffix] of suffixes) {
    if (key.endsWith(sourceSuffix)) {
      const base = key.slice(0, -sourceSuffix.length);
      const localizedBase = translateText(base, selected);
      if (localizedBase !== base) {
        const suffix = selected === "fr" ? frenchSuffix : arabicSuffix;
        return leading + localizedBase + suffix + trailing;
      }
    }
  }
  let translated = dictionaries[selected][key];
  if (!translated && key && key === key.toLocaleUpperCase("en")) {
    const source = rows.find(([english]) => english.toLocaleUpperCase("en") === key);
    if (source) translated = source[selected === "fr" ? 1 : 2].toLocaleUpperCase(selected === "fr" ? "fr" : "ar");
  }
  return translated ? leading + translated + trailing : value;
}
function isExcludedTextNode(node) {
  const parent = node.parentElement;
  if (!parent) return false;
  return !!parent.closest("script,style,noscript,textarea,code,pre,svg,canvas,[data-no-translate]");
}

function localizeTextNode(node, language) {
  if (isExcludedTextNode(node)) return;
  if (!textOriginals.has(node)) textOriginals.set(node, node.nodeValue);
  const original = textOriginals.get(node);
  const translated = translateText(original, language);
  if (node.nodeValue !== translated) node.nodeValue = translated;
}

function localizeElement(element, language) {
  if (!(element instanceof Element)) return;
  let originals = attributeOriginals.get(element);
  if (!originals) {
    originals = new Map();
    attributeOriginals.set(element, originals);
  }
  for (const name of translatedAttributes) {
    if (!element.hasAttribute(name)) continue;
    if (!originals.has(name)) originals.set(name, element.getAttribute(name));
    const translated = translateText(originals.get(name), language);
    if (element.getAttribute(name) !== translated) element.setAttribute(name, translated);
  }
}

export function applyLanguage(root = document, language = getPreferredLanguage()) {
  const selected = normalizeLanguage(language);
  const documentNode = root.nodeType === 9 ? root : root.ownerDocument || document;
  documentNode.documentElement.lang = selected;
  documentNode.documentElement.dir = selected === "ar" ? "rtl" : "ltr";
  const view = documentNode.defaultView;
  const showText = view?.NodeFilter?.SHOW_TEXT ?? 4;
  if (root.nodeType === 3) {
    localizeTextNode(root, selected);
    return selected;
  }
  const walker = documentNode.createTreeWalker(root, showText);
  let node;
  while ((node = walker.nextNode())) localizeTextNode(node, selected);
  if (root.nodeType === 1) localizeElement(root, selected);
  for (const element of root.querySelectorAll?.("*") || []) localizeElement(element, selected);
  return selected;
}

export function initLocalization() {
  const languageSelect = document.getElementById("language-select");
  let language = getPreferredLanguage();
  if (languageSelect) {
    languageSelect.value = language;
    languageSelect.addEventListener("change", () => {
      language = normalizeLanguage(languageSelect.value);
      try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language); } catch { /* The current page can still use the selected language. */ }
      applyLanguage(document, language);
      document.body.dataset.language = language;
    });
  }
  applyLanguage(document, language);
  document.body.dataset.language = language;

  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      if (mutation.type === "characterData") {
        localizeTextNode(mutation.target, language);
      } else if (mutation.type === "attributes") {
        localizeElement(mutation.target, language);
      } else {
        for (const added of mutation.addedNodes) {
          if (added.nodeType === 3) localizeTextNode(added, language);
          else if (added.nodeType === 1) applyLanguage(added, language);
        }
      }
    }
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: translatedAttributes
  });
  return { language, observer };
}
