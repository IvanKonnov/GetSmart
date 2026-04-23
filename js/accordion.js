// accordion.js
function toggleAccordion(questionElement) {
  const parentItem = questionElement.closest('.faq-accordion-item');
  if (!parentItem) return;
  
  // Закрываем все остальные элементы аккордеона
  const allItems = document.querySelectorAll('.faq-accordion-item');
  allItems.forEach(item => {
    if (item !== parentItem) {
      item.classList.remove('active');
    }
  });
  
  // Переключаем текущий
  parentItem.classList.toggle('active');
}