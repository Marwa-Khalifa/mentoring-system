/* Demo backend: used only when config.js has no API_URL.
   Same actions as the Apps Script backend, stored in this browser's localStorage. */
(function () {
  var LIB = {"areas": [{"id": "MK", "name": "العملاء والتسويق والمبيعات"}, {"id": "FN", "name": "الإدارة المالية"}, {"id": "OP", "name": "العمليات والإنتاج"}], "problems": [{"id": "P-MK01", "area": "MK", "name": "عدم وضوح العميل المستهدف"}, {"id": "P-MK02", "area": "MK", "name": "قلة وصول العملاء المحتملين"}, {"id": "P-MK03", "area": "MK", "name": "تحول ضعيف من الاستفسار إلى الشراء"}, {"id": "P-MK04", "area": "MK", "name": "ضعف تكرار الشراء والاحتفاظ"}, {"id": "P-MK05", "area": "MK", "name": "ضعف عرض المنتج أو تميّزه"}, {"id": "P-MK06", "area": "MK", "name": "ضعف كفاءة قنوات البيع"}, {"id": "P-MK07", "area": "MK", "name": "مبيعات منخفضة أو متذبذبة من غير سبب واضح"}, {"id": "P-MK08", "area": "MK", "name": "نشاط تسويقي غير منتظم أو بدون نتيجة"}, {"id": "P-FN01", "area": "FN", "name": "غياب السجلات المالية أو عدم انتظامها"}, {"id": "P-FN02", "area": "FN", "name": "عدم معرفة تكلفة المنتج أو الخدمة"}, {"id": "P-FN03", "area": "FN", "name": "ضغط السيولة وعدم وضوح النقد المتوقع"}, {"id": "P-FN04", "area": "FN", "name": "تأخر تحصيل العملاء أو عدم وضوح المستحقات"}, {"id": "P-FN05", "area": "FN", "name": "ارتفاع المصروفات أو عدم السيطرة عليها"}, {"id": "P-FN06", "area": "FN", "name": "تجميد المال في المخزون أو ضعف معرفة قيمته"}, {"id": "P-FN07", "area": "FN", "name": "عدم معرفة الربح الفعلي أو أي المنتجات بتكسب"}, {"id": "P-FN08", "area": "FN", "name": "خلط فلوس البيت بفلوس المشروع وسحوبات غير مضبوطة"}, {"id": "P-OP01", "area": "OP", "name": "تأخير تنفيذ الطلبات أو عدم انتظام الإنتاج"}, {"id": "P-OP02", "area": "OP", "name": "نفاد الخامات أو شراء غير منظم"}, {"id": "P-OP03", "area": "OP", "name": "تفاوت الجودة أو تكرار العيوب"}, {"id": "P-OP04", "area": "OP", "name": "هدر خامات أو وقت أو إعادة تشغيل"}, {"id": "P-OP05", "area": "OP", "name": "العمل يعتمد على ذاكرة شخص واحد"}, {"id": "P-OP06", "area": "OP", "name": "أعطال المعدات أو التوقف المفاجئ"}, {"id": "P-OP07", "area": "OP", "name": "مشكلات الموردين (تأخير، جودة متغيرة، سعر مرتفع)"}, {"id": "P-OP08", "area": "OP", "name": "محدودية الطاقة الإنتاجية أو قبول طلبات أكبر من القدرة"}], "tasks": [{"id": "MK-A01", "area": "MK", "problem": "P-MK01", "name": "مقابلة 5 عملاء", "steps": [], "summary": "اقعد مع 5 عملاء (اشتروا أو سألوا ومشتروش) واسمع منهم بيدوروا على إيه وليه اشتروا أو ماشتروش، واكتب كلامهم زي ما قالوه."}, {"id": "MK-A02", "area": "MK", "problem": "P-MK01", "name": "ورقة وصف العميل", "steps": []}, {"id": "MK-A03", "area": "MK", "problem": "P-MK01", "name": "مقارنة 5 منافسين", "steps": []}, {"id": "MK-A04", "area": "MK", "problem": "P-MK02", "name": "عمل صفحة فيسبوك للمشروع", "steps": []}, {"id": "MK-A05", "area": "MK", "problem": "P-MK02", "name": "كتالوج منتجات على واتساب بيزنس", "steps": []}, {"id": "MK-A06", "area": "MK", "problem": "P-MK02", "name": "تسجيل المشروع على خرائط جوجل", "steps": []}, {"id": "MK-A07", "area": "MK", "problem": "P-MK03", "name": "ردود جاهزة لأكتر 10 أسئلة", "steps": []}, {"id": "MK-A08", "area": "MK", "problem": "P-MK03", "name": "كشف متابعة اللي بيسألوا", "steps": []}, {"id": "MK-A09", "area": "MK", "problem": "P-MK04", "name": "متابعة 5 عملاء بعد الشراء", "steps": []}, {"id": "MK-A10", "area": "MK", "problem": "P-MK05", "name": "عرض واضح لمنتج واحد", "steps": []}, {"id": "MK-A11", "area": "MK", "problem": "P-MK05", "name": "تجربة عرض لمنتجين مع بعض", "steps": []}, {"id": "MK-A12", "area": "MK", "problem": "P-MK06", "name": "تجربة مكان بيع واحد أسبوعين", "steps": []}, {"id": "MK-A13", "area": "MK", "problem": "P-MK06", "name": "عرض المنتج على 3 محلات أو موزعين", "steps": []}, {"id": "FN-A01", "area": "FN", "problem": "P-FN01", "name": "دفتر يومي للفلوس", "steps": [{"no": "1", "title": "جهّز الدفتر", "text": "هات كراسة واحدة للمشروع بس، وارسم فيها: التاريخ، البيان، داخل، خارج."}, {"no": "2", "title": "اكتب الداخل", "text": "كل بيعة اكتب فلوسها في نفس اليوم. لو بيع آجل اكتبه، واكتب الفلوس لما تتقبض."}]}, {"id": "FN-A02", "area": "FN", "problem": "P-FN01", "name": "فصل فلوس المشروع عن البيت", "steps": []}, {"id": "FN-A03", "area": "FN", "problem": "P-FN01", "name": "مطابقة الفلوس آخر اليوم", "steps": []}, {"id": "FN-A04", "area": "FN", "problem": "P-FN02", "name": "حساب تكلفة قطعة واحدة", "steps": []}, {"id": "FN-A05", "area": "FN", "problem": "P-FN02", "name": "مراجعة السعر", "steps": []}, {"id": "FN-A06", "area": "FN", "problem": "P-FN02", "name": "لازم نبيع كام عشان نغطي مصاريفنا", "steps": []}, {"id": "FN-A07", "area": "FN", "problem": "P-FN03", "name": "توقع الفلوس للأربع أسابيع الجاية", "steps": []}, {"id": "FN-A08", "area": "FN", "problem": "P-FN04", "name": "كشف الفلوس اللي عند العملاء", "steps": []}, {"id": "FN-A09", "area": "FN", "problem": "P-FN05", "name": "أكبر 5 مصاريف", "steps": []}, {"id": "FN-A10", "area": "FN", "problem": "P-FN05", "name": "ملخص الشهر", "steps": []}, {"id": "FN-A11", "area": "FN", "problem": "P-FN06", "name": "جرد أهم 10 أصناف", "steps": []}, {"id": "FN-A12", "area": "FN", "problem": "P-FN06", "name": "قايمة شراء على قد الطلبات", "steps": []}, {"id": "OP-A01", "area": "OP", "problem": "P-OP01", "name": "رسم خطوات الطلب من أوله لآخره", "steps": []}, {"id": "OP-A02", "area": "OP", "problem": "P-OP01", "name": "خطة شغل أسبوعية", "steps": []}, {"id": "OP-A03", "area": "OP", "problem": "P-OP01", "name": "قياس وقت 3 طلبات", "steps": []}, {"id": "OP-A04", "area": "OP", "problem": "P-OP02", "name": "قايمة خامات لكل منتج", "steps": []}, {"id": "OP-A05", "area": "OP", "problem": "P-OP02", "name": "ورقة لأهم 5 خامات في المخزن", "steps": []}, {"id": "OP-A06", "area": "OP", "problem": "P-OP02", "name": "إمتى نطلب الخامة تاني", "steps": []}, {"id": "OP-A07", "area": "OP", "problem": "P-OP03", "name": "ورقة مواصفات وفحص لمنتج", "steps": []}, {"id": "OP-A08", "area": "OP", "problem": "P-OP03", "name": "فحص الطلب قبل التسليم", "steps": []}, {"id": "OP-A09", "area": "OP", "problem": "P-OP03", "name": "أكتر 3 عيوب بتتكرر", "steps": []}, {"id": "OP-A10", "area": "OP", "problem": "P-OP05", "name": "كتابة طريقة شغلانة بتتكرر", "steps": []}, {"id": "OP-A11", "area": "OP", "problem": "P-OP05", "name": "توزيع المسؤوليات", "steps": []}, {"id": "OP-A12", "area": "OP", "problem": "P-OP06", "name": "كراسة فحص وصيانة للماكينة المهمة", "steps": []}, {"id": "MK-A14", "area": "MK", "problem": "P-MK02", "name": "خطة نشر لأسبوعين (6 منشورات)", "steps": []}, {"id": "MK-A15", "area": "MK", "problem": "P-MK02", "name": "تجربة ترشيحات من العملاء", "steps": []}, {"id": "FN-A13", "area": "FN", "problem": "P-FN04", "name": "قواعد بسيطة للبيع بالآجل", "steps": []}, {"id": "OP-A13", "area": "OP", "problem": "P-OP04", "name": "قياس الهالك في دفعة واحدة", "steps": []}, {"id": "MK-A16", "area": "MK", "problem": "P-MK04", "name": "دفتر الشكاوى وحلها", "steps": []}, {"id": "MK-A17", "area": "MK", "problem": "P-MK06", "name": "مقارنة أماكن البيع خلال شهر", "steps": []}, {"id": "FN-A14", "area": "FN", "problem": "P-FN03", "name": "ترتيب المدفوعات الجاية", "steps": []}, {"id": "FN-A15", "area": "FN", "problem": "P-FN05", "name": "تجربة تقليل مصروف واحد", "steps": []}, {"id": "OP-A14", "area": "OP", "problem": "P-OP04", "name": "ترتيب مكان شغل واحد", "steps": []}, {"id": "OP-A15", "area": "OP", "problem": "P-OP06", "name": "دفتر أعطال الماكينات", "steps": []}, {"id": "MK-A18", "area": "MK", "problem": "P-MK07", "name": "رجّع 10 عملاء بطلوا يشتروا", "steps": []}, {"id": "MK-A19", "area": "MK", "problem": "P-MK03", "name": "اسأل 5 سألوا ومشتروش", "steps": []}, {"id": "MK-A20", "area": "MK", "problem": "P-MK08", "name": "فيديو قصير للمنتج", "steps": []}, {"id": "MK-A21", "area": "MK", "problem": "P-MK07", "name": "مبيعات آخر شهر: الأقوى والأضعف", "steps": []}, {"id": "MK-A22", "area": "MK", "problem": "P-MK04", "name": "كشف العملاء (مرة / بيكرر / وقف)", "steps": []}, {"id": "MK-A23", "area": "MK", "problem": "P-MK07", "name": "التجهيز لموسم قريب", "steps": []}, {"id": "MK-A24", "area": "MK", "problem": "P-MK02", "name": "توزيع كروت في أماكن العملاء", "steps": []}, {"id": "MK-A25", "area": "MK", "problem": "P-MK03", "name": "رسالة ترحيب وردود سريعة على واتساب بيزنس", "steps": []}, {"id": "MK-A26", "area": "MK", "problem": "P-MK02", "name": "ترشيح متبادل مع مشروع جار", "steps": []}, {"id": "MK-A27", "area": "MK", "problem": "P-MK05", "name": "تغليف أحسن بتكلفة بسيطة", "steps": []}, {"id": "MK-A28", "area": "MK", "problem": "P-MK05", "name": "تجربة تعديل المنتج مع 5 عملاء", "steps": []}, {"id": "MK-A29", "area": "MK", "problem": "P-MK08", "name": "مقارنة آخر 4 منشورات", "steps": []}, {"id": "MK-A30", "area": "MK", "problem": "P-MK06", "name": "مقارنة طرق التوصيل", "steps": []}, {"id": "FN-A16", "area": "FN", "problem": "P-FN07", "name": "مكسب أهم 5 منتجات", "steps": []}, {"id": "FN-A17", "area": "FN", "problem": "P-FN07", "name": "تحسين منتج مكسبه قليل", "steps": []}, {"id": "FN-A18", "area": "FN", "problem": "P-FN08", "name": "مبلغ ثابت للبيت كل شهر", "steps": []}, {"id": "FN-A19", "area": "FN", "problem": "P-FN06", "name": "قرار في 5 أصناف واقفة", "steps": []}, {"id": "OP-A16", "area": "OP", "problem": "P-OP07", "name": "مقارنة 3 موردين والاتفاق على شروط أحسن", "steps": []}, {"id": "OP-A17", "area": "OP", "problem": "P-OP07", "name": "مورد احتياطي لخامة مهمة", "steps": []}, {"id": "OP-A18", "area": "OP", "problem": "P-OP08", "name": "نقدر ننتج كام في اليوم؟", "steps": []}, {"id": "OP-A19", "area": "OP", "problem": "P-OP08", "name": "قرار التوسع بالأرقام", "steps": []}], "routines": [{"id": "R-MK01", "problem": "P-MK03", "name": "تسجيل الاستفسارات والطلبات الجديدة", "freq": "يوميًا / عند ورود استفسار", "area": "MK", "steps": [{"no": "1", "title": "تجهيز السجل", "text": "استخدم أعمدة: التاريخ، رمز العميل، مصدره، المنتج/الخدمة، وسيلة التواصل، الحالة، الخطوة التالية، موعد المتابعة."}, {"no": "2", "title": "التسجيل الفوري", "text": "بعد كل استفسار جاد، سجل البيانات الأساسية في نفس اليوم بدل الاعتماد على ذاكرة المحادثة."}]}, {"id": "R-MK02", "problem": "P-MK06", "name": "تسجيل المبيعات حسب المنتج والقناة", "freq": "يوميًا", "area": "MK", "steps": []}, {"id": "R-MK03", "problem": "P-MK03", "name": "متابعة العملاء المحتملين المفتوحين", "freq": "", "area": "MK", "steps": []}, {"id": "R-MK04", "problem": "P-MK06", "name": "مراجعة أداء المبيعات أسبوعيًا", "freq": "أسبوعي", "area": "MK", "steps": []}, {"id": "R-MK05", "problem": "P-MK04", "name": "متابعة رضا العميل بعد الاستلام", "freq": "", "area": "MK", "steps": []}, {"id": "R-MK06", "problem": "P-MK05", "name": "مراجعة معلومات المنتج والأسعار المنشورة", "freq": "", "area": "MK", "steps": []}, {"id": "R-FN01", "problem": "P-FN01", "name": "تسجيل كل الإيرادات والتحصيلات", "freq": "يومي", "area": "FN", "steps": []}, {"id": "R-FN02", "problem": "P-FN01", "name": "تسجيل المصروفات والمدفوعات", "freq": "يومي", "area": "FN", "steps": []}, {"id": "R-FN03", "problem": "P-FN03", "name": "إغلاق ومطابقة النقد في نهاية يوم العمل", "freq": "يومي", "area": "FN", "steps": []}, {"id": "R-FN04", "problem": "P-FN03", "name": "تحديث توقع المقبوضات والمدفوعات", "freq": "أسبوعي", "area": "FN", "steps": []}, {"id": "R-FN05", "problem": "P-FN04", "name": "مراجعة مستحقات العملاء والموردين", "freq": "أسبوعي", "area": "FN", "steps": []}, {"id": "R-FN06", "problem": "P-FN02", "name": "مراجعة تكلفة أهم المنتجات والأسعار", "freq": "شهري", "area": "FN", "steps": []}, {"id": "R-OP01", "problem": "P-OP01", "name": "متابعة حالة الطلبات المفتوحة", "freq": "يومي", "area": "OP", "steps": []}, {"id": "R-OP02", "problem": "P-OP01", "name": "تسجيل الإنتاج الفعلي والفاقد", "freq": "يومي", "area": "OP", "steps": []}, {"id": "R-OP03", "problem": "P-OP02", "name": "تحديث حركة المخزون", "freq": "", "area": "OP", "steps": []}, {"id": "R-OP04", "problem": "P-OP01", "name": "إعداد ومراجعة خطة الإنتاج للأسبوع", "freq": "أسبوعي", "area": "OP", "steps": []}, {"id": "R-OP05", "problem": "P-OP03", "name": "فحص الجودة في نقطة محددة من العملية", "freq": "", "area": "OP", "steps": []}, {"id": "R-OP06", "problem": "P-OP06", "name": "فحص تشغيلي آمن للمعدات الحرجة", "freq": "", "area": "OP", "steps": []}, {"id": "R-MK07", "problem": "P-MK08", "name": "النشر المنتظم: منشوران أو حالتان أسبوعيًا", "freq": "أسبوعي", "area": "MK", "steps": []}, {"id": "R-MK08", "problem": "P-MK07", "name": "مقارنة المبيعات الشهرية", "freq": "شهري", "area": "MK", "steps": []}, {"id": "R-FN07", "problem": "P-FN01", "name": "الملخص النقدي الأسبوعي", "freq": "أسبوعي", "area": "FN", "steps": []}, {"id": "R-FN08", "problem": "P-FN07", "name": "الملخص المالي الشهري", "freq": "شهري", "area": "FN", "steps": []}, {"id": "R-OP07", "problem": "P-OP01", "name": "تجهيز خامات وأدوات اليوم التالي", "freq": "يومي", "area": "OP", "steps": []}, {"id": "R-OP08", "problem": "P-OP01", "name": "تسجيل أسباب التأخير والتوقف فور حدوثها", "freq": "", "area": "OP", "steps": []}, {"id": "R-OP09", "problem": "P-OP06", "name": "صيانة دورية للأدوات والمعدات حسب دليلها", "freq": "", "area": "OP", "steps": []}, {"id": "R-OP10", "problem": "P-OP02", "name": "جرد أسبوعي للأصناف الحرجة وسريعة الحركة", "freq": "أسبوعي", "area": "OP", "steps": []}, {"id": "R-OP11", "problem": "P-OP04", "name": "مراجعة كفاءة الإنتاج الشهرية", "freq": "شهري", "area": "OP", "steps": []}], "kpis": [{"id": "GR01", "name": "عدد الطلبات", "unit": "طلب", "dir": "أعلى أفضل", "group": "النمو التجاري والمالي"}, {"id": "GR02", "name": "حجم المبيعات والإيرادات", "unit": "جنيه", "dir": "أعلى أفضل", "group": "النمو التجاري والمالي"}, {"id": "GR03", "name": "الأرباح (إن توفرت)", "unit": "جنيه", "dir": "أعلى أفضل", "group": "النمو التجاري والمالي"}, {"id": "GR04", "name": "عدد العملاء", "unit": "عميل", "dir": "أعلى أفضل", "group": "النمو التجاري والمالي"}, {"id": "GR05", "name": "معدل النمو في النشاط التجاري", "unit": "%", "dir": "أعلى أفضل", "group": "النمو التجاري والمالي"}, {"id": "GR06", "name": "أخرى", "unit": "وصف", "dir": "وصف", "group": "النمو التجاري والمالي"}, {"id": "OG01", "name": "عدد الموظفين وفرص العمل", "unit": "فرد", "dir": "أعلى أفضل", "group": "النمو التشغيلي والإنتاجي"}, {"id": "OG02", "name": "حجم الإنتاج", "unit": "وحدة", "dir": "أعلى أفضل", "group": "النمو التشغيلي والإنتاجي"}, {"id": "OG03", "name": "عدد المنتجات والخدمات", "unit": "منتج/خدمة", "dir": "أعلى أفضل", "group": "النمو التشغيلي والإنتاجي"}, {"id": "OG04", "name": "الموردون والقدرة التشغيلية", "unit": "وصف", "dir": "وصف", "group": "النمو التشغيلي والإنتاجي"}, {"id": "EX01", "name": "الشراكات والتعاقدات", "unit": "وصف", "dir": "وصف", "group": "التوسع والعلاقات التجارية"}, {"id": "EX02", "name": "دخول أسواق جديدة", "unit": "وصف", "dir": "وصف", "group": "التوسع والعلاقات التجارية"}, {"id": "EX03", "name": "التوسع في قاعدة العملاء", "unit": "عميل", "dir": "أعلى أفضل", "group": "التوسع والعلاقات التجارية"}, {"id": "MD01", "name": "نمو المتابعين والوصول الرقمي", "unit": "متابع", "dir": "أعلى أفضل", "group": "التسويق وتطوير المنتجات"}, {"id": "MD02", "name": "إطلاق صفحات التواصل الاجتماعي", "unit": "وصف", "dir": "وصف", "group": "التسويق وتطوير المنتجات"}, {"id": "MD04", "name": "تحسين المنتجات والتغليف والتصوير", "unit": "وصف", "dir": "وصف", "group": "التسويق وتطوير المنتجات"}, {"id": "IN01", "name": "التأسيس والتسجيل القانوني", "unit": "وصف", "dir": "وصف", "group": "التطور المؤسسي والإداري"}, {"id": "IN04", "name": "تطوير نظم الإدارة والتشغيل", "unit": "وصف", "dir": "وصف", "group": "التطور المؤسسي والإداري"}], "lists": {"حالات التنفيذ": ["مكتملة", "مكتملة جزئيًا", "قيد التنفيذ", "لم تبدأ", "متعثرة"], "قرارات المنتور": ["تم الإنجاز", "استمرار كما هو", "ترحيل بموعد جديد", "تعديل/تبسيط", "تقسيم لمهام أصغر", "إيقاف مؤقت", "إلغاء لعدم الملاءمة", "تصعيد/دعم إضافي"], "أسباب عدم الإنجاز": ["ضيق الوقت", "نقص الموارد", "نقص المعرفة أو المهارة", "المهمة صعبة", "ظروف خارجية", "لم تكن أولوية لصاحب المشروع", "الاستراتيجية غير مناسبة", "أخرى"], "أنواع المشروعات": ["ملابس وتفصيل", "خياطة ومنسوجات ومفروشات", "دواجن وبيض", "تربية مواشي وألبان", "إنتاج وتجارة أعلاف", "تصنيع وتجهيز أغذية", "تجارة تجزئة ومنتجات", "خدمات", "حرف يدوية وتصنيع صغير", "أخرى"], "حالة المشروع": ["نشط", "متوقف مؤقتًا", "متخرج", "منسحب"]}};
  var KEY = 'r4g_demo_db_v1';
  var ADMIN = 'demo';

  function now() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function seed() {
    var t = now();
    var M = function (id, name, role) { return { MentorID: id, Name: name, Role: role, Active: 'نعم', PassHash: '', CreatedAt: t }; };
    var P = function (id, owner, name, type, round, mentor, coach) {
      return { ProjectID: id, OwnerName: owner, ProjectName: name, ProjectType: type, Round: round, Phone: '', Address: '',
        MentorID: mentor, CoachID: coach, Status: 'نشط', Profile: {}, CreatedAt: t, UpdatedAt: t };
    };
    return {
      mentors: [M('M-001', 'منتور تجريبي 1', 'mentor'), M('M-002', 'منتور تجريبي 2', 'mentor'), M('C-001', 'مدرب تجريبي', 'coach')],
      projects: [
        P('R4G-001', 'صاحبة مشروع تجريبي (ملابس)', 'محل ملابس', 'ملابس وتفصيل', 'R1', 'M-001', 'C-001'),
        P('R4G-002', 'صاحب مشروع تجريبي (دواجن)', 'تسمين دواجن', 'دواجن وبيض', 'R1', 'M-001', 'C-001'),
        P('R4G-003', 'صاحبة مشروع تجريبي (مخبوزات)', 'مخبوزات منزلية', 'تصنيع وتجهيز أغذية', 'R2', 'M-002', '')
      ],
      sessions: [], visits: [], reports: [], history: [], alerts: []
    };
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { return seed(); } }
  function save(db) { localStorage.setItem(KEY, JSON.stringify(db)); }
  function admin(req) { if ((req.adminPassword || '') !== ADMIN) throw new Error('كلمة سر الوضع المتقدم غير صحيحة (في النسخة التجريبية: demo)'); }
  function find(arr, k, v) { return arr.filter(function (x) { return String(x[k]) === String(v); })[0]; }
  function nextId(arr, k, prefix, w) {
    var max = 0; arr.forEach(function (x) { var m = String(x[k]).match(/(\d+)$/); if (m && String(x[k]).indexOf(prefix) === 0) max = Math.max(max, +m[1]); });
    var n = String(max + 1); while (n.length < w) n = '0' + n; return prefix + n;
  }
  function log(db, who, action, pid, sid, det) { db.history.push({ At: now(), Who: who, Action: action, ProjectID: pid || '', SessionID: sid || '', Details: JSON.stringify(det || '') }); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }

  var A = {};
  A.ping = function () { return { at: now() }; };
  A.bootstrap = function (r, db) {
    var stats = {};
    db.sessions.forEach(function (s) {
      var st = stats[s.ProjectID] = stats[s.ProjectID] || { saved: 0, draft: 0, last: '' };
      if (s.Status === 'saved') st.saved++; else st.draft++;
      var t = s.SavedAt || s.UpdatedAt; if (t > st.last) st.last = t;
    });
    return { lib: LIB, mentors: db.mentors.map(function (m) { var c = copy(m); c.HasPassword = !!m.PassHash; delete c.PassHash; return c; }),
      projects: db.projects.map(function (p) { var c = copy(p); c.stats = stats[p.ProjectID] || { saved: 0, draft: 0, last: '' }; return c; }),
      settings: { demo: true }, serverTime: now() };
  };
  A.getProject = function (r, db) {
    var p = find(db.projects, 'ProjectID', r.projectId);
    return { project: copy(p), sessions: copy(db.sessions.filter(function (s) { return s.ProjectID === p.ProjectID; }).sort(function (a, b) { return a.SessionNo - b.SessionNo; })),
      visits: copy(db.visits.filter(function (v) { return v.ProjectID === p.ProjectID; })) };
  };
  A.listSessions = function (r, db) { return copy(db.sessions).map(function (s) { delete s.Data; return s; }); };
  A.allSessions = function (r, db) { return copy(db.sessions); };
  A.openSession = function (r, db) {
    var all = db.sessions.filter(function (s) { return s.ProjectID === r.projectId; });
    var d = all.filter(function (s) { return s.Status === 'draft'; })[0];
    if (d) return copy(d);
    var no = all.length + 1, t = now();
    var s = { SessionID: r.projectId + '-S' + (no < 10 ? '0' + no : no), ProjectID: r.projectId, SessionNo: no, MentorID: r.mentorId, Status: 'draft',
      Data: {}, StartedAt: t, SavedAt: '', DurationSec: 0, PrintRequested: '', PrintedAt: '', UpdatedAt: t };
    db.sessions.push(s); log(db, r.mentorId, 'فتح جلسة', r.projectId, s.SessionID); return copy(s);
  };
  A.reopenSession = function (r, db) { var s = find(db.sessions, 'SessionID', r.sessionId); s.Status = 'draft'; s.UpdatedAt = now(); return copy(s); };
  A.saveDraft = function (r, db) {
    var s = find(db.sessions, 'SessionID', r.sessionId); if (s.Status === 'saved') throw new Error('الجلسة محفوظة بالفعل');
    s.Data = r.data; s.DurationSec = r.durationSec || s.DurationSec; s.MentorID = r.mentorId || s.MentorID; s.UpdatedAt = now(); return { savedAt: s.UpdatedAt };
  };
  A.finalizeSession = function (r, db) {
    var s = find(db.sessions, 'SessionID', r.sessionId), t = now();
    s.Data = r.data; s.DurationSec = r.durationSec || s.DurationSec; s.MentorID = r.mentorId || s.MentorID; s.Status = 'saved';
    s.SavedAt = s.SavedAt || t; s.UpdatedAt = t; if (r.print) { s.PrintRequested = t; s.PrintedAt = ''; }
    if (r.data && r.data.description) { var p = find(db.projects, 'ProjectID', s.ProjectID); p.Profile = p.Profile || {}; p.Profile.description = r.data.description; }
    log(db, r.mentorId, r.print ? 'حفظ الجلسة + طلب طباعة' : 'حفظ الجلسة', s.ProjectID, s.SessionID); return { savedAt: t };
  };
  A.requestPrint = function (r, db) { var s = find(db.sessions, 'SessionID', r.sessionId); s.PrintRequested = now(); s.PrintedAt = ''; return true; };
  A.markPrinted = function (r, db) { (r.sessionIds || []).forEach(function (id) { var s = find(db.sessions, 'SessionID', id); if (s) s.PrintedAt = now(); }); return true; };
  A.reportProblem = function (r, db) { var id = nextId(db.reports, 'ReportID', 'RP-', 5);
    db.reports.push({ ReportID: id, At: now(), MentorID: r.mentorId, Screen: r.screen, Message: r.message, Details: r.details || {}, Status: 'جديد', Reply: '' }); return { id: id }; };
  A.getAlerts = function (r, db) { return db.alerts.filter(function (a) { return a.MentorID === r.mentorId && !a.Seen; }); };
  A.ackAlert = function (r, db) { var a = find(db.alerts, 'AlertID', r.alertId); if (a) a.Seen = now(); return true; };
  A.coachLogin = function (r, db) { var m = find(db.mentors, 'MentorID', r.mentorId); if (m.PassHash && m.PassHash !== r.password) throw new Error('كلمة السر غير صحيحة'); return true; };
  A.setOwnPassword = function (r, db) { var m = find(db.mentors, 'MentorID', r.mentorId); if (m.PassHash && m.PassHash !== r.oldPassword) throw new Error('كلمة السر الحالية غير صحيحة'); m.PassHash = r.newPassword || ''; return true; };
  A.addCoachVisit = function (r, db) { var id = nextId(db.visits, 'VisitID', 'CV-', 5); db.visits.push({ VisitID: id, ProjectID: r.projectId, CoachID: r.mentorId, At: now(), Notes: r.notes }); return { id: id }; };
  A.uploadFile = function (r) { return { id: 'demo', name: r.name, url: 'data:' + (r.mimeType || 'application/octet-stream') + ';base64,' + r.base64.slice(0, 0), at: now(), demo: true }; };
  A.checkAdmin = function (r) { admin(r); return true; };
  A.setAdminPassword = function () { throw new Error('في النسخة التجريبية كلمة السر ثابتة: demo'); };
  A.saveMentor = function (r, db) { admin(r); var m = r.mentor;
    if (m.MentorID) { var c = find(db.mentors, 'MentorID', m.MentorID); c.Name = m.Name; c.Role = m.Role || c.Role; c.Active = m.Active === false ? 'لا' : 'نعم'; if (m.resetPassword) c.PassHash = ''; return c.MentorID; }
    var id = nextId(db.mentors, 'MentorID', m.Role === 'coach' ? 'C-' : 'M-', 3);
    db.mentors.push({ MentorID: id, Name: m.Name, Role: m.Role || 'mentor', Active: 'نعم', PassHash: '', CreatedAt: now() }); return id; };
  A.importProjects = function (r, db) { admin(r); var added = 0, updated = 0;
    function mid(name, id, role) { if (id) return id; if (!name) return ''; var m = db.mentors.filter(function (x) { return x.Name.trim() === String(name).trim(); })[0];
      if (m) return m.MentorID; return A.saveMentor({ adminPassword: r.adminPassword, mentor: { Name: name, Role: role } }, db); }
    (r.rows || []).forEach(function (x) { if (!x.OwnerName) return;
      var rec = { OwnerName: x.OwnerName, ProjectName: x.ProjectName || '', ProjectType: x.ProjectType || '', Round: x.Round || '', Phone: x.Phone || '', Address: x.Address || '',
        MentorID: mid(x.MentorName, x.MentorID, 'mentor'), CoachID: mid(x.CoachName, x.CoachID, 'coach'), UpdatedAt: now() };
      var ex = x.ProjectID && find(db.projects, 'ProjectID', x.ProjectID);
      if (ex) { Object.assign(ex, rec); updated++; } else { rec.ProjectID = x.ProjectID || nextId(db.projects, 'ProjectID', 'R4G-', 3); rec.Status = 'نشط'; rec.Profile = {}; rec.CreatedAt = now(); db.projects.push(rec); added++; } });
    return { added: added, updated: updated }; };
  A.updateProject = function (r, db) { admin(r); var p = find(db.projects, 'ProjectID', r.project.ProjectID); Object.assign(p, r.project, { UpdatedAt: now() }); return true; };
  A.moveProjects = function (r, db) { admin(r); var to = r.toMentorId || A.saveMentor({ adminPassword: r.adminPassword, mentor: { Name: r.newMentorName, Role: 'mentor' } }, db);
    (r.projectIds || []).forEach(function (id) { var p = find(db.projects, 'ProjectID', id); log(db, 'advanced', 'نقل مشروع', id, '', { from: p.MentorID, to: to }); p.MentorID = to;
      db.sessions.forEach(function (s) { if (s.ProjectID === id && s.Status === 'draft') s.MentorID = to; }); });
    return { moved: r.projectIds, toMentorId: to }; };
  A.closeDraft = function (r, db) { admin(r); var s = find(db.sessions, 'SessionID', r.sessionId);
    if (r.remove) db.sessions.splice(db.sessions.indexOf(s), 1); else { s.Status = 'saved'; s.SavedAt = s.SavedAt || now(); } return true; };
  A.listReports = function (r, db) { admin(r); return copy(db.reports).reverse(); };
  A.replyReport = function (r, db) { admin(r); var x = find(db.reports, 'ReportID', r.reportId); x.Status = r.status || 'تم الرد'; x.Reply = r.reply; return true; };
  A.alertMentor = function (r, db) { admin(r); var id = nextId(db.alerts, 'AlertID', 'AL-', 5); db.alerts.push({ AlertID: id, MentorID: r.mentorId, At: now(), Message: r.message || '', Seen: '' }); return { id: id }; };
  A.history = function (r, db) { admin(r); return copy(db.history).reverse(); };

  window.R4G_DEMO = {
    call: function (action, req) {
      return new Promise(function (resolve, reject) {
        setTimeout(function () {
          try {
            var db = load();
            if (!A[action]) throw new Error('Unknown action ' + action);
            var res = A[action](req || {}, db);
            save(db);
            resolve(res);
          } catch (e) { reject(e); }
        }, 120);
      });
    },
    reset: function () { localStorage.removeItem(KEY); }
  };
})();
