const BASE_URL = 'http://localhost:3000';

const userHeaders = { 'x-login': 'user1', 'x-password': 'password123' };
const adminHeaders = { 'x-login': 'admin1', 'x-password': 'password123' };

async function check(name, request, expectedStatus) {
  const res = await request();
  const ok = res.status === expectedStatus;
  const text = await res.text();
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: очікували ${expectedStatus}, отримали ${res.status}`);
  if (text) console.log('     ', text.replace(/\s+/g, ' ').slice(0, 120));
  return ok;
}

async function runTests() {
  console.log('--- Запуск тестів API ---');
  const results = [];

  results.push(
    await check('GET /documents без автентифікації', () => fetch(`${BASE_URL}/documents`), 401),
  );

  results.push(
    await check('GET /documents від user1', () => fetch(`${BASE_URL}/documents`, { headers: userHeaders }), 200),
  );

  results.push(
    await check(
      'POST /documents від user1',
      () =>
        fetch(`${BASE_URL}/documents`, {
          method: 'POST',
          headers: { ...userHeaders, 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Тестовий документ', content: 'Створено з test-client.js' }),
        }),
      201,
    ),
  );

  results.push(
    await check(
      'POST /documents без title',
      () =>
        fetch(`${BASE_URL}/documents`, {
          method: 'POST',
          headers: { ...userHeaders, 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: 'Документ без назви' }),
        }),
      400,
    ),
  );

  results.push(
    await check(
      'GET /employees від user1 (не адмін)',
      () => fetch(`${BASE_URL}/employees`, { headers: userHeaders }),
      403,
    ),
  );

  results.push(
    await check(
      'GET /employees від admin1',
      () => fetch(`${BASE_URL}/employees`, { headers: adminHeaders }),
      200,
    ),
  );

  results.push(
    await check(
      'GET /non-existent від admin1',
      () => fetch(`${BASE_URL}/non-existent`, { headers: adminHeaders }),
      404,
    ),
  );

  const passed = results.filter(Boolean).length;
  console.log(`--- Пройдено ${passed} з ${results.length} ---`);
  if (passed !== results.length) process.exitCode = 1;
}

runTests().catch((err) => {
  console.error('Не вдалося підключитися до сервера. Чи запущено npm start?', err.message);
  process.exitCode = 1;
});
