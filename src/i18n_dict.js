/* ---------- dictionary: ru → en / es / zh ---------- */
const MON_G = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
const MON_S = ["янв","фев","мар","апр","мая","июн","июл","авг","сен","окт","ноя","дек"];
const MON_N = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
const DAYS_N = ["Понедельник","Вторник","Среда","Четверг","Пятница","Суббота","Воскресенье"];
const LOC_M = {
  en:{full:["January","February","March","April","May","June","July","August","September","October","November","December"], short:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], days:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]},
  es:{full:["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"], short:["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"], days:["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"]},
  zh:{full:null, short:null, days:["星期一","星期二","星期三","星期四","星期五","星期六","星期日"]},
};
const RX_G = new RegExp("(\\d{1,2}) ("+MON_G.join("|")+")(?: (\\d{4}))?(?![А-Яа-яЁё])","g");
const RX_S = new RegExp("(\\d{1,2}) ("+MON_S.join("|")+")(?: (\\d{4}))?(?![А-Яа-яЁё])","g");
const RX_N = new RegExp("("+MON_N.join("|")+") (\\d{4})","g");
const RX_D = new RegExp("(?<![А-Яа-яЁё])("+DAYS_N.concat(DAYS_N.map(d=>d.toLowerCase())).join("|")+")(?![А-Яа-яЁё])","g");
function dates(s, L){
  const lm = LOC_M[L];
  s = s.replace(RX_N, (_,m,y) => { const i = MON_N.indexOf(m); return L==="zh" ? `${y}年${i+1}月` : L==="es" ? `${lm.full[i][0].toUpperCase()+lm.full[i].slice(1)} ${y}` : `${lm.full[i]} ${y}`; });
  const fmt = (d,i,y,short) => L==="zh" ? `${y?y+"年":""}${i+1}月${d}日` : L==="es" ? `${d} ${short?lm.short[i]:"de "+lm.full[i]}${y?(short?" "+y:" de "+y):""}` : `${short?lm.short[i]:lm.full[i]} ${d}${y?", "+y:""}`;
  s = s.replace(RX_G, (_,d,m,y) => fmt(d, MON_G.indexOf(m), y, false));
  s = s.replace(RX_S, (_,d,m,y) => fmt(d, MON_S.indexOf(m), y, true));
  s = s.replace(RX_D, (_,w) => { const i = DAYS_N.map(x=>x.toLowerCase()).indexOf(w.toLowerCase()); return lm.days[i]; });
  return s;
}
const GREET = {
  "Доброй ночи":{en:"Good night", es:"Buenas noches", zh:"夜深了"}, "Доброе утро":{en:"Good morning", es:"Buenos días", zh:"早上好"},
  "Добрый день":{en:"Good afternoon", es:"Buenas tardes", zh:"下午好"}, "Добрый вечер":{en:"Good evening", es:"Buenas noches", zh:"晚上好"},
};
for (const k in GREET) ex(k, GREET[k].en, GREET[k].es, GREET[k].zh);
rx(/^(Доброй ночи|Доброе утро|Добрый день|Добрый вечер), (.+)$/, (m,g,n)=>GREET[g].en+", "+n, (m,g,n)=>GREET[g].es+", "+n, (m,g,n)=>GREET[g].zh+"，"+n);

/* navigation & chrome */
ex("Навигация","Navigation","Navegación","导航"); ex("Сегодня","Today","Hoy","今天"); ex("Привычки","Habits","Hábitos","习惯");
ex("Цели","Goals","Objetivos","目标"); ex("Календарь","Calendar","Calendario","日历"); ex("Статистика","Statistics","Estadísticas","统计");
ex("Заметки","Notes","Notas","笔记"); ex("Настройки","Settings","Ajustes","设置"); ex("Заставка ещё раз","Replay intro","Repetir intro","重播开场"); ex("Знакомство заново","Restart setup","Empezar de nuevo","重新开始引导");
ex("Гость","Guest","Invitado","访客"); ex("пример данных","sample data","datos de ejemplo","示例数据");
rx(/^с (\d{1,2} \S+)$/, "since $1", "desde el $1", "自 $1 起");
ex("Ширина меню","Menu width","Ancho del menú","菜单宽度"); ex("Ширина панели","Panel width","Ancho del panel","面板宽度");
ex("Потяни, чтобы изменить ширину","Drag to resize","Arrastra para cambiar el ancho","拖动调整宽度");
ex("Панель вкладки","Tab panel","Panel de la pestaña","标签面板"); ex("Эта неделя","This week","Esta semana","本周");
ex("продуктивность за день","productivity today","productividad de hoy","今日效率"); ex("потяни мышью, чтобы повернуть","drag with the mouse to rotate","arrastra con el ratón para girar","拖动鼠标旋转");
rx(/^(.+) · неделя (\d+)$/, "$1 · week $2", "$1 · semana $2", "$1 · 第 $2 周");
ex("Клик или любая клавиша — пропустить","Click or press any key to skip","Clic o cualquier tecla para saltar","点击或按任意键跳过");
ex("Заголовок","Title","Título","标题"); ex("Пиши здесь. Всё сохраняется само.","Write here. Everything saves itself.","Escribe aquí. Todo se guarda solo.","在这里写。一切自动保存。");

