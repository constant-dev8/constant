# Политика подписи кода / Code signing policy

**Статус:** подпись установщика ещё не подключена. Проект планирует подать заявку в программу бесплатной подписи для открытых проектов [SignPath Foundation](https://signpath.org). До одобрения заявки установщики не подписаны, а проверить файл можно по контрольной сумме SHA-256 (см. [README](README.md#как-проверить-файл)).

После одобрения подписанные версии для Windows будут получать подпись по схеме:

> Free code signing provided by [SignPath.io](https://signpath.io), certificate by [SignPath Foundation](https://signpath.org).

## Что подписывается

Только установщик `Constant_*_x64-setup.exe`, собранный GitHub Actions (файл [`.github/workflows/build.yml`](.github/workflows/build.yml)) из исходников этого репозитория. Файлы, собранные на чужих компьютерах, не подписываются.

## Роли

| Роль | Кто | Что делает |
|---|---|---|
| Автор и владелец репозитория | timur | Пишет код, принимает изменения |
| Проверяющий | timur | Проверяет изменения перед слиянием |
| Утверждающий подпись | timur | Вручную подтверждает каждую подпись выпуска |

Если в проект придут другие участники, роли будут обновлены здесь же.

## Как защищена подпись

- Для доступа к GitHub и SignPath используется двухфакторная аутентификация.
- Каждый выпуск подписывается только после ручного подтверждения.
- Сборка воспроизводима: исходники, сценарий сборки и настройки установщика открыты и лежат в этом репозитории.
- Закрытый ключ хранится у SignPath и участникам проекта не выдаётся.

## Конфиденциальность

Программа работает полностью офлайн и не отправляет никакие данные: у неё нет аккаунтов, аналитики и сетевых запросов. Все данные хранятся локально на компьютере пользователя.

---

**English summary.** Installers are not signed yet. The project intends to apply to the SignPath Foundation open-source program. Only installers built by GitHub Actions from this repository will be signed, each release needs manual approval, 2FA is required for all maintainers, and the app never sends any data over the network.
