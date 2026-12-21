const users = [
  { id: 1, login: 'user1', password: 'password123', role: 'user' },
  { id: 2, login: 'admin1', password: 'password123', role: 'admin' },
];

const documents = [
  { id: 1, title: 'Договір оренди', content: 'Текст договору оренди приміщення' },
  { id: 2, title: 'Наказ про відпустку', content: 'Надати щорічну відпустку з 01.07' },
  { id: 3, title: 'Звіт за квартал', content: 'Підсумки роботи відділу за III квартал' },
];

const employees = [
  { id: 1, name: 'Ковальчук Олена', position: 'Бухгалтер', salary: 28000 },
  { id: 2, name: 'Мельник Андрій', position: 'Розробник', salary: 52000 },
  { id: 3, name: 'Шевчук Ірина', position: 'HR-менеджер', salary: 31000 },
];

module.exports = { users, documents, employees };