/* onboarding */
ex("Выбери язык","Choose your language","Elige tu idioma","选择语言"); ex("Язык интерфейса. Потом его можно сменить в настройках.","Interface language. You can change it later in Settings.","Idioma de la interfaz. Puedes cambiarlo luego en Ajustes.","界面语言。之后可以在设置中更改。");
ex("Язык","Language","Idioma","语言"); ex("Дальше","Next","Siguiente","下一步"); ex("или Enter","or press Enter","o pulsa Enter","或按回车键");
ex("Привет. Как тебя зовут?","Hi. What's your name?","Hola. ¿Cómo te llamas?","你好。你叫什么名字？");
ex("Имя останется только на этом компьютере. Программа будет к тебе так обращаться.","Your name stays on this computer only. The app will use it to address you.","Tu nombre se queda solo en este ordenador. La app lo usará para dirigirse a ti.","名字只保存在这台电脑上，程序会用它来称呼你。");
ex("Имя","Name","Nombre","名字");
ex("Выбери две-четыре. Лучше меньше, но каждый день: добавить новые можно в любой момент.","Pick two to four. Fewer is better, as long as you do them every day. You can add more at any time.","Elige de dos a cuatro. Mejor pocos, pero a diario. Puedes añadir más cuando quieras.","选两到四个。宁少勿多，但要每天坚持，之后随时可以添加。");
ex("Своя привычка","Your own habit","Tu propio hábito","自定义习惯"); ex("Время дня","Time of day","Momento del día","时段");
ex("Утро","Morning","Mañana","早晨"); ex("День","Day","Día","白天"); ex("Вечер","Evening","Noche","晚上");
ex("Добавить","Add","Añadir","添加"); ex("выбери хотя бы одну","pick at least one","elige al menos una","至少选一个");
ex("Посмотреть с примером данных","See it with sample data","Verlo con datos de ejemplo","用示例数据体验");
ex("Два правила","Two rules","Dos reglas","两条规则");
ex("Три правила","Three rules","Tres reglas","三条规则");
ex("Каждый день отмечай, что сделал.","Check off what you did, every day.","Marca cada día lo que hiciste.","每天记录你完成了什么。");
ex("Процент дня — это доля выполненных привычек.","The day's percentage is the share of habits completed.","El porcentaje del día es la proporción de hábitos cumplidos.","每日百分比就是已完成习惯的占比。");
ex("Задним числом — только вчера.","Backdating works for yesterday only.","Solo puedes marcar con retraso el día de ayer.","补记最多只能到昨天。");
ex("Забыл отметить дольше, и день засчитан как пропуск.","Wait any longer and the day counts as missed.","Si tardas más, el día cuenta como fallado.","再晚就会按缺勤计算。");
ex("Пропуск рассыпает серию.","A miss breaks the streak.","Un fallo rompe la racha.","缺勤会中断连续记录。");
ex("Счётчик дней подряд начинается с нуля, рекорд остаётся в истории.","The streak counter restarts from zero, but your record stays in history.","El contador de racha vuelve a cero, pero tu récord queda en el historial.","连续天数会从零重新计算，最高纪录仍保留在历史中。");
ex("Начать","Start","Empezar","开始"); ex("Итоги","Summary","Resumen","总结"); ex("Закрыть","Close","Cerrar","关闭");
rx(/^(.+), с каких привычек начнём\?$/, "$1, which habits shall we start with?", "$1, ¿con qué hábitos empezamos?", "$1，从哪些习惯开始？");
rx(/^выбрано (\d+)$/, "$1 selected", "$1 elegidos", "已选 $1 个");
/* preset / demo names (EX for exact, FR for names embedded in longer text) */
const nm = (ru,en,es,zh) => { ex(ru,en,es,zh); fr(ru,en,es,zh); };
nm("Подъём до 7:00","Wake up by 7:00","Levantarme antes de las 7:00","7点前起床"); nm("Зарядка 15 минут","Exercise for 15 minutes","Ejercicio 15 minutos","晨练 15 分钟");
nm("Первый час без телефона","First hour without phone","Primera hora sin móvil","起床后一小时不看手机"); nm("Медитация 10 минут","Meditate for 10 minutes","Meditar 10 minutos","冥想 10 分钟");
nm("Вода 2 литра","Water, 2 liters","Agua, 2 litros","喝水 2 升"); nm("Чтение 30 минут","Read for 30 minutes","Leer 30 minutos","阅读 30 分钟");
nm("10 000 шагов","10,000 steps","10 000 pasos","走 10000 步"); nm("Без сладкого","No sweets","Sin dulces","不吃甜食");
nm("Дневник","Journal","Diario","写日记"); nm("Сон до 23:30","In bed by 23:30","A dormir antes de las 23:30","23:30前睡觉");
nm("Английский 20 минут","English for 20 minutes","Inglés 20 minutos","学英语 20 分钟"); nm("Растяжка 10 минут","Stretch for 10 minutes","Estiramientos 10 minutos","拉伸 10 分钟");
nm("Прогулка без наушников","Walk without headphones","Paseo sin auriculares","不戴耳机散步"); nm("Холодный душ","Cold shower","Ducha fría","冷水澡");
nm("План на завтра","Plan for tomorrow","Plan para mañana","制定明日计划"); nm("Без соцсетей до обеда","No social media until noon","Sin redes sociales hasta el mediodía","午饭前不刷社交媒体");
nm("Запустить сайт-визитку","Launch a personal site","Lanzar una web personal","上线个人网站"); nm("Пробежать 100 км","Run 100 km","Correr 100 km","跑步 100 公里");
nm("Прочитать 12 книг","Read 12 books","Leer 12 libros","读完 12 本书"); nm("30 дней без сахара","30 days without sugar","30 días sin azúcar","30 天不吃糖");
nm("Выбрать конструктор","Choose a site builder","Elegir un constructor web","选择建站工具"); nm("Написать тексты","Write the copy","Escribir los textos","撰写文案");
nm("Собрать макет","Build the layout","Montar el diseño","搭建页面"); nm("Подключить домен","Connect a domain","Conectar un dominio","绑定域名"); nm("Опубликовать","Publish","Publicar","发布");
nm("Сдать анализы","Get blood tests done","Hacerme los análisis","做体检"); nm("Позвонить Диме насчёт поездки","Call Dima about the trip","Llamar a Dima por el viaje","给迪马打电话谈旅行");
nm("Записаться к стоматологу","Book a dentist appointment","Pedir cita con el dentista","预约牙医"); nm("Оплатить интернет","Pay the internet bill","Pagar internet","缴网费");
nm("Подготовить отчёт к встрече","Prepare the report for the meeting","Preparar el informe para la reunión","准备会议报告"); nm("Купить подарок маме","Buy a gift for Mom","Comprar un regalo para mamá","给妈妈买礼物");
nm("Продлить страховку","Renew insurance","Renovar el seguro","续保"); nm("Налоговая декларация","Tax return","Declaración de impuestos","报税"); nm("Купить билеты в отпуск","Book holiday tickets","Comprar billetes de vacaciones","买度假机票");
fr("км","km","km","公里"); fr("книг","books","libros","本"); fr("дн.","days","días","天");

