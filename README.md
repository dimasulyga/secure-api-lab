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

Перевірено всі сценарії з завдання:

| № | Запит | Користувач | Статус |
|---|---|---|---|
| 1 | GET /documents | без заголовків | 401 Unauthorized |
| 2 | GET /employees | user1 | 403 Forbidden |
| 3 | GET /documents | user1 | 200 OK |
| 4 | GET /employees | admin1 | 200 OK |
| 5 | POST /documents | user1, повне тіло | 201 Created |
| 6 | POST /documents | user1, без `title` | 400 Bad Request |
| 7 | DELETE /documents/1 | admin1 | 204 No Content |
| 8 | GET /non-existent | admin1 | 404 Not Found |

![1. Без автентифікації, 401](docs/screenshots/postman/1_documents_401.png)
![2. Роль user, 403](docs/screenshots/postman/2_employees_403.png)
![3. Список документів, 200](docs/screenshots/postman/3_documents_200.png)
![4. Список працівників для admin, 200](docs/screenshots/postman/4_employees_200.png)
![5. Створення документа, 201](docs/screenshots/postman/5_post_201.png)
![6. Немає title, 400](docs/screenshots/postman/6_post_400.png)
![7. Видалення документа, 204](docs/screenshots/postman/7_delete_204.png)
![8. Неіснуючий маршрут, 404](docs/screenshots/postman/8_nonexistent_404.png)

Колекція лежить у `postman/secure-api-lab.postman_collection.json`, її можна імпортувати в
Postman (File, Import). Крім сценаріїв з таблиці, у ній є запити з неправильним паролем (401)
і видалення документа, якого немає (404). Змінні колекції: `baseUrl`, `userLogin`,
`adminLogin`, `password` і `createdId` (запит 6 зберігає id нового документа, запит 9 його
видаляє). Кожен запит має тест на очікуваний статус.

Колекцію запущено і з командного рядка через Newman (консольний запускач колекцій Postman),
усі 10 запитів і 12 перевірок пройшли:

```bash
npx newman run postman/secure-api-lab.postman_collection.json
```

![Запуск колекції Postman через Newman](docs/screenshots/03_newman.png)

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
7. `test: cover all scenarios from the task`
8. `docs: add Postman screenshots`

## Структура

```
server.js        сервер, middleware і маршрути
data.js          дані в пам'яті (users, documents, employees)
test-client.js   тести через fetch
postman/         колекція Postman
docs/screenshots знімки для звіту
```
