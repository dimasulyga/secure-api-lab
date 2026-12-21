# secure-api-lab

Лабораторна робота № 3 з дисципліни «Конструювання програмного забезпечення».
Виконав студент групи ІПЗ-3.01 Сулига Дмитро.

Репозиторій: https://github.com/GITHUB_USER/secure-api-lab

## Опис

Невеликий REST API на Node.js і Express для роботи з документами і списком працівників.
Дані зберігаються в пам'яті (`data.js`), тому після перезапуску сервера повертаються до початкового стану.

Доступ до API захищено трьома проміжними обробниками (middleware):

- `loggingMiddleware` (глобальний) виводить у консоль кожен запит у форматі `[час] МЕТОД url`;
- `authMiddleware` шукає користувача за заголовками `x-login` і `x-password`, якщо такого немає, повертає 401;
- `adminOnlyMiddleware` пропускає далі тільки користувача з роллю `admin`, інакше 403.

Тестові користувачі (з `data.js`):

| Логін | Пароль | Роль |
|---|---|---|
| user1 | password123 | user |
| admin1 | password123 | admin |

## Встановлення і запуск

```bash
npm install
npm start        # сервер на http://localhost:3000
```

У другому терміналі, поки сервер працює:

```bash
npm test         # node test-client.js
```

## Ендпоінти

| Метод | URL | Опис | Заголовки | Приклад тіла | Коди відповіді |
|---|---|---|---|---|---|
| GET | `/documents` | Список усіх документів | `x-login`, `x-password` | | 200, 401 |
| POST | `/documents` | Створення документа | `x-login`, `x-password`, `Content-Type: application/json` | `{"title": "Акт", "content": "Акт виконаних робіт"}` | 201, 400, 401 |
| DELETE | `/documents/:id` | Видалення документа за id | `x-login`, `x-password` | | 204, 401, 404 |
| GET | `/employees` | Список працівників (тільки admin) | `x-login`, `x-password` | | 200, 401, 403 |

Значення кодів:

- 200 OK, 201 Created, 204 No Content (успішне видалення, тіла немає);
- 400 Bad Request: у тілі POST немає `title` або `content`;
- 401 Unauthorized: заголовків немає або логін і пароль не підходять;
- 403 Forbidden: користувач автентифікований, але не має ролі `admin`;
- 404 Not Found: документа з таким id немає.

## Тестування

### 1. Браузер

Запит `http://localhost:3000/documents` з адресного рядка йде без заголовків `x-login` і
`x-password`, тому сервер відповідає 401. На вкладці Network інструментів розробника (F12)
видно запит `documents` зі статусом 401 Unauthorized.

![401 у браузері, вкладка Network](docs/screenshots/04_browser_401_network.png)
![Заголовки відповіді 401](docs/screenshots/05_browser_401_headers.png)

### 2. Postman

Колекція лежить у `postman/secure-api-lab.postman_collection.json`, її можна імпортувати в
Postman (File, Import). У колекції змінні `baseUrl`, `userLogin`, `adminLogin`, `password` і
`createdId` (запит 4 зберігає id нового документа, запит 7 його видаляє). Кожен запит має
тест на очікуваний статус.

| № | Запит | Користувач | Очікуваний статус |
|---|---|---|---|
| 1 | GET /documents | без заголовків | 401 |
| 2 | GET /documents | user1 з неправильним паролем | 401 |
| 3 | GET /documents | user1 | 200 |
| 4 | POST /documents | user1, повне тіло | 201 |
| 5 | POST /documents | user1, без `content` | 400 |
| 6 | DELETE /documents/9999 | user1 | 404 |
| 7 | DELETE /documents/{{createdId}} | user1 | 204 |
| 8 | GET /employees | user1 | 403 |
| 9 | GET /employees | admin1 | 200 |

Колекцію запущено з командного рядка через Newman (консольний запускач колекцій Postman),
усі 9 запитів і 11 перевірок пройшли:

```bash
npx newman run postman/secure-api-lab.postman_collection.json
```

![Запуск колекції Postman через Newman](docs/screenshots/03_newman.png)

Ті самі запити через `curl`, щоб було видно тіло кожної відповіді:

![Відповіді з кодами 401, 200, 400, 201, 404, 204, 403](docs/screenshots/06_curl_statuses.png)

### 3. Node.js скрипт

`test-client.js` надсилає запити через вбудований `fetch` і перевіряє статус кожної відповіді.

![npm test](docs/screenshots/02_test_client.png)

Журнал сервера під час тестів (працює `loggingMiddleware`):

![Логи сервера](docs/screenshots/01_server_log.png)

## Історія комітів

1. `feat: Initial server setup`
2. `feat: Implement basic API endpoints and in-memory data`
3. `feat: Implement authentication and authorization middleware`
4. `feat: Implement request logging middleware`
5. `feat: Complete final testing of the API`
6. `docs: add README with endpoints and test screenshots`

## Структура

```
server.js        сервер, middleware і маршрути
data.js          дані в пам'яті (users, documents, employees)
test-client.js   тести через fetch
postman/         колекція Postman
docs/screenshots знімки для звіту
```