/* habit / today panel */
rx(/^из (\d+) выполнено$/, "of $1 done", "de $1 hechos", "/ $1 已完成"); rx(/^из (\d+)$/, "of $1", "de $1", "/ $1");
rx(/^(\d+) из (\d+)$/, "$1 of $2", "$1 de $2", "$1 / $2");
ex("Отметки привычек","Habit check-ins","Marcas de hábitos","习惯打卡");
ex("начни серию сегодня","start a streak today","empieza una racha hoy","今天开始连续记录"); ex("выполнено сегодня","done today","hecho hoy","今日已完成");
rx(/^серия прервана · рекорд (\d+)$/, "streak broken · best $1", "racha rota · récord $1", "连续中断 · 最高 $1"); ex("серия прервана","streak broken","racha rota","连续中断");
rx(/^(\d+) (\S+) подряд$/, "$1 $2 in a row", "$1 $2 seguidos", "连续 $1 $2"); rx(/^(\S+) подряд$/, "$1 in a row", "$1 seguidos", "$1连续");
ex("с нуля","from zero","desde cero","从零开始");
rx(/^Выполнено · (\d+)$/, "Done · $1", "Hechos · $1", "已完成 · $1"); rx(/^Просрочено · (\d+)$/, "Overdue · $1", "Atrasadas · $1", "已逾期 · $1");
rx(/^Дела · (\d+) из (\d+)$/, "To-dos · $1 of $2", "Tareas · $1 de $2", "待办 · $1/$2"); ex("Дела","To-dos","Tareas","待办");
ex("На сегодня дел нет","Nothing to do today","Nada pendiente para hoy","今天没有待办"); ex("Скоро","Coming up","Próximamente","即将到来");
ex("Новое дело","New to-do","Nueva tarea","新待办"); ex("Завтра","Tomorrow","Mañana","明天"); ex("+7 дней","+7 days","+7 días","+7 天");
ex("Добавить дело","Add to-do","Añadir tarea","添加待办"); ex("Перенести на завтра","Move to tomorrow","Mover a mañana","移到明天"); ex("На завтра","To tomorrow","A mañana","明天做");
ex("Дела на любую дату до года вперёд — во вкладке «Календарь».","Plan to-dos for any date up to a year ahead in the Calendar tab.","Planifica tareas para cualquier fecha hasta un año vista en la pestaña Calendario.","可在“日历”中为未来一年内的任意日期安排待办。");
ex("Дисциплина, 30 дней","Discipline, 30 days","Disciplina, 30 días","自律度（30 天）"); ex("появится через неделю","available in a week","disponible en una semana","一周后显示");
rx(/^([+−]\d+) к прошлым 30 дням$/, "$1 vs previous 30 days", "$1 frente a los 30 días anteriores", "较前 30 天 $1");
ex("появится завтра","available tomorrow","disponible mañana","明天显示");
ex("Лучшая текущая серия","Best current streak","Mejor racha actual","当前最佳连续"); ex("пока нет серий","no streaks yet","aún no hay rachas","暂无连续记录");
ex("Всё на сегодня сделано","Everything done for today","Todo hecho por hoy","今天的都做完了");
ex("Привычек пока нет","No habits yet","Aún no hay hábitos","还没有习惯"); ex("Добавь их во вкладке «Привычки».","Add some in the Habits tab.","Añádelos en la pestaña Hábitos.","请在“习惯”标签中添加。");
rx(/^год до этой недели · история начнётся сегодня$/, "year so far · history starts today", "el año hasta ahora · el historial empieza hoy", "本年至今 · 历史从今天开始");
rx(/^год до этой недели · (\d+) (\S+) от 80%$/, "year so far · $1 $2 at 80%+", "el año hasta ahora · $1 $2 con 80%+", "本年至今 · $1 $2 达到 80%+");
rx(/^Продуктивность (\d+) процентов$/, "Productivity $1 percent", "Productividad $1 por ciento", "效率 $1%");
rx(/^Осталось (\d+) (\S+) на сегодня$/, "$1 $2 left for today", "Quedan $1 $2 para hoy", "今天还剩 $1 $2"); ex("Отметить","Check in","Marcar","去打卡");
ex("На сегодня всё отмечено. Так держать","Everything is checked off today. Keep it up","Todo marcado por hoy. ¡Sigue así!","今天都打卡了，继续保持");
ex("Итоги появятся, когда накопится история. Посмотри их с примером данных: «Знакомство заново»","Summaries appear once there is some history. See them with sample data: “Restart setup”.","El resumen aparecerá cuando haya historial. Míralo con datos de ejemplo: «Empezar de nuevo».","积累一些历史后才会出现总结。可通过“重新开始引导”用示例数据查看。");

