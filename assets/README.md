# Графика

## Рабочие файлы

[Загрузчик](../src/art/assets.js) содержит список игровых PNG. Пути считаются от корня проекта. Сборщик встраивает эти же файлы в автономную игру.

| Файл | Содержание |
| --- | --- |
| [textures/tiles-v2.png](textures/tiles-v2.png) | Исходный атлас 4 × 4 из второй версии |
| [characters/actors.png](characters/actors.png) | Первые четыре типа врагов |
| [characters/sovereigns.png](characters/sovereigns.png) | Настоятель, Всадник и Серафим. Верхний ряд — покой, нижний — атака |
| [characters/horde.png](characters/horde.png) | Четыре дополнительных типа врагов |
| [characters/knights.png](characters/knights.png) | Три портрета торговцев |
| [characters/sentinels.png](characters/sentinels.png) | Рыцарь без ключа и Сборщик пепла (средняя и правая фигуры) |
| [characters/bellringer.png](characters/bellringer.png) | Глухой звонарь с удлинённым козырьком |
| [items/arsenal.png](items/arsenal.png) | Четыре вида оружия от первого лица |
| [items/bastion.png](items/bastion.png) | Подбираемая броня «Бастион», готовый спрайт высотой 88 пикселей |
| [items/relics.png](items/relics.png) | Двенадцать грузов и четыре стопки боеприпасов |
| [items/cargo.png](items/cargo.png) | Исходные посылки, предметы снабжения и снаряжение для скалы |
| [ui/title.png](ui/title.png) | Обложка главного меню |
| [ui/blackletter.png](ui/blackletter.png) | Рабочая копия присланного алфавита для логотипа |

`src/art/load.js` нарезает листы спрайтов. Для окружения `src/art/world.js` назначает первые десять материалов и строит небо. Затем `src/art/metal.js` рисует остальные поверхности и применяет семь переопределений из атласа. Порядок важен для внешнего вида станций. Итоговые оттенки ограничиваются в `src/engine/palette.js` после наложения эффектов.

## Каталог PNG для художника

В [export](export/) находятся 91 графический файл, выгруженный из работающей игры. Это снимок ресурсов при переносе в репозиторий. Более поздние рыцари, оружие и грузы находятся на рабочих листах выше. Правки в этом каталоге сами по себе не меняют игру. Меняйте исходный лист или код генерации. Часть изображений хранится до финального применения экранной палитры.

| Папка | Содержимое | Источник |
| --- | --- | --- |
| [textures](export/textures/) | Материалы 00–21 и три панорамы неба | `art/world.js`, `art/metal.js` |
| [monsters](export/monsters/) | 16 кадров, по два на каждого врага | `art/load.js`, `data/enemies.js` |
| [merchants](export/merchants/) | Три портрета и три фигуры в мире | `art/knights.js` |
| [inventory](export/inventory/) | 12 посылок, 4 предмета, 5 видов оружия и 4 типа патронов | `art/load.js`, `art/weapons.js`, `art/knights.js` |
| [weapons](export/weapons/) | Оружие от первого лица | `art/weapons.js` |
| [travel](export/travel/) | Альпинист, скала и пульт лифта | `art/travel.js` |
| [world](export/world/) | Терминалы, точки перехода, растения и снаряд | `art/objects.js` |
| [ui](export/ui/) | Знак ASHBOUND и таблица растровых символов с описью JSON | `ui/menu.js`, `engine/font.js` |

Пути в правой колонке указаны относительно `src/`. Рамки, знаки карты, печати и эффекты рисуются кодом по размеру и состоянию экрана. См. `src/ui/frames.js`, `src/ui/map.js`, `src/ui/relay.js` и `src/engine/render.js`.

## Архив

В [archive](archive/) находятся прежние обложки, ранние эскизы и выведенный из игры атлас третьей версии. В [design](design/) сохранены имеющиеся описания для генерации изображений. [Оригинальные референсы](../references/README.md) лежат отдельно.
