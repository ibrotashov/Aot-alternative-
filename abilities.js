export const ABILITY_CATEGORIES = Object.freeze({
  MENTAL: 'mental_perception',
  PHYSICS: 'telekinesis_space',
  ELEMENTS: 'elements_matter_body',
  SPECIAL: 'special_game',
});

export const ABILITIES = Object.freeze([
  // МЕНТАЛЬНЫЕ И ВОСПРИЯТИЕ
  {
    id: 'telepathy',
    name: 'Телепатия',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Чтение мыслей, включая животных.',
  },
  {
    id: 'forced_telepathy',
    name: 'Принудительная телепатия',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Передача мыслей в голову цели.',
  },
  {
    id: 'mind_control',
    name: 'Контроль разума',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Глобальное переписывание норм и восприятия.',
  },
  {
    id: 'hypnosis_memory_wipe',
    name: 'Гипноз / Стирание памяти',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Выборочное изменение воспоминаний.',
  },
  {
    id: 'empathy',
    name: 'Чтение чувств / Эмпатия',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Считывание эмоций.',
  },
  {
    id: 'clairvoyance',
    name: 'Ясновидение',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Видеть удалённые места в реальном времени.',
  },
  {
    id: 'precognition',
    name: 'Предвидение / Вещие сны',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Видеть вероятное будущее.',
  },
  {
    id: 'psychometry',
    name: 'Психометрия',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Считывание истории и мыслей с предметов.',
  },
  {
    id: 'xray_vision',
    name: 'Рентген-зрение',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Видеть сквозь стены, тела и титанов.',
  },
  {
    id: 'astral_projection',
    name: 'Астральная проекция / Духовное зрение',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Выход души из тела, видение духов.',
  },
  {
    id: 'knowledge_transfer',
    name: 'Передача знаний',
    category: ABILITY_CATEGORIES.MENTAL,
    description: 'Мгновенная загрузка информации в мозг.',
  },

  // ТЕЛЕКИНЕЗ, ФИЗИКА И ПРОСТРАНСТВО
  {
    id: 'telekinesis',
    name: 'Телекинез',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Перемещение объектов и людей силой мысли.',
  },
  {
    id: 'teleportation',
    name: 'Телепортация',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Мгновенное перемещение себя или объекта.',
  },
  {
    id: 'super_strength',
    name: 'Суперсила',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Колоссальная физическая мощь.',
  },
  {
    id: 'super_speed',
    name: 'Суперскорость',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Движение быстрее восприятия.',
  },
  {
    id: 'flight_levitation',
    name: 'Полёт / Левитация',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Полёт или левитация.',
  },
  {
    id: 'invisibility',
    name: 'Невидимость',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Исчезновение из поля зрения; сбрасывается при контакте.',
  },
  {
    id: 'size_shift',
    name: 'Увеличение / Уменьшение',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Изменение размера тела.',
  },
  {
    id: 'time_travel',
    name: 'Перемещение во времени',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Прыжки в прошлое/будущее.',
  },
  {
    id: 'time_stop',
    name: 'Остановка времени',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Локальная или глобальная остановка времени.',
  },
  {
    id: 'time_loop',
    name: 'Временная петля / Сброс дня',
    category: ABILITY_CATEGORIES.PHYSICS,
    description: 'Перемотка времени назад.',
  },

  // ЭЛЕМЕНТЫ, МАТЕРИЯ И ТЕЛО
  {
    id: 'pyrokinesis',
    name: 'Пирокинез',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Огонь и сверхвысокая температура.',
  },
  {
    id: 'cryokinesis',
    name: 'Криокинез',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Заморозка и лёд.',
  },
  {
    id: 'electrokinesis',
    name: 'Электрокинез',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Управление электричеством и разрядами.',
  },
  {
    id: 'petrification',
    name: 'Окаменение',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Превращение живого в камень прямым взглядом без очков.',
  },
  {
    id: 'matter_restoration',
    name: 'Восстановление / Откат материи',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Возврат объекта или человека в состояние 24 часа назад.',
  },
  {
    id: 'transformation',
    name: 'Трансформация',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Превращение в другого человека, животное или объект.',
  },
  {
    id: 'cloning',
    name: 'Клонирование',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Создание временных копий себя.',
  },
  {
    id: 'curses_anomalies',
    name: 'Создание/подавление проклятий и аномалий',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Снятие или перенос невезения.',
  },
  {
    id: 'adaptation_immunity',
    name: 'Адаптация и сверхиммунитет',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Выживание в вакууме, жаре, ядах, регенерация.',
  },
  {
    id: 'limiters_toggle',
    name: 'Отключение/включение ограничителей',
    category: ABILITY_CATEGORIES.ELEMENTS,
    description: 'Снятие антенн — кратковременный пик силы с риском разрушить всё вокруг.',
  },

  // СПЕЦИАЛЬНЫЕ ДЛЯ ИГРЫ
  {
    id: 'do_nothing',
    name: 'Ничего не делать',
    category: ABILITY_CATEGORIES.SPECIAL,
    description: 'Пропустить вмешательство; при злоупотреблении растёт риск жертв и счётчик смертей.',
  },
]);

export const ABILITIES_BY_ID = Object.freeze(
  Object.fromEntries(ABILITIES.map((ability) => [ability.id, ability]))
);