/* habits tab */
ex("твои привычки на орбите","your habits in orbit","tus hábitos en órbita","你的习惯在轨道上运行"); ex("здесь будут твои привычки","your habits will appear here","aquí aparecerán tus hábitos","你的习惯将显示在这里");
ex("чем длиннее серия, тем ярче планета · потяни, чтобы повернуть","the longer the streak, the brighter the planet · drag to rotate","cuanto más larga la racha, más brillante el planeta · arrastra para girar","连续越长，星球越亮 · 拖动可旋转");
ex("Новая привычка","New habit","Nuevo hábito","新习惯"); ex("Изменить","Edit","Editar","编辑"); ex("Удалить","Delete","Eliminar","删除");
ex("Сохранить","Save","Guardar","保存"); ex("Отмена","Cancel","Cancelar","取消"); ex("Удалить вместе с историей?","Delete along with its history?","¿Eliminar junto con su historial?","连同历史一起删除？");
ex("Да","Yes","Sí","是"); ex("Нет","No","No","否");
rx(/^серия (\d+) · рекорд (\d+)(?: · (\d+)% за 30 дней)?$/, (m,a,b,c)=>`streak ${a} · best ${b}${c?` · ${c}% over 30 days`:""}`, (m,a,b,c)=>`racha ${a} · récord ${b}${c?` · ${c}% en 30 días`:""}`, (m,a,b,c)=>`连续 ${a} · 最高 ${b}${c?` · 30 天 ${c}%`:""}`);
rx(/^· рекорд (\d+)(?: · (\d+)% за 30 дней)?$/, (m,b,c)=>`· best ${b}${c?` · ${c}% over 30 days`:""}`, (m,b,c)=>`· récord ${b}${c?` · ${c}% en 30 días`:""}`, (m,b,c)=>`· 最高 ${b}${c?` · 30 天 ${c}%`:""}`);
ex("Начни с одной привычки","Start with one habit","Empieza con un hábito","从一个习惯开始"); ex("Маленькой и ежедневной: стакан воды утром, десять страниц книги.","Small and daily: a glass of water in the morning, ten pages of a book.","Pequeño y diario: un vaso de agua por la mañana, diez páginas de un libro.","小而每日可做：早起一杯水，读十页书。");

/* goals */
ex("целей пока нет","no goals yet","aún no hay objetivos","还没有目标"); ex("добавь первую справа","add your first one on the right","añade el primero a la derecha","在右侧添加第一个");
ex("колонны целей","goal columns","columnas de objetivos","目标之柱"); ex("высота — прогресс, кольцо — где ты должен быть по сроку","height is progress, the ring is where you should be by the deadline","la altura es el progreso, el anillo es dónde deberías estar según el plazo","高度代表进度，圆环表示按期限你应处的位置");
ex("Что хочешь получить","What do you want to achieve?","¿Qué quieres lograr?","你想达成什么？"); ex("По этапам","By steps","Por etapas","按阶段"); ex("По числу","By number","Por cantidad","按数量");
ex("Срок","Deadline","Plazo","期限"); ex("Срок цели","Goal deadline","Plazo del objetivo","目标期限");
ex("Цель — это путь со сроком","A goal is a path with a deadline","Un objetivo es un camino con plazo","目标就是有期限的一段路"); ex("Раздели её на этапы или посчитай числом: 100 км, 12 книг. Задай срок, и программа покажет, идёшь ли ты в графике.","Split it into steps or count it: 100 km, 12 books. Set a deadline and the app will show whether you're on schedule.","Divídelo en etapas o cuéntalo: 100 km, 12 libros. Fija un plazo y la app te dirá si vas según lo previsto.","把它拆成阶段，或用数量衡量，比如 100 公里、12 本书。设定期限后，程序会告诉你进度是否按计划。");
ex("в графике","on track","en camino","按计划"); ex("достигнута","achieved","logrado","已达成"); ex("срок вышел","deadline passed","plazo vencido","已过期"); ex("без срока","no deadline","sin plazo","无期限"); ex("срок не задан","no deadline set","sin plazo","未设期限");
rx(/^отстаёшь на (\d+)%$/, "behind by $1%", "vas $1% por detrás", "落后 $1%"); rx(/^(в графике|отстаёшь на \d+%) · (\d+) (\S+)$/, (m,s,n,w)=>tr(s)+` · ${n} ${w}`, (m,s,n,w)=>tr(s)+` · ${n} ${w}`, (m,s,n,w)=>tr(s)+` · ${n} ${w}`);
rx(/^отстаёшь на (\d+)% · (\d+) (\S+)$/, "behind by $1% · $2 $3", "vas $1% por detrás · $2 $3", "落后 $1% · $2 $3");
rx(/^(\d+) из (\d+)(?: (этапов|[^·]+?))? · (\d+)%(?: · (до|был до) ([^·]+?))?(?: · нужно ~(.+))?$/,
  (m,a,b,u,p,w,d,n)=>`${a} of ${b}${u?" "+(u==="этапов"?"steps":tr(u)):""} · ${p}%${d?` · ${w==="до"?"by":"was due"} ${d}`:""}${n?` · need ~${n.replace("/нед","/wk")}`:""}`,
  (m,a,b,u,p,w,d,n)=>`${a} de ${b}${u?" "+(u==="этапов"?"etapas":tr(u)):""} · ${p}%${d?` · ${w==="до"?"hasta el":"venció el"} ${d}`:""}${n?` · necesitas ~${n.replace("/нед","/sem")}`:""}`,
  (m,a,b,u,p,w,d,n)=>`${a}/${b}${u?(u==="этапов"?" 个阶段":" "+tr(u)):""} · ${p}%${d?` · ${w==="до"?"截至":"原定截至"} ${d}`:""}${n?` · 每周需 ~${n.replace("/нед","")}`:""}`);
rx(/^из (\d+)(?: (этапов|.+))?$/, (m,b,u)=>`of ${b}${u?" "+tr(u):""}`, (m,b,u)=>`de ${b}${u?" "+tr(u):""}`, (m,b,u)=>`/ ${b}${u?" "+tr(u):""}`);
ex("Выбрать конструктор","Choose a site builder","Elegir un constructor web","选择建站工具");
ex("Следующий этап","Next step","Siguiente etapa","下一阶段"); ex("Дата этапа","Step date","Fecha de la etapa","阶段日期"); ex("Добавить этап","Add step","Añadir etapa","添加阶段");
ex("Переименовать","Rename","Renombrar","重命名"); ex("Название цели","Goal name","Nombre del objetivo","目标名称");
ex("Общие","General","General","常规");
ex("Вид","Look","Aspecto","外观");
ex("Окно","Window","Ventana","窗口");
ex("Напоминания","Reminders","Recordatorios","提醒");
ex("Профиль","Profile","Perfil","个人资料");
ex("Как к тебе обращаться","What should I call you?","¿Cómo te llamo?","怎么称呼你");
ex("Имя","Name","Nombre","名字");
ex("Запуск","Startup","Inicio","启动");
ex("О программе","About","Acerca de","关于");
ex("Бесплатно, без аккаунта и без интернета. Данные хранятся только на этом компьютере.","Free, no account, no internet. Your data stays on this computer only.","Gratis, sin cuenta y sin internet. Tus datos se quedan solo en este equipo.","免费，无需账号，无需联网。数据只保存在这台电脑上。");
ex("Горячие клавиши","Keyboard shortcuts","Atajos de teclado","快捷键");
ex("отметить привычку","check off a habit","marcar un hábito","打卡习惯");
ex("месяцы в календаре","months in the calendar","meses en el calendario","日历切换月份");
ex("полный экран","full screen","pantalla completa","全屏");
ex("закрыть окно","close a window","cerrar una ventana","关闭窗口");
ex("Фон","Background","Fondo","背景");
ex("Цифры на фоне","Digits in the background","Dígitos de fondo","背景数字");
ex("Выкл","Off","No","关");
ex("Мало","Few","Pocos","少");
ex("Обычно","Normal","Normal","适中");
ex("Много","Many","Muchos","多");
ex("Яркость цифр","Digit brightness","Brillo de los dígitos","数字亮度");
ex("Движение","Motion","Movimiento","动效");
ex("Эффекты при выполнении","Completion effects","Efectos al completar","完成特效");
ex("искры, кольца и вспышки цифр","sparks, rings and digit bursts","chispas, anillos y destellos de dígitos","火花、光环和数字迸发");
ex("Наклон за курсором","Tilt with the cursor","Inclinar con el cursor","随光标倾斜");
ex("сцена слегка поворачивается за мышью","the scene turns slightly with the mouse","la escena gira un poco con el ratón","场景随鼠标轻微转动");
ex("Спокойный режим","Calm mode","Modo tranquilo","安静模式");
ex("цифры почти не дрожат и не плывут","digits barely tremble or drift","los dígitos casi no vibran ni flotan","数字几乎不抖动、不漂移");
ex("еле слышные щелчки и сигналы","barely audible clicks and chimes","clics y sonidos casi inaudibles","几乎听不见的点击声和提示音");
ex("Громкость","Volume","Volumen","音量");
ex("Гул заставки","Intro hum","Zumbido de la intro","启动低鸣");
ex("низкий звук чёрной дыры при запуске","the low black hole sound at launch","el grave sonido del agujero negro al iniciar","启动时黑洞的低沉声音");
ex("Проверить звук","Test sound","Probar sonido","试听");
ex("Утреннее напоминание","Morning reminder","Recordatorio de la mañana","早间提醒");
ex("коротко напомнит про привычки дня","a short nudge about the day's habits","un breve aviso sobre los hábitos del día","简短提醒今天的习惯");
ex("Как показывать","How to show","Cómo mostrar","提醒方式");
ex("Системные уведомления","System notifications","Notificaciones del sistema","系统通知");
ex("в программе для Windows, поверх других окон","in the Windows app, above other windows","en la app de Windows, sobre otras ventanas","在 Windows 应用中显示在其他窗口之上");
ex("Обзоры","Reviews","Resúmenes","回顾");
ex("Опасная зона","Danger zone","Zona de peligro","危险区域");
ex("Режим окна","Window mode","Modo de ventana","窗口模式");
ex("Обычное окно","Windowed","En ventana","窗口化");
ex("Запускать в полном экране","Start in full screen","Iniciar en pantalla completa","启动时全屏");
ex("сразу открывать на весь экран","open full screen right away","abrir a pantalla completa","打开即全屏");
ex("F11 — полный экран в любой момент","F11 toggles full screen at any time","F11 alterna la pantalla completa en cualquier momento","随时按 F11 切换全屏");
ex("Окно программы","Program window","Ventana del programa","程序窗口");
ex("Поверх всех окон","Always on top","Siempre visible","置顶");
ex("окно остаётся над остальными","the window stays above the others","la ventana queda sobre las demás","窗口始终位于最上层");
ex("Размер окна","Window size","Tamaño de ventana","窗口大小");
ex("Компактное","Compact","Compacto","紧凑");
ex("Большое","Large","Grande","大");
ex("Как к тебе обращаться","What should I call you?","¿Cómo te llamo?","怎么称呼你");
rx(/^Новый день\. Впереди (\d+) (\S+)$/, "A new day. $1 $2 ahead", "Nuevo día. Te esperan $1 $2", "新的一天，今天有 $1 $2");
ex("Обычное","Regular","Normal","标准");
ex("Без срока","No deadline","Sin plazo","无截止日期");
ex("Дата","Date","Fecha","日期");
ex("Удалить цель","Delete goal","Eliminar objetivo","删除目标"); ex("Удалить цель и её этапы?","Delete the goal and its steps?","¿Eliminar el objetivo y sus etapas?","删除该目标及其阶段？"); ex("Удалить цель?","Delete the goal?","¿Eliminar el objetivo?","删除该目标？");
ex("Разбей цель на этапы. Этап с датой появится в календаре и в «Сегодня».","Break the goal into steps. A step with a date shows up in the Calendar and in Today.","Divide el objetivo en etapas. Una etapa con fecha aparece en el Calendario y en Hoy.","把目标拆成阶段。带日期的阶段会出现在日历和“今天”中。");
ex("Минус один","Minus one","Menos uno","减一"); ex("Плюс один","Plus one","Más uno","加一"); ex("Текущее значение","Current value","Valor actual","当前值"); ex("Сколько всего","Total amount","Cantidad total","总数"); ex("единица: км, книг","unit: km, books","unidad: km, libros","单位：公里、本"); ex("Единица","Unit","Unidad","单位");
ex("цель","goal","objetivo","目标"); fr("цель","goal","objetivo","目标");

/* calendar */
ex("Предыдущий месяц","Previous month","Mes anterior","上个月"); ex("Следующий месяц","Next month","Mes siguiente","下个月");
ex("нажми на день: дела, заметка, история","pick a day: to-dos, note, history","elige un día: tareas, nota, historial","点击某天：待办、备注、历史");
ex("Что нужно сделать","What needs doing?","¿Qué hay que hacer?","要做什么"); ex("Время","Time","Hora","时间");
ex("Продуктивность","Productivity","Productividad","效率"); ex("Заметка к дню","Note for the day","Nota del día","当日备注");
ex("Мысли и договорённости на этот день","Thoughts and arrangements for this day","Ideas y acuerdos para este día","对这一天的想法和安排"); ex("Как прошёл день, что помогло, что помешало","How the day went, what helped, what got in the way","Cómo fue el día, qué ayudó, qué estorbó","这一天过得怎样，什么有帮助，什么是阻碍");
ex("Ничего не запланировано","Nothing planned","Nada planificado","暂无安排"); ex("В этот день дел не было","No to-dos on this day","No hubo tareas este día","这一天没有待办");
rx(/^Через (\d+) (\S+)$/, "In $1 $2", "Dentro de $1 $2", "$1 $2后"); ex("Нет привычек","No habits","Sin hábitos","没有习惯"); ex("нет данных","no data","sin datos","无数据"); ex("Привычки","Habits","Hábitos","习惯");
ex("пн","Mon","lun","一"); ex("вт","Tue","mar","二"); ex("ср","Wed","mié","三"); ex("чт","Thu","jue","四"); ex("пт","Fri","vie","五"); ex("сб","Sat","sáb","六"); ex("вс","Sun","dom","日");
ex("Сегодня","Today","Hoy","今天");

/* stats */
ex("дисциплина за 30 дней","30-day discipline","disciplina de 30 días","30 天自律度"); rx(/^(\d+)% сегодня · история только началась$/, "$1% today · history has just begun", "$1% hoy · el historial acaba de empezar", "今天 $1% · 历史才刚开始");
rx(/^(\d+)% · пропущено (\d+) (\S+), они уходят за горизонт$/, "$1% · $2 $3 missed, drifting over the horizon", "$1% · $2 $3 fallados, se alejan hacia el horizonte", "$1% · 缺勤 $2 $3，正飘向地平线");
ex("Пропущено дней","Days missed","Días fallados","缺勤天数"); ex("Рекорд серии","Best streak","Mejor racha","最长连续"); ex("По дням недели","By weekday","Por día de la semana","按星期");
ex("Привычки за 30 дней","Habits over 30 days","Hábitos en 30 días","30 天习惯"); ex("Обзор недели","Weekly review","Resumen semanal","每周回顾");
rx(/^Итоги (\d{4})$/, "$1 summary", "Resumen de $1", "$1 年总结");

/* settings */
ex("Напоминание","Reminder","Recordatorio","提醒"); ex("Вечернее напоминание","Evening reminder","Recordatorio nocturno","晚间提醒"); ex("если остались неотмеченные привычки","if any habits are still unchecked","si quedan hábitos sin marcar","如果还有未打卡的习惯");
ex("В версии для компьютера напоминание придёт системным уведомлением, а значок будет жить возле часов.","In the desktop version the reminder will arrive as a system notification, with an icon near the clock.","En la versión de escritorio, el recordatorio llegará como notificación del sistema, con un icono junto al reloj.","桌面版会以系统通知的形式提醒你，图标会常驻在时钟旁边。");
ex("Звук и анимация","Sound and animation","Sonido y animación","声音与动画"); ex("Звук","Sound","Sonido","声音"); ex("еле слышные щелчки и гул заставки","barely audible clicks and the intro hum","clics casi inaudibles y el zumbido de la intro","几乎听不见的点击声与开场低鸣");
ex("Заставка при запуске","Intro on launch","Intro al iniciar","启动开场动画"); ex("Заставка","Intro","Intro","开场动画"); ex("чёрная дыра при каждом открытии","a black hole every time you open the app","un agujero negro cada vez que abres la app","每次打开都会出现黑洞");
ex("Проверка","Test","Pruebas","测试"); ex("Показать напоминание","Show reminder","Mostrar recordatorio","显示提醒"); ex("Данные","Data","Datos","数据");
ex("Всё хранится на этом компьютере","Everything is stored on this computer","Todo se guarda en este ordenador","所有数据都保存在这台电脑上"); ex("без аккаунта и интернета","no account, no internet","sin cuenta ni internet","无需账号，无需联网");
ex("Стереть все данные","Erase all data","Borrar todos los datos","清除所有数据"); ex("Стереть все привычки, цели и дела?","Erase all habits, goals and to-dos?","¿Borrar todos los hábitos, objetivos y tareas?","清除所有习惯、目标和待办？"); ex("Стереть","Erase","Borrar","清除");

/* reviews */
rx(/^Неделя (\d+) · (\d+)% в среднем$/, "Week $1 · $2% on average", "Semana $1 · $2% de media", "第 $1 周 · 平均 $2%");
ex("Первая неделя — точка отсчёта.","The first week is your starting point.","La primera semana es tu punto de partida.","第一周是你的起点。"); rx(/^([+-]?\d+) к прошлой неделе$/, "$1 vs last week", "$1 respecto a la semana pasada", "较上周 $1");
ex("Сильнее всего","Strongest","Más fuerte","最强"); ex("Проседает","Slipping","Decae","下滑"); ex("Слабых дней","Weak days","Días flojos","低迷天数"); ex("Что изменишь на следующей неделе?","What will you change next week?","¿Qué cambiarás la próxima semana?","下周你打算改变什么？");
ex("Итоги","Summary","Resumen","总结"); ex("Сохранить","Save","Guardar","保存");
rx(/^Твой (\d{4}) в цифрах$/, "Your $1 in numbers", "Tu $1 en cifras", "数字里的 $1"); ex("Короткий итог года.","A short summary of the year.","Un breve resumen del año.","一年的简短总结。");
rx(/^(\S+) от 80%$/, "$1 at 80%+", "$1 con 80%+", "$1达到 80%+"); ex("Столько дней ты закрыл почти полностью.","That many days you completed almost fully.","Tantos días los cumpliste casi por completo.","这些天你几乎全部完成。");
rx(/^(.+) — самая длинная серия года\.$/, "$1 is your longest streak of the year.", "$1 es tu racha más larga del año.", "$1 是今年最长的连续记录。");
rx(/^(\S+) — лучший месяц$/, "$1 is your best month", "$1 es tu mejor mes", "$1 是最佳月份"); rx(/^(\d+)% средней продуктивности\.$/, "$1% average productivity.", "$1% de productividad media.", "平均效率 $1%。");
ex("отметок за год","check-ins this year","marcas este año","年度打卡次数"); ex("Каждая — маленькое обещание, которое ты сдержал.","Each one is a small promise you kept.","Cada una es una pequeña promesa que cumpliste.","每一次都是你兑现的小承诺。");
ex("Новый год — новая серия","New year, new streak","Año nuevo, nueva racha","新的一年，新的连续记录"); ex("Карточку с итогами можно будет сохранить картинкой для Telegram.","You will be able to save the summary card as an image for Telegram.","Podrás guardar la tarjeta del resumen como imagen para Telegram.","之后可以把总结卡保存成图片，发到 Telegram。");
ex("Закрыть","Close","Cerrar","关闭"); ex("Назад","Back","Atrás","返回"); ex("Дальше","Next","Siguiente","下一步"); ex("Готово","Done","Listo","完成"); ex("стрелки ← →","arrow keys ← →","flechas ← →","方向键 ← →");
ex("Constant — прототип","Constant — prototype","Constant — prototipo","Constant — 原型");
/* fragments */
fr("неделя","week","semana","周"); fr("Отметить","Check in","Marcar","去打卡");
MON_N.forEach((m,i) => fr(m, LOC_M.en.full[i], LOC_M.es.full[i][0].toUpperCase()+LOC_M.es.full[i].slice(1), `${i+1}月`));
/* dates are localised after everything else */
fr("с нуля","from zero","desde cero","从零开始"); fr("серия прервана","streak broken","racha rota","连续中断");
fr("Июнь","June","Junio","6月");
trTree(document.body);
ex("День закрыт на 100%. Так держать","Day closed at 100%. Keep it up","Día cerrado al 100%. ¡Sigue así!","今天完成 100%，继续保持");
rx(/^Цель достигнута: (.+)$/, "Goal achieved: $1", "Objetivo logrado: $1", "目标达成：$1");
ex("Вчерашний день ещё можно отметить задним числом.","You can still check off yesterday after the fact.","Aún puedes marcar el día de ayer con retraso.","昨天的习惯还可以补记。");
ex("В программе для Windows напоминание приходит системным уведомлением.","In the Windows app the reminder arrives as a system notification.","En la app de Windows, el recordatorio llega como notificación del sistema.","在 Windows 程序中，提醒会以系统通知的形式出现。");
ex("Пусть следующий будет ещё ровнее.","May the next one be even steadier.","Que el próximo sea aún más constante.","愿下一年更加稳定。");
ex("Сохранить копию","Save a backup","Guardar copia","保存备份"); ex("Восстановить из копии","Restore from backup","Restaurar copia","从备份恢复");
ex("Копия сохранена в «Загрузки»","Backup saved to Downloads","Copia guardada en Descargas","备份已保存到“下载”"); ex("Не получилось прочитать файл копии","Couldn't read the backup file","No se pudo leer el archivo de copia","无法读取备份文件");
ex("Полный экран","Full screen","Pantalla completa","全屏"); ex("Выйти из полного экрана","Exit full screen","Salir de pantalla completa","退出全屏");
ex("Сейчас","Now","Ahora","现在"); ex("Очистить","Clear","Borrar","清除");
